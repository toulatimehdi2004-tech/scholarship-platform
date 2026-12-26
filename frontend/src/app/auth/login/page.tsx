"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { loginUser, setToken } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import {
  getAllAccounts,
  upsertAccount,
  setActiveSession,
  homeRouteFor,
} from "@/lib/scPlatformStore";
import { getOrCreateStudentId, getSavedQuizResult } from "@/lib/studentId";

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang } = useLang();
  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";

  const nextParam = searchParams.get("next") || "";
  const msgParam = searchParams.get("msg") || "";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const queueStudentQuizIfNeeded = (emailAddr: string, quizDone?: boolean) => {
    try {
      if (!quizDone && !getSavedQuizResult(emailAddr)) {
        sessionStorage.setItem("sc_trigger_quiz", "1");
      }
    } catch {}
  };

  const finishSignIn = (emailKey: string) => {
    const all = getAllAccounts();
    const acc = all[emailKey.toLowerCase()];
    if (acc) {
      setActiveSession(acc);
      if (acc.role === "student") {
        queueStudentQuizIfNeeded(acc.email, acc.quizDone);
      }
      if (nextParam && acc.role === "student") {
        router.push(nextParam);
      } else {
        router.push(homeRouteFor(acc));
      }
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const cleanId = identifier.trim();
    const lowerId = cleanId.toLowerCase();

    // 1. Built-in Team Console account (exact match to zip: team@scholarchina.com / ScholarTeam2027)
    if (lowerId === "team@scholarchina.com" && password === "ScholarTeam2027") {
      const teamAcc = upsertAccount({
        email: "team@scholarchina.com",
        name: "ScholarChina Team",
        role: "admin",
        verified: true,
      });
      setActiveSession(teamAcc);
      setLoading(false);
      router.push("/admin");
      return;
    }

    // 2. Check local registered v17 accounts (Student / Provider / University)
    try {
      const pwMap = JSON.parse(localStorage.getItem("sc_v17_pw") || "{}") as Record<string, string>;
      const all = getAllAccounts();
      if (all[lowerId] && pwMap[lowerId] && pwMap[lowerId] === password) {
        setLoading(false);
        finishSignIn(lowerId);
        return;
      }
    } catch {}

    // 3. Authenticate against Django API backend
    const res = await loginUser({ username: cleanId, password });
    if (res.data) {
      setToken(res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      const userEmail = (res.data.user.email || `${res.data.user.username}@scholarchina.local`).toLowerCase();
      const displayName =
        [res.data.user.first_name, res.data.user.last_name].filter(Boolean).join(" ").trim() ||
        res.data.user.username;
      const existing = getAllAccounts()[userEmail];
      const acc = upsertAccount({
        email: userEmail,
        name: displayName,
        role: existing?.role || (res.data.user.is_staff ? "admin" : "student"),
        plan:
          existing?.plan ??
          (res.data.user.student_profile?.is_premium ? "student" : null),
        planUntil:
          existing?.planUntil ??
          (res.data.user.student_profile?.is_premium
            ? new Date(Date.now() + 365 * 86400000).toISOString()
            : null),
        studentId: existing?.studentId || getOrCreateStudentId(userEmail),
      });
      setActiveSession(acc);
      if (acc.role === "student") {
        queueStudentQuizIfNeeded(acc.email, acc.quizDone);
      }
      setLoading(false);
      if (nextParam && acc.role === "student") {
        router.push(nextParam);
      } else {
        router.push(homeRouteFor(acc));
      }
      return;
    }

    setError(
      l === "ar"
        ? "البريد الإلكتروني أو كلمة المرور غير صحيحة."
        : l === "fr"
        ? "E-mail ou mot de passe incorrect."
        : "Incorrect email/username or password."
    );
    setLoading(false);
  };

  const quickDemoLogin = (role: "student" | "premium" | "provider" | "university" | "admin") => {
    if (role === "admin") {
      const acc = upsertAccount({
        email: "team@scholarchina.com",
        name: "ScholarChina Team",
        role: "admin",
        verified: true,
      });
      setActiveSession(acc);
      router.push("/admin");
      return;
    }
    if (role === "provider") {
      const acc = upsertAccount({
        email: "partner@rabat-translate.ma",
        name: "Karim Bennani",
        org: "Atlas Sworn Translation Office",
        category: "translation",
        role: "provider",
        verified: true,
      });
      setActiveSession(acc);
      router.push("/provider-portal");
      return;
    }
    if (role === "university") {
      const acc = upsertAccount({
        email: "admissions@zju.edu.cn",
        name: "Dr. Lin Mei",
        org: "Zhejiang University",
        uniId: 56,
        jobTitle: "International Admissions Officer",
        role: "university",
        verified: true,
      });
      setActiveSession(acc);
      router.push("/university-portal");
      return;
    }
    const isPrem = role === "premium";
    const email = isPrem ? "premium.student@scholarchina.com" : "student@scholarchina.com";
    const acc = upsertAccount({
      email,
      name: isPrem ? "Mehdi Toulati" : "Yassine El Amrani",
      phone: "+212 661 234 567",
      role: "student",
      plan: isPrem ? "premium" : "student",
      planUntil: new Date(Date.now() + 365 * 86400000).toISOString(),
      studentId: getOrCreateStudentId(email),
    });
    setActiveSession(acc);
    queueStudentQuizIfNeeded(acc.email, acc.quizDone);
    router.push(nextParam || "/student-portal");
  };

  return (
    <div
      className="relative z-10 min-h-screen bg-[#0a0c12] text-[#f0f2f7] flex flex-col justify-between px-4 py-8"
      dir={l === "ar" ? "rtl" : "ltr"}
    >
      {/* Top Minimal Brand Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 text-white font-bold text-lg">
          <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6d5ef0] to-blue-500 flex items-center justify-center text-xs font-black">
            SC
          </span>
          <span>ScholarChina</span>
        </Link>
        <Link
          href={`/auth/register${nextParam ? `?next=${encodeURIComponent(nextParam)}` : ""}`}
          className="px-3.5 py-1.5 rounded-lg bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold transition-colors"
        >
          {l === "ar" ? "إنشاء حساب" : l === "fr" ? "S'inscrire" : "Sign up"}
        </Link>
      </div>

      {/* Login Card */}
      <div className="my-auto py-8 w-full">
        <div className="max-w-md mx-auto rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 sm:p-8 shadow-2xl">
          <h1 className="text-2xl font-bold text-white text-center mb-1">
            {l === "ar"
              ? "تسجيل الدخول"
              : l === "fr"
              ? "Connexion à ScholarChina"
              : "Log in to ScholarChina"}
          </h1>
          <p className="text-xs text-[#949cb0] text-center mb-6">
            {l === "ar"
              ? "ادخل إلى لوحة الطالب أو مقدم الخدمة أو الجامعة أو الإدارة"
              : l === "fr"
              ? "Accédez à votre espace étudiant, partenaire, université ou équipe"
              : "Access your student, partner, university, or team workspace"}
          </p>

          {msgParam && (
            <div className="mb-4 p-3 rounded-xl bg-[#6d5ef0]/15 border border-[#6d5ef0]/35 text-[#b4abff] text-xs">
              Please log in to continue.
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#cfd5e6] mb-1.5">
                {l === "ar" ? "البريد الإلكتروني أو اسم المستخدم" : l === "fr" ? "E-mail ou identifiant" : "Email or Username"}
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com"
                autoCapitalize="none"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm text-white outline-none focus:border-[#6d5ef0]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#cfd5e6]">
                  {l === "ar" ? "كلمة المرور" : l === "fr" ? "Mot de passe" : "Password"}
                </label>
                <Link href="/auth/forgot-password" className="text-xs text-[#b4abff] hover:underline">
                  {l === "ar" ? "نسيت كلمة المرور؟" : l === "fr" ? "Mot de passe oublié ?" : "Forgot password?"}
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm text-white outline-none focus:border-[#6d5ef0]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#949cb0] hover:text-white cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>
                {loading
                  ? l === "ar"
                    ? "جاري الدخول..."
                    : "Signing in..."
                  : l === "ar"
                  ? "تسجيل الدخول"
                  : l === "fr"
                  ? "Se connecter"
                  : "Log in"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* 1-Click Workspace Quick Switcher (for testing all 4 zip roles easily) */}
          <div className="mt-6 pt-5 border-t border-[#1d2230]">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#949cb0] mb-2.5">
              Quick Demo Workspaces (1-Click)
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => quickDemoLogin("premium")}
                className="p-2 rounded-lg bg-[#171b27] hover:bg-[#6d5ef0]/20 border border-[#2a3142] hover:border-[#6d5ef0] text-start font-semibold text-white cursor-pointer"
              >
                ⭐ Student (Premium)
              </button>
              <button
                type="button"
                onClick={() => quickDemoLogin("student")}
                className="p-2 rounded-lg bg-[#171b27] hover:bg-[#6d5ef0]/20 border border-[#2a3142] hover:border-[#6d5ef0] text-start font-semibold text-white cursor-pointer"
              >
                🎓 Student ($99 Plan)
              </button>
              <button
                type="button"
                onClick={() => quickDemoLogin("provider")}
                className="p-2 rounded-lg bg-[#171b27] hover:bg-blue-500/20 border border-[#2a3142] hover:border-blue-400 text-start font-semibold text-blue-200 cursor-pointer"
              >
                🤝 Partner Portal
              </button>
              <button
                type="button"
                onClick={() => quickDemoLogin("university")}
                className="p-2 rounded-lg bg-[#171b27] hover:bg-emerald-500/20 border border-[#2a3142] hover:border-emerald-400 text-start font-semibold text-emerald-200 cursor-pointer"
              >
                🏛️ University Portal
              </button>
              <button
                type="button"
                onClick={() => quickDemoLogin("admin")}
                className="col-span-2 p-2 rounded-lg bg-[#171b27] hover:bg-amber-500/20 border border-[#2a3142] hover:border-amber-400 text-center font-semibold text-amber-200 cursor-pointer"
              >
                🛡️ Team Console (team@scholarchina.com)
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-[#949cb0] mt-5">
            {l === "ar" ? "ليس لديك حساب؟ " : l === "fr" ? "Pas encore de compte ? " : "Don't have an account? "}
            <Link
              href={`/auth/register${nextParam ? `?next=${encodeURIComponent(nextParam)}` : ""}`}
              className="text-[#b4abff] hover:underline font-semibold"
            >
              {l === "ar" ? "أنشئ حساباً" : l === "fr" ? "Créer un compte" : "Sign up"}
            </Link>
          </p>
        </div>
      </div>

      <div className="text-center text-xs text-[#949cb0]">© 2026 ScholarChina</div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="relative z-10 min-h-screen bg-[#0a0c12]" />}>
      <LoginInner />
    </Suspense>
  );
}
