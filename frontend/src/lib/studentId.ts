const SID_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Excludes 0/O and 1/I for readability
const SID_STORAGE_PREFIX = "sc_student_id_";
const GPA_STORAGE_PREFIX = "sc_saved_gpa_4_";
const QUIZ_STORAGE_PREFIX = "sc_smart_quiz_result_";

function resolveUserStorageScope(userEmail?: string | null): string {
  if (userEmail && userEmail.trim()) {
    return userEmail.trim().toLowerCase();
  }
  if (typeof window !== "undefined") {
    try {
      const active = localStorage.getItem("sc_v17_active_email");
      if (active && active.trim()) return active.trim().toLowerCase();
      const rawUser = localStorage.getItem("user");
      if (rawUser) {
        const parsed = JSON.parse(rawUser) as { email?: string; username?: string };
        const fallback = parsed.email || parsed.username;
        if (fallback && fallback.trim()) return fallback.trim().toLowerCase();
      }
    } catch {}
  }
  return "guest";
}

export function getOrCreateStudentId(userKey?: string | null): string {
  const normalizedKey = resolveUserStorageScope(userKey);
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

export function getSavedGpa(userEmail?: string | null): string {
  if (typeof window === "undefined") return "";
  try {
    const scope = resolveUserStorageScope(userEmail);
    return (
      localStorage.getItem(`${GPA_STORAGE_PREFIX}${scope}`) ||
      localStorage.getItem("sc_saved_gpa_4") ||
      ""
    );
  } catch {
    return "";
  }
}

export function saveGpaValue(gpa: string, userEmail?: string | null): void {
  if (typeof window === "undefined") return;
  try {
    const scope = resolveUserStorageScope(userEmail);
    localStorage.setItem(`${GPA_STORAGE_PREFIX}${scope}`, gpa);
    localStorage.setItem("sc_saved_gpa_4", gpa);
    window.dispatchEvent(new CustomEvent("sc_gpa_updated", { detail: { gpa, scope } }));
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

export function getSavedQuizResult(userEmail?: string | null): SavedQuizResult | null {
  if (typeof window === "undefined") return null;
  try {
    const scope = resolveUserStorageScope(userEmail);
    const raw = localStorage.getItem(`${QUIZ_STORAGE_PREFIX}${scope}`);
    return raw ? (JSON.parse(raw) as SavedQuizResult) : null;
  } catch {
    return null;
  }
}

export function saveQuizResult(res: SavedQuizResult, userEmail?: string | null): void {
  if (typeof window === "undefined") return;
  try {
    const scope = resolveUserStorageScope(userEmail);
    localStorage.setItem(`${QUIZ_STORAGE_PREFIX}${scope}`, JSON.stringify(res));
    if (res.gpa) saveGpaValue(res.gpa, scope);
    window.dispatchEvent(new CustomEvent("sc_quiz_updated", { detail: res }));
  } catch {}
}
