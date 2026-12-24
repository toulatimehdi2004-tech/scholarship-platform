"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Star,
  Check,
  Trash2,
  Plus,
  Search,
  Send,
  Lock,
  MessageSquare,
  FileCheck2,
  ArrowRight,
} from "lucide-react";
import StudentSidebar from "@/components/StudentSidebar";
import UniversityLogo from "@/components/UniversityLogo";
import AdmissionGuaranteeCard from "@/components/AdmissionGuaranteeCard";
import { REAL_UNIVERSITIES } from "@/data/universitiesData";
import { useLang } from "@/lib/i18n";
import {
  getCurrentAccount,
  upsertAccount,
  addStudentChoice,
  isPremiumStudent,
  CHOICE_STAGE_LABELS,
  type ScAccountMeta,
} from "@/lib/scPlatformStore";

export default function MyThreeChoicesPage() {
  const { lang } = useLang();
  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";
  const [acc, setAcc] = useState<ScAccountMeta | null>(null);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const sync = () => setAcc(getCurrentAccount());
    sync();
    window.addEventListener("sc_store_updated", sync);
    return () => window.removeEventListener("sc_store_updated", sync);
  }, []);

  const filteredUnis = useMemo(() => {
    const q = search.trim().toLowerCase();
    return REAL_UNIVERSITIES.filter(
      (u) => !q || `${u.name} ${u.city} ${u.tier}`.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [search]);

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  const handleAddUni = (uniId: number) => {
    const u = REAL_UNIVERSITIES.find((x) => x.id === uniId);
    if (!u) return;
    const res = addStudentChoice({
      kind: "university",
      id: u.id,
      title: u.name,
      subtitle: `${u.tierLabel} · ${u.city}`,
    });
    showNotice(res.message);
  };

  const handleRemoveChoice = (index: number) => {
    if (!acc) return;
    const next = acc.choices.filter((_, i) => i !== index);
    upsertAccount({ email: acc.email, choices: next });
  };

  const handleSubmitChoices = () => {
    if (!acc || acc.choices.length < 3) return;
    const updatedChoices = acc.choices.map((c) => ({
      ...c,
      stage: Math.max(c.stage, 1),
      updates: [
        ...c.updates,
        {
          date: new Date().toISOString(),
          text: "Choices received! Your personal advisor is now auditing your academic file and GPA.",
        },
      ],
    }));
    upsertAccount({
      email: acc.email,
      choices: updatedChoices,
      choicesSent: new Date().toISOString(),
    });
    showNotice("Your 3 choices have been sent to your advisor!");
  };

  const toggleDocSent = (choiceIdx: number, docIdx: number) => {
    if (!acc) return;
    const nextChoices = acc.choices.map((c, idx) => {
      if (idx !== choiceIdx) return c;
      return {
        ...c,
        docs: c.docs.map((d, j) => (j === docIdx ? { ...d, sent: !d.sent } : d)),
      };
    });
    upsertAccount({ email: acc.email, choices: nextChoices });
  };

  const premium = isPremiumStudent(acc);
  const stages = CHOICE_STAGE_LABELS[l];

  return (
    <div className="min-h-screen bg-[#0a0c12] text-[#f0f2f7] flex flex-col lg:flex-row">
      <StudentSidebar activeTab="choices" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6">
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-[#6d5ef0] text-white text-xs font-bold shadow-2xl">
            {toast}
          </div>
        )}

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#6d5ef0]/20 border border-[#6d5ef0]/40 text-[#b4abff] font-mono text-[11px] font-bold mb-2">
              <Star className="w-3.5 h-3.5" />
              PREMIUM DONE-FOR-YOU · 3 UNIVERSITIES
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              {acc?.choicesSent
                ? l === "ar"
                  ? "تتبع ملفاتك الثلاثة مع مستشارك"
                  : l === "fr"
                  ? "Suivi en Direct de Vos 3 Choix"
                  : "My 3 Choices — Live Advisor Tracker"
                : l === "ar"
                ? "اختر جامعاتك الـ 3 المستهدفة"
                : l === "fr"
                ? "Sélectionnez Vos 3 Universités Cibles"
                : "Pick Your 3 Target Universities"}
            </h1>
            <p className="text-xs sm:text-sm text-[#949cb0] mt-1">
              {l === "ar"
                ? "اختر 3 جامعات صينية — ومستشارك الشخصي يجهز ويترجم ويقدم ملفك خطوة بخطوة بموافقتك."
                : l === "fr"
                ? "Choisissez vos 3 universités : votre conseiller prépare, traduit et soumet chaque dossier avec votre accord."
                : "Pick 3 Chinese universities. Your advisor prepares, translates, and submits your file — and you watch every step move here."}
            </p>
          </div>

          {!premium && (
            <Link
              href={acc?.plan === "student" ? "/checkout?plan=upgrade" : "/plans"}
              className="px-4 py-2.5 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold inline-flex items-center gap-2"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>
                {acc?.plan === "student" ? "Upgrade to Premium ($400)" : "Unlock Premium ($499)"}
              </span>
            </Link>
          )}
        </div>

        {/* Upgrade Banner if not yet Premium (still lets student preview & pick their 3 choices!) */}
        {!premium && (
          <div className="rounded-2xl bg-[#12151f] border border-[#6d5ef0]/40 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="text-xs sm:text-sm text-[#cfd5e6]">
              <b className="text-white">You can shortlist your 3 universities right now.</b> Activate the{" "}
              <span className="text-[#b4abff] font-semibold">Premium Plan ($499)</span> whenever you are ready for your named advisor to review, translate, and submit them for you.
            </div>
            <Link
              href={acc ? (acc.plan === "student" ? "/checkout?plan=upgrade" : "/checkout?plan=premium") : "/auth/register?role=student&next=%2Fcheckout%3Fplan%3Dpremium"}
              className="px-4 py-2.5 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5"
            >
              <span>Activate Advisor Submission</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* PHASE 1: PICKING THE 3 CHOICES */}
        {!acc?.choicesSent ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: 3 Choice Slots */}
            <div className="lg:col-span-7 space-y-3">
              {[0, 1, 2].map((slotIdx) => {
                const item = acc?.choices?.[slotIdx];
                return item ? (
                  <div
                    key={`${item.kind}-${item.id}`}
                    className="rounded-2xl bg-[#12151f] border border-[#6d5ef0]/50 p-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <UniversityLogo id={item.id} name={item.title} size={44} />
                      <div className="min-w-0">
                        <div className="text-xs font-mono text-[#b4abff] font-bold">
                          CHOICE 0{slotIdx + 1}
                        </div>
                        <Link
                          href={item.kind === "university" ? `/university/${item.id}` : `/scholarships/${item.id}`}
                          className="text-sm sm:text-base font-bold text-white hover:text-[#b4abff] truncate block"
                        >
                          {item.title}
                        </Link>
                        <div className="text-xs text-[#949cb0] truncate">{item.subtitle}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveChoice(slotIdx)}
                      className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 cursor-pointer"
                      aria-label="Remove choice"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    key={slotIdx}
                    className="rounded-2xl bg-[#12151f]/60 border border-dashed border-[#2a3142] p-5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-mono text-[#949cb0]">CHOICE 0{slotIdx + 1} — EMPTY</div>
                      <div className="text-sm font-semibold text-slate-300 mt-0.5">
                        Pick from the quick selector or browse all campuses
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href="/universities"
                        className="px-3 py-1.5 rounded-xl bg-[#171b27] hover:bg-[#22283a] border border-[#2a3142] text-xs font-bold text-white"
                      >
                        Browse Universities
                      </Link>
                      <Link
                        href="/scholarships"
                        className="px-3 py-1.5 rounded-xl bg-[#171b27] hover:bg-[#22283a] border border-[#2a3142] text-xs font-bold text-white"
                      >
                        Browse Scholarships
                      </Link>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                disabled={!acc || acc.choices.length < 3}
                onClick={handleSubmitChoices}
                className="w-full py-3.5 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] disabled:opacity-40 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>
                  {acc && acc.choices.length === 3
                    ? "Send My 3 Choices to My Advisor →"
                    : `Pick ${3 - (acc?.choices?.length || 0)} more choice(s) to submit`}
                </span>
              </button>
            </div>

            {/* Right: Fast University Picker + 6-Stage Preview */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">Quick-Add a Chinese University</h3>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#949cb0] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search Tsinghua, Zhejiang, Fudan..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs text-white outline-none focus:border-[#6d5ef0]"
                  />
                </div>
                <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                  {filteredUnis.map((u) => {
                    const already = acc?.choices?.some((c) => c.kind === "university" && c.id === u.id);
                    return (
                      <div
                        key={u.id}
                        className="p-2.5 rounded-xl bg-[#171b27] border border-[#2a3142] flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <UniversityLogo id={u.id} name={u.name} size={32} />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{u.name}</div>
                            <div className="text-[10px] text-[#949cb0]">
                              {u.city} · {u.tier.toUpperCase()}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={already || (acc?.choices?.length || 0) >= 3}
                          onClick={() => handleAddUni(u.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#6d5ef0] hover:bg-[#5b4be0] disabled:opacity-40 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer flex-shrink-0"
                        >
                          {already ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{already ? "Picked" : "Pick"}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5">
                <h3 className="text-sm font-bold text-white mb-3">What our team handles for all 3</h3>
                <ol className="space-y-2 text-xs text-[#cfd5e6]">
                  {stages.map((st, idx) => (
                    <li key={idx} className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#6d5ef0]/20 text-[#b4abff] font-mono text-[11px] font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        ) : (
          /* PHASE 2: LIVE 6-STEP TRACKER FOR ALL 3 SUBMITTED CHOICES */
          <div className="space-y-5">
            {acc.choices.map((c, idx) => {
              const pct = Math.round((c.stage / (stages.length - 1)) * 100);
              return (
                <section
                  key={`${c.kind}-${c.id}`}
                  className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 sm:p-6 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <UniversityLogo id={c.id} name={c.title} size={48} />
                      <div>
                        <span className="font-mono text-[11px] text-[#b4abff] font-bold">
                          CHOICE {idx + 1} / 3
                        </span>
                        <h2 className="text-lg font-bold text-white">
                          <Link
                            href={c.kind === "university" ? `/university/${c.id}` : `/scholarships/${c.id}`}
                            className="hover:text-[#b4abff]"
                          >
                            {c.title}
                          </Link>
                        </h2>
                        <div className="text-xs text-[#949cb0]">{c.subtitle}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono text-xs font-bold">
                        ● {stages[c.stage]} · {c.stage + 1}/6 ({pct}%)
                      </span>
                    </div>
                  </div>

                  {/* 6-Step Horizontal Stepper */}
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                    {stages.map((label, sIdx) => {
                      const done = sIdx < c.stage;
                      const current = sIdx === c.stage;
                      return (
                        <div
                          key={sIdx}
                          className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                            done
                              ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                              : current
                              ? "bg-amber-500/15 border-amber-500/40 text-amber-200"
                              : "bg-[#171b27] border-[#2a3142] text-[#7e879d]"
                          }`}
                        >
                          <span className="w-5 h-5 rounded-full bg-black/25 font-mono text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                            {done ? "✓" : sIdx + 1}
                          </span>
                          <span className="truncate">{label}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* 2-Column Advisor Updates & Requested Documents */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="rounded-xl bg-[#171b27] border border-[#2a3142] p-4 space-y-2.5">
                      <div className="text-xs font-mono font-bold uppercase text-[#949cb0] flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-[#b4abff]" />
                        <span>Updates from your advisor</span>
                      </div>
                      {c.updates
                        .slice()
                        .reverse()
                        .map((u, uIdx) => (
                          <div
                            key={uIdx}
                            className="p-2.5 rounded-lg bg-[#12151f] border border-[#1d2230] text-xs"
                          >
                            <div className="font-mono text-[10px] text-[#b4abff]">
                              {new Date(u.date).toLocaleDateString()}
                            </div>
                            <p className="text-[#e2e6f3] mt-0.5">{u.text}</p>
                          </div>
                        ))}
                    </div>

                    <div className="rounded-xl bg-[#171b27] border border-[#2a3142] p-4 space-y-2.5">
                      <div className="text-xs font-mono font-bold uppercase text-[#949cb0] flex items-center gap-1.5">
                        <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Required documents</span>
                      </div>
                      {c.docs.map((d, dIdx) => (
                        <label
                          key={dIdx}
                          className="p-2.5 rounded-lg bg-[#12151f] border border-[#1d2230] flex items-center justify-between gap-2 text-xs cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={d.sent}
                              onChange={() => toggleDocSent(idx, dIdx)}
                              className="accent-emerald-500"
                            />
                            <span className="text-[#e2e6f3]">{d.name}</span>
                          </span>
                          <span
                            className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded ${
                              d.sent
                                ? "bg-emerald-500/15 text-emerald-300"
                                : "bg-amber-500/15 text-amber-300"
                            }`}
                          >
                            {d.sent ? "SENT" : "NEEDED"}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* Transparent Admission Refund Guarantee Card */}
        <AdmissionGuaranteeCard />
      </main>
    </div>
  );
}
