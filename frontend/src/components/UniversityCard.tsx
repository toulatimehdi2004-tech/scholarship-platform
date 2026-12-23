'use client';

import { motion } from "framer-motion";
import { MapPin, GraduationCap, CheckCircle2, ChevronRight, Glasses } from "lucide-react";
import Link from "next/link";
import type { University } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import { getUniversityCoverImage } from "@/lib/campusImages";
import UniversityLogo from "@/components/UniversityLogo";
import { useState } from "react";

export default function UniversityCard({
  university,
  index = 0,
  selectable = false,
  selected = false,
  onSelect,
}: {
  university: University;
  index?: number;
  selectable?: boolean;
  selected?: boolean;
  onSelect?: (u: University | null) => void;
}) {
  const { t, lang } = useLang();
  const [imgError, setImgError] = useState(false);
  const coverUrl = getUniversityCoverImage(university.id);

  const inner = (
    <>
      {/* Campus Photography Cover Banner */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900 group-hover:opacity-95 transition-all">
        <img
          src={imgError ? getUniversityCoverImage(university.id + 1) : coverUrl}
          alt={university.name}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
          loading="lazy"
        />

        {/* Ambient Top & Bottom Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-black/40" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          {university.is_verified ? (
            <span className="flex items-center gap-1 text-[10px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full shadow-md backdrop-blur-md">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>{t("com.verified")}</span>
            </span>
          ) : (
            <span className="flex items-center gap-1 text-[10px] font-bold bg-slate-900/80 text-slate-300 border border-white/20 px-2 py-0.5 rounded-full shadow-md backdrop-blur-md">
              <GraduationCap className="w-3 h-3 text-cyan" />
              <span>{lang === "ar" ? "جامعة رائدة" : lang === "fr" ? "Université d'élite" : "Top University"}</span>
            </span>
          )}

          <span className="flex items-center gap-1 text-[10px] font-bold bg-slate-950/85 text-cyan border border-cyan/40 px-2.5 py-0.5 rounded-full shadow-md backdrop-blur-md">
            <Glasses className="w-3 h-3 text-emerald-400" />
            <span>{lang === "ar" ? "جولة 3D VR" : lang === "fr" ? "Visite 3D VR" : "3D VR Tour"}</span>
          </span>
        </div>

        {/* Bottom Location Floating Pill */}
        <div className="absolute bottom-2.5 left-3 pointer-events-none">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/90 bg-black/60 backdrop-blur-md px-2.5 py-0.5 rounded-lg border border-white/15 shadow-sm">
            <MapPin className="w-3 h-3 text-cyan flex-shrink-0" />
            <span>{university.city || (lang === "ar" ? "الصين" : lang === "fr" ? "Chine" : "China")}{university.country ? `, ${university.country}` : ""}</span>
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <UniversityLogo
              id={university.id}
              name={university.name}
              size={34}
              rounded="full"
            />
            <h3 className="text-base font-bold text-text-primary group-hover:text-cyan transition-colors line-clamp-1 tracking-tight min-w-0">
              {university.name}
            </h3>
          </div>

          {university.tierLabel && (
            <div className="mb-2">
              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                university.tier === "c9"
                  ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                  : university.tier === "985"
                  ? "bg-blue-500/15 text-blue-300 border-blue-500/30"
                  : "bg-purple/15 text-purple border-purple/30"
              }`}>
                {university.tier === "c9" ? "🏆 " : university.tier === "985" ? "🎖️ " : "⭐ "}
                {university.tierLabel}
              </span>
            </div>
          )}

          {university.motto && (
            <p className="text-xs text-text-muted italic line-clamp-1 mb-2.5 pl-2 border-l-2 border-cyan/40">
              “{university.motto}”
            </p>
          )}

          {/* Degrees Pills */}
          {university.degrees && university.degrees.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {university.degrees.map((d) => (
                <span
                  key={d}
                  className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-white/[0.04] border border-white/10 text-slate-300"
                >
                  {d === "bachelor" ? "🎓 Bachelor" : d === "master" ? "📜 Master" : d === "phd" ? "🎖️ PhD" : "🈯 Language"}
                </span>
              ))}
            </div>
          )}

          {/* Key Programs Tags */}
          {university.popular_programs && university.popular_programs.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {university.popular_programs.slice(0, 2).map((prog) => (
                <span
                  key={prog}
                  className="px-2 py-0.5 rounded text-[10px] font-medium bg-cyan/10 border border-cyan/25 text-cyan"
                >
                  {prog}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="mt-3 pt-3 border-t border-border-glass flex items-center justify-between text-xs font-bold text-cyan group-hover:text-purple transition-colors">
          <div className="flex items-center gap-1.5">
            {university.scholarships_count ? (
              <span className="text-[11px] font-semibold text-emerald-400">
                ✨ {university.scholarships_count} {lang === "ar" ? "منحة" : lang === "fr" ? "bourses" : "grants"}
              </span>
            ) : (
              <span>
                {selectable
                  ? selected
                    ? "✓ " + university.name
                    : t("exp.viewScholarships")
                  : t("uni.viewDetails")}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-cyan">
            <span className="text-[11px] font-bold">{t("uni.viewDetails")}</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    </>
  );

  const cls =
    "glass rounded-2xl overflow-hidden card-hover group h-full flex flex-col cursor-pointer transition-all border border-border-glass relative " +
    (selected ? "border-cyan shadow-[0_0_24px_rgba(6,182,212,0.35)]" : "");

  if (selectable) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: Math.min(index, 8) * 0.04 }}
      >
        <div onClick={() => onSelect?.(selected ? null : university)} className={cls}>
          {inner}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index, 8) * 0.04 }}
    >
      <Link href={"/university/" + university.id} className={cls}>
        {inner}
      </Link>
    </motion.div>
  );
}
