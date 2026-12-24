"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ShoppingCart, Trash2, CheckCircle2, ArrowLeft, Send, RotateCcw } from "lucide-react";
import StudentSidebar from "@/components/StudentSidebar";
import { useLang } from "@/lib/i18n";
import {
  SC_SERVICES,
  getCurrentAccount,
  toggleCartItem,
  getAllOrders,
  createServiceOrders,
  updateServiceOrder,
  type ScAccountMeta,
  type ScServiceOrder,
} from "@/lib/scPlatformStore";

export default function CartAndOrdersPage() {
  const { lang } = useLang();
  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";
  const [acc, setAcc] = useState<ScAccountMeta | null>(null);
  const [orders, setOrders] = useState<ScServiceOrder[]>([]);
  const [note, setNote] = useState("");
  const [msgText, setMsgText] = useState<Record<string, string>>({});

  useEffect(() => {
    const sync = () => {
      const cur = getCurrentAccount();
      setAcc(cur);
      if (cur) {
        setOrders(getAllOrders().filter((o) => o.studentEmail === cur.email));
      }
    };
    sync();
    window.addEventListener("sc_store_updated", sync);
    return () => window.removeEventListener("sc_store_updated", sync);
  }, []);

  const cartItems = (acc?.cart || [])
    .map((id) => SC_SERVICES.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const cartTotal = cartItems.reduce((sum, s) => sum + s.price, 0);

  const handlePlaceOrder = () => {
    if (!cartItems.length) return;
    createServiceOrders(
      cartItems.map((s) => ({
        serviceId: s.id,
        serviceTitle: s.t.en,
        price: s.price,
        providerName: "ScholarChina Advisor Team",
        note: note.trim() || undefined,
      }))
    );
    setNote("");
  };

  const handleConfirmReceived = (orderId: string) => {
    updateServiceOrder(orderId, (o) => ({
      ...o,
      status: "completed",
      receivedAt: new Date().toISOString(),
    }));
  };

  const handleRequestRefund = (orderId: string) => {
    updateServiceOrder(orderId, (o) => ({
      ...o,
      status: "refund_requested",
    }));
  };

  const handleSendMessage = (orderId: string) => {
    const txt = (msgText[orderId] || "").trim();
    if (!txt) return;
    updateServiceOrder(orderId, (o) => ({
      ...o,
      messages: [
        ...o.messages,
        { by: "student", text: txt, date: new Date().toISOString() },
      ],
    }));
    setMsgText((prev) => ({ ...prev, [orderId]: "" }));
  };

  return (
    <div className="min-h-screen bg-[#0a0c12] text-[#f0f2f7] flex flex-col lg:flex-row">
      <StudentSidebar activeTab="services" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b4abff] hover:underline mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Services Marketplace</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
              <ShoppingCart className="w-6 h-6 text-[#b4abff]" />
              <span>
                {l === "ar" ? "سلة الخدمات وطلباتي" : l === "fr" ? "Panier & Suivi des Commandes" : "Your Cart & Service Orders"}
              </span>
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Current Cart */}
          <div className="lg:col-span-5 rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 space-y-4">
            <h2 className="text-base font-bold text-white">Cart ({cartItems.length})</h2>

            {cartItems.length === 0 ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-xs text-[#949cb0]">Your cart is currently empty.</p>
                <Link
                  href="/services"
                  className="inline-block px-4 py-2 rounded-xl bg-[#6d5ef0] text-white text-xs font-bold"
                >
                  Browse Services →
                </Link>
              </div>
            ) : (
              <>
                <div className="divide-y divide-[#1d2230]">
                  {cartItems.map((s) => (
                    <div key={s.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{s.icon}</span>
                        <span className="font-semibold text-white">{s.t[l]}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-white">${s.price}</span>
                        <button
                          type="button"
                          onClick={() => toggleCartItem(s.id)}
                          className="p-1.5 rounded-lg text-[#949cb0] hover:text-rose-400 cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#cfd5e6] mb-1">
                    Instructions for advisor / translator (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Target university, deadline, or special notes..."
                    className="w-full px-3 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs text-white outline-none focus:border-[#6d5ef0]"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#1d2230]">
                  <span className="text-sm font-bold text-white">Total</span>
                  <span className="text-xl font-black font-mono text-white">${cartTotal}</span>
                </div>

                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  className="w-full py-3 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold cursor-pointer"
                >
                  Confirm &amp; Submit Order (${cartTotal}) →
                </button>
              </>
            )}
          </div>

          {/* Right: Active & Past Orders */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-base font-bold text-white">My Orders ({orders.length})</h2>
            {orders.length === 0 ? (
              <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 text-xs text-[#949cb0]">
                No service orders placed yet. Any ScholarChina or partner service you request appears here with live status and messaging.
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] text-[#b4abff] font-bold">
                        {ord.id}
                      </span>
                      <h3 className="text-base font-bold text-white">{ord.serviceTitle}</h3>
                      <div className="text-xs text-[#949cb0]">
                        Provider: {ord.providerName} · {new Date(ord.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-white">
                        {ord.includedInPremium ? "INCLUDED" : `$${ord.price}`}
                      </div>
                      <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-mono text-[10px] font-bold uppercase">
                        {ord.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="rounded-xl bg-[#171b27] border border-[#2a3142] p-3 space-y-2">
                    {ord.messages.map((m, idx) => (
                      <div key={idx} className="text-xs">
                        <b className="text-[#b4abff] uppercase text-[10px] font-mono mr-2">{m.by}:</b>
                        <span className="text-[#e2e6f3]">{m.text}</span>
                      </div>
                    ))}
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={msgText[ord.id] || ""}
                        onChange={(e) =>
                          setMsgText((prev) => ({ ...prev, [ord.id]: e.target.value }))
                        }
                        placeholder="Write a message about this order..."
                        className="flex-1 px-3 py-1.5 rounded-lg bg-[#12151f] border border-[#2a3142] text-xs text-white outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSendMessage(ord.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#6d5ef0] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Send className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Order Actions */}
                  <div className="flex flex-wrap gap-2">
                    {ord.status !== "completed" && ord.status !== "refunded" && (
                      <button
                        type="button"
                        onClick={() => handleConfirmReceived(ord.id)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Confirm Documents Received</span>
                      </button>
                    )}
                    {ord.price > 0 &&
                      ord.status !== "refund_requested" &&
                      ord.status !== "refunded" && (
                        <button
                          type="button"
                          onClick={() => handleRequestRefund(ord.id)}
                          className="px-3.5 py-2 rounded-xl bg-[#171b27] hover:bg-rose-500/20 border border-[#2a3142] text-slate-300 hover:text-rose-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Request Refund</span>
                        </button>
                      )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
