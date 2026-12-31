// 実ブラウザ点検（audit:mobile / audit:scenarios）で共用する、ヘッドレスChromeの起動と操作。
//
// - リポジトリ直下を配る静的サーバーを 127.0.0.1 の空きポートで立てる
// - Chrome を --remote-debugging-port=0 で起動し、DevTools Protocol（WebSocket）で操作する
// - 外部サイトへの通信は遮断する（自治体サイト等に負荷をかけない・結果を安定させる）。
//   表示に影響する Web フォントだけは通す。
//
// ヘッドレスChromeの --window-size は幅500px未満を再現できないため、
// 画面幅は setViewport()（Emulation.setDeviceMetricsOverride）で指定する。
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const ALLOWED_EXTERNAL = /^https:\/\/(?:fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript",
  ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml", ".ico": "image/x-icon", ".pdf": "application/pdf", ".woff2": "font/woff2", ".txt": "text/plain" };

export const findChrome = () => [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean).find(candidate => existsSync(candidate));

export async function openBrowser({ root = process.cwd(), loadTimeoutMs = 20000 } = {}) {
  const chromePath = findChrome();
  if (!chromePath) throw new Error("Chrome が見つかりません。CHROME_PATH で場所を指定してください。");

  // ---- 静的サーバー（vercel.json の cleanUrls 等は使っていないので素直に配る） ----
  const server = createServer((request, response) => {
    const url = new URL(request.url, "http://localhost");
    let file = path.join(root, decodeURIComponent(url.pathname));
    if (!file.startsWith(root)) { response.writeHead(403).end(); return; }
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!existsSync(file)) { response.writeHead(404).end("not found"); return; }
    response.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    response.end(readFileSync(file));
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;

  // ---- Chrome 起動と CDP 接続 ----
  const profile = mkdtempSync(path.join(tmpdir(), "headless-audit-"));
  const chrome = spawn(chromePath, [
    "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
    "--hide-scrollbars", "--mute-audio", "--disable-dev-shm-usage", "--no-sandbox",
    `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank",
  ], { stdio: ["ignore", "ignore", "pipe"] });
  let wsUrl;
  try {
    wsUrl = await new Promise((resolve, reject) => {
      let buffer = "";
      const timer = setTimeout(() => reject(new Error("Chrome の起動を確認できません")), 30000);
      chrome.stderr.on("data", chunk => {
        buffer += chunk;
        const match = buffer.match(/DevTools listening on (ws:\/\/\S+)/);
        if (match) { clearTimeout(timer); resolve(match[1]); }
      });
      chrome.on("exit", code => { clearTimeout(timer); reject(new Error(`Chrome が終了しました (${code})`)); });
    });
  } catch (error) {
    chrome.kill("SIGKILL");
    server.close();
    rmSync(profile, { recursive: true, force: true });
    throw error;
  }

  const socket = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let nextId = 1;
  const pending = new Map();
  const listeners = new Set();
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      message.error ? reject(new Error(message.error.message)) : resolve(message.result);
    } else if (message.method) {
      for (const listener of listeners) listener(message);
    }
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params, sessionId }));
  });

  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  await call("Page.enable");
  await call("Runtime.enable");
  await call("Log.enable");
  await call("Network.enable");
  await call("Fetch.enable", { patterns: [{ urlPattern: "*" }] });

  /** このタブで発生したイベントを受け取る（戻り値の関数で解除） */
  const onEvent = handler => {
    const listener = message => { if (message.sessionId === sessionId) handler(message.method, message.params); };
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  onEvent((method, params) => {
    if (method !== "Fetch.requestPaused") return;
    const url = params.request.url;
    const allowed = url.startsWith(origin) || url.startsWith("data:") || ALLOWED_EXTERNAL.test(url);
    if (allowed) call("Fetch.continueRequest", { requestId: params.requestId }).catch(() => {});
    else call("Fetch.failRequest", { requestId: params.requestId, errorReason: "BlockedByClient" }).catch(() => {});
  });

  // alert/confirm/beforeunload が出るとページが止まるので、自動で閉じて記録する
  const dialogs = [];
  onEvent((method, params) => {
    if (method !== "Page.javascriptDialogOpening") return;
    dialogs.push(`${params.type}: ${params.message.slice(0, 120)}`);
    call("Page.handleJavaScriptDialog", { accept: params.type === "beforeunload" }).catch(() => {});
  });

  const waitForLoad = () => new Promise(resolve => {
    const timer = setTimeout(() => { off(); resolve(false); }, loadTimeoutMs);
    const off = onEvent(method => {
      if (method === "Page.loadEventFired") { clearTimeout(timer); off(); resolve(true); }
    });
  });

  return {
    origin,
    call,
    /** 自動で閉じたダイアログ（取り出すと空になる） */
    takeDialogs: () => dialogs.splice(0),
    onEvent,
    waitForLoad,
    /** URL を開き、load まで待つ（タイムアウトなら false） */
    async loadPage(url) {
      const loaded = waitForLoad();
      await call("Page.navigate", { url });
      return loaded;
    },
    setViewport(width, height = width < 768 ? 800 : 900) {
      return call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
    },
    /** ページ内で式を評価し、値を返す（例外はそのまま投げる） */
    async evaluate(expression, timeoutMs = 15000) {
      const { result, exceptionDetails } = await Promise.race([
        call("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true, timeout: timeoutMs }),
        new Promise((_, reject) => setTimeout(() => reject(new Error(`評価が ${timeoutMs / 1000} 秒以内に終わりませんでした`)), timeoutMs + 2000)),
      ]);
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description?.split("\n")[0] || exceptionDetails.text);
      return result.value;
    },
    async close() {
      socket.close();
      const exited = new Promise(resolve => chrome.once("exit", resolve));
      chrome.kill();
      await Promise.race([exited, new Promise(resolve => setTimeout(resolve, 5000))]);
      server.close();
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    },
  };
}

export const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
