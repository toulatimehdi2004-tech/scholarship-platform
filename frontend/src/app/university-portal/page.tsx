"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ShieldCheck, Plus, Trash2, Eye, Star, Megaphone, ExternalLink } from "lucide-react";
import StudentSidebar from "@/components/StudentSidebar";
import UniversityLogo from "@/components/UniversityLogo";
import { REAL_UNIVERSITIES } from "@/data/universitiesData";
import {
  getCurrentAccount,
  getUniversityNews,
  publishUniversityPost,
  deleteUniversityPost,
  type ScAccountMeta,
  type ScUniversityPost,
  type ScNewsType,
} from "@/lib/scPlatformStore";

export default function UniversityPortalPage() {
  const [acc, setAcc] = useState<ScAccountMeta | null>(null);
  const [posts, setPosts] = useState<ScUniversityPost[]>([]);

  // Publish announcement form
  const [postType, setPostType] = useState<ScNewsType>("admission");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [deadline, setDeadline] = useState("");
  const [link, setLink] = useState("");

  useEffect(() => {
    const sync = () => {
      const cur = getCurrentAccount();
      setAcc(cur);
      const targetUniId = cur?.uniId || 56;
      setPosts(getUniversityNews().filter((p) => p.uniId === targetUniId));
    };
    sync();
    window.addEventListener("sc_store_updated", sync);
    return () => window.removeEventListener("sc_store_updated", sync);
  }, []);

  const uniId = acc?.uniId || 56;
  const uni = REAL_UNIVERSITIES.find((u) => u.id === uniId) || REAL_UNIVERSITIES[0];

  const totalViews = posts.reduce((sum, p) => sum + p.views, 0);
  const totalInterested = posts.reduce((sum, p) => sum + p.interestedEmails.length, 0);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    publishUniversityPost({
      ownerEmail: acc?.email || "admissions@university.edu.cn",
      uniId: uni.id,
      uniName: uni.name,
      type: postType,
      title: title.trim(),
      body: body.trim(),
      deadline: deadline || undefined,
      link: link.trim() || uni.website,
    });
    setTitle("");
    setBody("");
    setDeadline("");
    setLink("");
  };

  return (
    <div className="min-h-screen bg-[#0a0c12] text-[#f0f2f7] flex flex-col lg:flex-row">
      <StudentSidebar activeTab="uniportal" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6">
        {/* University Header */}
        <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <UniversityLogo id={uni.id} name={uni.name} size={68} />
            <div>
              <span className="font-mono text-[11px] font-bold uppercase text-emerald-400">
                {uni.tierLabel} · UNIVERSITY ADMISSIONS PORTAL
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-white mt-0.5">{uni.name}</h1>
              <p className="text-xs text-[#949cb0] mt-0.5">
                {acc?.name || "International Admissions Office"}
                {acc?.jobTitle ? ` · ${acc.jobTitle}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
              <ShieldCheck className="w-4 h-4" /> Verified Institution
            </span>
            <Link
              href={`/university/${uni.id}`}
              className="px-3.5 py-1.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs font-bold text-white inline-flex items-center gap-1"
            >
              <span>Public Profile</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* 4 KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-4">
            <div className="text-2xl font-extrabold text-white font-mono">{totalViews}</div>
            <div className="text-xs text-[#949cb0] mt-1">Announcement views</div>
          </div>
          <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-4">
            <div className="text-2xl font-extrabold text-amber-300 font-mono">{totalInterested}</div>
            <div className="text-xs text-[#949cb0] mt-1">Interested students</div>
          </div>
          <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-4">
            <div className="text-2xl font-extrabold text-[#b4abff] font-mono">{posts.length}</div>
            <div className="text-xs text-[#949cb0] mt-1">Published announcements</div>
          </div>
          <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-4">
            <div className="text-2xl font-extrabold text-emerald-400 font-mono">
              {uni.scholarships_count}
            </div>
            <div className="text-xs text-[#949cb0] mt-1">Listed scholarships</div>
          </div>
        </div>

        {/* 2-Column: Published Announcements + Publish New Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#b4abff]" />
                <span>Your Official Announcements</span>
              </h2>
              <Link href="/news" className="text-xs font-semibold text-[#b4abff] hover:underline">
                View on student news feed →
              </Link>
            </div>

            {posts.length === 0 ? (
              <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 text-xs text-[#949cb0]">
                No announcements published for {uni.name} yet. Publish your first 2027 scholarship call or webinar on the right!
              </div>
            ) : (
              posts.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#6d5ef0]/20 text-[#b4abff] font-mono text-[10px] font-bold uppercase">
                      {p.type}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteUniversityPost(p.id)}
                      className="p-1.5 rounded-lg text-[#949cb0] hover:text-rose-400 cursor-pointer"
                      aria-label="Delete announcement"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="text-base font-bold text-white">{p.title}</h3>
                  <p className="text-xs text-[#949cb0] leading-relaxed">{p.body}</p>
                  <div className="flex items-center gap-4 text-xs text-[#949cb0] pt-2 border-t border-[#1d2230]">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> {p.views} views
                    </span>
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <Star className="w-3.5 h-3.5" /> {p.interestedEmails.length} interested
                    </span>
                    {p.deadline && <span>⏳ Deadline: {p.deadline}</span>}
                  </div>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handlePublish}
            className="lg:col-span-5 rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 space-y-3.5"
          >
            <h2 className="text-base font-bold text-white flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-emerald-400" /> Publish Official Announcement
            </h2>

            <div>
              <label className="block text-xs font-semibold text-[#cfd5e6] mb-1">Type</label>
              <select
                value={postType}
                onChange={(e) => setPostType(e.target.value as ScNewsType)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs text-white outline-none"
              >
                <option value="admission">Admission Call</option>
                <option value="scholarship">Scholarship Opening</option>
                <option value="deadline">Deadline Reminder</option>
                <option value="event">Online Webinar / Info Session</option>
                <option value="news">Campus News</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#cfd5e6] mb-1">Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="2027 CSC Type B Applications Now Open"
                className="w-full px-3.5 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs text-white outline-none focus:border-[#6d5ef0]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#cfd5e6] mb-1">Announcement Details *</label>
              <textarea
                rows={4}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Eligibility, CSC agency number, instructions..."
                className="w-full px-3.5 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs text-white outline-none focus:border-[#6d5ef0]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#cfd5e6] mb-1">Deadline (opt.)</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#cfd5e6] mb-1">Portal Link (opt.)</label>
                <input
                  type="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder={uni.website}
                  className="w-full px-3 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs text-white outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold cursor-pointer"
            >
              Publish to Student Dashboards →
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
