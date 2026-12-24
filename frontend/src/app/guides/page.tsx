"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, ArrowRight, ArrowLeft, Sparkles } from "lucide-react";
import StudentSidebar from "@/components/StudentSidebar";
import { useLang } from "@/lib/i18n";
import { SC_GUIDES } from "@/lib/scPlatformStore";

export default function GuidesHubPage() {
  const { lang } = useLang();
  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";
  const [activeId, setActiveId] = useState<string | null>(null);

  const activeGuide = SC_GUIDES.find((g) => g.id === activeId) || null;

  return (
    <div className="min-h-screen bg-[#0a0c12] text-[#f0f2f7] flex flex-col lg:flex-row">
      <StudentSidebar activeTab="guides" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6">
        {!activeGuide ? (
          <>
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#6d5ef0]/20 border border-[#6d5ef0]/40 text-[#b4abff] font-mono text-[11px] font-bold mb-2">
                <BookOpen className="w-3.5 h-3.5" />
                STEP-BY-STEP HANDBOOKS
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                {l === "ar"
                  ? "الأدلة الإرشادية خطوة بخطوة"
                  : l === "fr"
                  ? "Guides Pratiques Pas à Pas"
                  : "Step-by-Step Scholarship & Visa Guides"}
              </h1>
              <p className="text-xs sm:text-sm text-[#949cb0] mt-1">
                {l === "ar"
                  ? "كل ما تحتاج معرفته من التقديم لمنحة CSC والأبوستيل إلى الفحص الطبي واختبار CSCA والوصول للصين."
                  : l === "fr"
                  ? "Tout comprendre sur la bourse CSC, l'Apostille au Maroc, la visite médicale, le test CSCA et le visa X1."
                  : "Clear walkthroughs for CSC applications, Moroccan Apostille, the Foreigner Physical Exam, CSCA test, X1 visa, and departure."}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {SC_GUIDES.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl bg-[#12151f] border border-[#1d2230] hover:border-[#6d5ef0] p-6 flex flex-col justify-between gap-5 transition-all"
                >
                  <div>
                    <div className="text-3xl mb-3">{g.icon}</div>
                    <h2 className="text-lg font-bold text-white mb-1.5">{g.t[l]}</h2>
                    <p className="text-xs text-[#949cb0]">{g.steps[l].length} essential steps</p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveId(g.id)}
                      className="w-full py-2.5 px-3.5 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold flex items-center justify-between cursor-pointer"
                    >
                      <span>{l === "ar" ? "قراءة الدليل" : l === "fr" ? "Lire les étapes" : "Read step-by-step"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <Link
                      href={g.deepHref}
                      className="w-full py-2 px-3.5 rounded-xl bg-[#171b27] hover:bg-[#22283a] border border-[#2a3142] text-[#cfd5e6] text-xs font-semibold flex items-center justify-between"
                    >
                      <span className="truncate">{g.deepLabel[l]}</span>
                      <ArrowRight className="w-3 h-3 flex-shrink-0" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="max-w-3xl space-y-5">
            <button
              type="button"
              onClick={() => setActiveId(null)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b4abff] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{l === "ar" ? "العودة إلى جميع الأدلة" : l === "fr" ? "Tous les guides" : "All guides"}</span>
            </button>

            <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{activeGuide.icon}</span>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">{activeGuide.t[l]}</h1>
              </div>

              <ol className="space-y-3">
                {activeGuide.steps[l].map((stepText, idx) => (
                  <li
                    key={idx}
                    className="p-4 rounded-xl bg-[#171b27] border border-[#2a3142] flex items-start gap-3.5 text-sm text-[#e2e6f3]"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#6d5ef0] text-white font-mono text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{stepText}</span>
                  </li>
                ))}
              </ol>

              <div className="pt-4 border-t border-[#1d2230] flex flex-wrap gap-3">
                <Link
                  href={activeGuide.deepHref}
                  className="px-4 py-2.5 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <span>{activeGuide.deepLabel[l]}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/writing-studio"
                  className="px-4 py-2.5 rounded-xl bg-[#171b27] hover:bg-[#22283a] border border-[#2a3142] text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#b4abff]" />
                  <span>Open Writing Studio (7 Templates)</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
