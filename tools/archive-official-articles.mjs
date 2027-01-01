#!/usr/bin/env node
/**
 * 自治体からの最新収集情報をアーカイブし、サイト内記事ページを自動生成する。
 *
 * 目的:
 * 自治体公式サイト側で時間が経過して記事が移動・削除・404になっても、
 * 発災当時の配信内容が当サイト内で永続的に参照できるようにする。
 * （※各記事ページには自治体の一次情報元URLを明確に記載・リンクする）
 *
 * 生成物:
 * - official-articles/{id}.html (各記事のHTMLページ)
 * - official-articles/index.html (全アーカイブ記事の一覧ページ)
 * - sources/official/articles/{id}.json (抽出された本文・メタデータ)
 * - sources/official/articles/archive-index.json (記事IDと元URLのマッピング目録)
 * - data/generated/official-articles-index.js (フロントエンド用インデックス)
 */

import { readFile, writeFile, mkdir, access, readdir } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const execFileAsync = promisify(execFile);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TOPICS_JSON = join(ROOT, "sources/official/topics/latest-topics.json");
const MUNI_UPDATES_JSON = join(ROOT, "sources/official/municipalities/municipality-updates.json");
const ARTICLES_HTML_DIR = join(ROOT, "official-articles");
const ARTICLES_DATA_DIR = join(ROOT, "sources/official/articles");
const ARCHIVE_INDEX_JSON = join(ARTICLES_DATA_DIR, "archive-index.json");
const GENERATED_INDEX_JS = join(ROOT, "data/generated/official-articles-index.js");
const SITE_ORIGIN = "https://www.yokatainet.jp";
const ARCHIVE_URL = `${SITE_ORIGIN}/official-articles/`;
const ARCHIVE_TITLE = "自治体公式発表アーカイブ（一次情報保全）｜よか隊ネット熊本";
const ARCHIVE_DESCRIPTION = "熊本県内の被災自治体から配信された公式発表・支援情報・生活関連情報のアーカイブ一覧。自治体サイトのリンク切れ防止および発災時記録として保存。";

const UA = "Mozilla/5.0 (compatible; r8-kumamoto-saigai/1.1; +https://github.com/koji0903/r8-kumamoto-saigai)";

// 自治体名から英名キーへのマッピング
const MUNI_KEYS = {
  "熊本市": "kumamoto", "八代市": "yatsushiro", "宇土市": "uto", "宇城市": "uki",
  "氷川町": "hikawa", "益城町": "mashiki", "菊陽町": "kikuyo", "合志市": "koshi",
  "甲佐町": "kosa", "美里町": "misato", "御船町": "mifune", "嘉島町": "kashima",
  "西原村": "nishihara", "山鹿市": "yamaga", "菊池市": "kikuchi", "玉名市": "tamana",
  "天草市": "amakusa", "上天草市": "kamiamakusa", "水俣市": "minamata", "芦北町": "ashikita",
  "津奈木町": "tsunagi"
};

const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// テンプレートリテラル内のインデントが空行へ残ると git diff --check が
// 新着記事の追加時だけ失敗するため、すべての生成テキストを保存前に正規化する。
// 保存した原文・出典URL・canonicalは維持し、閲覧用リンクだけを担当課へ案内する。
const archiveContacts = new Map([
  ["https://www.vill.nishihara.kumamoto.jp/kiji0032036/index.html", ["https://www.vill.nishihara.kumamoto.jp/list00006.html", "西原村保健衛生課"]],
  ["https://www.town.mashiki.lg.jp/kiji0038121/index.html", ["https://www.town.mashiki.lg.jp/list00010.html", "益城町住民課"]],
]);

function updateArchiveLinks(html) {
  return html.replace(/<a\s+href="([^"]+)"([^>]*)>([\s\S]*?)<\/a>/gi, (link, url, attrs, body) => {
    const contact = archiveContacts.get(url);
    if (!contact) return link;
    const [href, desk] = contact;
    const original = attrs.includes('class="source-link"') ? esc(url) + "（旧記事）<br>" :
      attrs.includes('class="btn-official-external"') || attrs.includes('title="自治体元リンク"') ? "" : body;
    return original + `<a href="${href}"${attrs.replace('title="自治体元リンク"', 'title="担当課"')}>旧記事は閲覧不可・${desk}へ ↗</a>`;
  });
}

const normalizeGeneratedText = value => updateArchiveLinks(String(value))
  .replace(/\r\n?/g, "\n")
  .replace(/[\t ]+$/gm, "");

const fileExists = async path => {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
};

// URLから安全で一意なIDを生成
function generateArticleId(muniName, dateStr, url) {
  const muniKey = MUNI_KEYS[muniName] || "muni";
  const cleanDate = (dateStr || "2026-00-00").replace(/-/g, "");
  const hash = createHash("sha256").update(url).digest("hex").slice(0, 8);
  return `${muniKey}-${cleanDate}-${hash}`;
}

// HTMLバイト列を最適な文字コード（UTF-8 / EUC-JP / Shift_JIS）でデコード
function decodeHtml(bytes, type = "", url = "") {
  const source = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const declared = type.match(/charset=([^;\s]+)/i)?.[1] || "";
  const head = new TextDecoder("latin1").decode(source.slice(0, 4096));
  const meta = head.match(/charset=["']?([^"'\s/>;]+)/i)?.[1] || "";

  const normalize = (cs) => {
    const c = String(cs || "").trim().toLowerCase();
    if (!c) return "";
    if (/shift[-_]?jis|x-sjis|sjis|windows-31j|ms932|cp932/.test(c)) return "shift_jis";
    if (/euc[-_]?jp|x-euc-jp/.test(c)) return "euc-jp";
    if (/utf[-_]?8/.test(c)) return "utf-8";
    return c;
  };

  const candidates = [];
  for (const cs of [normalize(declared), normalize(meta)]) {
    if (cs && !candidates.includes(cs)) candidates.push(cs);
  }
  if (/kamiamakusa|kosa\.lg\.jp|kumamoto-kashima/i.test(url)) {
    for (const cs of ["euc-jp", "utf-8", "shift_jis"]) {
      if (!candidates.includes(cs)) candidates.push(cs);
    }
  } else {
    for (const cs of ["utf-8", "shift_jis", "euc-jp"]) {
      if (!candidates.includes(cs)) candidates.push(cs);
    }
  }

  let bestText = "";
  let bestScore = -Infinity;
  for (const cs of candidates) {
    try {
      const text = new TextDecoder(cs).decode(source);
      const replCount = (text.match(/\uFFFD/g) || []).length;
      const eucArtifactCount = (text.match(/ǯ|â|ã/g) || []).length;
      const jpCount = (text.match(/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/g) || []).length;
      // 置換文字を強く減点、日本語文字数を加点
      const score = jpCount - replCount * 100 - eucArtifactCount * 30;
      if (score > bestScore) {
        bestScore = score;
        bestText = text;
      }
      if (replCount === 0 && eucArtifactCount === 0 && jpCount >= 20) {
        return text;
      }
    } catch {}
  }
  return bestText || new TextDecoder("utf-8").decode(source);
}

// curl による取得フォールバック（宇土市等の403対策）
async function fetchWithCurl(url) {
  try {
    const { stdout } = await execFileAsync("curl", [
      "--fail", "--silent", "--show-error", "--location",
      "--connect-timeout", "15", "--max-time", "35",
      "--user-agent", UA, "--header", "Accept: text/html,application/xhtml+xml", url
    ], { encoding: "buffer", maxBuffer: 32 * 1024 * 1024, timeout: 40000 });
    return decodeHtml(stdout, "", url);
  } catch (error) {
    return null;
  }
}

// ページ取得
async function fetchPage(url) {
  try {
    const res = await fetch(url, {
      headers: { "user-agent": UA, accept: "text/html,application/xhtml+xml" },
      redirect: "follow",
      signal: AbortSignal.timeout(20000)
    });
    if (!res.ok) {
      if ([403, 429, 500, 502, 503].includes(res.status)) {
        const curlHtml = await fetchWithCurl(url);
        if (curlHtml) return { type: "html", content: curlHtml, status: 200 };
      }
      return { type: "error", status: res.status, content: null };
    }
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/pdf") || url.toLowerCase().endsWith(".pdf")) {
      return { type: "pdf", url, status: 200 };
    }
    const arrayBuffer = await res.arrayBuffer();
    const content = decodeHtml(arrayBuffer, contentType, url);
    return { type: "html", content, status: 200 };
  } catch (error) {
    const curlHtml = await fetchWithCurl(url);
    if (curlHtml) return { type: "html", content: curlHtml, status: 200 };
    return { type: "error", error: error.message, content: null };
  }
}

// 相対リンク・画像URLを絶対URLに正規化
function resolveUrls(html, baseUrl) {
  return html.replace(/\b(href|src)=["']([^"']+)["']/gi, (match, attr, path) => {
    if (path.startsWith("#") || path.startsWith("javascript:") || path.startsWith("mailto:") || path.startsWith("tel:")) {
      return match;
    }
    try {
      const abs = new URL(path, baseUrl).href;
      return `${attr}="${abs}"`;
    } catch {
      return match;
    }
  });
}

// 自治体HTMLからメインコンテンツを抽出
function extractArticleContent(rawHtml, baseUrl) {
  if (!rawHtml) return null;

  // 不要タグの削除
  let clean = rawHtml
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/<noscript\b[^<]*(?:(?!<\/noscript>)<[^<]*)*<\/noscript>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  // 主要なコンテンツブロックのセレクタ探索
  const contentPatterns = [
    /<div[^>]+class=["'][^"']*article-view[^"']*["'][^>]*>([\s\S]*?)<\/div>(?=\s*<(?:div|footer|nav)|\s*$)/i,
    /<div[^>]+id=["']kiji_detail["'][^>]*>([\s\S]*?)<\/div>(?=\s*<(?:div|footer|nav)|\s*$)/i,
    /<div[^>]+class=["'][^"']*kiji-body[^"']*["'][^>]*>([\s\S]*?)<\/div>/i,
    /<div[^>]+id=["']main-content["'][^>]*>([\s\S]*?)<\/div>/i,
    /<div[^>]+id=["']detail["'][^>]*>([\s\S]*?)<\/div>/i,
    /<article\b[^>]*>([\s\S]*?)<\/article>/i,
    /<main\b[^>]*>([\s\S]*?)<\/main>/i,
    /<div[^>]+class=["'][^"']*mol_contents[^"']*["'][^>]*>([\s\S]*?)<\/div>/i,
    /<div[^>]+id=["']contents["'][^>]*>([\s\S]*?)<\/div>/i
  ];

  let bodyHtml = "";
  for (const pattern of contentPatterns) {
    const match = clean.match(pattern);
    if (match && match[1] && match[1].replace(/<[^>]+>/g, "").trim().length > 100) {
      bodyHtml = match[1];
      break;
    }
  }

  // フォールバック: bodyの中身
  if (!bodyHtml) {
    const bodyMatch = clean.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
    bodyHtml = bodyMatch ? bodyMatch[1] : clean;
  }

  // ヘッダー、ナビ、フッター、検索フォーム、アクセシビリティバー等の不要パーツを除去
  bodyHtml = bodyHtml
    .replace(/<header\b[\s\S]*?<\/header>/gi, "")
    .replace(/<footer\b[\s\S]*?<\/footer>/gi, "")
    .replace(/<nav\b[\s\S]*?<\/nav>/gi, "")
    .replace(/<form\b[\s\S]*?<\/form>/gi, "")
    .replace(/<div[^>]+class=["'][^"']*(?:breadcrumb|header|footer|sns|share|print|content-search|search-box|site-search)[^"']*["'][\s\S]*?<\/div>/gi, "")
    .replace(/<div[^>]+id=["'](?:skiplink|site-header|site-footer|header|footer)["'][\s\S]*?<\/div>/gi, "");

  // URLを絶対パスに補正
  bodyHtml = resolveUrls(bodyHtml, baseUrl);

  // 外部リンクに target="_blank" と rel="noopener" を付与
  bodyHtml = bodyHtml.replace(/<a\b([^>]*href=["']https?:\/\/[^"']+["'][^>]*)>/gi, (m, attrs) => {
    if (!attrs.includes("target=")) attrs += ' target="_blank" rel="noopener noreferrer"';
    return `<a ${attrs}>`;
  });

  return bodyHtml.trim();
}

// タイトルをSEOガイドライン（70文字未満）に収める
function formatArchivePageTitle(municipality, title) {
  const prefix = `【${municipality}】`;
  const suffix = `（公式アーカイブ）｜よか隊ネット熊本`;
  const maxTitleLen = 68 - prefix.length - suffix.length;
  let cleanTitle = (title || "").trim();
  if (cleanTitle.length > maxTitleLen) {
    cleanTitle = cleanTitle.slice(0, maxTitleLen - 1) + "…";
  }
  return `${prefix}${cleanTitle}${suffix}`;
}

// 本文HTMLのサニタイズ（複数h1のh2変換、imgのalt属性補完）
function sanitizeArchiveBodyHtml(bodyHtml, articleTitle = "") {
  if (!bodyHtml) return "";

  // 1. 本文内のh1タグをh2に降格（ページ全体のh1を唯一にする）
  let sanitized = bodyHtml
    .replace(/<h1(\b[^>]*)>/gi, "<h2$1>")
    .replace(/<\/h1>/gi, "</h2>");

  // 2. imgタグのalt属性の補完（欠落または空の場合）
  sanitized = sanitized.replace(/<img\b([^>]*)>/gi, (match, attrs) => {
    const altMatch = attrs.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const existingAlt = altMatch ? (altMatch[1] || altMatch[2] || altMatch[3] || "").trim() : null;

    if (existingAlt) {
      return match;
    }

    const srcMatch = attrs.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const src = srcMatch ? (srcMatch[1] || srcMatch[2] || srcMatch[3] || "") : "";
    const titleMatch = attrs.match(/\btitle\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const titleVal = titleMatch ? (titleMatch[1] || titleMatch[2] || titleMatch[3] || "").trim() : "";

    let newAlt = titleVal;
    if (!newAlt) {
      if (/pdf(?:\.gif|\.png|\.jpe?g)?/i.test(src)) {
        newAlt = "PDFファイル";
      } else if (/excel|xls(?:\.gif|\.png|\.jpe?g)?/i.test(src)) {
        newAlt = "Excelファイル";
      } else if (/word|doc(?:\.gif|\.png|\.jpe?g)?/i.test(src)) {
        newAlt = "Wordファイル";
      } else if (/mail|email/i.test(src)) {
        newAlt = "メール";
      } else if (/kinkyu|urgency|alert|kinkyu_dai/i.test(src)) {
        newAlt = "緊急情報";
      } else if (articleTitle) {
        newAlt = `${articleTitle}の関連画像`;
      } else {
        newAlt = "添付画像";
      }
    }

    if (altMatch) {
      return match.replace(/\balt\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, `alt="${esc(newAlt)}"`);
    } else {
      return match.replace(/<img\b/i, `<img alt="${esc(newAlt)}" `);
    }
  });

  return sanitized;
}

// 文字化け・空本文・エラー画面を検査する
function isMojibake(text) {
  if (!text) return false;
  return /\uFFFD/.test(text) || /ǯ/.test(text);
}

function inspectArchiveBody(bodyHtml) {
  if (!bodyHtml || !bodyHtml.trim()) {
    return { ok: false, reason: "empty-body" };
  }
  if (isMojibake(bodyHtml)) {
    return { ok: false, reason: "mojibake" };
  }
  const plain = bodyHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (plain.length < 15) {
    return { ok: false, reason: "too-short" };
  }
  const jpCount = (plain.match(/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/g) || []).length;
  if (jpCount < 5) {
    return { ok: false, reason: "missing-japanese" };
  }
  if (/(?:404\s*Not\s*Found|403\s*Forbidden|Access\s*Denied|お探しのページは見つかりません|指定されたページは存在しません|error404\.aspx)/i.test(plain)) {
    return { ok: false, reason: "error-page" };
  }
  return { ok: true, reason: null };
}

// 記事ページHTMLテンプレート
function renderArticleHtml(article) {
  const { id, title, municipality, category, date, time, url, bodyHtml, retrievedAt, isPdf, bodyUnavailable, unavailableReason } = article;
  const pageTitle = formatArchivePageTitle(municipality, title);
  const desc = `${municipality}公式発表「${title}」（${date}）。自治体公式サイトの配信情報を発災時の記録およびリンク切れ防止のために保存したアーカイブページです。`;
  const bodyCheck = inspectArchiveBody(bodyHtml);
  const sanitizedBody = (!isPdf && !bodyUnavailable && bodyCheck.ok)
    ? sanitizeArchiveBodyHtml(bodyHtml, title)
    : `<div class="archive-unavailable-notice" role="note" style="padding:1.25rem;border:1px solid #b9d0ca;border-left:5px solid #856413;border-radius:8px;background:#fff8df;line-height:1.75;">
        <p style="margin:0 0 0.75rem;font-weight:800;color:#183b35;">アーカイブ本文の表示を控えています</p>
        <p style="margin:0 0 0.75rem;">${esc(unavailableReason || "取得時の文字コード異常または元記事の更新により、当時の正確な本文を復元できないため、誤情報を防ぐ目的でアーカイブ本文の表示を控えています。")}</p>
        <p style="margin:0;"><a href="${esc(url)}" target="_blank" rel="noopener noreferrer" style="font-weight:800;color:#123f38;">${esc(municipality)}の公式原文ページを確認する ↗</a></p>
      </div>`;

  return `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(pageTitle)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="robots" content="noindex,follow,max-image-preview:large">
  <link rel="canonical" href="${esc(url)}">
  <link rel="icon" href="../favicon.png" sizes="32x32">
  <link rel="apple-touch-icon" href="../apple-touch-icon.png">
  <link rel="stylesheet" href="../styles.css?v=20261227-5">
  <link rel="stylesheet" href="../design-system.css?v=20261227-5">
  <link rel="stylesheet" href="../org-site.css?v=20261227-5">
  <link rel="stylesheet" href="official-article.css?v=20261020-1">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="ja_JP">
  <meta property="og:site_name" content="よか隊ネット熊本　災害・支援状況レポート">
  <meta property="og:title" content="${esc(pageTitle)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="https://www.yokatainet.jp/official-articles/${esc(id)}.html">
  <meta name="twitter:card" content="summary">
</head>
<body class="organization-site official-article-page">
  <a class="skip" href="#main">本文へ移動</a>

  <header class="site-header"></header>

  <main id="main">
    <div class="article-container">
      <nav class="breadcrumb" aria-label="パンくずリスト">
        <a href="../index.html">ホーム</a> &gt;
        <a href="index.html">自治体公式情報アーカイブ</a> &gt;
        <span class="current">${esc(title)}</span>
      </nav>

      <!-- アーカイブ告知バナー -->
      <div class="archive-notice-banner">
        <span class="archive-notice-icon">🏛</span>
        <div class="archive-notice-text">
          <strong>自治体公式発表アーカイブ（一次情報保全）</strong>
          <p>この記事は、${esc(municipality)}が公表した公式配信情報を、発災時の記録および自治体サイト側の更新・リンク切れに備えて保存したアーカイブです。</p>
        </div>
      </div>

      <article class="official-article-card">
        <header class="article-header">
          <div class="article-meta-bar">
            <span class="muni-badge">${esc(municipality)}</span>
            <time class="article-date" datetime="${esc(date)}">${esc(date)}${time ? ` ${esc(time)}` : ""}</time>
            <span class="category-tag">${esc(category || "公式発表")}</span>
          </div>
          <h1>${esc(title)}</h1>

          <div class="official-source-box">
            <span class="source-label">自治体公式元リンク（一次情報）：</span>
            <a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="source-link">
              ${esc(url)} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </header>

        <div class="article-body">
          ${isPdf ? `
          <div class="attachment-box">
            <div class="attachment-title">📄 PDF形式の公式資料です</div>
            <p>この配信情報はPDFファイルとして自治体より公開されています。下記の公式リンクより直接ダウンロード・閲覧いただけます。</p>
            <ul class="attachment-list">
              <li>
                <a href="${esc(url)}" target="_blank" rel="noopener noreferrer">
                  ${esc(title)} を開く（PDF） ↗
                </a>
              </li>
            </ul>
          </div>
          ` : (sanitizedBody || `
          <p>本文のテキスト抽出が完了していません。最新の内容については下記の自治体公式サイトよりご確認ください。</p>
          `)}
        </div>

        <footer class="article-footer">
          <div class="official-action-area">
            <p class="action-desc">
              発表元：<b>${esc(municipality)}</b><br>
              取得日時：${new Date(retrievedAt).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })}
            </p>
            <a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="btn-official-external">
              自治体の公式元ページを開く ↗
            </a>
          </div>

          <div class="archive-disclaimer">
            <p>※自治体サイト側のページ再編や終了等により、元リンクが変更または削除（リンク切れ）となっている場合があります。</p>
            <p>※制度の詳細・受付期間・最新の申請状況については、${esc(municipality)}の担当窓口へ直接ご確認ください。</p>
          </div>
        </footer>
      </article>

      <div class="article-back-nav">
        <a href="../index.html">← トップページに戻る</a>
        <a href="index.html">自治体公式アーカイブ一覧へ →</a>
      </div>
    </div>
  </main>

  <footer class="site-footer"></footer>
  <script src="../org-site.js?v=20261227-1"></script>
</body>
</html>
`;
}

// アーカイブ目録（一覧）ページのHTMLテンプレート
function renderArchiveIndexHtml(articles) {
  const muniGroups = {};
  for (const art of articles) {
    if (!muniGroups[art.municipality]) muniGroups[art.municipality] = [];
    muniGroups[art.municipality].push(art);
  }

  const muniCardsHtml = Object.entries(muniGroups).map(([muni, items]) => `
    <section class="muni-archive-group" id="muni-${esc(MUNI_KEYS[muni] || 'other')}">
      <h2>${esc(muni)} （${items.length}件）</h2>
      <div class="archive-list">
        ${items.map(item => `
          <div class="archive-item">
            <div class="item-meta">
              <time datetime="${esc(item.date)}">${esc(item.date)}</time>
              <span class="category-tag">${esc(item.category || "公式発表")}</span>
            </div>
            <h3>
              <a href="${esc(item.id)}.html">${esc(item.title)}</a>
            </h3>
            <div class="item-ext">
              <a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" title="自治体元リンク">公式元ページ ↗</a>
            </div>
          </div>
        `).join("")}
      </div>
    </section>
  `).join("");

  const latestArticleDate = articles
    .map(article => article.date)
    .filter(date => /^\d{4}-\d{2}-\d{2}$/.test(date || ""))
    .sort()
    .at(-1);
  const archiveGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${ARCHIVE_URL}#webpage`,
        url: ARCHIVE_URL,
        name: ARCHIVE_TITLE.split("｜")[0],
        description: ARCHIVE_DESCRIPTION,
        isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
        author: { "@id": `${SITE_ORIGIN}/#organization` },
        publisher: { "@id": `${SITE_ORIGIN}/#organization` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: `${SITE_ORIGIN}/assets/ogp/ogp-official-articles.png`,
          width: 1200,
          height: 630
        },
        breadcrumb: { "@id": `${ARCHIVE_URL}#breadcrumb` },
        inLanguage: "ja",
        ...(latestArticleDate ? { dateModified: latestArticleDate } : {})
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${ARCHIVE_URL}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "ホーム", item: `${SITE_ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "自治体公式発表アーカイブ", item: ARCHIVE_URL }
        ]
      }
    ]
  };

  return `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${ARCHIVE_TITLE}</title>
  <meta name="description" content="${ARCHIVE_DESCRIPTION}">
  <link rel="canonical" href="${ARCHIVE_URL}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="ja_JP">
  <meta property="og:site_name" content="よか隊ネット熊本　災害・支援状況レポート">
  <meta property="og:title" content="${ARCHIVE_TITLE.split("｜")[0]}">
  <meta property="og:description" content="${ARCHIVE_DESCRIPTION}">
  <meta property="og:url" content="${ARCHIVE_URL}">
  <meta property="og:image" content="${SITE_ORIGIN}/assets/ogp/ogp-official-articles.png">
  <meta property="og:image:secure_url" content="${SITE_ORIGIN}/assets/ogp/ogp-official-articles.png">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="自治体公式発表アーカイブ（一次情報保全）｜よか隊ネット熊本">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${ARCHIVE_TITLE.split("｜")[0]}">
  <meta name="twitter:description" content="${ARCHIVE_DESCRIPTION}">
  <meta name="twitter:image" content="${SITE_ORIGIN}/assets/ogp/ogp-official-articles.png">
  <script type="application/ld+json">${JSON.stringify(archiveGraph)}</script>
  <link rel="icon" href="../favicon.png" sizes="32x32">
  <link rel="apple-touch-icon" href="../apple-touch-icon.png">
  <link rel="stylesheet" href="../styles.css?v=20261227-5">
  <link rel="stylesheet" href="../design-system.css?v=20261227-5">
  <link rel="stylesheet" href="../org-site.css?v=20261227-5">
  <link rel="stylesheet" href="official-article.css?v=20261020-1">
  <style>
    .archive-hub-header { margin-bottom: 2rem; border-left: 5px solid #0f766e; padding-left: 1.25rem; }
    .archive-hub-header h1 { font-size: clamp(1.4rem, 3vw, 1.9rem); font-weight: 800; color: #0f172a; margin: 0 0 0.5rem; }
    .archive-hub-header p { font-size: 0.98rem; color: #475569; margin: 0; line-height: 1.6; }
    .muni-quick-jump { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 1.5rem 0 2rem; background: #ffffff; padding: 1rem; border-radius: 8px; border: 1px solid #e2e8f0; }
    .muni-jump-btn { font-size: 0.85rem; font-weight: 700; color: #0f766e; background: #f0fdfa; border: 1px solid #ccfbf1; padding: 0.3rem 0.65rem; border-radius: 4px; text-decoration: none; }
    .muni-jump-btn:hover { background: #0f766e; color: #ffffff; }
    .muni-archive-group { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 1.5rem; margin-bottom: 1.75rem; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    .muni-archive-group h2 { font-size: 1.25rem; font-weight: 800; color: #0f172a; margin: 0 0 1rem; padding-bottom: 0.5rem; border-bottom: 2px solid #f1f5f9; display: flex; align-items: center; justify-content: space-between; }
    .archive-list { display: flex; flex-direction: column; gap: 0.85rem; }
    .archive-item { display: flex; flex-direction: column; gap: 0.25rem; padding-bottom: 0.85rem; border-bottom: 1px dashed #e2e8f0; }
    .archive-item:last-child { border-bottom: none; padding-bottom: 0; }
    .item-meta { display: flex; align-items: center; gap: 0.5rem; font-size: 0.82rem; color: #64748b; }
    .archive-item h3 { font-size: 1.02rem; font-weight: 700; margin: 0; line-height: 1.4; }
    .archive-item h3 a { color: #0284c7; text-decoration: none; }
    .archive-item h3 a:hover { text-decoration: underline; color: #0369a1; }
    .item-ext { font-size: 0.8rem; }
    .item-ext a { color: #64748b; text-decoration: none; }
    .item-ext a:hover { text-decoration: underline; }
  </style>
</head>
<body class="organization-site official-article-page">
  <header class="site-header"></header>

  <main id="main">
    <div class="article-container">
      <nav class="breadcrumb" aria-label="パンくずリスト">
        <a href="../index.html">ホーム</a> &gt;
        <span class="current">自治体公式発表アーカイブ</span>
      </nav>

      <div class="archive-hub-header">
        <h1>自治体公式発表アーカイブ（一次情報保全）</h1>
        <p>熊本県内の各市町村から発信された公式発表・支援情報・生活情報を取得・アーカイブしています。自治体サイト側でリンクが切れたり終了した記事も、発災時の記録としていつでも参照できます。</p>
      </div>

      <div class="muni-quick-jump">
        ${Object.keys(muniGroups).map(muni => `
          <a class="muni-jump-btn" href="#muni-${esc(MUNI_KEYS[muni] || 'other')}">${esc(muni)}</a>
        `).join("")}
      </div>

      ${muniCardsHtml}
    </div>
  </main>

  <footer class="site-footer"></footer>
  <script src="../org-site.js?v=20261227-1"></script>
</body>
</html>
`;
}

async function main() {
  await mkdir(ARTICLES_HTML_DIR, { recursive: true });
  await mkdir(ARTICLES_DATA_DIR, { recursive: true });

  const isRebuild = process.argv.includes("--rebuild");
  if (isRebuild) {
    console.log("既存の保存データから全HTMLページを再生成します...");
    const files = (await readdir(ARTICLES_DATA_DIR)).filter(f => f.endsWith(".json") && f !== "archive-index.json");
    const archivedArticles = [];
    for (const f of files) {
      const jsonPath = join(ARTICLES_DATA_DIR, f);
      const articleRecord = JSON.parse(await readFile(jsonPath, "utf8"));
      const htmlPath = join(ARTICLES_HTML_DIR, `${articleRecord.id}.html`);
      const pageHtml = normalizeGeneratedText(renderArticleHtml(articleRecord));
      await writeFile(htmlPath, pageHtml, "utf8");
      archivedArticles.push(articleRecord);
    }
    archivedArticles.sort((a, b) => `${b.date} ${b.time || ""}`.localeCompare(`${a.date} ${a.time || ""}`));
    const indexHtml = normalizeGeneratedText(renderArchiveIndexHtml(archivedArticles));
    await writeFile(join(ARTICLES_HTML_DIR, "index.html"), indexHtml, "utf8");
    console.log(`全 ${archivedArticles.length} 件のHTMLページ再生成が完了しました。`);
    return;
  }

  const [topicsRaw, muniUpdatesRaw] = await Promise.all([
    readFile(TOPICS_JSON, "utf8").catch(() => "{}"),
    readFile(MUNI_UPDATES_JSON, "utf8").catch(() => "{}")
  ]);

  const topics = JSON.parse(topicsRaw);
  const muniUpdates = JSON.parse(muniUpdatesRaw);

  // 対象記事を収集（重複はURL単位で排除）
  const candidates = [];
  const seenUrls = new Set();

  if (Array.isArray(topics.municipalities)) {
    for (const item of topics.municipalities) {
      if (item.url && !seenUrls.has(item.url)) {
        seenUrls.add(item.url);
        candidates.push(item);
      }
    }
  }

  // 既存のアーカイブインデックスを読み込み
  let existingIndex = {};
  if (await fileExists(ARCHIVE_INDEX_JSON)) {
    try {
      existingIndex = JSON.parse(await readFile(ARCHIVE_INDEX_JSON, "utf8"));
    } catch {}
  }

  console.log(`アーカイブ対象候補: ${candidates.length}件`);

  const archivedArticles = [];

  for (const item of candidates) {
    const id = generateArticleId(item.municipality, item.date, item.url);
    const htmlPath = join(ARTICLES_HTML_DIR, `${id}.html`);
    const jsonPath = join(ARTICLES_DATA_DIR, `${id}.json`);

    let articleRecord = null;

    // キャッシュ確認: 既に保存済みであり、かつ文字化けしていなければ再取得しない
    if (await fileExists(htmlPath) && await fileExists(jsonPath)) {
      try {
        const loaded = JSON.parse(await readFile(jsonPath, "utf8"));
        if (loaded && loaded.bodyHtml && !isMojibake(loaded.bodyHtml)) {
          articleRecord = loaded;
        } else {
          console.log(`[文字化け検出・再取得対象] ${item.municipality}: ${item.title}`);
        }
      } catch {}
    }

    // 未取得の場合はフェッチして本文抽出
    if (!articleRecord) {
      console.log(`[アーカイブ取得] ${item.municipality}: ${item.title}`);
      const fetched = await fetchPage(item.url);

      if (fetched.type === "error" || (!fetched.content && fetched.type !== "pdf")) {
        console.warn(`[アーカイブ取得スキップ: 接続不能] ${item.municipality}: ${item.title}`);
        if (await fileExists(jsonPath)) {
          try { articleRecord = JSON.parse(await readFile(jsonPath, "utf8")); } catch {}
        }
      } else {
        const retrievedAt = new Date().toISOString();
        let bodyHtml = "";
        let isPdf = fetched.type === "pdf";
        let bodyUnavailable = false;
        let unavailableReason = null;

        if (fetched.type === "html" && fetched.content) {
          const extracted = extractArticleContent(fetched.content, item.url);
          const check = inspectArchiveBody(extracted);
          if (check.ok) {
            bodyHtml = extracted;
          } else {
            console.warn(`[アーカイブ本文異常検知: ${check.reason}] ${item.municipality}: ${item.title}`);
            bodyUnavailable = true;
            unavailableReason = `取得時の検査で本文異常（${check.reason}）を検知したため、アーカイブ本文の表示を控えています。最新の公式原文をご確認ください。`;
          }
        }

        // 既存の正常な過去記事がある場合は異常結果で上書きしない
        if (bodyUnavailable && await fileExists(jsonPath)) {
          try {
            const prev = JSON.parse(await readFile(jsonPath, "utf8"));
            if (prev && prev.bodyHtml && inspectArchiveBody(prev.bodyHtml).ok) {
              console.warn(`[上書き防止] 正常な既存アーカイブを保持します: ${id}`);
              articleRecord = prev;
            }
          } catch {}
        }

        if (!articleRecord) {
          articleRecord = {
            id,
            url: item.url,
            title: item.title,
            municipality: item.municipality,
            category: item.category || "その他",
            date: item.date,
            time: item.time || null,
            retrievedAt,
            bodyHtml,
            isPdf,
            ...(bodyUnavailable ? { bodyUnavailable: true, unavailableReason } : {})
          };

          await writeFile(jsonPath, JSON.stringify(articleRecord, null, 2) + "\n", "utf8");
        }

        // サーバー負荷軽減のウェイト
        await sleep(400);
      }
    }

    if (!articleRecord) continue;

    // キャッシュ済みの記事も現在のテンプレートと空白規則で再生成する。
    const pageHtml = normalizeGeneratedText(renderArticleHtml(articleRecord));
    await writeFile(htmlPath, pageHtml, "utf8");

    archivedArticles.push(articleRecord);
    existingIndex[item.url] = {
      id,
      htmlPath: `official-articles/${id}.html`,
      // 保存済みの記事は取得時点のスナップショットであるため、収集元の
      // 表題だけが後から変わっても目録とHTMLを別々の状態にしない。
      title: articleRecord.title,
      municipality: articleRecord.municipality,
      date: articleRecord.date,
      retrievedAt: articleRecord.retrievedAt
    };
  }

  // 現在の収集候補から外れた過去記事も、保存済みアーカイブとして残し続ける。
  // 候補だけで一覧を再生成すると、元データは存在するのに目録から消えるため、
  // archive-index.json に記録済みの全記事をテンプレート更新と一覧生成の対象にする。
  const activeIds = new Set(archivedArticles.map(article => article.id));
  for (const item of Object.values(existingIndex)) {
    if (!item?.id || activeIds.has(item.id)) continue;
    const jsonPath = join(ARTICLES_DATA_DIR, `${item.id}.json`);
    const htmlPath = join(ARTICLES_HTML_DIR, `${item.id}.html`);
    if (!await fileExists(jsonPath)) continue;
    try {
      let articleRecord = JSON.parse(await readFile(jsonPath, "utf8"));
      // 過去記事の文字化けは、元記事が別日に更新されている可能性があるため
      // 現在の内容で過去記録を上書きせず、復元不能として公式原文へ案内する。
      if (articleRecord.bodyHtml && isMojibake(articleRecord.bodyHtml)) {
        console.warn(`[過去記事 文字化け保護] ${articleRecord.municipality}: ${articleRecord.title} -> 公式原文案内へ切替`);
        articleRecord.bodyHtml = "";
        articleRecord.bodyUnavailable = true;
        articleRecord.unavailableReason = "取得時の文字コード異常により当時の正確な本文を復元できないため、誤情報を防ぐ目的でアーカイブ本文の表示を控えています。最新の公式原文をご確認ください。";
        await writeFile(jsonPath, JSON.stringify(articleRecord, null, 2) + "\n", "utf8");
      }
      await writeFile(htmlPath, normalizeGeneratedText(renderArticleHtml(articleRecord)), "utf8");
      archivedArticles.push(articleRecord);
      activeIds.add(articleRecord.id);
    } catch (error) {
      console.warn(`[アーカイブ再生成スキップ] ${item.id}: ${error.message}`);
    }
  }

  // インデックスの保存
  await writeFile(ARCHIVE_INDEX_JSON, JSON.stringify(existingIndex, null, 2) + "\n", "utf8");

  // 日付順にソートして一覧ページを生成
  archivedArticles.sort((a, b) => `${b.date} ${b.time || ""}`.localeCompare(`${a.date} ${a.time || ""}`));
  const indexHtml = normalizeGeneratedText(renderArchiveIndexHtml(archivedArticles));
  await writeFile(join(ARTICLES_HTML_DIR, "index.html"), indexHtml, "utf8");

  // JSインデックスの生成（フロントエンドやビルドツール用）
  const jsContent = `// 生成物・直接編集しない。生成: node tools/archive-official-articles.mjs\nwindow.OFFICIAL_ARTICLES_INDEX = ${JSON.stringify(existingIndex, null, 2)};\n`;
  await writeFile(GENERATED_INDEX_JS, jsContent, "utf8");

  console.log(`アーカイブ完了: 全 ${archivedArticles.length} 件の記事ページを生成・更新しました。`);
}

main().catch(error => {
  console.error("アーカイブ処理エラー:", error);
  process.exit(1);
});
