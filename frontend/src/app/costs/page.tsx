"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";
import StudentSidebar from "@/components/StudentSidebar";
import { useLang } from "@/lib/i18n";

type CityTier = "tier1" | "tier2" | "tier3";
type CoverageType = "full" | "partial" | "tuition" | "none";

const CITY_PRESETS: Record<CityTier, { rent: number; living: number }> = {
  tier1: { rent: 2500, living: 2200 },
  tier2: { rent: 1600, living: 1700 },
  tier3: { rent: 1100, living: 1300 },
};

export default function CostCalculatorPage() {
  const { lang } = useLang();
  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";

  const [city, setCity] = useState<CityTier>("tier1");
  const [cov, setCov] = useState<CoverageType>("full");
  const [tuition, setTuition] = useState(30000);
  const [stipend, setStipend] = useState(3000);
  const [rent, setRent] = useState(2500);
  const [living, setLiving] = useState(2200);
  const [once, setOnce] = useState(9000);
  const [madRate, setMadRate] = useState(1.39);
  const [usdRate, setUsdRate] = useState(7.1);

  const handleCityChange = (nextCity: CityTier) => {
    setCity(nextCity);
    setRent(CITY_PRESETS[nextCity].rent);
    setLiving(CITY_PRESETS[nextCity].living);
  };

  const dormCovered = cov === "full" || cov === "partial";
  const tuitionCovered = cov !== "none";

  const lines = [
    { label: "Annual Tuition", gross: tuition, covered: tuitionCovered ? tuition : 0 },
    { label: "Accommodation × 12 months", gross: rent * 12, covered: dormCovered ? rent * 12 : 0 },
    {
      label: "Food & Living × 12 months",
      gross: living * 12,
      covered: cov === "full" ? Math.min(living * 12, stipend * 12) : 0,
    },
    { label: "Flight, Visa & One-time Setup", gross: once, covered: 0 },
  ];

  const grossTotal = lines.reduce((sum, x) => sum + x.gross, 0);
  const coveredTotal = lines.reduce((sum, x) => sum + x.covered, 0);
  const youPayYear = Math.max(0, grossTotal - coveredTotal);
  const surplusYear = cov === "full" ? Math.max(0, stipend * 12 - living * 12) : 0;
  const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

  return (
    <div className="min-h-screen bg-[#0a0c12] text-[#f0f2f7] flex flex-col lg:flex-row">
      <StudentSidebar activeTab="costs" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#6d5ef0]/20 border border-[#6d5ef0]/40 text-[#b4abff] font-mono text-[11px] font-bold mb-2">
            <Calculator className="w-3.5 h-3.5" />
            CNY · MAD · USD BUDGET PLANNER
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {l === "ar"
              ? "حاسبة التكلفة الحقيقية للدراسة في الصين"
              : l === "fr"
              ? "Calculateur du Coût Réel des Études en Chine"
              : "China Study & Scholarship Cost Calculator"}
          </h1>
          <p className="text-xs sm:text-sm text-[#949cb0] mt-1">
            {l === "ar"
              ? "احسب بالضبط ما تغطيه منحة CSC وما ستحتاجه سنوياً وشهرياً باليوان والدرهم والدولار."
              : l === "fr"
              ? "Estimez ce que couvre votre bourse et votre budget réel par an et par mois en CNY, MAD et USD."
              : "See exactly what your scholarship covers and your real out-of-pocket cost in CNY, MAD, and USD."}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Inputs */}
          <div className="lg:col-span-6 rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#cfd5e6] mb-1.5">
                Chinese City Tier
              </label>
              <select
                value={city}
                onChange={(e) => handleCityChange(e.target.value as CityTier)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm text-white outline-none focus:border-[#6d5ef0]"
              >
                <option value="tier1">Tier 1 — Beijing, Shanghai, Shenzhen, Guangzhou</option>
                <option value="tier2">Tier 2 — Hangzhou, Wuhan, Nanjing, Chengdu, Xi&apos;an</option>
                <option value="tier3">Tier 3 — Harbin, Lanzhou, Kunming, Changchun</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#cfd5e6] mb-1.5">
                Scholarship Coverage
              </label>
              <select
                value={cov}
                onChange={(e) => setCov(e.target.value as CoverageType)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm text-white outline-none focus:border-[#6d5ef0]"
              >
                <option value="full">Full Scholarship (Tuition + Campus Dorm + Monthly Stipend)</option>
                <option value="partial">Partial Scholarship (Tuition + Campus Dorm)</option>
                <option value="tuition">Tuition Waiver Only (100% Tuition Covered)</option>
                <option value="none">Self-Funded (No Scholarship)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#cfd5e6] mb-1">
                  Tuition / Year (CNY)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={tuition}
                  onChange={(e) => setTuition(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#cfd5e6] mb-1">
                  Monthly Stipend (CNY)
                </label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={stipend}
                  onChange={(e) => setStipend(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#cfd5e6] mb-1">
                  Dorm / Rent per Month (CNY)
                </label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={rent}
                  onChange={(e) => setRent(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#cfd5e6] mb-1">
                  Food &amp; Living / Month (CNY)
                </label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={living}
                  onChange={(e) => setLiving(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm font-mono text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#cfd5e6] mb-1">
                One-time Travel, Visa &amp; Medical (CNY)
              </label>
              <input
                type="number"
                min={0}
                step={500}
                value={once}
                onChange={(e) => setOnce(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-sm font-mono text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] text-[#949cb0] mb-1">1 CNY → MAD</label>
                <input
                  type="number"
                  step={0.01}
                  value={madRate}
                  onChange={(e) => setMadRate(Number(e.target.value) || 1.39)}
                  className="w-full px-3 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#949cb0] mb-1">1 USD → CNY</label>
                <input
                  type="number"
                  step={0.05}
                  value={usdRate}
                  onChange={(e) => setUsdRate(Number(e.target.value) || 7.1)}
                  className="w-full px-3 py-2 rounded-xl bg-[#171b27] border border-[#2a3142] text-xs font-mono text-white"
                />
              </div>
            </div>
          </div>

          {/* Right Live Breakdown */}
          <div className="lg:col-span-6 rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-[#171b27] border border-[#2a3142]">
                <div className="text-[11px] text-[#949cb0]">You Pay · Year Total</div>
                <div className="text-xl font-black text-white font-mono mt-1">
                  {fmt(youPayYear)} CNY
                </div>
                <div className="text-[11px] text-[#b4abff] mt-0.5">
                  ≈ {fmt(youPayYear * madRate)} MAD · ${fmt(youPayYear / usdRate)}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#171b27] border border-[#2a3142]">
                <div className="text-[11px] text-[#949cb0]">Average / Month</div>
                <div className="text-xl font-black text-white font-mono mt-1">
                  {fmt(youPayYear / 12)} CNY
                </div>
                <div className="text-[11px] text-[#949cb0] mt-0.5">
                  ≈ {fmt((youPayYear / 12) * madRate)} MAD / mo
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                <div className="text-[11px] text-emerald-200">Covered by Grant</div>
                <div className="text-xl font-black text-emerald-400 font-mono mt-1">
                  {fmt(coveredTotal)} CNY
                </div>
                <div className="text-[11px] text-emerald-300 mt-0.5">
                  {grossTotal ? Math.round((coveredTotal / grossTotal) * 100) : 0}% of total cost
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {lines.map((line) => {
                const covPct = line.gross ? Math.round((line.covered / line.gross) * 100) : 0;
                const net = Math.max(0, line.gross - line.covered);
                return (
                  <div key={line.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#cfd5e6]">{line.label}</span>
                      <span className="font-mono font-bold text-white">
                        You pay: {fmt(net)} CNY{" "}
                        <span className="text-emerald-400 font-normal">({covPct}% covered)</span>
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#171b27] overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 transition-all"
                        style={{ width: `${covPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {surplusYear > 0 && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-200 font-semibold">
                + {fmt(surplusYear)} CNY / year stipend surplus remaining after food &amp; living expenses!
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
