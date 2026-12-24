"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Receipt, CheckCircle2, FileCheck2, ExternalLink } from "lucide-react";
import { useLang } from "@/lib/i18n";

interface FeeReceiptItem {
  id: string;
  label: string;
  university: string;
  amount: number;
  date: string;
  status: "verified" | "waived";
}

const PLAN_PRICE = 499;

const SAMPLE_FEES: FeeReceiptItem[] = [
  {
    id: "fee-1",
    label: "CSC Portal Application",
    university: "Choice 1 — Zhejiang University",
    amount: 0,
    date: "Zero-Fee CSC Track",
    status: "waived",
  },
  {
    id: "fee-2",
    label: "University Portal Registration",
    university: "Choice 2 — Tsinghua University",
    amount: 55,
    date: "Official Receipt #TS-2027-88",
    status: "verified",
  },
  {
    id: "fee-3",
    label: "University Portal Registration",
    university: "Choice 3 — Fudan University",
    amount: 55,
    date: "Official Receipt #FD-2027-41",
    status: "verified",
  },
];

export default function AdmissionGuaranteeCard() {
  const { lang } = useLang();
  const [includePortalFees, setIncludePortalFees] = useState(true);

  const feesTotal = includePortalFees
    ? SAMPLE_FEES.reduce((acc, f) => acc + f.amount, 0)
    : 0;
  const guaranteedRefund = Math.max(0, PLAN_PRICE - feesTotal);

  return (
    <div className="rounded-3xl bg-gradient-to-br from-emerald-950/40 via-[#0d1529] to-[#0a1020] border border-emerald-500/35 p-5 sm:p-6 shadow-2xl space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase mb-1">
              {lang === "ar" ? "ضمان استرداد مكتوب" : lang === "fr" ? "GARANTIE ÉCRITE" : "WRITTEN REFUND GUARANTEE"}
            </span>
            <h3 className="text-base sm:text-lg font-black text-white">
              {lang === "ar"
                ? "ضمان القبول المالي وحاسبة الاسترداد الشفافة ($499)"
                : lang === "fr"
                ? "Garantie d'Admission & Calculateur de Remboursement ($499)"
                : "Premium Admission Guarantee & Transparent Refund Calculator"}
            </h3>
            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
              {lang === "ar"
                ? "إذا لم تحصل على أي قبول من اختياراتك الثلاثة، نعيد لك مبلغ الباقة ($499) ناقص رسوم بوابات الجامعات المثبتة بفواتير رسمية فقط."
                : lang === "fr"
                ? "Si aucun de vos 3 choix n'aboutit à une admission, nous vous remboursons $499 moins les seuls frais officiels payés aux universités (reçus fournis)."
                : "If none of your 3 agreed university choices result in admission, we refund $499 minus only verified university portal application fees (with official receipts)."}
            </p>
          </div>
        </div>

        <Link
          href="/legal?tab=refund"
          className="text-xs font-bold text-emerald-300 hover:underline flex items-center gap-1 whitespace-nowrap self-start sm:self-center"
        >
          <span>{lang === "ar" ? "سياسة الاسترداد" : lang === "fr" ? "Politique écrite" : "Full refund policy"}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* 2-Column Ledger & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Fee Receipt Ledger */}
        <div className="lg:col-span-7 rounded-2xl bg-[#070d1b]/90 border border-white/10 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
              <Receipt className="w-4 h-4 text-amber-400" />
              <span>
                {lang === "ar"
                  ? "مثال شفاف لفواتير رسوم الجامعات (3 اختيارات)"
                  : lang === "fr"
                  ? "Transparence des frais universitaires (3 choix)"
                  : "Sample University Fee Receipts (3 Choices)"}
              </span>
            </div>
            <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includePortalFees}
                onChange={(e) => setIncludePortalFees(e.target.checked)}
                className="accent-emerald-500 rounded"
              />
              <span>
                {lang === "ar" ? "تضمين رسوم البوابات" : lang === "fr" ? "Inclure frais portails" : "Include portal fees"}
              </span>
            </label>
          </div>

          <div className="space-y-2">
            {SAMPLE_FEES.map((fee) => {
              const displayAmt = includePortalFees ? fee.amount : 0;
              return (
                <div
                  key={fee.id}
                  className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-slate-100 truncate">{fee.university}</div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                      <FileCheck2 className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                      <span className="truncate">{fee.label} · {fee.date}</span>
                    </div>
                  </div>
                  <span
                    className={`font-mono font-bold whitespace-nowrap ${
                      displayAmt === 0 ? "text-emerald-400" : "text-amber-300"
                    }`}
                  >
                    {displayAmt === 0 ? "$0.00 (Free)" : `$${displayAmt.toFixed(2)}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Exact Refund Formula Box */}
        <div className="lg:col-span-5 rounded-2xl bg-[#070d1b]/90 border border-emerald-500/30 p-4 flex flex-col justify-between space-y-3">
          <table className="w-full text-xs">
            <tbody className="divide-y divide-white/10">
              <tr>
                <td className="py-2 text-slate-300">
                  {lang === "ar" ? "سعر باقة بريميوم المدفوع" : lang === "fr" ? "Plan Premium payé" : "Premium Plan Paid"}
                </td>
                <td className="py-2 text-right font-mono font-bold text-white">
                  ${PLAN_PRICE.toFixed(2)}
                </td>
              </tr>
              <tr>
                <td className="py-2 text-slate-300">
                  {lang === "ar" ? "رسوم الجامعات المثبتة بفواتير" : lang === "fr" ? "Frais officiels (avec reçus)" : "Verified University Fees"}
                </td>
                <td className="py-2 text-right font-mono font-bold text-amber-300">
                  − ${feesTotal.toFixed(2)}
                </td>
              </tr>
              <tr>
                <td className="pt-3 font-extrabold text-white text-sm">
                  {lang === "ar" ? "المبلغ المضمون للاسترداد" : lang === "fr" ? "Remboursement garanti" : "Guaranteed Refund"}
                </td>
                <td className="pt-3 text-right font-mono font-black text-emerald-400 text-lg">
                  ${guaranteedRefund.toFixed(2)}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-emerald-200 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>
              {lang === "ar"
                ? "كل وصل دفع جامعي يُرفع مباشرة في ملف التتبع الخاص بك بشفافية 100%."
                : lang === "fr"
                ? "Chaque reçu officiel payé à une université est téléversé directement dans votre suivi."
                : "Every official receipt paid on your behalf is uploaded inside your live tracker."}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
