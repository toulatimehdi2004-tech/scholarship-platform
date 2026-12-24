"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Megaphone, Star, Eye, Clock, ExternalLink, Building2 } from "lucide-react";
import StudentSidebar from "@/components/StudentSidebar";
import UniversityLogo from "@/components/UniversityLogo";
import { useLang } from "@/lib/i18n";
import {
  getUniversityNews,
  togglePostInterest,
  getCurrentAccount,
  type ScUniversityPost,
  type ScNewsType,
} from "@/lib/scPlatformStore";

const FILTER_TYPES: { id: "" | ScNewsType; label: { en: string; fr: string; ar: string } }[] = [
  { id: "", label: { en: "All updates", fr: "Toutes", ar: "الكل" } },
  { id: "admission", label: { en: "Admissions", fr: "Admissions", ar: "القبول" } },
  { id: "deadline", label: { en: "Deadlines", fr: "Dates limites", ar: "مواعيد نهائية" } },
  { id: "scholarship", label: { en: "Scholarships", fr: "Bourses", ar: "المنح" } },
  { id: "event", label: { en: "Webinars & Events", fr: "Événements", ar: "ندوات وفعاليات" } },
  { id: "news", label: { en: "Campus News", fr: "Actualités", ar: "أخبار" } },
];

export default function UniversityNewsPage() {
  const { lang } = useLang();
  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";
  const [filter, setFilter] = useState<"" | ScNewsType>("");
  const [posts, setPosts] = useState<ScUniversityPost[]>([]);
  const [userEmail, setUserEmail] = useState<string>("guest@scholarchina.local");
  const [nowTs] = useState<number>(() => Date.now());

  useEffect(() => {
    const sync = () => {
      setPosts(getUniversityNews());
      const cur = getCurrentAccount();
      if (cur?.email) setUserEmail(cur.email);
    };
    sync();
    window.addEventListener("sc_store_updated", sync);
    return () => window.removeEventListener("sc_store_updated", sync);
  }, []);

  const visible = posts.filter((p) => !filter || p.type === filter);

  const daysUntil = (iso?: string) => {
    if (!iso) return null;
    return Math.ceil((new Date(`${iso}T23:59:00`).getTime() - nowTs) / 86400000);
  };

  return (
    <div className="min-h-screen bg-[#0a0c12] text-[#f0f2f7] flex flex-col lg:flex-row">
      <StudentSidebar activeTab="news" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono text-[11px] font-bold mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              LIVE UNIVERSITY FEED
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
              <Megaphone className="w-6 h-6 text-[#b4abff]" />
              <span>
                {l === "ar"
                  ? "أخبار وإعلانات الجامعات الصينية"
                  : l === "fr"
                  ? "Actualités & Annonces des Universités"
                  : "University News & Official Announcements"}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-[#949cb0] mt-1">
              {l === "ar"
                ? "إعلانات مباشرة من مكاتب القبول الدولي حول فتح المنح والندوات والمواعيد النهائية."
                : l === "fr"
                ? "Annonces officielles des bureaux d'admission internationale : ouvertures CSC, webinaires et rappels."
                : "Official 2027 intake announcements, webinars, and scholarship deadline alerts posted by Chinese universities."}
            </p>
          </div>

          <div className="px-4 py-3 rounded-xl bg-[#171b27] border border-[#2a3142] text-center">
            <div className="text-2xl font-extrabold text-white font-mono">{posts.length}</div>
            <div className="text-[11px] text-[#949cb0]">Announcements</div>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap gap-2">
          {FILTER_TYPES.map((ft) => (
            <button
              key={ft.id}
              type="button"
              onClick={() => setFilter(ft.id)}
              className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                filter === ft.id
                  ? "bg-[#6d5ef0] border-[#6d5ef0] text-white"
                  : "bg-[#12151f] border-[#1d2230] text-[#949cb0] hover:text-white hover:border-[#2a3142]"
              }`}
            >
              {ft.label[l]}
            </button>
          ))}
        </div>

        {/* Posts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visible.map((post) => {
            const dl = daysUntil(post.deadline);
            const interested = post.interestedEmails.includes(userEmail);
            return (
              <article
                key={post.id}
                className="rounded-2xl bg-[#12151f] border border-[#1d2230] hover:border-[#2a3142] p-5 flex flex-col justify-between gap-4 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/university/${post.uniId}`}
                      className="flex items-center gap-3 group min-w-0"
                    >
                      <UniversityLogo id={post.uniId} name={post.uniName} size={44} />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white group-hover:text-[#b4abff] truncate">
                          {post.uniName}
                        </div>
                        <div className="text-[11px] text-[#949cb0]">
                          {new Date(post.date).toLocaleDateString()}
                        </div>
                      </div>
                    </Link>
                    <span className="px-2.5 py-1 rounded-full bg-[#6d5ef0]/15 border border-[#6d5ef0]/30 text-[#b4abff] font-mono text-[10px] font-bold uppercase">
                      {post.type}
                    </span>
                  </div>

                  <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
                    {post.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#949cb0] leading-relaxed">{post.body}</p>

                  {dl !== null && (
                    <div
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono font-bold ${
                        dl < 0
                          ? "bg-rose-500/15 text-rose-300"
                          : dl <= 20
                          ? "bg-amber-500/15 text-amber-300"
                          : "bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {dl < 0 ? "Closed" : `${dl} days left`} · {post.deadline}
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#1d2230] space-y-3">
                  <div className="flex items-center gap-4 text-xs text-[#949cb0]">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> {post.views} views
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-amber-400" /> {post.interestedEmails.length}{" "}
                      interested
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => togglePostInterest(post.id, userEmail)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                        interested
                          ? "bg-[#6d5ef0] border-[#6d5ef0] text-white"
                          : "bg-[#171b27] border-[#2a3142] text-slate-200 hover:border-[#6d5ef0]"
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                      <span>{interested ? "Interested ✓" : "I'm interested"}</span>
                    </button>

                    <Link
                      href={`/university/${post.uniId}`}
                      className="px-3.5 py-2 rounded-xl bg-[#171b27] hover:bg-[#22283a] border border-[#2a3142] text-xs font-bold text-slate-200 inline-flex items-center gap-1.5"
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>View university</span>
                    </Link>

                    {post.link && (
                      <a
                        href={post.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold inline-flex items-center gap-1"
                      >
                        <span>Official Portal</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
