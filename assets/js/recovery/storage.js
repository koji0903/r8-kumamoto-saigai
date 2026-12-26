// わたしの生活再建ナビ：プライバシー優先・モード分離型保存管理
// ・localStorage プロパティ取得自体が SecurityError になる環境でも例外を投げない
// ・支援員モード（supporter）および persist=false ではストレージへ一切アクセスしない
// ・自由記述メモは永続保存しない

import { migrateChecklistRecords } from "./progress.js?v=20261227-1";

export const STORAGE_KEYS = {
  self: "yokatai_my_recovery_self_v2",
  family: "yokatai_my_recovery_family_v2",
};

const HAS_EXPLICIT = Symbol("no-explicit-storage");

/** localStorage アクセス自体を try/catch で保護する共通ヘルパー */
export function resolveStorage(explicitStorage = HAS_EXPLICIT) {
  if (explicitStorage !== HAS_EXPLICIT) return explicitStorage || null;
  try {
    if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
    if (typeof localStorage !== "undefined") return localStorage;
    return null;
  } catch {
    return null;
  }
}

export function createInitialState(mode = "self") {
  return {
    schemaVersion: 3,
    mode, // "self" | "family" | "supporter"
    persist: false,
    step: 1,
    answers: {
      municipality: "",
      damage: "",
      ownership: "",
      living: "",
      needs: [],
      household: [],
      done: [],
    },
    savedProgramIds: [],
    checklistStatus: {},
    checklistNextDates: {}, // 次の確認日（YYYY-MM-DD）のみ保存可
    legacyChecklistRecords: {}, // 旧形式キーの進捗を自動複製せず安全退避
    checklistNotes: {}, // 任意メモ（セッション内のみ保持・永続保存しない）
    memo: "", // セッション内のみ保持（永続保存しない）
    updatedAt: null,
  };
}

export function loadSavedState(mode = "self", explicitStorage = HAS_EXPLICIT) {
  if (mode === "supporter") return null;
  const key = STORAGE_KEYS[mode];
  if (!key) return null;
  const storage = resolveStorage(explicitStorage);
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const base = createInitialState(mode);
    const migrated = migrateChecklistRecords(
      parsed.checklistStatus || {},
      parsed.checklistNextDates || {},
      parsed.legacyChecklistRecords || {}
    );
    return {
      ...base,
      schemaVersion: 3,
      mode,
      persist: true,
      answers: { ...base.answers, ...(parsed.answers || {}) },
      savedProgramIds: Array.isArray(parsed.savedProgramIds) ? parsed.savedProgramIds : [],
      checklistStatus: migrated.checklistStatus,
      checklistNextDates: migrated.checklistNextDates,
      legacyChecklistRecords: migrated.legacyChecklistRecords,
      checklistNotes: {}, // 自由記述メモは永続保存しない
      memo: "", // メモは永続保存しない
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return null;
  }
}

export function saveState(state, explicitStorage = HAS_EXPLICIT) {
  if (!state || state.mode === "supporter" || !state.persist) {
    return { ok: false, reason: "disabled" };
  }
  const key = STORAGE_KEYS[state.mode];
  if (!key) return { ok: false, reason: "invalid-mode" };
  const storage = resolveStorage(explicitStorage);
  if (!storage) return { ok: false, reason: "unavailable" };
  try {
    const payload = {
      schemaVersion: 3,
      mode: state.mode,
      answers: state.answers,
      savedProgramIds: state.savedProgramIds,
      checklistStatus: state.checklistStatus,
      checklistNextDates: state.checklistNextDates || {},
      legacyChecklistRecords: state.legacyChecklistRecords || {},
      updatedAt: new Date().toISOString(),
    };
    storage.setItem(key, JSON.stringify(payload));
    return { ok: true };
  } catch (err) {
    const isQuota = err && (err.name === "QuotaExceededError" || err.code === 22);
    return { ok: false, reason: isQuota ? "quota" : "blocked" };
  }
}

export function clearSavedState(mode = "self", explicitStorage = HAS_EXPLICIT) {
  if (mode === "supporter") return { ok: false, reason: "disabled" };
  const key = STORAGE_KEYS[mode];
  if (!key) return { ok: false, reason: "invalid-mode" };
  const storage = resolveStorage(explicitStorage);
  if (!storage) return { ok: false, reason: "unavailable" };
  try {
    storage.removeItem(key);
    return { ok: true };
  } catch {
    return { ok: false, reason: "blocked" };
  }
}
