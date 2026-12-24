const SID_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Excludes 0/O and 1/I for readability
const SID_STORAGE_PREFIX = "sc_student_id_";
const GPA_STORAGE_KEY = "sc_saved_gpa_4";
const QUIZ_STORAGE_KEY = "sc_smart_quiz_result";

export function getOrCreateStudentId(userKey?: string | null): string {
  const normalizedKey = (userKey || "guest").trim().toLowerCase() || "guest";
  const storageKey = `${SID_STORAGE_PREFIX}${normalizedKey}`;

  if (typeof window !== "undefined") {
    try {
      const existing = localStorage.getItem(storageKey);
      if (existing && /^SC\d{2}-[A-Z2-9]{6}$/.test(existing)) {
        return existing;
      }
    } catch {}
  }

  const yy = String(new Date().getFullYear()).slice(-2);
  let code = "";
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(6);
    window.crypto.getRandomValues(bytes);
    code = Array.from(bytes, (b) => SID_ALPHABET[b % SID_ALPHABET.length]).join("");
  } else {
    for (let i = 0; i < 6; i++) {
      code += SID_ALPHABET[Math.floor(Math.random() * SID_ALPHABET.length)];
    }
  }

  const id = `SC${yy}-${code}`;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(storageKey, id);
    } catch {}
  }
  return id;
}

export function getSavedGpa(): string {
  if (typeof window === "undefined") return "";
  try {
    return localStorage.getItem(GPA_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function saveGpaValue(gpa: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(GPA_STORAGE_KEY, gpa);
    window.dispatchEvent(new CustomEvent("sc_gpa_updated", { detail: { gpa } }));
  } catch {}
}

export interface SavedQuizResult {
  level: string;
  major: string;
  gpa: string;
  lang: string;
  fund: string;
  prio: string;
  completedAt: string;
}

export function getSavedQuizResult(): SavedQuizResult | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(QUIZ_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedQuizResult) : null;
  } catch {
    return null;
  }
}

export function saveQuizResult(res: SavedQuizResult): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(res));
    if (res.gpa) saveGpaValue(res.gpa);
    window.dispatchEvent(new CustomEvent("sc_quiz_updated", { detail: res }));
  } catch {}
}
