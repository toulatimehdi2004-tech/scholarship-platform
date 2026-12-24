"use client";

import { useState, useEffect } from "react";
import { Gift, Copy, Check, ExternalLink, Wallet } from "lucide-react";
import StudentSidebar from "@/components/StudentSidebar";
import { useLang } from "@/lib/i18n";
import { getCurrentAccount, upsertAccount, type ScAccountMeta } from "@/lib/scPlatformStore";

export default function InviteFriendsPage() {
  const { lang } = useLang();
  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";
  const [acc, setAcc] = useState<ScAccountMeta | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [payoutType, setPayoutType] = useState<"stripe" | "bank" | "paypal">("paypal");
  const [payoutDetail, setPayoutDetail] = useState("");
  const [savedPayout, setSavedPayout] = useState(false);

  useEffect(() => {
    const sync = () => {
      const cur = getCurrentAccount();
      if (cur && !cur.refCode) {
        const updated = upsertAccount({ email: cur.email });
        setAcc(updated);
      } else {
        setAcc(cur);
      }
    };
    sync();
    window.addEventListener("sc_store_updated", sync);
    return () => window.removeEventListener("sc_store_updated", sync);
  }, []);

  const refCode = acc?.refCode || "SCHOLAR-2027";
  const origin = typeof window !== "undefined" ? window.location.origin : "https://scholarchina.com";
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const inviteLink = `${origin}${basePath}/auth/register?role=student&ref=${encodeURIComponent(refCode)}`;
  const shareMsg = `Join me on ScholarChina for 2027 Chinese university scholarships! Use my invite code ${refCode} for $20 off your plan: ${inviteLink}`;

  const friends = acc?.refFriends || [];
  const boughtCount = friends.filter((f) => f.bought).length;
  const earned = acc?.refCash || 0;

  const copyText = async (txt: string, kind: "code" | "link") => {
    try {
      await navigator.clipboard.writeText(txt);
      if (kind === "code") {
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 1800);
      } else {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 1800);
      }
    } catch {}
  };

  const handleSavePayout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!acc || !payoutDetail.trim()) return;
    const masked =
      payoutDetail.trim().length > 6
        ? `•••• ${payoutDetail.trim().slice(-4)}`
        : payoutDetail.trim();
    upsertAccount({
      email: acc.email,
      payoutMethod: { type: payoutType, summary: `${payoutType.toUpperCase()} (${masked})` },
    });
    setPayoutDetail("");
    setSavedPayout(true);
    setTimeout(() => setSavedPayout(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0a0c12] text-[#f0f2f7] flex flex-col lg:flex-row">
      <StudentSidebar activeTab="invite" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-[11px] font-bold mb-2">
            <Gift className="w-3.5 h-3.5" />
            GIVE $20 · EARN $20
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {l === "ar"
              ? "ادعُ أصدقاءك واكسب $20 عن كل صديق"
              : l === "fr"
              ? "Invitez vos amis — Gagnez 20 $ par inscription"
              : "Invite Friends — Give $20, Get $20"}
          </h1>
          <p className="text-xs sm:text-sm text-[#949cb0] mt-1">
            Share your personal code with classmates applying to China. They get $20 off their plan, and you earn $20 cash reward.
          </p>
        </div>

        {/* Code & Link Card */}
        <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {[
              "1. Share your personal invite link or code with friends",
              "2. Your friend gets an instant $20 discount at checkout",
              "3. You receive $20 cash credit ready for weekly payout",
            ].map((stepTxt, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-[#cfd5e6] font-medium">
                {stepTxt}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#949cb0] mb-1.5">
                Your Invite Code
              </label>
              <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#171b27] border border-[#2a3142]">
                <b className="font-mono text-base text-white">{refCode}</b>
                <button
                  type="button"
                  onClick={() => copyText(refCode, "code")}
                  className="px-3 py-1.5 rounded-lg bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#949cb0] mb-1.5">
                Direct Referral Link
              </label>
              <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#171b27] border border-[#2a3142]">
                <span className="font-mono text-xs text-[#cfd5e6] truncate">{inviteLink}</span>
                <button
                  type="button"
                  onClick={() => copyText(inviteLink, "link")}
                  className="px-3 py-1.5 rounded-lg bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold flex items-center gap-1 flex-shrink-0 cursor-pointer"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareMsg)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <span>Share on WhatsApp</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={`mailto:?subject=${encodeURIComponent("ScholarChina $20 Invite")}&body=${encodeURIComponent(shareMsg)}`}
              className="px-4 py-2.5 rounded-xl bg-[#171b27] hover:bg-[#22283a] border border-[#2a3142] text-white text-xs font-bold"
            >
              ✉️ Share via Email
            </a>
          </div>
        </div>

        {/* 3 KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5">
            <div className="text-2xl font-extrabold text-white font-mono">{friends.length}</div>
            <div className="text-xs text-[#949cb0] mt-1">Friends registered</div>
          </div>
          <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5">
            <div className="text-2xl font-extrabold text-white font-mono">{boughtCount}</div>
            <div className="text-xs text-[#949cb0] mt-1">Activated a plan</div>
          </div>
          <div className="rounded-2xl bg-[#12151f] border border-emerald-500/30 p-5">
            <div className="text-2xl font-extrabold text-emerald-400 font-mono">${earned}</div>
            <div className="text-xs text-[#949cb0] mt-1">Total rewards earned</div>
          </div>
        </div>

        {/* Payout Method Setup */}
        <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Wallet className="w-4 h-4 text-[#b4abff]" />
              <span>Payout Method (Weekly Friday Transfers)</span>
            </h2>
            {acc?.payoutMethod && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-mono font-bold">
                ✓ {acc.payoutMethod.summary}
              </span>
            )}
          </div>

          <form onSubmit={handleSavePayout} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <select
              value={payoutType}
              onChange={(e) => setPayoutType(e.target.value as "stripe" | "bank" | "paypal")}
              className="sm:col-span-3 px-3 py-2.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs font-bold text-white outline-none"
            >
              <option value="paypal">PayPal</option>
              <option value="bank">Bank IBAN</option>
              <option value="stripe">Stripe</option>
            </select>
            <input
              type="text"
              value={payoutDetail}
              onChange={(e) => setPayoutDetail(e.target.value)}
              placeholder={payoutType === "paypal" ? "PayPal email address" : "IBAN (only last 4 digits stored)"}
              className="sm:col-span-6 px-3.5 py-2.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs text-white outline-none focus:border-[#6d5ef0]"
            />
            <button
              type="submit"
              className="sm:col-span-3 py-2.5 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold cursor-pointer"
            >
              {savedPayout ? "✓ Connected" : "Save Payout Method"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
