"use client";

import { useState, Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CreditCard, Gift, ArrowLeft, CheckCircle2 } from "lucide-react";
import { useLang } from "@/lib/i18n";
import {
  SC_PLANS,
  getCurrentAccount,
  activateStudentPlan,
  applyReferralCode,
  type ScAccountMeta,
} from "@/lib/scPlatformStore";

function CheckoutInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang } = useLang();
  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";

  const rawPlan = searchParams.get("plan") || "student";
  const kind: "student" | "premium" | "upgrade" =
    rawPlan === "premium" || rawPlan === "upgrade" ? rawPlan : "student";

  const [acc, setAcc] = useState<ScAccountMeta | null>(() => getCurrentAccount());
  const [refInput, setRefInput] = useState("");
  const [refMsg, setRefMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    const cur = getCurrentAccount();
    if (!cur) {
      router.replace(`/auth/login?msg=1&next=${encodeURIComponent(`/checkout?plan=${kind}`)}`);
    }
  }, [kind, router]);

  if (!acc) {
    return <div className="relative z-10 min-h-screen bg-[#0a0c12]" />;
  }

  const basePrice =
    kind === "upgrade"
      ? SC_PLANS.premium.price - SC_PLANS.student.price
      : SC_PLANS[kind].price;
  const label =
    kind === "upgrade"
      ? "Upgrade from Student ($99) to Premium ($499)"
      : `${SC_PLANS[kind].name[l]} — One-time (2027 cycle)`;

  const discount = kind !== "upgrade" ? Math.min(acc.refDiscount || 0, basePrice) : 0;
  const total = Math.max(0, basePrice - discount);

  const handleApplyRef = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyReferralCode(refInput);
    if (res.ok) {
      setAcc(getCurrentAccount());
      setRefMsg({ ok: true, text: "$20 friend referral discount applied!" });
    } else {
      setRefMsg({ ok: false, text: res.error || "Invalid code" });
    }
  };

  const handlePay = () => {
    setPaying(true);
    setTimeout(() => {
      activateStudentPlan(kind, total);
      try {
        sessionStorage.setItem("sc_trigger_quiz", "1");
      } catch {}
      setPaying(false);
      router.push(kind === "premium" || kind === "upgrade" ? "/choices" : "/student-portal");
    }, 550);
  };

  return (
    <div
      className="relative z-10 min-h-screen bg-[#0a0c12] text-[#f0f2f7] flex flex-col justify-center px-4 py-12"
      dir={l === "ar" ? "rtl" : "ltr"}
    >
      <div className="max-w-md w-full mx-auto rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 sm:p-8 shadow-2xl space-y-5">
        <Link
          href="/plans"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b4abff] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{l === "ar" ? "العودة إلى الباقات" : l === "fr" ? "Retour aux tarifs" : "Back to plans"}</span>
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-white">
            {l === "ar" ? "تأكيد الاشتراك" : l === "fr" ? "Validation de votre plan" : "Checkout"}
          </h1>
          <p className="text-xs text-[#949cb0] mt-0.5">
            Account: <b className="text-white">{acc.email}</b>
          </p>
        </div>

        {/* Order Summary Table */}
        <div className="rounded-xl bg-[#171b27] border border-[#2a3142] p-4">
          <div className="text-xs font-mono uppercase tracking-wider text-[#949cb0] mb-3">
            {l === "ar" ? "ملخص الطلب" : l === "fr" ? "Récapitulatif" : "Order Summary"}
          </div>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-[#2a3142]">
              <tr>
                <td className="py-2 text-[#cfd5e6]">{label}</td>
                <td className="py-2 text-right font-mono font-semibold text-white">${basePrice}</td>
              </tr>
              {discount > 0 && (
                <tr>
                  <td className="py-2 text-emerald-300 flex items-center gap-1.5">
                    <Gift className="w-3.5 h-3.5" /> Friend referral discount
                  </td>
                  <td className="py-2 text-right font-mono font-bold text-emerald-400">
                    −${discount}
                  </td>
                </tr>
              )}
              <tr>
                <th className="pt-3 text-left font-bold text-white">Total</th>
                <th className="pt-3 text-right font-mono text-xl font-black text-white">
                  ${total}
                </th>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Referral Code Form */}
        {kind !== "upgrade" && !acc.referredBy && (
          <form onSubmit={handleApplyRef} className="space-y-2">
            <label className="block text-xs font-semibold text-[#cfd5e6]">
              {l === "ar" ? "هل لديك كود دعوة من صديق؟ (-$20)" : l === "fr" ? "Code de parrainage (-20 $)" : "Have a friend's invite code? (−$20)"}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={refInput}
                onChange={(e) => setRefInput(e.target.value.toUpperCase())}
                placeholder="FRIEND-XXXX"
                className="flex-1 px-3 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs font-mono text-white outline-none focus:border-[#6d5ef0]"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-[#2a3142] text-xs font-bold text-white cursor-pointer"
              >
                Apply
              </button>
            </div>
            {refMsg && (
              <p className={`text-xs ${refMsg.ok ? "text-emerald-400" : "text-rose-400"}`}>
                {refMsg.text}
              </p>
            )}
          </form>
        )}

        <div className="p-3 rounded-xl bg-[#6d5ef0]/15 border border-[#6d5ef0]/30 text-xs text-[#d6d0ff] flex items-start gap-2">
          <CreditCard className="w-4 h-4 text-[#b4abff] flex-shrink-0 mt-0.5" />
          <span>
            Demo payment mode is active — click below to activate your plan immediately and unlock your workspace.
          </span>
        </div>

        <label className="flex items-center gap-2 text-xs text-[#949cb0]">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>
            I agree to the{" "}
            <Link href="/legal?tab=terms" className="text-[#b4abff] hover:underline">
              Terms
            </Link>{" "}
            &amp;{" "}
            <Link href="/legal?tab=refund" className="text-[#b4abff] hover:underline">
              Refund Policy
            </Link>
            .
          </span>
        </label>

        <button
          type="button"
          onClick={handlePay}
          disabled={paying}
          className="w-full py-3.5 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] disabled:opacity-50 text-white font-bold text-sm transition-colors cursor-pointer"
        >
          {paying ? "Activating plan..." : `Activate now — $${total}`}
        </button>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0a0c12]" />}>
      <CheckoutInner />
    </Suspense>
  );
}
