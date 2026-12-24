"use client";

import { useState, useEffect } from "react";
import { ShieldCheck, Plus, Trash2, CheckCircle2, Wallet, Briefcase } from "lucide-react";
import StudentSidebar from "@/components/StudentSidebar";
import { useLang } from "@/lib/i18n";
import {
  PROVIDER_CATEGORIES,
  getCurrentAccount,
  getPartnerListings,
  addPartnerListing,
  deletePartnerListing,
  getAllOrders,
  updateServiceOrder,
  upsertAccount,
  type ScAccountMeta,
  type ScPartnerListing,
  type ScServiceOrder,
} from "@/lib/scPlatformStore";

export default function ProviderPortalPage() {
  const { lang } = useLang();
  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";

  const [acc, setAcc] = useState<ScAccountMeta | null>(null);
  const [tab, setTab] = useState<"requests" | "services" | "funds">("requests");
  const [listings, setListings] = useState<ScPartnerListing[]>([]);
  const [orders, setOrders] = useState<ScServiceOrder[]>([]);

  // New service form
  const [svcName, setSvcName] = useState("");
  const [svcCat, setSvcCat] = useState("translation");
  const [svcPrice, setSvcPrice] = useState("45");
  const [svcDesc, setSvcDesc] = useState("");
  const [payoutDetail, setPayoutDetail] = useState("");

  useEffect(() => {
    const sync = () => {
      const cur = getCurrentAccount();
      setAcc(cur);
      const email = cur?.email || "partner@rabat-translate.ma";
      setListings(getPartnerListings().filter((x) => x.ownerEmail === email));
      setOrders(
        getAllOrders().filter((o) => !o.providerEmail || o.providerEmail === email)
      );
    };
    sync();
    window.addEventListener("sc_store_updated", sync);
    return () => window.removeEventListener("sc_store_updated", sync);
  }, []);

  const ownerEmail = acc?.email || "partner@rabat-translate.ma";
  const companyName = acc?.org || acc?.name || "Verified Service Partner";

  const completedNet = orders
    .filter((o) => o.status === "completed")
    .reduce((sum, o) => sum + Math.round(o.price * 0.9 * 100) / 100, 0);
  const escrowNet = orders
    .filter((o) => o.status === "paid" || o.status === "in_progress" || o.status === "delivered")
    .reduce((sum, o) => sum + Math.round(o.price * 0.9 * 100) / 100, 0);

  const handlePublishService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!svcName.trim()) return;
    addPartnerListing({
      ownerEmail,
      company: companyName,
      category: svcCat,
      name: svcName.trim(),
      desc: svcDesc.trim() || "Verified partner service for China scholarship applicants.",
      price: Math.max(1, Number(svcPrice) || 45),
      verified: true,
    });
    setSvcName("");
    setSvcDesc("");
  };

  return (
    <div className="min-h-screen bg-[#0a0c12] text-[#f0f2f7] flex flex-col lg:flex-row">
      <StudentSidebar activeTab="provider" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30 font-mono text-[11px] font-bold mb-2">
              <Briefcase className="w-3.5 h-3.5" />
              SERVICE PROVIDER PORTAL
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">{companyName}</h1>
            <p className="text-xs text-[#949cb0] mt-1">
              Publish student services, fulfill incoming orders, and withdraw your 90% net earnings.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
            <ShieldCheck className="w-4 h-4" /> Verified Partner
          </span>
        </div>

        {/* 4 Wallet KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-4">
            <div className="text-2xl font-extrabold text-emerald-400 font-mono">
              ${completedNet.toFixed(2)}
            </div>
            <div className="text-xs text-[#949cb0] mt-1">Available to withdraw</div>
          </div>
          <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-4">
            <div className="text-2xl font-extrabold text-amber-300 font-mono">
              ${escrowNet.toFixed(2)}
            </div>
            <div className="text-xs text-[#949cb0] mt-1">Held in escrow</div>
          </div>
          <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-4">
            <div className="text-2xl font-extrabold text-white font-mono">{listings.length}</div>
            <div className="text-xs text-[#949cb0] mt-1">Published services</div>
          </div>
          <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-4">
            <div className="text-2xl font-extrabold text-white font-mono">{orders.length}</div>
            <div className="text-xs text-[#949cb0] mt-1">Student orders</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#1d2230] pb-3">
          {(
            [
              ["requests", `Student Requests (${orders.length})`],
              ["services", `My Services (${listings.length})`],
              ["funds", "Funds & Payouts"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                tab === id
                  ? "bg-[#6d5ef0] text-white"
                  : "bg-[#12151f] border border-[#1d2230] text-[#949cb0] hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TAB 1: STUDENT REQUESTS */}
        {tab === "requests" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-8 text-center text-sm text-[#949cb0]">
                No student requests yet. Publish a service in the &ldquo;My Services&rdquo; tab so students can order from `/services`.
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <span className="font-mono text-[10px] text-[#b4abff] font-bold">{ord.id}</span>
                    <h3 className="text-base font-bold text-white">{ord.serviceTitle}</h3>
                    <div className="text-xs text-[#949cb0]">
                      Student: <b className="text-white">{ord.studentName}</b> ({ord.studentEmail}) · Gross ${ord.price} (Net ${(ord.price * 0.9).toFixed(2)})
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 font-mono text-[10px] font-bold uppercase">
                      {ord.status.replace("_", " ")}
                    </span>
                    {ord.status === "paid" && (
                      <button
                        type="button"
                        onClick={() =>
                          updateServiceOrder(ord.id, (o) => ({ ...o, status: "in_progress" }))
                        }
                        className="px-3 py-1.5 rounded-lg bg-[#171b27] border border-[#2a3142] text-xs font-bold text-white cursor-pointer"
                      >
                        Start Work
                      </button>
                    )}
                    {(ord.status === "paid" || ord.status === "in_progress") && (
                      <button
                        type="button"
                        onClick={() =>
                          updateServiceOrder(ord.id, (o) => ({ ...o, status: "delivered" }))
                        }
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark Delivered
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: MY SERVICES */}
        {tab === "services" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 space-y-3">
              <h2 className="text-base font-bold text-white">Published Listings</h2>
              {listings.length === 0 ? (
                <p className="text-xs text-[#949cb0]">No listings yet. Add your first service on the right.</p>
              ) : (
                listings.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-[#171b27] border border-[#2a3142] flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <b className="text-sm text-white">{item.name}</b>
                        <span className="font-mono text-xs font-bold text-emerald-400">${item.price}</span>
                      </div>
                      <p className="text-xs text-[#949cb0] mt-1">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deletePartnerListing(item.id)}
                      className="p-1.5 rounded-lg text-[#949cb0] hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handlePublishService}
              className="lg:col-span-5 rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 space-y-3.5"
            >
              <h2 className="text-base font-bold text-white flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#b4abff]" /> Publish a Service
              </h2>
              <div>
                <label className="block text-xs font-semibold text-[#cfd5e6] mb-1">Service Title *</label>
                <input
                  type="text"
                  required
                  value={svcName}
                  onChange={(e) => setSvcName(e.target.value)}
                  placeholder="Sworn translation EN/FR → Chinese"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs text-white outline-none focus:border-[#6d5ef0]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#cfd5e6] mb-1">Category</label>
                  <select
                    value={svcCat}
                    onChange={(e) => setSvcCat(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs text-white outline-none"
                  >
                    {PROVIDER_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id} className="bg-[#12151f]">
                        {c.t[l]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#cfd5e6] mb-1">Price (USD) *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={svcPrice}
                    onChange={(e) => setSvcPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs font-mono text-white outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#cfd5e6] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={svcDesc}
                  onChange={(e) => setSvcDesc(e.target.value)}
                  placeholder="Turnaround time, what documents are covered..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs text-white outline-none focus:border-[#6d5ef0]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold cursor-pointer"
              >
                Publish to Student Marketplace →
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: FUNDS & PAYOUTS */}
        {tab === "funds" && (
          <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 space-y-4 max-w-2xl">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Wallet className="w-4 h-4 text-[#b4abff]" /> Partner Payout Account
            </h2>
            <p className="text-xs text-[#949cb0]">
              ScholarChina retains a 10% platform &amp; escrow fee. 90% of every completed order is released to your connected Stripe, Bank IBAN, or PayPal on weekly Friday payouts.
            </p>
            {acc?.payoutMethod && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 font-bold">
                ✓ Connected: {acc.payoutMethod.summary}
              </div>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={payoutDetail}
                onChange={(e) => setPayoutDetail(e.target.value)}
                placeholder="Enter IBAN or PayPal email..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs text-white outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (!acc || !payoutDetail.trim()) return;
                  upsertAccount({
                    email: acc.email,
                    payoutMethod: {
                      type: "bank",
                      summary: `BANK (•••• ${payoutDetail.trim().slice(-4)})`,
                    },
                  });
                  setPayoutDetail("");
                }}
                className="px-4 py-2 rounded-xl bg-[#6d5ef0] text-white text-xs font-bold cursor-pointer"
              >
                Connect
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
