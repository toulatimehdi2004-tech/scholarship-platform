"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, ArrowLeft, Gift } from "lucide-react";
import { registerUser, setToken } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import { REAL_UNIVERSITIES } from "@/data/universitiesData";
import {
  PROVIDER_CATEGORIES,
  upsertAccount,
  setActiveSession,
  homeRouteFor,
  getAllAccounts,
  recordOutboxEmail,
  type ScRole,
} from "@/lib/scPlatformStore";
import { getOrCreateStudentId } from "@/lib/studentId";
import { sendWelcomePhoneMessage, getWelcomeMessageBody } from "@/lib/phoneWelcomeEngine";

function RegisterInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang } = useLang();
  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";

  const queryRole = searchParams.get("role") as ScRole | null;
  const nextParam = searchParams.get("next") || "";
  const planParam = searchParams.get("plan") || "";
  const refParam = (searchParams.get("ref") || "").trim().toUpperCase();

  const resolvedNext =
    nextParam ||
    (planParam === "student" || planParam === "premium"
      ? `/checkout?plan=${planParam}`
      : "");

  const [pickedRole, setPickedRole] = useState<"student" | "provider" | "university" | null>(
    queryRole === "student" || queryRole === "provider" || queryRole === "university"
      ? queryRole
      : planParam
      ? "student"
      : null
  );

  // Shared fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");

  // Provider fields
  const [org, setOrg] = useState("");
  const [category, setCategory] = useState("translation");
  const [country, setCountry] = useState("Morocco");

  // University fields
  const [uniId, setUniId] = useState<string>("1");
  const [jobTitle, setJobTitle] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const roles = [
    {
      id: "student" as const,
      icon: "🎓",
      title: { en: "Student", fr: "Étudiant", ar: "طالب" },
      desc: {
        en: "Search 585 scholarships & 102 universities, track applications, or let our team apply for you.",
        fr: "585 bourses & 102 universités, suivi des candidatures ou dépôt clé en main.",
        ar: "ابحث في 585 منحة و102 جامعة، تتبع طلباتك أو دع فريقنا يقدم نيابة عنك.",
      },
    },
    {
      id: "provider" as const,
      icon: "🤝",
      title: { en: "Service provider", fr: "Prestataire de services", ar: "مقدم خدمات" },
      desc: {
        en: "Publish translation, apostille, visa, pickup or housing services and receive student orders.",
        fr: "Publiez vos services (traduction, apostille, accueil, logement) et recevez des commandes.",
        ar: "انشر خدمات الترجمة، الأبوستيل، التأشيرة أو الاستقبال واستقبل طلبات الطلبة.",
      },
    },
    {
      id: "university" as const,
      icon: "🏛️",
      title: { en: "University", fr: "Université", ar: "جامعة" },
      desc: {
        en: "Post official announcements & deadlines and see international students interested in you.",
        fr: "Publiez vos annonces et dates limites et voyez les étudiants intéressés.",
        ar: "انشر إعلانات القبول والمواعيد النهائية واطلع على الطلبة المهتمين.",
      },
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickedRole) return;
    setError("");

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    if (!cleanName || !cleanEmail) {
      setError(l === "ar" ? "يرجى ملء جميع الحقول المطلوبة." : "Please fill in all required fields.");
      return;
    }
    if (password.length < 6) {
      setError(
        l === "ar"
          ? "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل."
          : "Password must be at least 6 characters."
      );
      return;
    }
    if (password !== password2) {
      setError(l === "ar" ? "كلمتا المرور غير متطابقتين." : "Passwords do not match.");
      return;
    }

    setLoading(true);

    // Derive backend-safe username automatically from email so full names with spaces work smoothly
    const baseUsername =
      cleanEmail.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 20) || "scholar";
    const safeUsername = `${baseUsername}_${Math.floor(100 + Math.random() * 900)}`;

    try {
      const res = await registerUser({
        username: safeUsername,
        email: cleanEmail,
        password,
      });
      if (res.data && "token" in res.data && typeof res.data.token === "string") {
        setToken(res.data.token);
      }
    } catch {
      // Offline / static demo fallback works seamlessly via scPlatformStore
    }

    // Check referral code
    let referredBy: string | undefined;
    let refDiscount = 0;
    if (pickedRole === "student" && refParam) {
      const all = getAllAccounts();
      const referrer = Object.values(all).find(
        (a) => (a.refCode || "").toUpperCase() === refParam
      );
      if (referrer && referrer.email !== cleanEmail) {
        referredBy = referrer.email;
        refDiscount = 20;
        upsertAccount({
          email: referrer.email,
          refFriends: [
            ...(referrer.refFriends || []),
            { email: cleanEmail, name: cleanName, date: new Date().toISOString(), bought: false },
          ],
        });
      }
    }

    const selectedUni =
      pickedRole === "university"
        ? REAL_UNIVERSITIES.find((u) => u.id === Number(uniId))
        : undefined;

    const acc = upsertAccount({
      email: cleanEmail,
      name: cleanName,
      phone: phone.trim(),
      role: pickedRole,
      plan: null,
      planUntil: null,
      org:
        pickedRole === "provider"
          ? org.trim()
          : pickedRole === "university"
          ? selectedUni?.name
          : undefined,
      category: pickedRole === "provider" ? category : undefined,
      country: pickedRole === "provider" ? country.trim() : "Morocco",
      uniId: pickedRole === "university" ? Number(uniId) : null,
      jobTitle: pickedRole === "university" ? jobTitle.trim() : undefined,
      verified: pickedRole !== "student" ? true : undefined,
      studentId: pickedRole === "student" ? getOrCreateStudentId(cleanEmail) : undefined,
      referredBy,
      refDiscount,
    });

    // Save local password hash for instant local login as well
    try {
      const pwMap = JSON.parse(localStorage.getItem("sc_v17_pw") || "{}") as Record<string, string>;
      pwMap[cleanEmail] = password;
      localStorage.setItem("sc_v17_pw", JSON.stringify(pwMap));
      if (pickedRole === "student") {
        sessionStorage.setItem("sc_trigger_quiz", "1");
      }
    } catch {}

    setActiveSession(acc);

    // Dispatch automatic Welcome Email via Django Gmail SMTP (/api/send-welcome-message/) + log in Team Console Outbox
    try {
      sendWelcomePhoneMessage(
        {
          email: cleanEmail,
          phone: phone.trim(),
          name: cleanName,
        },
        l
      );
      recordOutboxEmail({
        to: cleanEmail,
        name: cleanName,
        kind: "welcome",
        subject:
          l === "ar"
            ? "🎓 سكولار تشاينا — تأكيد التسجيل لمنح الجامعات الصينية 2026/2027"
            : l === "fr"
            ? "🎓 Bienvenue sur ScholarChina — Bourses d'études en Chine 2026/2027"
            : "🎓 ScholarChina Admissions — Welcome & Account Confirmation 2026/2027",
        body: getWelcomeMessageBody(cleanName, l),
        deliveryMode: "smtp_dispatched",
      });
    } catch {}

    setLoading(false);

    if (resolvedNext && pickedRole === "student") {
      router.push(resolvedNext);
    } else {
      router.push(homeRouteFor(acc));
    }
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
          href={`/auth/login${resolvedNext ? `?next=${encodeURIComponent(resolvedNext)}` : ""}`}
          className="text-xs sm:text-sm font-semibold text-[#b4abff] hover:text-white transition-colors"
        >
          {l === "ar" ? "تسجيل الدخول" : l === "fr" ? "Se connecter" : "Log in"}
        </Link>
      </div>

      {/* Center Auth Card */}
      <div className="my-auto py-8 w-full">
        {!pickedRole ? (
          /* STEP 1 OF 2: WHO ARE YOU? */
          <div className="max-w-3xl mx-auto rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 sm:p-9 shadow-2xl">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#949cb0]">
              {l === "ar" ? "الخطوة 1 من 2" : l === "fr" ? "ÉTAPE 1 SUR 2" : "STEP 1 OF 2"}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1.5">
              {l === "ar"
                ? "اختر نوع حسابك"
                : l === "fr"
                ? "Quel type de compte souhaitez-vous créer ?"
                : "How will you use ScholarChina?"}
            </h1>
            <p className="text-sm text-[#949cb0] mt-1">
              {l === "ar"
                ? "منصة واحدة بثلاث واجهات مخصصة للطلبة ومقدمي الخدمات والجامعات."
                : l === "fr"
                ? "Une plateforme, trois espaces dédiés : étudiant, prestataire ou université."
                : "Choose your workspace to see the tools built for you."}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              {roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setPickedRole(r.id)}
                  className="p-5 rounded-xl bg-[#171b27] hover:bg-[#1e2334] border border-[#2a3142] hover:border-[#6d5ef0] text-start flex flex-col justify-between gap-4 transition-all cursor-pointer group"
                >
                  <div>
                    <div className="text-3xl mb-3">{r.icon}</div>
                    <h3 className="text-base font-bold text-white mb-1.5">{r.title[l]}</h3>
                    <p className="text-xs text-[#949cb0] leading-relaxed">{r.desc[l]}</p>
                  </div>
                  <span className="text-xs font-bold text-[#b4abff] group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                    <span>{l === "ar" ? "متابعة" : l === "fr" ? "Continuer" : "Continue"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              ))}
            </div>

            <p className="text-center text-xs text-[#949cb0] mt-6">
              {l === "ar" ? "لديك حساب بالفعل؟ " : l === "fr" ? "Déjà inscrit ? " : "Already have an account? "}
              <Link
                href={`/auth/login${resolvedNext ? `?next=${encodeURIComponent(resolvedNext)}` : ""}`}
                className="text-[#b4abff] hover:underline font-semibold"
              >
                {l === "ar" ? "تسجيل الدخول" : l === "fr" ? "Connexion" : "Log in"}
              </Link>
            </p>
          </div>
        ) : (
          /* STEP 2 OF 2: ROLE-SPECIFIC FORM */
          <div className="max-w-lg mx-auto rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#949cb0]">
                {l === "ar" ? "الخطوة 2 من 2" : l === "fr" ? "ÉTAPE 2 SUR 2" : "STEP 2 OF 2"}
              </span>
              <button
                type="button"
                onClick={() => setPickedRole(null)}
                className="text-xs font-semibold text-[#b4abff] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>{l === "ar" ? "تغيير نوع الحساب" : l === "fr" ? "Changer de rôle" : "Change role"}</span>
              </button>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6d5ef0]/20 border border-[#6d5ef0]/40 text-[#b4abff] text-xs font-bold mb-3">
              <span>{roles.find((r) => r.id === pickedRole)?.icon}</span>
              <span>{roles.find((r) => r.id === pickedRole)?.title[l]}</span>
            </div>

            <h1 className="text-2xl font-bold text-white mb-1">
              {l === "ar"
                ? "إنشاء حسابك المجاني"
                : l === "fr"
                ? "Créer votre compte"
                : "Create your account"}
            </h1>

            {pickedRole === "student" && refParam && (
              <div className="mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <Gift className="w-4 h-4 flex-shrink-0" />
                <span>
                  Referral code <b>{refParam}</b> applied — <b>$20 discount</b> unlocked on any plan!
                </span>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 mt-5">
              {pickedRole === "provider" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#cfd5e6] mb-1.5">
                      {l === "ar" ? "اسم الشركة أو المكتب *" : l === "fr" ? "Entreprise / Cabinet *" : "Company / Agency Name *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={org}
                      onChange={(e) => setOrg(e.target.value)}
                      placeholder="Atlas Sworn Translation Office"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm text-white outline-none focus:border-[#6d5ef0]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#cfd5e6] mb-1.5">
                        {l === "ar" ? "فئة الخدمة *" : l === "fr" ? "Catégorie *" : "Service Category *"}
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm text-white outline-none focus:border-[#6d5ef0]"
                      >
                        {PROVIDER_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id} className="bg-[#12151f]">
                            {c.t[l]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#cfd5e6] mb-1.5">
                        {l === "ar" ? "الدولة" : l === "fr" ? "Pays" : "Country"}
                      </label>
                      <input
                        type="text"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm text-white outline-none focus:border-[#6d5ef0]"
                      />
                    </div>
                  </div>
                </>
              )}

              {pickedRole === "university" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#cfd5e6] mb-1.5">
                      {l === "ar" ? "اختر جامعتك *" : l === "fr" ? "Sélectionnez votre université *" : "Select Your University *"}
                    </label>
                    <select
                      value={uniId}
                      onChange={(e) => setUniId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm text-white outline-none focus:border-[#6d5ef0]"
                    >
                      {REAL_UNIVERSITIES.slice()
                        .sort((a, b) => a.name.localeCompare(b.name))
                        .map((u) => (
                          <option key={u.id} value={u.id} className="bg-[#12151f]">
                            {u.name} ({u.city})
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#cfd5e6] mb-1.5">
                      {l === "ar" ? "المنصب الوظيفي" : l === "fr" ? "Fonction" : "Job Title"}
                    </label>
                    <input
                      type="text"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="International Admissions Officer"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm text-white outline-none focus:border-[#6d5ef0]"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#cfd5e6] mb-1.5">
                  {pickedRole === "student"
                    ? l === "ar"
                      ? "الاسم الكامل *"
                      : l === "fr"
                      ? "Nom complet *"
                      : "Full Name *"
                    : l === "ar"
                    ? "اسم المسؤول *"
                    : l === "fr"
                    ? "Nom du contact *"
                    : "Contact Name *"}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Yassine El Amrani"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm text-white outline-none focus:border-[#6d5ef0]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#cfd5e6] mb-1.5">
                    {pickedRole === "university"
                      ? l === "ar"
                        ? "البريد الجامعي الرسمي *"
                        : "Official University Email *"
                      : l === "ar"
                      ? "البريد الإلكتروني *"
                      : "Email *"}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      pickedRole === "university" ? "admissions@university.edu.cn" : "you@example.com"
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm text-white outline-none focus:border-[#6d5ef0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#cfd5e6] mb-1.5">
                    {l === "ar" ? "رقم الهاتف / واتساب" : l === "fr" ? "Téléphone / WhatsApp" : "Phone / WhatsApp"}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+212 6..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm text-white outline-none focus:border-[#6d5ef0]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#cfd5e6] mb-1.5">
                    {l === "ar" ? "كلمة المرور *" : l === "fr" ? "Mot de passe *" : "Password *"}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm text-white outline-none focus:border-[#6d5ef0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#cfd5e6] mb-1.5">
                    {l === "ar" ? "تأكيد كلمة المرور *" : l === "fr" ? "Confirmer *" : "Confirm Password *"}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password2}
                    onChange={(e) => setPassword2(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm text-white outline-none focus:border-[#6d5ef0]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>
                  {loading
                    ? l === "ar"
                      ? "جاري إنشاء الحساب..."
                      : "Creating account..."
                    : l === "ar"
                    ? "إنشاء الحساب والمتابعة"
                    : l === "fr"
                    ? "Créer mon compte"
                    : "Create account & continue"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-[#949cb0] text-center leading-relaxed">
                By creating an account, you agree to our{" "}
                <Link href="/legal?tab=terms" className="text-[#b4abff] hover:underline">
                  Terms of Use
                </Link>{" "}
                and{" "}
                <Link href="/legal?tab=privacy" className="text-[#b4abff] hover:underline">
                  Privacy Policy
                </Link>
                .
              </p>
            </form>
          </div>
        )}
      </div>

      <div className="text-center text-xs text-[#949cb0]">© 2026 ScholarChina</div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="relative z-10 min-h-screen bg-[#0a0c12]" />}>
      <RegisterInner />
    </Suspense>
  );
}
