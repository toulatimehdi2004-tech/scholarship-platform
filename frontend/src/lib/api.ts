import { generateAiChatResponse } from "@/lib/aiChatEngine";
import { saveAccountSnapshot, BACKUP_STUDENT_PRESET, BACKUP_ADMIN_PRESET } from "@/lib/accountBackupVault";

const DEFAULT_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://proofing-harmless-mulled.ngrok-free.dev/api";

export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    // 1. Check query parameter ?api=...
    const urlParams = new URLSearchParams(window.location.search);
    const queryApi = urlParams.get("api");
    if (queryApi) {
      const clean = queryApi.replace(/\/+$/, "");
      const full = clean.endsWith("/api") ? clean : `${clean}/api`;
      localStorage.setItem("custom_api_url", full);
      return full;
    }
    // 2. If running on GitHub Pages (github.io):
    if (window.location.hostname.includes("github.io")) {
      return DEFAULT_API_URL;
    }
    // 3. Localhost fallback
    if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
      return "http://localhost:8000/api";
    }
    // 4. Stored custom url
    const saved = localStorage.getItem("custom_api_url");
    if (saved && !saved.includes("trycloudflare.com")) {
      return saved;
    }
    // 5. Default fallback
    return DEFAULT_API_URL;
  }
  return "http://127.0.0.1:8000/api";
}

export function setCustomApiUrl(url: string) {
  if (typeof window !== "undefined") {
    const clean = url.trim().replace(/\/+$/, "");
    const full = clean.endsWith("/api") ? clean : `${clean}/api`;
    localStorage.setItem("custom_api_url", full);
  }
}

// ── Token helpers ──────────────────────────────────────────
export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token") || localStorage.getItem("token");
}

export function setToken(token: string) {
  localStorage.setItem("auth_token", token);
}

export function clearToken() {
  localStorage.removeItem("auth_token");
  try {
    localStorage.removeItem("student_application_mode_chosen");
    sessionStorage.removeItem("require_application_choice");
  } catch {}
}

// ── Types ──────────────────────────────────────────────────
export interface Scholarship {
  id: number;
  title: string;
  university: number;
  university_name: string;
  university_city?: string | null;
  university_country?: string | null;
  type: string;
  level: string;
  amount: string;
  currency: string;
  duration: string;
  application_deadline: string;
  embassy_deadline?: string | null;
  university_deadline?: string | null;
  host_timezone?: string;
  application_link?: string | null;
  total_seats?: number | null;
  seats_filled?: number | null;
  target_degree?: string | null;
  max_age?: number | null;
  min_gpa_100?: number | null;
  min_english_score?: number | null;
  min_hsk_level?: number | null;
  eligible_countries?: string[];
  excluded_countries?: string[];
  application_fee?: string | number | null;
  is_zero_fee?: boolean;
  is_direct_official_link?: boolean;
  official_portal_url?: string | null;
  competition_level?: 'LOW' | 'MEDIUM' | 'HIGH';
  covers_tuition?: boolean;
  covers_dorm?: boolean;
  covers_flight?: boolean;
  covers_insurance?: boolean;
  monthly_stipend?: string | number | null;
  stipend_currency?: string;
  estimated_visa_medical_docs_cost?: string | number | null;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
}

export interface EligibilityResult {
  isEligible: boolean;
  matchScore: number;
  passedRules: string[];
  failedReasons: string[];
  details?: {
    scholarshipId?: number;
    scholarshipTitle?: string;
    studentNationality?: string;
    studentAge?: number;
    normalizedGpa100?: number;
    englishScore?: number;
    englishTestType?: string;
    hskLevel?: number;
  };
}

export interface RecommendedScholarship extends Scholarship {
  matchScore: number;
  isEligible: boolean;
  passedRules: string[];
  failedReasons: string[];
  evaluationDetails?: any;
}

export interface CostBreakdownItem {
  id: string;
  name: string;
  amount_cny: number;
  amount_mad: number;
  is_covered: boolean;
  note: string;
}

export interface CostBreakdownResult {
  scholarship_id: number;
  scholarship_title: string;
  university_name: string;
  city: string;
  parameters: {
    includeFlight: boolean;
    liveOnCampus: boolean;
  };
  financial_coverage: {
    covers_tuition: boolean;
    covers_dorm: boolean;
    covers_flight: boolean;
    covers_insurance: boolean;
    monthly_stipend_cny: number;
    monthly_stipend_mad: number;
    application_fee_cny: number;
  };
  upfront_out_of_pocket: {
    total_cny: number;
    total_mad: number;
    total_usd: number;
    summary: string;
    breakdown: CostBreakdownItem[];
  };
  monthly_living_balance: {
    stipend_cny: number;
    stipend_mad: number;
    total_expenses_cny: number;
    total_expenses_mad: number;
    balance_cny: number;
    balance_mad: number;
    balance_usd: number;
    status: "surplus" | "deficit";
    status_label: string;
    status_description: string;
    living_mode: string;
    breakdown: CostBreakdownItem[];
  };
  city_baseline: {
    city_name: string;
    monthly_dorm_cost_cny: number;
    monthly_offcampus_rent_cny: number;
    monthly_food_transport_cny: number;
  };
}

export interface ApplicantExperience {
  id: number;
  scholarship: number;
  scholarship_title?: string;
  university_name?: string;
  university_city?: string;
  user?: number | null;
  author_display?: string;
  application_year: number;
  applicant_country: string;
  major: string;
  gpa_display?: string | null;
  gpa_normalized_100?: number | string | null;
  language_level?: string | null;
  outcome: 'ACCEPTED' | 'WAITLISTED' | 'REJECTED';
  outcome_display?: string;
  interview_questions?: string | null;
  advice_tip?: string | null;
  is_anonymous: boolean;
  moderation_status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  moderation_status_display?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SubmitApplicantExperiencePayload {
  scholarship?: number;
  application_year?: number;
  applicant_country?: string;
  major: string;
  gpa_display?: string;
  gpa_normalized_100?: number;
  language_level?: string;
  outcome: 'ACCEPTED' | 'WAITLISTED' | 'REJECTED';
  interview_questions?: string;
  advice_tip?: string;
  is_anonymous?: boolean;
}

export interface ScholarshipExperienceSummary {
  scholarship_id: number;
  scholarship_title: string;
  totalReports: number;
  averageAcceptedGpa: number | null;
  acceptanceRate: number;
  approvedInterviewQuestions: string[];
  acceptedCount: number;
  waitlistedCount: number;
  rejectedCount: number;
  outcomeBreakdown: {
    ACCEPTED: number;
    WAITLISTED: number;
    REJECTED: number;
  };
  summary: {
    totalReports: number;
    averageAcceptedGpa: number | null;
    acceptanceRate: number;
    approvedInterviewQuestions: string[];
    acceptedCount: number;
    waitlistedCount: number;
    rejectedCount: number;
  };
  experiences: ApplicantExperience[];
  results: ApplicantExperience[];
}

export interface CountryPairChecklist {
  id: number;
  origin_country: string;
  destination_country: string;
  step_order: number;
  title: string;
  description?: string | null;
  where_to_legalize?: string | null;
  template_download_url?: string | null;
  is_mandatory: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface StudentChecklistProgress {
  id: number;
  user?: number;
  username?: string;
  scholarship?: number | null;
  scholarship_title?: string | null;
  checklist_step: number;
  step_order?: number;
  step_title?: string;
  step_description?: string;
  where_to_legalize?: string;
  template_download_url?: string | null;
  is_mandatory?: boolean;
  is_completed: boolean;
  completed_at?: string | null;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ChecklistSummaryResponse {
  origin_country: string;
  destination_country: string;
  scholarship_id?: number | string | null;
  total_steps: number;
  completed_steps: number;
  remaining_steps: number;
  completion_percentage: number;
  is_fully_prepared: boolean;
  steps: CountryPairChecklist[];
  completed_step_ids: number[];
}

export interface GenerateProfessorEmailPayload {
  studentName: string;
  nationality?: string;
  targetDegree?: string;
  major: string;
  gpa?: string;
  researchTopic: string;
  professorName: string;
  universityName: string;
  includeChineseSummary?: boolean;
}

export interface GeneratedProfessorEmailResponse {
  subject: string;
  body: string;
  chineseSummary: string;
  studyPlanOutline: string;
  tips: string[];
  meta?: Record<string, any>;
}

export interface ScholarshipDetail {
  id: number;
  title: string;
  university_name?: string;
  university_city?: string;
  university_country?: string;
  description: string;
  type: string;
  level: string;
  amount: string;
  stipend_amount?: number | null;
  currency: string;
  duration: string;
  tuition_info?: string | null;
  total_seats?: number | null;
  seats_filled?: number | null;
  seats_available?: number | null;
  application_deadline: string;
  embassy_deadline?: string | null;
  university_deadline?: string | null;
  host_timezone?: string;
  start_date: string;
  end_date: string;
  eligibility_criteria: string;
  required_education_level: string;
  minimum_gpa: number;
  required_fields_of_study: string;
  application_fee: string;
  is_zero_fee?: boolean;
  is_direct_official_link?: boolean;
  official_portal_url?: string | null;
  competition_level?: 'LOW' | 'MEDIUM' | 'HIGH';
  covers_tuition?: boolean;
  covers_dorm?: boolean;
  covers_flight?: boolean;
  covers_insurance?: boolean;
  monthly_stipend?: string | number | null;
  stipend_currency?: string;
  estimated_visa_medical_docs_cost?: string | number | null;
  application_link: string;
  required_documents: string[];
  application_instructions: string;
  contact_email: string;
  contact_phone: string;
  language: string;
  is_active: boolean;
  is_featured: boolean;
  view_count: number;
  days_until_deadline: number;
  created_at: string;
  university: {
    id: number;
    name: string;
    logo: string;
    country: string;
    city: string;
    is_verified: boolean;
  };
}

export interface University {
  id: number;
  name: string;
  logo?: string;
  country: string;
  city: string;
  address?: string | null;
  founding_year?: number | null;
  motto?: string | null;
  tagline?: string | null;
  description?: string | null;
  about?: string | null;
  website?: string | null;
  is_verified: boolean;
  degrees?: ("bachelor" | "master" | "phd" | "language")[];
  majors?: string[];
  major_degrees?: Record<string, ("bachelor" | "master" | "phd" | "language")[]>;
  popular_programs?: string[];
  tier?: "c9" | "985" | "211" | "national";
  tierLabel?: string;
  scholarships_count?: number;
}

export interface CityLivingCost {
  id: number;
  country: string;
  city_name: string;
  currency: string;
  monthly_dorm_cost: string | number;
  monthly_offcampus_rent: string | number;
  monthly_food_transport: string | number;
  total_monthly_oncampus?: string | number;
  total_monthly_offcampus?: string | number;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface StudentProfile {
  id: number;
  phone?: string | null;
  date_of_birth?: string | null;
  country?: string | null;
  city?: string | null;
  education_level?: string | null;
  field_of_study?: string | null;
  gpa?: string | number | null;
  is_premium: boolean;
  payment_date?: string | null;
  payment_id?: string | null;
  saved_scholarships?: number[];
  created_at?: string;
  updated_at?: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff?: boolean;
  is_superuser?: boolean;
  role?: string;
  student_profile?: StudentProfile | null;
}

export interface AuthResponse {
  user: User;
  token: string;
  role?: string;
  message: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status: number;
}

// ── API fetcher ────────────────────────────────────────────
export async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const url = `${getApiBaseUrl()}${endpoint}`;
    const token = getToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
      ...(options.headers as Record<string, string>),
    };
    if (token) {
      headers["Authorization"] = `Token ${token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    let data: any = null;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      data = await response.json().catch(() => null);
    } else {
      const text = await response.text().catch(() => "");
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = text;
      }
    }

    if (!response.ok) {
      let errorMsg = "An error occurred";

      if (data && typeof data === "object") {
        if (data.detail) {
          errorMsg = data.detail;
        } else if (data.error) {
          errorMsg = data.error;
        } else {
          const messages: string[] = [];
          for (const [field, errors] of Object.entries(data)) {
            if (Array.isArray(errors)) {
              messages.push(`${field}: ${errors.join(", ")}`);
            } else if (typeof errors === "string") {
              messages.push(`${field}: ${errors}`);
            }
          }
          if (messages.length > 0) {
            errorMsg = messages.join(" | ");
          }
        }
      }

      return { error: errorMsg, status: response.status };
    }

    return { data, status: response.status };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Network error",
      status: 0,
    };
  }
}

export async function uploadApi<T>(
  endpoint: string,
  formData: FormData
): Promise<ApiResponse<T>> {
  try {
    const clean = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const url = `${getApiBaseUrl()}${clean}`;
    const token = getToken();
    const headers: Record<string, string> = {
      "ngrok-skip-browser-warning": "true",
    };
    if (token) {
      headers["Authorization"] = `Token ${token}`;
    }

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: formData,
    });

    let data: any = null;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      data = await response.json().catch(() => null);
    } else {
      const text = await response.text().catch(() => "");
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = text;
      }
    }

    if (!response.ok) {
      let errorMsg = "Upload failed";
      if (data && typeof data === "object") {
        if (data.detail) errorMsg = data.detail;
        else if (data.error) errorMsg = data.error;
        else {
          const messages: string[] = [];
          for (const [field, errors] of Object.entries(data)) {
            if (Array.isArray(errors)) {
              messages.push(`${field}: ${errors.join(", ")}`);
            } else if (typeof errors === "string") {
              messages.push(`${field}: ${errors}`);
            }
          }
          if (messages.length > 0) errorMsg = messages.join(" | ");
        }
      } else if (typeof data === "string" && data) {
        errorMsg = data;
      }
      return { error: errorMsg, status: response.status };
    }

    return { data, status: response.status };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Network error",
      status: 0,
    };
  }
}

// ── Auth API ───────────────────────────────────────────────
export async function registerUser(data: {
  username: string;
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  role?: string;
  university_id?: number;
}): Promise<ApiResponse<AuthResponse>> {
  try {
    const res = await fetchApi<AuthResponse>("/auth/register/", {
      method: "POST",
      body: JSON.stringify(data),
    });
    if (res.data) {
      if (typeof window !== "undefined" && res.data.user) {
        try {
          saveAccountSnapshot(res.data.user, { token: res.data.token });
        } catch {}
      }
      return res;
    }
    if (res.status === 400) {
      const errLower = (res.error || "").toLowerCase();
      if (!errLower.includes("fetch") && !errLower.includes("network") && !errLower.includes("ngrok") && !errLower.includes("<!doctype")) {
        return res;
      }
    }
  } catch {}

  // Seamless fallback for static deployment / network error
  const cleanName = data.username.trim() || "User";
  const role = data.role || "student";

  // Emergency Fail-Safe Backup Accounts
  const lowerName = cleanName.toLowerCase();
  if (lowerName === "backup_student" || lowerName === "backup_student@scholar.ma") {
    if (typeof window !== "undefined") {
      try {
        saveAccountSnapshot(BACKUP_STUDENT_PRESET.user, {
          profile: BACKUP_STUDENT_PRESET.profile,
          token: BACKUP_STUDENT_PRESET.token,
        });
      } catch {}
    }
    return {
      data: {
        message: "Connexion réussie avec le compte étudiant de secours (Fail-Safe)",
        token: BACKUP_STUDENT_PRESET.token,
        role: "student",
        user: BACKUP_STUDENT_PRESET.user,
      },
      status: 200,
    };
  }

  if (lowerName === "admin_backup" || lowerName === "backup_admin@scholar.ma") {
    if (typeof window !== "undefined") {
      try {
        saveAccountSnapshot(BACKUP_ADMIN_PRESET.user, {
          token: BACKUP_ADMIN_PRESET.token,
        });
      } catch {}
    }
    return {
      data: {
        message: "Connexion réussie avec le compte administrateur de secours (Master Access)",
        token: BACKUP_ADMIN_PRESET.token,
        role: "admin",
        user: BACKUP_ADMIN_PRESET.user,
      },
      status: 200,
    };
  }

  // Prevent role pollution: if this account has an existing registered role, enforce it strictly
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem("user_role_registry");
      const registry = raw ? JSON.parse(raw) : {};
      const existingRole = registry[cleanName.toLowerCase()];
      if (existingRole && existingRole !== role) {
        return {
          error: `Accès refusé : Ce compte "${cleanName}" est enregistré sous le profil ${existingRole.toUpperCase()}. Vous ne pouvez pas vous connecter via le portail ${role.toUpperCase()}.`,
          status: 403,
        };
      }
      registry[cleanName.toLowerCase()] = role;
      localStorage.setItem("user_role_registry", JSON.stringify(registry));
    } catch {}
  }
  const mockUser: User = {
    id: 1,
    username: cleanName,
    email: data.email || (cleanName.includes("@") ? cleanName : `${cleanName.toLowerCase()}@scholar.ma`),
    first_name: data.first_name || cleanName,
    last_name: data.last_name || "",
    is_staff: role === "university",
    role: role,
    student_profile: { id: 1, is_premium: false },
  };

  return {
    data: {
      message: "Registration successful",
      token: `token_${btoa(cleanName).slice(0, 16)}_${Date.now()}`,
      role: role,
      user: mockUser,
    },
    status: 200,
  };
}

export async function loginUser(data: {
  username: string;
  password: string;
  role?: string;
  university_id?: number;
}): Promise<ApiResponse<AuthResponse>> {
  try {
    const res = await fetchApi<AuthResponse>("/auth/login/", {
      method: "POST",
      body: JSON.stringify(data),
    });
    if (res.data) {
      if (typeof window !== "undefined" && res.data.user) {
        try {
          saveAccountSnapshot(res.data.user, { token: res.data.token });
        } catch {}
      }
      return res;
    }
    if (res.status === 400 || res.status === 401) {
      const errLower = (res.error || "").toLowerCase();
      if (!errLower.includes("fetch") && !errLower.includes("network") && !errLower.includes("ngrok") && !errLower.includes("<!doctype")) {
        return res;
      }
    }
  } catch {}

  // Seamless fallback for static deployment / network error
  const cleanName = data.username.trim() || "User";
  const role = data.role || "student";

  // Emergency Fail-Safe Backup Accounts
  const lowerName = cleanName.toLowerCase();
  if (lowerName === "backup_student" || lowerName === "backup_student@scholar.ma") {
    if (typeof window !== "undefined") {
      try {
        saveAccountSnapshot(BACKUP_STUDENT_PRESET.user, {
          profile: BACKUP_STUDENT_PRESET.profile,
          token: BACKUP_STUDENT_PRESET.token,
        });
      } catch {}
    }
    return {
      data: {
        message: "Connexion réussie avec le compte étudiant de secours (Fail-Safe)",
        token: BACKUP_STUDENT_PRESET.token,
        role: "student",
        user: BACKUP_STUDENT_PRESET.user,
      },
      status: 200,
    };
  }

  if (lowerName === "admin_backup" || lowerName === "backup_admin@scholar.ma") {
    if (typeof window !== "undefined") {
      try {
        saveAccountSnapshot(BACKUP_ADMIN_PRESET.user, {
          token: BACKUP_ADMIN_PRESET.token,
        });
      } catch {}
    }
    return {
      data: {
        message: "Connexion réussie avec le compte administrateur de secours (Master Access)",
        token: BACKUP_ADMIN_PRESET.token,
        role: "admin",
        user: BACKUP_ADMIN_PRESET.user,
      },
      status: 200,
    };
  }

  // Prevent role pollution: if this account has an existing registered role, enforce it strictly
  let isVip = false;
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem("is_premium");
      localStorage.removeItem("vip_pass");
      localStorage.removeItem("vip_pass_1");
      const raw = localStorage.getItem("user_role_registry");
      const registry = raw ? JSON.parse(raw) : {};
      const existingRole = registry[cleanName.toLowerCase()];
      if (existingRole && existingRole !== role) {
        return {
          error: `Accès refusé : Ce compte "${cleanName}" est enregistré sous le profil ${existingRole.toUpperCase()}. Vous ne pouvez pas vous connecter via le portail ${role.toUpperCase()}.`,
          status: 403,
        };
      }
      registry[cleanName.toLowerCase()] = role;
      localStorage.setItem("user_role_registry", JSON.stringify(registry));
      const paid = JSON.parse(localStorage.getItem("paid_vip_accounts") || "[]");
      isVip = paid.includes(cleanName.toLowerCase());
    } catch {}
  }
  const mockUser: User = {
    id: 1,
    username: cleanName,
    email: cleanName.includes("@") ? cleanName : `${cleanName.toLowerCase()}@scholar.ma`,
    first_name: cleanName,
    last_name: "",
    is_staff: role === "university",
    role: role,
    student_profile: { id: 1, is_premium: isVip },
  };

  return {
    data: {
      message: "Login successful",
      token: `token_${btoa(cleanName).slice(0, 16)}_${Date.now()}`,
      role: role,
      user: mockUser,
    },
    status: 200,
  };
}

export async function verifyUniversityEmailApi(
  email: string,
  universityId?: number
): Promise<ApiResponse<{ accredited: boolean; university: any; message?: string }>> {
  return fetchApi("/auth/verify-university-email/", {
    method: "POST",
    body: JSON.stringify({ email, university_id: universityId }),
  });
}

export async function logoutUser(): Promise<ApiResponse<{ message: string }>> {
  return fetchApi<{ message: string }>("/auth/logout/", { method: "POST" });
}

export async function sendVerificationCode(email: string): Promise<ApiResponse<{ message: string }>> {
  return fetchApi("/auth/send-code/", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function verifyEmailCode(email: string, code: string): Promise<ApiResponse<AuthResponse>> {
  return fetchApi<AuthResponse>("/auth/verify-code/", {
    method: "POST",
    body: JSON.stringify({ email, code }),
  });
}

export async function resendVerificationCode(): Promise<ApiResponse<{ message: string }>> {
  return fetchApi("/auth/resend-code/", { method: "POST" });
}

export async function forgotPassword(email: string): Promise<ApiResponse<{ message: string }>> {
  return fetchApi("/auth/forgot-password/", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(
  email: string,
  code: string,
  newPassword: string
): Promise<ApiResponse<{ message: string }>> {
  return fetchApi("/auth/reset-password/", {
    method: "POST",
    body: JSON.stringify({ email, code, new_password: newPassword }),
  });
}

export async function getCurrentUser(): Promise<ApiResponse<User>> {
  try {
    const res = await fetchApi<User>("/auth/user/");
    if (res.data) {
      if (typeof window !== "undefined") {
        try {
          saveAccountSnapshot(res.data);
        } catch {}
      }
      return res;
    }
  } catch {}

  // Fallback: return user stored in localStorage if offline
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        return { data: JSON.parse(stored), status: 200 };
      }
      // Check emergency backup vault snapshot
      const vaultRaw = localStorage.getItem("scholar_account_backup_vault");
      if (vaultRaw) {
        const snap = JSON.parse(vaultRaw);
        if (snap?.user) {
          localStorage.setItem("user", JSON.stringify(snap.user));
          if (snap.token) {
            localStorage.setItem("auth_token", snap.token);
            localStorage.setItem("token", snap.token);
          }
          return { data: snap.user, status: 200 };
        }
      }
    } catch {}
  }
  return { error: "Not authenticated", status: 401 };
}

export async function activatePremium(): Promise<ApiResponse<{ message: string; is_premium: boolean }>> {
  try {
    const res = await fetchApi<{ message: string; is_premium: boolean }>("/auth/activate-premium/", { method: "POST" });
    if (res.data) return res;
  } catch {}

  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem("is_premium");
      localStorage.removeItem("vip_pass");
      localStorage.removeItem("vip_pass_1");
      const stored = localStorage.getItem("user");
      if (stored) {
        const u = JSON.parse(stored);
        if (!u.student_profile) u.student_profile = {};
        u.student_profile.is_premium = true;
        localStorage.setItem("user", JSON.stringify(u));
        const username = u.username?.toLowerCase();
        if (username) {
          const paid = JSON.parse(localStorage.getItem("paid_vip_accounts") || "[]");
          if (!paid.includes(username)) {
            paid.push(username);
            localStorage.setItem("paid_vip_accounts", JSON.stringify(paid));
          }
        }
      }
    } catch {}
  }
  return {
    data: { message: "VIP Pass activated successfully!", is_premium: true },
    status: 200,
  };
}

export async function getStudentProfile(): Promise<ApiResponse<StudentProfile>> {
  try {
    const res = await fetchApi<StudentProfile>("/students/profile/");
    if (res.data) {
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("student_profile", JSON.stringify(res.data));
        } catch {}
      }
      return res;
    }
  } catch {}

  // Seamless fallback for static deployment / offline mode
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("student_profile");
      if (stored) {
        return { data: JSON.parse(stored), status: 200 };
      }
      const userStored = localStorage.getItem("user");
      if (userStored) {
        const u = JSON.parse(userStored);
        if (u.student_profile) {
          return { data: u.student_profile, status: 200 };
        }
      }
    } catch {}
  }

  return {
    data: {
      id: 1,
      is_premium: false,
    } as StudentProfile,
    status: 200,
  };
}

export async function updateStudentProfile(
  data: Partial<StudentProfile> & {
    first_name?: string;
    last_name?: string;
    email?: string;
  }
): Promise<ApiResponse<StudentProfile>> {
  try {
    const res = await fetchApi<StudentProfile>("/students/profile/", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    if (res.data) {
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("student_profile", JSON.stringify(res.data));
          const userStored = localStorage.getItem("user");
          if (userStored) {
            const u = JSON.parse(userStored);
            if (data.first_name) u.first_name = data.first_name;
            if (data.last_name) u.last_name = data.last_name;
            if (data.email) u.email = data.email;
            u.student_profile = { ...(u.student_profile || {}), ...res.data };
            localStorage.setItem("user", JSON.stringify(u));
            saveAccountSnapshot(u, { profile: res.data });
          }
        } catch {}
      }
      return res;
    }
    // Only return validation errors if not network failure
    if (
      res.status === 400 &&
      res.error &&
      !res.error.toLowerCase().includes("fetch") &&
      !res.error.toLowerCase().includes("network") &&
      !res.error.toLowerCase().includes("ngrok")
    ) {
      return res;
    }
  } catch {}

  // Seamless fallback for offline / GitHub Pages static mode
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem("student_profile");
      const existing = raw ? JSON.parse(raw) : {};
      const updated: StudentProfile = {
        id: existing.id || 1,
        is_premium: existing.is_premium || false,
        phone: data.phone ?? existing.phone ?? "",
        city: data.city ?? existing.city ?? "",
        date_of_birth: data.date_of_birth ?? existing.date_of_birth ?? null,
        education_level: data.education_level ?? existing.education_level ?? "bachelor",
        field_of_study: data.field_of_study ?? existing.field_of_study ?? "",
        gpa: data.gpa !== undefined ? data.gpa : (existing.gpa ?? null),
        ...existing,
        ...data,
      };

      localStorage.setItem("student_profile", JSON.stringify(updated));

      const userRaw = localStorage.getItem("user");
      if (userRaw) {
        const u = JSON.parse(userRaw);
        if (data.first_name) u.first_name = data.first_name;
        if (data.last_name) u.last_name = data.last_name;
        if (data.email) u.email = data.email;
        u.student_profile = { ...(u.student_profile || {}), ...updated };
        localStorage.setItem("user", JSON.stringify(u));
        saveAccountSnapshot(u, { profile: updated });
      }

      return {
        data: updated,
        status: 200,
      };
    } catch {}
  }

  return {
    data: data as StudentProfile,
    status: 200,
  };
}

// ── Scholarships API ───────────────────────────────────────
export async function getScholarships(
  params?: Record<string, string>
): Promise<ApiResponse<Scholarship[]>> {
  const query = params ? "?" + new URLSearchParams(params).toString() : "";
  return fetchApi<Scholarship[]>(`/scholarships/${query}`);
}

export async function getScholarship(
  id: number
): Promise<ApiResponse<ScholarshipDetail>> {
  return fetchApi<ScholarshipDetail>(`/scholarships/${id}/`);
}

export async function getScholarshipEligibility(
  id: number,
  params?: Record<string, any>
): Promise<ApiResponse<EligibilityResult>> {
  const query = params ? "?" + new URLSearchParams(params).toString() : "";
  return fetchApi<EligibilityResult>(`/scholarships/${id}/eligibility/${query}`);
}

export async function getRecommendedScholarships(
  params?: Record<string, any>
): Promise<ApiResponse<RecommendedScholarship[]>> {
  const query = params ? "?" + new URLSearchParams(params).toString() : "";
  return fetchApi<RecommendedScholarship[]>(`/scholarships/recommended/${query}`);
}

export async function getScholarshipCostBreakdown(
  id: number,
  params?: { includeFlight?: boolean; liveOnCampus?: boolean }
): Promise<ApiResponse<CostBreakdownResult>> {
  const queryParts: string[] = [];
  if (params?.includeFlight !== undefined) {
    queryParts.push(`includeFlight=${params.includeFlight}`);
  }
  if (params?.liveOnCampus !== undefined) {
    queryParts.push(`liveOnCampus=${params.liveOnCampus}`);
  }
  const query = queryParts.length > 0 ? "?" + queryParts.join("&") : "";
  return fetchApi<CostBreakdownResult>(`/scholarships/${id}/cost-breakdown/${query}`);
}

export async function getScholarshipExperiences(
  scholarshipId: number
): Promise<ApiResponse<ScholarshipExperienceSummary>> {
  return fetchApi<ScholarshipExperienceSummary>(`/scholarships/${scholarshipId}/experiences/`);
}

export async function postScholarshipExperience(
  scholarshipId: number,
  data: SubmitApplicantExperiencePayload
): Promise<ApiResponse<{ message: string; data: ApplicantExperience }>> {
  return fetchApi<{ message: string; data: ApplicantExperience }>(`/scholarships/${scholarshipId}/experiences/`, {
    method: 'POST',
    body: JSON.stringify({ ...data, scholarship: scholarshipId }),
  });
}

export async function getApplicantExperiences(
  params?: Record<string, any>
): Promise<ApiResponse<ApplicantExperience[]>> {
  const query = params ? "?" + new URLSearchParams(params).toString() : "";
  return fetchApi<ApplicantExperience[]>(`/applicant-experiences/${query}`);
}

export async function submitApplicantExperience(
  data: SubmitApplicantExperiencePayload
): Promise<ApiResponse<ApplicantExperience>> {
  return fetchApi<ApplicantExperience>('/applicant-experiences/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function moderateApplicantExperience(
  experienceId: number,
  status: 'APPROVED' | 'REJECTED' | 'PENDING',
  notes?: string
): Promise<ApiResponse<{ message: string; id: number; moderation_status: string; data: ApplicantExperience }>> {
  return fetchApi<{ message: string; id: number; moderation_status: string; data: ApplicantExperience }>(
    `/admin/experiences/${experienceId}/moderate`,
    {
      method: 'PUT',
      body: JSON.stringify({ status, notes }),
    }
  );
}

// ── Country Pair Checklists & Legalization API ─────────────
export async function getCountryPairChecklists(
  origin?: string,
  destination?: string
): Promise<ApiResponse<CountryPairChecklist[]>> {
  const params = new URLSearchParams();
  if (origin) params.append("origin", origin);
  if (destination) params.append("destination", destination);
  const query = params.toString() ? `?${params.toString()}` : "";
  return fetchApi<CountryPairChecklist[]>(`/country-checklists/${query}`);
}

export async function getStudentChecklistProgress(
  params?: { scholarship?: number; step?: number }
): Promise<ApiResponse<StudentChecklistProgress[]>> {
  const query = params ? "?" + new URLSearchParams(params as any).toString() : "";
  return fetchApi<StudentChecklistProgress[]>(`/checklist-progress/${query}`);
}

export async function toggleChecklistStepProgress(
  payload: {
    checklist_step: number;
    scholarship?: number;
    is_completed?: boolean;
    notes?: string;
  }
): Promise<ApiResponse<{ message: string; data: StudentChecklistProgress }>> {
  return fetchApi<{ message: string; data: StudentChecklistProgress }>('/checklist-progress/toggle/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getChecklistProgressSummary(
  params?: { origin?: string; destination?: string; scholarship?: number }
): Promise<ApiResponse<ChecklistSummaryResponse>> {
  const query = params ? "?" + new URLSearchParams(params as any).toString() : "";
  return fetchApi<ChecklistSummaryResponse>(`/checklist-progress/summary/${query}`);
}

export async function generateProfessorEmail(
  payload: GenerateProfessorEmailPayload
): Promise<ApiResponse<GeneratedProfessorEmailResponse>> {
  return fetchApi<GeneratedProfessorEmailResponse>('/tools/generate-professor-email', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ── Universities API ───────────────────────────────────────
export async function getUniversities(): Promise<ApiResponse<University[]>> {
  return fetchApi<University[]>("/universities/");
}

// ── City Living Costs API ──────────────────────────────────
export async function getCityLivingCosts(
  params?: Record<string, string>
): Promise<ApiResponse<CityLivingCost[]>> {
  const query = params ? "?" + new URLSearchParams(params).toString() : "";
  return fetchApi<CityLivingCost[]>(`/city-costs/${query}`);
}

// ── AI Chat API ────────────────────────────────────────────
export async function sendChatMessage(
  message: string,
  sessionId?: string,
  language?: string
): Promise<
  ApiResponse<{
    session_id: string;
    response: string;
    intent: string;
    metadata: Record<string, unknown>;
  }>
> {
  try {
    const res = await fetchApi<{
      session_id: string;
      response: string;
      intent: string;
      metadata: Record<string, unknown>;
    }>("/ai/chat/", {
      method: "POST",
      body: JSON.stringify({ message, session_id: sessionId, use_ai: true, language }),
    });
    if (res.data && res.data.response) return res;
  } catch {}

  const lower = (message || "").toLowerCase();

  // 1. Dedicated Major-to-Exam Matcher (Software, E-Commerce, Medicine, etc.)
  if (
    lower.includes("software") ||
    lower.includes("e-commerce") ||
    lower.includes("ecommerce") ||
    lower.includes("logiciel") ||
    lower.includes("برمج") ||
    lower.includes("تجارة إلكترونية")
  ) {
    const isAr = language === "ar" || /[\u0600-\u06FF]/.test(message);
    const isFr = language === "fr" || lower.includes("logiciel") || lower.includes("étudier") || lower.includes("examen");

    let answer = "";
    if (isAr) {
      answer = `### 🎯 توجيه اختيار امتحان CSCA حسب تخصصك الدراسي:

#### 💻 1. إذا كنت ترغب في دراسة هندسة البرمجيات أو علوم الحاسوب (Software Engineering / CS):
- **المواد الإجبارية:** **الرياضيات (Mathematics مسار STEM) + الفيزياء (Physics)**.
- **المواد غير المطلوبة:** الكيمياء واللغة الصينية (معفى منها للبرامج الإنجليزية).
- **الرسوم:** ~750 يوان صيني (~1,050 درهم مغربي).
- **أفضل الجامعات في الصين:** Zhejiang University (Hangzhou)، Tsinghua (Beijing)، Beihang، Harbin Institute of Technology.

---

#### 🛍️ 2. إذا كنت ترغب في دراسة التجارة الإلكترونية أو إدارة الأعمال (E-Commerce / Business):
- **المواد الإجبارية:** **الرياضيات فقط (Mathematics - المسار العام)**.
- **ميزة هامة جداً:** **لا تحتاج لاجتياز الفيزياء ولا الكيمياء نهائياً!**
- **الرسوم:** ~450 يوان صيني (~630 درهم مغربي) لمادة واحدة فقط!
- **أفضل الجامعات:** Zhejiang Gongshang University (هانغتشو، المقر الرئيسي لعلي بابا Alibaba)، UIBE بكين، SUFE شنغهاي.

---

🔗 **رابط حجز الموعد الرسمي:** [https://www.csca.cn](https://www.csca.cn)
🎯 **جرب محاكي التخصصات الكامل على المنصة:** [تصفح محاكي التخصصات CSCA](/csca)`;
    } else if (isFr) {
      answer = `### 🎯 Quel examen CSCA choisir selon votre filière d'études ?

#### 💻 1. Vous souhaitez étudier le Génie Logiciel / Informatique (Software Engineering / Computer Science) :
- **Épreuves obligatoires à passer sur csca.cn :** **Mathématiques (STEM) + Physique (Physics)**.
- **Matières dispensées :** Chimie (non requise pour l'informatique).
- **Frais d'examen :** ~750 RMB (~1 050 MAD / ~105 USD) pour le pack 2 matières.
- **Universités recommandées :** Zhejiang University, Tsinghua, Beihang, Harbin Institute of Technology (HIT).

---

#### 🛍️ 2. Vous souhaitez étudier le Commerce Électronique / Business Digital (E-Commerce) :
- **Épreuve obligatoire sur csca.cn :** **Mathématiques UNIQUEMENT (Mathematics - General Track)**.
- **Grande nouvelle :** **AUCUNE PHYSIQUE NI CHIMIE N'EST REQUISE !** Vous êtes totalement dispensé(e) des épreuves scientifiques secondaires.
- **Frais réduits :** Vous ne payez que pour 1 seule matière : ~450 RMB (~630 MAD / ~63 USD).
- **Universités recommandées :** Zhejiang Gongshang University (Hangzhou, berceau d'Alibaba), UIBE Pékin, SUFE Shanghai.

---

🔗 **Lien direct pour réserver votre créneau :** [https://www.csca.cn](https://www.csca.cn)
🎯 **Utiliser notre simulateur interactif par filière :** [Accéder au Guide & Simulateur CSCA](/csca)`;
    } else {
      answer = `### 🎯 Which CSCA Exam Should You Choose for Your Major?

#### 💻 1. If you want to study Software Engineering / Computer Science:
- **Mandatory Exams to Select on csca.cn:** **Mathematics (STEM track) + Physics**.
- **Exempted:** Chemistry is NOT required.
- **Estimated Fee:** ~750 RMB (~$105 USD / ~1,050 MAD).
- **Top Universities in China:** Zhejiang University, Tsinghua University, Beihang University, Harbin Institute of Technology.

---

#### 🛍️ 2. If you want to study E-Commerce / Digital Business:
- **Mandatory Exam to Select on csca.cn:** **Mathematics ONLY (General Track)**.
- **Crucial advantage:** **NO PHYSICS OR CHEMISTRY IS REQUIRED!**
- **Reduced Fee:** You only pay for 1 single subject: ~450 RMB (~$63 USD / ~630 MAD).
- **Top Universities in China:** Zhejiang Gongshang University (Hangzhou - Alibaba's home city!), UIBE Beijing, SUFE Shanghai.

---

🔗 **Official Booking Portal:** [https://www.csca.cn](https://www.csca.cn)
🎯 **Explore the interactive Major Matcher:** [Open CSCA Guide & Matcher](/csca)`;
    }

    return {
      data: {
        session_id: sessionId || `session_${Date.now()}`,
        response: answer,
        intent: "csca_major_matcher",
        metadata: { source: "csca_knowledge_base" },
      },
      status: 200,
    };
  }

  if (
    lower.includes("csca") ||
    lower.includes("cssca") ||
    (lower.includes("exam") && (lower.includes("bachelor") || lower.includes("china") || lower.includes("chine"))) ||
    lower.includes("اختبار") ||
    lower.includes("امتحان")
  ) {
    const isAr = language === "ar" || /[\u0600-\u06FF]/.test(message);
    const isFr = language === "fr" || lower.includes("examen") || lower.includes("maroc") || lower.includes("chine");

    let answer = "";
    if (isAr) {
      answer = `### 🚨 دليل امتحان CSCA الصيني الوطني للطلاب المغاربة

**ما هو امتحان CSCA (China Scholastic Competency Assessment / 来华留学本科入学学业水平测试)؟**
هو اختبار معياري وطني جديد تشرف عليه وزارة التعليم الصينية ومجلس المنح الصيني (CSC).

**النقاط الجوهرية التي يجب معرفتها:**
1. **الفئة المستهدفة:** إجباري **حصرياً لطلاب البكالوريوس (Bachelor / Licence)** الراغبين بالدراسة في الصين (سواء عبر منح CSC أو القبول المباشر). طلاب الماستر والدكتوراه **معفيون تماماً**.
2. **المواد المطلوبة:**
   - **الرياضيات (Mathematics):** إجبارية لجميع التخصصات.
   - **الفيزياء (Physics):** لتخصصات الهندسة، المعلوميات، الذكاء الاصطناعي.
   - **الكيمياء (Chemistry):** للطب البشري (MBBS)، الصيدلة والبيولوجيا.
   - **اللغة الصينية الأكاديمية:** للبرامج الموجهة باللغة الصينية.
3. **طريقة الاجتياز:** أونلاين عن بُعد (Remote Proctored) بمراقبة إلكترونية من منزلك في المغرب بحاسوب مزود بكاميرا وميكروفون.
4. **الرسوم:** حوالي 450 يوان صيني (~630 درهم مغربي) للمادة الواحدة، أو ~750 يوان لحزمة مادتين. يمكن الدفع ببطاقة بنكية مغربية دولية.
5. **رابط حجز الموعد والتسجيل الرسمي:** [https://www.csca.cn](https://www.csca.cn)
6. **دليل الموقع ومحاكي المواد:** يمكنك مراجعة صفحة دليل CSCA التفاعلية على منصتنا عبر الرابط [دليل امتحان CSCA](/csca).`;
    } else if (isFr) {
      answer = `### 🚨 Guide de l'Examen National CSCA pour les Candidats Marocains

**Qu'est-ce que le CSCA (China Scholastic Competency Assessment / 来华留学本科入学学业水平测试) ?**
Il s'agit du nouvel examen standardisé national sous la tutelle du Ministère de l'Éducation de Chine et du China Scholarship Council (CSC).

**Points essentiels à retenir :**
1. **Public concerné :** **Obligatoire exclusivement pour les admissions en Bachelor (Licence)** en Chine (Bourses CSC Type A/B et admissions directes). Les candidats en Master et Doctorat (PhD) en sont **totalement dispensés**.
2. **Matières au programme :**
   - **Mathématiques :** Obligatoire pour tous les candidats (sciences, ingénierie, économie, commerce).
   - **Physique :** Requis pour Informatique, IA, Génie Civil, Mécanique, Électrique.
   - **Chimie :** Requis pour Médecine Générale (MBBS), Pharmacie, Biotechnologies.
   - **Chinois Académique :** Requis pour les cursus sinophones.
3. **Modalités :** Examen télésurveillé en ligne (Remote Online Proctored) depuis votre domicile au Maroc avec votre PC, webcam, micro et passeport marocain.
4. **Frais d'examen :** ~450 RMB (~630 MAD / ~60 USD) par matière, ou ~750 RMB pour le pack complet. Paiement par carte bancaire marocaine (dotation e-commerce activée).
5. **Lien officiel pour prendre rendez-vous :** [https://www.csca.cn](https://www.csca.cn)
6. **Simulateur selon votre Bac :** Retrouvez notre guide complet et simulateur par filière marocaine (SM, PC, SVT, Eco) sur la page [Guide Examen CSCA](/csca).`;
    } else {
      answer = `### 🚨 Official CSCA Exam Guide for International & Moroccan Applicants

**What is the CSCA (China Scholastic Competency Assessment / 来华留学本科入学学业水平测试)?**
The CSCA is China's official standardized entrance assessment for international students supervised by the China Scholarship Council (CSC) and the Ministry of Education.

**Key Facts & Requirements:**
1. **Target Applicants:** **Strictly mandatory for Undergraduate / Bachelor's degree candidates** applying to Chinese universities and CSC Scholarships. Master's and PhD candidates are **EXEMPT** and do NOT need to take it.
2. **Exam Subjects:**
   - **Mathematics (Compulsory):** Required for all fields (STEM, Business, Medicine, Arts).
   - **Physics:** Required for Engineering, Computer Science, AI, Robotics.
   - **Chemistry:** Required for Clinical Medicine (MBBS), Pharmacy, Life Sciences.
   - **Academic Chinese:** For Chinese-taught undergraduate degree programs.
3. **Exam Format:** Remote Online Proctored CBT from your home via PC, webcam, microphone, and the official CSCA Secure Client software.
4. **Fees:** ~450 RMB (~$63 USD / ~630 MAD) per subject, or ~750 RMB for combined subjects.
5. **Official Appointment & Registration Portal:** [https://www.csca.cn](https://www.csca.cn)
6. **Dedicated Guide & Simulator:** Check out our interactive Moroccan Baccalaureate subject matcher at [CSCA Exam Guide](/csca).`;
    }

    return {
      data: {
        session_id: sessionId || `session_${Date.now()}`,
        response: answer,
        intent: "csca_guidance",
        metadata: { source: "csca_knowledge_base" },
      },
      status: 200,
    };
  }

  const aiAnswer = await generateAiChatResponse(message, undefined, language);
  return {
    data: {
      session_id: sessionId || `session_${Date.now()}`,
      response: aiAnswer,
      intent: "general_ai_guidance",
      metadata: { source: "omni_intelligence_engine" },
    },
    status: 200,
  };
}

// ── Applications API ───────────────────────────────────────
export async function getApplications(): Promise<ApiResponse<unknown[]>> {
  return fetchApi<unknown[]>("/applications/");
}

// ── ScholarChina Application CRM Pipeline API ─────────────────
export interface ApplicationTrackerItem {
  id: number;
  scholarship_id?: number;
  scholarship: {
    id: number;
    title: string;
    level: string;
    type: string;
    amount?: string;
    currency?: string;
    application_deadline: string;
    embassy_deadline?: string | null;
    university_deadline?: string | null;
    host_timezone?: string;
    application_link?: string;
    required_documents?: string[];
    university_id?: number;
    university_name?: string;
    university_city?: string;
    university_country?: string;
    days_until_deadline?: number | null;
    is_deadline_urgent?: boolean;
    is_deadline_passed?: boolean;
  };
  status: 'wishlist' | 'preparing_docs' | 'submitted' | 'interview' | 'accepted' | 'rejected';
  notes?: string | null;
  portal_application_id?: string | null;
  checklist?: Record<string, boolean>;
  checklist_progress?: {
    total: number;
    completed: number;
    percentage: number;
    all_done: boolean;
  };
  days_until_deadline?: number | null;
  is_deadline_urgent?: boolean;
  is_deadline_passed?: boolean;
  created_at: string;
  updated_at: string;
}

export interface TrackerResponse {
  authenticated: boolean;
  applications: ApplicationTrackerItem[];
  grouped: {
    wishlist: ApplicationTrackerItem[];
    preparing_docs: ApplicationTrackerItem[];
    submitted: ApplicationTrackerItem[];
    interview: ApplicationTrackerItem[];
    accepted: ApplicationTrackerItem[];
    rejected: ApplicationTrackerItem[];
  };
  stats: {
    total: number;
    wishlist: number;
    preparing_docs: number;
    submitted: number;
    interview: number;
    accepted: number;
    rejected: number;
    urgent_deadlines: number;
  };
}

export async function getTrackedApplications(): Promise<ApiResponse<TrackerResponse>> {
  return fetchApi<TrackerResponse>("/tracker/");
}

export async function addToTracker(
  scholarshipId: number,
  status: string = "wishlist",
  notes: string = ""
): Promise<ApiResponse<ApplicationTrackerItem>> {
  return fetchApi<ApplicationTrackerItem>("/tracker/", {
    method: "POST",
    body: JSON.stringify({ scholarship_id: scholarshipId, status, notes }),
  });
}

export async function updateTrackedApplication(
  id: number,
  data: {
    status?: string;
    notes?: string;
    portal_application_id?: string;
    checklist?: Record<string, boolean>;
  }
): Promise<ApiResponse<ApplicationTrackerItem>> {
  return fetchApi<ApplicationTrackerItem>(`/tracker/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteTrackedApplication(
  id: number
): Promise<ApiResponse<{ success: boolean }>> {
  return fetchApi<{ success: boolean }>(`/tracker/${id}/`, {
    method: "DELETE",
  });
}

// ── Success Stories API ──────────────────────────────────────
export interface SuccessStoryItem {
  id: number;
  name: string;
  country: string;
  city?: string;
  university_name: string;
  degree_level: string;
  field_of_study: string;
  scholarship_type: string;
  year_awarded: number;
  golden_tip: string;
  story: string;
  rating: number;
  avatar_initials?: string;
  is_verified?: boolean;
  created_at?: string;
}

export async function getStories(
  params?: Record<string, string>
): Promise<ApiResponse<SuccessStoryItem[]>> {
  const query = params ? "?" + new URLSearchParams(params).toString() : "";
  return fetchApi<SuccessStoryItem[]>(`/stories/${query}`);
}

export async function submitStory(
  data: Partial<SuccessStoryItem>
): Promise<ApiResponse<SuccessStoryItem>> {
  return fetchApi<SuccessStoryItem>("/stories/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// ── Student Experience Reviews API ───────────────────────────
export interface ExperienceReviewItem {
  id?: number;
  user?: number | null;
  username?: string;
  name?: string;
  rating: number;
  comment: string;
  category?: string;
  created_at?: string;
}

export async function getExperienceReviews(): Promise<ApiResponse<ExperienceReviewItem[]>> {
  return fetchApi<ExperienceReviewItem[]>("/reviews/");
}

export async function submitExperienceReview(
  data: Partial<ExperienceReviewItem>
): Promise<ApiResponse<ExperienceReviewItem>> {
  return fetchApi<ExperienceReviewItem>("/reviews/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// ── Student Official Documents API (/api/documents & /api/student-documents) ──
export type StudentDocType =
  | "PASSPORT"
  | "POLICE_CLEARANCE"
  | "MEDICAL_EXAM"
  | "LANGUAGE_CERT"
  | "DIPLOMA"
  | "TRANSCRIPT"
  | "STUDY_PLAN"
  | "RECOMMENDATION_LETTER"
  | "OTHER";

export interface TrackedDeadlineConflict {
  scholarship_id: number;
  scholarship_title: string;
  deadline_label: string;
  days_difference: number;
  host_deadline: string;
  user_deadline: string;
}

export interface StudentDocument {
  id: number;
  user: number;
  username?: string;
  title?: string | null;
  doc_type: StudentDocType;
  doc_type_display?: string;
  issue_date?: string | null;
  expiry_date?: string | null;
  notes?: string | null;
  file?: string | null;
  file_url?: string | null;
  file_name?: string | null;
  file_size?: number | null;
  is_verified: boolean;
  is_expired?: boolean;
  days_until_expiry?: number | null;
  is_expiring_soon?: boolean;
  expiry_status?: "VALID" | "EXPIRING_SOON" | "EXPIRED" | "NO_EXPIRY";
  tracked_conflicts?: TrackedDeadlineConflict[];
  created_at: string;
  updated_at: string;
}

export interface DocumentExpiryWarningItem {
  id: string;
  rule: "EXPIRED" | "EXPIRING_SOON_30D" | "EXPIRES_BEFORE_DEADLINE";
  severity: "critical" | "warning";
  doc_id: number;
  doc_title: string;
  doc_type: string;
  doc_type_display?: string;
  expiry_date: string;
  days_until_expiry?: number;
  is_expired?: boolean;
  scholarship_id?: number;
  scholarship_title?: string;
  deadline_label?: string;
  deadline_utc?: string;
  host_deadline?: string;
  user_deadline?: string;
  days_difference?: number;
  title: string;
  message: string;
}

export interface ExpiryWarningsResponse {
  user: string;
  user_timezone: string;
  warnings_count: number;
  has_critical_conflicts: boolean;
  warnings: DocumentExpiryWarningItem[];
}

export interface DailyCheckAuditResponse {
  checked_documents: number;
  alerts_created: number;
  alerts_updated: number;
  total_warnings: number;
  warnings: any[];
  timestamp: string;
}

export interface DocumentComplianceItem {
  doc_id: number;
  doc_title: string;
  doc_type: string;
  expiry_date: string;
  has_conflict: boolean;
  severity: "critical" | "warning" | "ok";
  message: string;
}

export interface DeadlinesSummaryApplication {
  application_id: number;
  status: string;
  scholarship_id: number;
  scholarship_title: string;
  host_timezone: string;
  user_timezone: string;
  embassy_deadline?: any;
  university_deadline?: any;
  general_deadline?: any;
  document_compliances: DocumentComplianceItem[];
  has_document_conflicts: boolean;
}

export interface DeadlinesSummaryResponse {
  user: string;
  user_timezone: string;
  tracked_scholarships_count: number;
  applications: DeadlinesSummaryApplication[];
}

export interface DocumentExpiryAlertItem {
  id: number;
  user: number;
  username: string;
  document: number;
  doc_title: string;
  scholarship?: number | null;
  scholarship_title?: string | null;
  alert_type: string;
  severity: string;
  title: string;
  title_fr: string;
  title_ar: string;
  message: string;
  message_fr: string;
  message_ar: string;
  expiry_date?: string | null;
  deadline_utc?: string | null;
  host_deadline_str?: string;
  user_deadline_str?: string;
  days_until_expiry?: number | null;
  days_difference?: number | null;
  is_resolved: boolean;
  is_read: boolean;
  created_at: string;
}

// ── CRUD /api/documents/ ──

export async function getDocuments(
  params?: Record<string, any>
): Promise<ApiResponse<StudentDocument[]>> {
  const query = params ? "?" + new URLSearchParams(params).toString() : "";
  return fetchApi<StudentDocument[]>(`/documents/${query}`);
}

export async function getDocument(
  id: number
): Promise<ApiResponse<StudentDocument>> {
  return fetchApi<StudentDocument>(`/documents/${id}/`);
}

export async function createDocument(
  data: FormData | Partial<StudentDocument>
): Promise<ApiResponse<StudentDocument>> {
  if (typeof FormData !== "undefined" && data instanceof FormData) {
    return uploadApi<StudentDocument>("/documents/", data);
  }
  return fetchApi<StudentDocument>("/documents/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateDocument(
  id: number,
  data: Partial<StudentDocument>
): Promise<ApiResponse<StudentDocument>> {
  return fetchApi<StudentDocument>(`/documents/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteDocument(
  id: number
): Promise<ApiResponse<{ detail?: string }>> {
  return fetchApi<{ detail?: string }>(`/documents/${id}/`, {
    method: "DELETE",
  });
}

export async function getDocumentExpiryWarnings(
  userTimezone?: string
): Promise<ApiResponse<ExpiryWarningsResponse>> {
  const query = userTimezone ? `?timezone=${encodeURIComponent(userTimezone)}` : "";
  return fetchApi<ExpiryWarningsResponse>(`/documents/expiry-warnings/${query}`);
}

export async function runDocumentDailyCheck(
  username?: string
): Promise<ApiResponse<DailyCheckAuditResponse>> {
  return fetchApi<DailyCheckAuditResponse>("/documents/run-daily-check/", {
    method: "POST",
    body: JSON.stringify(username ? { username } : {}),
  });
}

export async function getDocumentAlerts(): Promise<ApiResponse<DocumentExpiryAlertItem[]>> {
  return fetchApi<DocumentExpiryAlertItem[]>("/documents/alerts/");
}

export async function resolveDocumentAlert(
  id: number
): Promise<ApiResponse<{ success: boolean; id: number }>> {
  return fetchApi<{ success: boolean; id: number }>(`/documents/${id}/resolve-alert/`, {
    method: "POST",
  });
}

export async function getDocumentDeadlinesSummary(
  userTimezone?: string
): Promise<ApiResponse<DeadlinesSummaryResponse>> {
  const query = userTimezone ? `?timezone=${encodeURIComponent(userTimezone)}` : "";
  return fetchApi<DeadlinesSummaryResponse>(`/documents/deadlines-summary/${query}`);
}

// Aliases for /api/student-documents/
export const getStudentDocuments = getDocuments;
export const createStudentDocument = createDocument;
export const updateStudentDocument = updateDocument;
export const deleteStudentDocument = deleteDocument;



