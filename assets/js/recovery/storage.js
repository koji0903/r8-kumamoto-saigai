// わたしの生活再建ナビ：プライバシー優先の保存管理
// ・初期値は「今回だけ利用する」（メモリ内のみ、外部送信なし）
// ・利用者が明示的に選んだ場合のみ localStorage に保存（自由記述メモは永続保存しない）
// ・支援員との共用端末モードでは強制的に永続保存を無効化する

const STORAGE_KEY = "yokatai_my_recovery_v1";

export function createInitialState() {
  return {
    mode: "self", // "self" | "family" | "supporter"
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
    memo: "", // セッション内のみ保持（永続保存しない）
    updatedAt: null,
  };
}

export function loadSavedState(storage = typeof localStorage !== "undefined" ? localStorage : null) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const base = createInitialState();
    return {
      ...base,
      mode: parsed.mode === "family" ? "family" : "self",
      persist: true,
      answers: { ...base.answers, ...(parsed.answers || {}) },
      savedProgramIds: Array.isArray(parsed.savedProgramIds) ? parsed.savedProgramIds : [],
      checklistStatus: parsed.checklistStatus && typeof parsed.checklistStatus === "object" ? parsed.checklistStatus : {},
      memo: "", // メモは永続保存しない
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return null;
  }
}

export function saveState(state, storage = typeof localStorage !== "undefined" ? localStorage : null) {
  if (!storage || !state.persist || state.mode === "supporter") return false;
  try {
    const payload = {
      mode: state.mode,
      answers: state.answers,
      savedProgramIds: state.savedProgramIds,
      checklistStatus: state.checklistStatus,
      updatedAt: new Date().toISOString(),
    };
    storage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearSavedState(storage = typeof localStorage !== "undefined" ? localStorage : null) {
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // プライベートブラウジング等で拒否されても正常終了
  }
}
