"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, FileText, RotateCcw, ArrowLeft } from "lucide-react";

type LegalTab = "terms" | "privacy" | "refund";

function LegalContent() {
  const searchParams = useSearchParams();
  const initial = (searchParams.get("tab") as LegalTab) || "terms";
  const [tab, setTab] = useState<LegalTab>(
    initial === "privacy" || initial === "refund" ? initial : "terms"
  );

  return (
    <div className="relative z-10 min-h-screen bg-[#0a0c12] text-[#f0f2f7] py-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to ScholarChina</span>
        </Link>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            ScholarChina Legal &amp; Transparency Center
          </h1>
          <p className="text-sm text-slate-400">
            Clear terms, strict document privacy, and our written Premium Admission Refund Guarantee.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "terms", label: "Terms of Use", icon: FileText },
              { id: "privacy", label: "Privacy Policy", icon: ShieldCheck },
              { id: "refund", label: "Refund & Admission Guarantee", icon: RotateCcw },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all cursor-pointer ${
                  tab === item.id
                    ? "bg-indigo-600 text-white border-indigo-400"
                    : "bg-[#12151f] text-slate-300 border-[#1d2230] hover:border-indigo-500/40"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 sm:p-8 space-y-5 text-sm leading-relaxed text-slate-300">
          {tab === "terms" && (
            <>
              <h2 className="text-xl font-bold text-white">Terms of Use</h2>
              <p>
                ScholarChina provides scholarship discovery, university databases, application tools, document checklists, and optional advisor-managed application assistance for international students applying to Chinese universities.
              </p>
              <h3 className="text-base font-bold text-white">1. Official Sources &amp; Independence</h3>
              <p>
                Every scholarship entry links directly to the official China Scholarship Council (CSC) or university portal where available. ScholarChina is an independent educational platform and is not a government agency.
              </p>
              <h3 className="text-base font-bold text-white">2. Student Approval Before Submission</h3>
              <p>
                For Premium / Assisted applications, no university or CSC form is submitted without your explicit review and approval of the target choices and supporting documents.
              </p>
              <h3 className="text-base font-bold text-white">3. Document Authenticity</h3>
              <p>
                Students are strictly responsible for providing authentic academic transcripts, diplomas, medical exams, and identification records. Forged documents result in immediate account termination.
              </p>
            </>
          )}

          {tab === "privacy" && (
            <>
              <h2 className="text-xl font-bold text-white">Privacy Policy</h2>
              <p>
                Your academic records, passport scans, medical forms, and contact details are strictly confidential. We never sell student personal information to third-party brokers or unauthorized agencies.
              </p>
              <h3 className="text-base font-bold text-white">1. Purpose of Data Collection</h3>
              <p>
                Personal data is used solely to match your profile with eligible scholarships, track document expiration dates, prepare your application documents, and coordinate advisor communication via WhatsApp or email.
              </p>
              <h3 className="text-base font-bold text-white">2. Private Document Storage</h3>
              <p>
                Uploaded student documents are isolated from public media directories and accessible only to your authenticated account and assigned admissions advisor.
              </p>
              <h3 className="text-base font-bold text-white">3. Deletion Requests</h3>
              <p>
                You may request full deletion of your account and uploaded files at any time by contacting our support desk with your Student ID.
              </p>
            </>
          )}

          {tab === "refund" && (
            <>
              <h2 className="text-xl font-bold text-white">Refund &amp; Premium Admission Guarantee</h2>
              <p>
                We believe in transparent, verifiable pricing with zero hidden agency commissions.
              </p>
              <h3 className="text-base font-bold text-white">1. Premium Done-For-You Plan ($499)</h3>
              <p>
                If none of your 3 agreed university applications result in an official admission offer, you are entitled to a written refund equal to:
              </p>
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 font-mono text-emerald-300 font-bold">
                Guaranteed Refund = $499 − Verified University Application Fees (with official receipts)
              </div>
              <h3 className="text-base font-bold text-white">2. Receipt Transparency</h3>
              <p>
                Every third-party university portal fee paid on your behalf is logged in your tracker with an uploaded official payment receipt so you always see the exact balance.
              </p>
              <h3 className="text-base font-bold text-white">3. Student Self-Apply Plan ($99)</h3>
              <p>
                Because digital platform access (585+ scholarships, official links, document vault, and writing tools) is unlocked immediately upon activation, refund requests are evaluated within 7 days if no advisor services have been consumed.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LegalPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0a0c12]" />}>
      <LegalContent />
    </Suspense>
  );
}
