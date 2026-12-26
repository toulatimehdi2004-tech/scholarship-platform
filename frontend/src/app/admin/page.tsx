"use client";

import { useState, useEffect } from "react";
import { Shield, CheckCircle2, Send, Mail } from "lucide-react";
import StudentSidebar from "@/components/StudentSidebar";
import {
  getAllAccounts,
  upsertAccount,
  getAllOrders,
  updateServiceOrder,
  getEmailOutbox,
  CHOICE_STAGE_LABELS,
  type ScAccountMeta,
  type ScServiceOrder,
  type ScOutboxEmail,
} from "@/lib/scPlatformStore";

export default function AdminTeamConsolePage() {
  const [tab, setTab] = useState<"overview" | "files" | "orders" | "accounts" | "emails">("overview");
  const [accounts, setAccounts] = useState<ScAccountMeta[]>([]);
  const [orders, setOrders] = useState<ScServiceOrder[]>([]);
  const [outbox, setOutbox] = useState<ScOutboxEmail[]>([]);
  const [updateMsg, setUpdateMsg] = useState<Record<string, string>>({});

  useEffect(() => {
    const sync = () => {
      setAccounts(Object.values(getAllAccounts()));
      setOrders(getAllOrders());
      setOutbox(getEmailOutbox());
    };
    sync();
    window.addEventListener("sc_store_updated", sync);
    return () => window.removeEventListener("sc_store_updated", sync);
  }, []);

  const students = accounts.filter((a) => a.role === "student");
  const premiumStudents = students.filter((a) => a.plan === "premium");
  const partners = accounts.filter((a) => a.role === "provider" || a.role === "university");
  const revenue = students.reduce(
    (sum, s) => sum + (s.payments || []).reduce((acc, p) => acc + p.amount, 0),
    0
  );
  const studentsWithChoices = students.filter((s) => (s.choices || []).length > 0);

  const handleStageChange = (studentEmail: string, choiceIdx: number, nextStage: number) => {
    const target = getAllAccounts()[studentEmail];
    if (!target) return;
    const nextChoices = target.choices.map((c, i) =>
      i === choiceIdx ? { ...c, stage: nextStage } : c
    );
    upsertAccount({ email: studentEmail, choices: nextChoices });
  };

  const handlePostAdvisorUpdate = (studentEmail: string, choiceIdx: number) => {
    const key = `${studentEmail}_${choiceIdx}`;
    const txt = (updateMsg[key] || "").trim();
    if (!txt) return;
    const target = getAllAccounts()[studentEmail];
    if (!target) return;
    const nextChoices = target.choices.map((c, i) =>
      i === choiceIdx
        ? {
            ...c,
            updates: [...c.updates, { date: new Date().toISOString(), text: txt }],
          }
        : c
    );
    upsertAccount({ email: studentEmail, choices: nextChoices });
    setUpdateMsg((prev) => ({ ...prev, [key]: "" }));
  };

  return (
    <div className="min-h-screen bg-[#0a0c12] text-[#f0f2f7] flex flex-col lg:flex-row">
      <StudentSidebar activeTab="admin" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6">
        <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-mono text-[11px] font-bold mb-2">
              <Shield className="w-3.5 h-3.5" />
              SCHOLARCHINA TEAM CONSOLE
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Operations &amp; Advisor Desk</h1>
            <p className="text-xs text-[#949cb0] mt-1">
              Manage student 3-choice files, service orders, refunds, and partner verifications.
            </p>
          </div>
        </div>

        {/* 4 Overview KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-4">
            <div className="text-2xl font-extrabold text-white font-mono">{students.length}</div>
            <div className="text-xs text-[#949cb0] mt-1">Students</div>
          </div>
          <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-4">
            <div className="text-2xl font-extrabold text-[#b4abff] font-mono">
              {premiumStudents.length}
            </div>
            <div className="text-xs text-[#949cb0] mt-1">Premium ($499) files</div>
          </div>
          <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-4">
            <div className="text-2xl font-extrabold text-emerald-400 font-mono">${revenue}</div>
            <div className="text-xs text-[#949cb0] mt-1">Plan revenue</div>
          </div>
          <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-4">
            <div className="text-2xl font-extrabold text-white font-mono">{partners.length}</div>
            <div className="text-xs text-[#949cb0] mt-1">Partners &amp; Universities</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#1d2230] pb-3">
          {(
            [
              ["overview", "Overview"],
              ["files", `Student 3-Choice Files (${studentsWithChoices.length})`],
              ["orders", `Service Orders & Refunds (${orders.length})`],
              ["accounts", `All Accounts (${accounts.length})`],
              ["emails", `E-mails Outbox (${outbox.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                tab === id
                  ? "bg-[#6d5ef0] text-white"
                  : "bg-[#12151f] border border-[#1d2230] text-[#949cb0] hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 space-y-3">
              <h2 className="text-base font-bold text-white">Student Plan Distribution</h2>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between p-2.5 rounded-xl bg-[#171b27]">
                  <span>Free accounts</span>
                  <b className="font-mono">{students.filter((s) => !s.plan).length}</b>
                </div>
                <div className="flex justify-between p-2.5 rounded-xl bg-[#171b27]">
                  <span>Student Plan ($99)</span>
                  <b className="font-mono">{students.filter((s) => s.plan === "student").length}</b>
                </div>
                <div className="flex justify-between p-2.5 rounded-xl bg-[#171b27]">
                  <span>Premium Plan ($499)</span>
                  <b className="font-mono text-[#b4abff]">{premiumStudents.length}</b>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 space-y-3">
              <h2 className="text-base font-bold text-white">Action Queue</h2>
              <p className="text-xs text-[#949cb0]">
                Open &ldquo;Student 3-Choice Files&rdquo; to update progress stages and send timestamped advisor updates directly to any student&apos;s tracker.
              </p>
              <button
                type="button"
                onClick={() => setTab("files")}
                className="px-4 py-2 rounded-xl bg-[#6d5ef0] text-white text-xs font-bold cursor-pointer"
              >
                Manage Student Files →
              </button>
            </div>
          </div>
        )}

        {tab === "files" && (
          <div className="space-y-4">
            {studentsWithChoices.length === 0 ? (
              <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 text-xs text-[#949cb0]">
                No students have added choices yet. When a student picks their 3 target universities on `/choices`, they appear here for advisor stage updates.
              </div>
            ) : (
              studentsWithChoices.map((st) => (
                <div
                  key={st.email}
                  className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1d2230] pb-3">
                    <div>
                      <b className="text-base text-white">{st.name}</b>{" "}
                      {st.studentId && (
                        <span className="ml-2 px-2 py-0.5 rounded bg-[#6d5ef0]/20 text-[#b4abff] font-mono text-xs font-bold">
                          {st.studentId}
                        </span>
                      )}
                      <div className="text-xs text-[#949cb0]">{st.email}</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 font-mono text-xs font-bold uppercase">
                      {st.plan || "free"}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {st.choices.map((c, idx) => {
                      const key = `${st.email}_${idx}`;
                      return (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-[#171b27] border border-[#2a3142] space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <b className="text-sm text-white">
                              {idx + 1}. {c.title}
                            </b>
                            <select
                              value={c.stage}
                              onChange={(e) =>
                                handleStageChange(st.email, idx, Number(e.target.value))
                              }
                              className="px-3 py-1.5 rounded-lg bg-[#12151f] border border-[#2a3142] text-xs font-bold text-white"
                            >
                              {CHOICE_STAGE_LABELS.en.map((lbl, sIdx) => (
                                <option key={sIdx} value={sIdx}>
                                  Stage {sIdx + 1}: {lbl}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={updateMsg[key] || ""}
                              onChange={(e) =>
                                setUpdateMsg((prev) => ({ ...prev, [key]: e.target.value }))
                              }
                              placeholder="Post advisor update to student's live tracker..."
                              className="flex-1 px-3 py-1.5 rounded-lg bg-[#12151f] border border-[#2a3142] text-xs text-white outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handlePostAdvisorUpdate(st.email, idx)}
                              className="px-3 py-1.5 rounded-lg bg-[#6d5ef0] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Send className="w-3 h-3" /> Post
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "orders" && (
          <div className="space-y-3">
            {orders.length === 0 ? (
              <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 text-xs text-[#949cb0]">
                No service orders placed yet.
              </div>
            ) : (
              orders.map((o) => (
                <div
                  key={o.id}
                  className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <span className="font-mono text-[10px] text-[#b4abff] font-bold">{o.id}</span>
                    <div className="text-sm font-bold text-white">{o.serviceTitle}</div>
                    <div className="text-xs text-[#949cb0]">
                      {o.studentName} → {o.providerName} · ${o.price}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 font-mono text-[10px] font-bold uppercase">
                      {o.status.replace("_", " ")}
                    </span>
                    {o.status === "refund_requested" && (
                      <button
                        type="button"
                        onClick={() =>
                          updateServiceOrder(o.id, (ord) => ({ ...ord, status: "refunded" }))
                        }
                        className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Approve Refund
                      </button>
                    )}
                    {o.status === "paid" && (
                      <button
                        type="button"
                        onClick={() =>
                          updateServiceOrder(o.id, (ord) => ({ ...ord, status: "delivered" }))
                        }
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Deliver
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "accounts" && (
          <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-[#1d2230] text-[#949cb0] font-mono uppercase">
                <tr>
                  <th className="p-3.5">Student ID / Role</th>
                  <th className="p-3.5">Name</th>
                  <th className="p-3.5">Email</th>
                  <th className="p-3.5">Plan / Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1d2230]">
                {accounts.map((a) => (
                  <tr key={a.email}>
                    <td className="p-3.5 font-mono font-bold text-[#b4abff]">
                      {a.studentId || a.role.toUpperCase()}
                    </td>
                    <td className="p-3.5 font-semibold text-white">
                      {a.name}
                      {a.org ? ` (${a.org})` : ""}
                    </td>
                    <td className="p-3.5 text-[#949cb0]">{a.email}</td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#171b27] border border-[#2a3142] font-mono text-[10px] uppercase">
                        {a.plan || a.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "emails" && (
          <div className="space-y-3">
            {outbox.length === 0 ? (
              <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 text-xs text-[#949cb0]">
                No transactional emails dispatched yet. Welcome emails (sent via Gmail SMTP on Sign Up), Plan Activation receipts, and Service Delivery notifications appear here automatically.
              </div>
            ) : (
              outbox.map((em) => (
                <div
                  key={em.id}
                  className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-[#b4abff]" />
                      <b className="text-sm text-white">{em.subject}</b>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase ${
                        em.deliveryMode === "smtp_dispatched"
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : "bg-[#6d5ef0]/20 text-[#b4abff] border border-[#6d5ef0]/30"
                      }`}
                    >
                      {em.deliveryMode === "smtp_dispatched" ? "GMAIL SMTP SENT" : em.kind.replace("_", " ")}
                    </span>
                  </div>
                  <div className="text-xs text-[#949cb0] flex flex-wrap items-center gap-3">
                    <span>
                      To: <b className="text-white">{em.name}</b> &lt;{em.to}&gt;
                    </span>
                    <span>·</span>
                    <span>{new Date(em.date).toLocaleString()}</span>
                  </div>
                  <pre className="p-3 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs text-[#cfd5e6] whitespace-pre-wrap font-sans leading-relaxed">
                    {em.body}
                  </pre>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
