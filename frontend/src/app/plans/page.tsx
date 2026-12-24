"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Check, ShieldCheck, ArrowRight, Lock } from "lucide-react";
import StudentSidebar from "@/components/StudentSidebar";
import { useLang } from "@/lib/i18n";
import {
  SC_PLANS,
  getCurrentAccount,
  isPlanActive,
  isPremiumStudent,
  type ScAccountMeta,
} from "@/lib/scPlatformStore";

export default function PlansPage() {
  const { lang } = useLang();
  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";
  const [acc, setAcc] = useState<ScAccountMeta | null>(null);

  useEffect(() => {
    const sync = () => setAcc(getCurrentAccount());
    sync();
    window.addEventListener("sc_store_updated", sync);
    return () => window.removeEventListener("sc_store_updated", sync);
  }, []);

  const active = isPlanActive(acc);
  const prem = isPremiumStudent(acc);

  const renderPlanBtn = (id: "student" | "premium") => {
    const featured = id === "premium";
    if (!acc) {
      const nextUrl = encodeURIComponent(`/checkout?plan=${id}`);
      return (
        <Link
          href={`/auth/register?role=student&next=${nextUrl}`}
          className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors ${
            featured
              ? "bg-[#6d5ef0] hover:bg-[#5b4be0] text-white"
              : "bg-[#171b27] hover:bg-[#22283a] border border-[#2a3142] text-white"
          }`}
        >
          <span>{l === "ar" ? "اختيار هذه الباقة" : l === "fr" ? "Choisir ce plan" : "Choose plan"}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      );
    }

    if (active && acc.plan === id) {
      return (
        <button
          type="button"
          disabled
          className="w-full py-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold text-sm"
        >
          ✓ {l === "ar" ? "باقتك الحالية" : l === "fr" ? "Votre plan actuel" : "Current active plan"}
        </button>
      );
    }

    if (id === "premium" && active && acc.plan === "student") {
      return (
        <Link
          href="/checkout?plan=upgrade"
          className="w-full py-3.5 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <span>
            {l === "ar"
              ? "الترقية إلى بريميوم ($400)"
              : l === "fr"
              ? "Passer à Premium (400 $)"
              : "Upgrade to Premium ($400)"}
          </span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      );
    }

    if (id === "student" && prem) {
      return (
        <button
          type="button"
          disabled
          className="w-full py-3.5 rounded-xl bg-white/5 border border-white/10 text-slate-400 font-bold text-sm"
        >
          ✓ Included in your Premium Plan
        </button>
      );
    }

    return (
      <Link
        href={`/checkout?plan=${id}`}
        className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors ${
          featured
            ? "bg-[#6d5ef0] hover:bg-[#5b4be0] text-white"
            : "bg-[#171b27] hover:bg-[#22283a] border border-[#2a3142] text-white"
        }`}
      >
        <span>{l === "ar" ? "متابعة للدفع" : l === "fr" ? "Choisir ce plan" : "Choose plan"}</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    );
  };

  const content = (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {acc && !active && acc.role === "student" && (
        <div className="p-4 rounded-xl bg-[#6d5ef0]/15 border border-[#6d5ef0]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2.5 text-[#e2e6f5]">
            <Lock className="w-4 h-4 text-[#b4abff] flex-shrink-0" />
            <span>
              {l === "ar"
                ? "اختر باقة لفتح جميع المنح والروابط الرسمية وأدوات التقديم — أو تصفح لوحة المعاينة المجانية."
                : l === "fr"
                ? "Choisissez un plan pour débloquer les 585+ bourses et outils — ou explorez l'aperçu."
                : "Choose a plan to unlock full platform access — or preview the student dashboard."}
            </span>
          </div>
          <Link
            href="/student-portal"
            className="text-xs font-bold text-[#b4abff] hover:underline whitespace-nowrap"
          >
            {l === "ar" ? "معاينة لوحة الطالب →" : l === "fr" ? "Aperçu du tableau de bord →" : "Open Dashboard →"}
          </Link>
        </div>
      )}

      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#b4abff]">
          TRANSPARENT ONE-TIME PLANS · 2027 INTAKE
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-white">
          {l === "ar"
            ? "أسعار واضحة. بدون عمولات وكالات مخفية."
            : l === "fr"
            ? "Tarifs transparents. Sans frais d'agence cachés."
            : "Simple pricing. No hidden agency margins."}
        </h1>
        <p className="text-sm text-[#949cb0]">
          {l === "ar"
            ? "دفعة واحدة فقط لدورة منحة 2027 كاملة — إما أن تقدم بنفسك أو يتكفل مستشارك بـ 3 جامعات."
            : l === "fr"
            ? "Un seul paiement pour tout le cycle 2027 — postulez vous-même ou confiez vos 3 choix à un conseiller."
            : "One-time payment for the full 2027 cycle — apply yourself with every tool, or let your advisor handle 3 universities."}
        </p>
      </div>

      {/* 2-Column Plan Cards ($99 Student / $499 Premium) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {(["student", "premium"] as const).map((id) => {
          const p = SC_PLANS[id];
          const featured = id === "premium";
          return (
            <div
              key={id}
              className={`rounded-2xl p-7 flex flex-col justify-between relative border ${
                featured
                  ? "bg-[#12151f] border-[#6d5ef0] shadow-2xl shadow-[#6d5ef0]/15"
                  : "bg-[#12151f] border-[#1d2230]"
              }`}
            >
              {featured && (
                <span className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-[#6d5ef0] text-white font-mono text-[10.5px] font-bold uppercase">
                  {l === "ar" ? "الأكثر تكاملاً" : l === "fr" ? "Le plus complet" : "Most complete"}
                </span>
              )}

              <div>
                <h2 className="text-xl font-bold text-white">{p.name[l]}</h2>
                <p className="text-xs sm:text-sm text-[#949cb0] mt-1 min-h-[40px]">{p.tagline[l]}</p>

                <div className="flex items-baseline gap-2 my-6 pb-6 border-b border-[#1d2230]">
                  <span className="text-4xl font-extrabold text-white">${p.price}</span>
                  <span className="text-xs text-[#949cb0]">
                    {l === "ar" ? "دفعة واحدة · موسم 2027" : l === "fr" ? "paiement unique · cycle 2027" : "one-time · 2027 cycle"}
                  </span>
                </div>

                <ul className="space-y-3 mb-8">
                  {p.features[l].map((feat, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#e2e6f3]">
                      <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {renderPlanBtn(id)}
            </div>
          );
        })}
      </div>

      {/* Guarantee Banner */}
      <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 text-emerald-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-white">
              {l === "ar"
                ? "ضمان استرداد مكتوب لباقة بريميوم ($499)"
                : l === "fr"
                ? "Garantie écrite de remboursement Premium (499 $)"
                : "Written Premium Refund Guarantee ($499 − verified university fees)"}
            </h3>
            <p className="text-xs text-[#949cb0] mt-0.5">
              {l === "ar"
                ? "إذا لم يتم قبولك في أي من اختياراتك الثلاثة، نعيد لك المبلغ ناقص رسوم بوابات الجامعات المثبتة بفواتير رسمية فقط."
                : l === "fr"
                ? "Si aucun de vos 3 choix n'est admis, remboursement intégral moins les seuls frais officiels des universités (reçus fournis)."
                : "Every third-party university portal fee is uploaded with its receipt. If all 3 choices are rejected, you receive $499 minus those verified receipts."}
            </p>
          </div>
        </div>
        <Link
          href="/legal?tab=refund"
          className="text-xs font-bold text-[#b4abff] hover:underline whitespace-nowrap"
        >
          {l === "ar" ? "اقرأ السياسة ←" : l === "fr" ? "Lire la politique →" : "Read policy →"}
        </Link>
      </div>
    </div>
  );

  if (acc) {
    return (
      <div className="min-h-screen bg-[#0a0c12] text-[#f0f2f7] flex flex-col lg:flex-row">
        <StudentSidebar activeTab="plans" />
        <main className="flex-1 min-w-0">{content}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0c12] text-[#f0f2f7]">
      <header className="border-b border-[#1d2230] bg-[#12151f]">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-white">
            <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6d5ef0] to-blue-500 flex items-center justify-center text-xs font-black">
              SC
            </span>
            <span>ScholarChina</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="text-xs font-semibold text-[#cfd5e6] hover:text-white">
              Log in
            </Link>
            <Link
              href="/auth/register"
              className="px-3.5 py-2 rounded-lg bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold"
            >
              Sign up
            </Link>
          </div>
        </div>
      </header>
      {content}
    </div>
  );
}
