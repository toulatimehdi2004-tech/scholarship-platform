"use client";

import { useState, useMemo } from "react";
import { Calculator, Plus, Trash2, RotateCcw, Check, ChevronDown, Award } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { saveGpaValue } from "@/lib/studentId";

export type GpaScaleId = "20" | "100" | "5" | "4";

interface ScaleConfig {
  max: number;
  label: { en: string; fr: string; ar: string };
  steps?: [number, number][];
  fn?: (grade: number) => number;
}

const GC_SCALES: Record<GpaScaleId, ScaleConfig> = {
  "20": {
    max: 20,
    label: {
      en: "Out of 20 (Morocco / France / Francophone)",
      fr: "Sur 20 (Maroc / France / Francophone)",
      ar: "على 20 (المغرب / فرنسا)",
    },
    steps: [
      [16, 4.0],
      [14, 3.7],
      [13, 3.3],
      [12, 3.0],
      [11, 2.5],
      [10, 2.0],
      [8, 1.0],
      [0, 0.0],
    ],
  },
  "100": {
    max: 100,
    label: {
      en: "Out of 100 (Percentage / China / International)",
      fr: "Sur 100 (Pourcentage / Chine / International)",
      ar: "على 100 (النسبة المئوية / الصين)",
    },
    steps: [
      [90, 4.0],
      [85, 3.7],
      [82, 3.3],
      [78, 3.0],
      [75, 2.7],
      [72, 2.3],
      [68, 2.0],
      [64, 1.5],
      [60, 1.0],
      [0, 0.0],
    ],
  },
  "5": {
    max: 5,
    label: {
      en: "Out of 5 (Russia / 5-Point Scale)",
      fr: "Sur 5 (Échelle sur 5 / Russie)",
      ar: "على 5 (سلم 5 نقاط)",
    },
    fn: (g) => (g >= 3 ? g - 1 : 0),
    steps: [
      [5, 4.0],
      [4, 3.0],
      [3, 2.0],
      [0, 0.0],
    ],
  },
  "4": {
    max: 4,
    label: {
      en: "Out of 4 (US / CSC Standard GPA)",
      fr: "Sur 4 (GPA Standard US / CSC)",
      ar: "على 4 (المعدل التراكمي GPA)",
    },
    fn: (g) => g,
  },
};

interface CourseRow {
  id: string;
  name: string;
  grade: string;
  coef: string;
}

interface GpaCalculatorWidgetProps {
  compact?: boolean;
  actionLabel?: string;
  onApplyGpa?: (gpa: string) => void;
}

function parseNum(v: string): number | null {
  const s = v.trim().replace(",", ".");
  if (s === "") return null;
  if (/^\d+(\.\d*)?$|^\.\d+$/.test(s)) return Number(s);
  return Number.NaN;
}

function initialRows(): CourseRow[] {
  return [
    { id: "r1", name: "Mathematics / Core", grade: "", coef: "4" },
    { id: "r2", name: "Physics / Major", grade: "", coef: "3" },
    { id: "r3", name: "English / Language", grade: "", coef: "2" },
  ];
}

export default function GpaCalculatorWidget({
  compact = false,
  actionLabel,
  onApplyGpa,
}: GpaCalculatorWidgetProps) {
  const { lang } = useLang();
  const [scale, setScale] = useState<GpaScaleId>("20");
  const [rows, setRows] = useState<CourseRow[]>(initialRows);
  const [savedNotice, setSavedNotice] = useState(false);
  const [showTable, setShowTable] = useState(false);

  const scaleConfig = GC_SCALES[scale];

  const computed = useMemo(() => {
    let totalWeight = 0;
    let totalPoints = 0;
    let totalWeightedGrade = 0;
    let hasInvalid = false;

    for (const row of rows) {
      const g = parseNum(row.grade);
      const c = parseNum(row.coef) ?? 1;
      if (g === null) continue;
      if (Number.isNaN(g) || g < 0 || g > scaleConfig.max || Number.isNaN(c) || c <= 0) {
        hasInvalid = true;
        continue;
      }
      totalWeight += c;
      totalWeightedGrade += g * c;
      const gpaPts = scaleConfig.fn
        ? scaleConfig.fn(g)
        : (scaleConfig.steps?.find((s) => g >= s[0])?.[1] ?? 0);
      totalPoints += gpaPts * c;
    }

    if (!totalWeight || hasInvalid) {
      return { gpa: null as number | null, avg: null as number | null, hasInvalid };
    }

    const r2 = (n: number) => Math.round((n + 1e-9) * 100) / 100;
    return {
      gpa: r2(totalPoints / totalWeight),
      avg: r2(totalWeightedGrade / totalWeight),
      hasInvalid: false,
    };
  }, [rows, scaleConfig]);

  const cscTier = useMemo(() => {
    if (computed.gpa === null) return null;
    if (computed.gpa >= 3.5) {
      return {
        color: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
        label:
          lang === "ar"
            ? "ممتاز — مؤهل لجامعات C9 ومنح CSC الكاملة"
            : lang === "fr"
            ? "Excellent — Compétitif C9 & Bourse CSC 100%"
            : "Excellent — Competitive for C9 & Full CSC",
      };
    }
    if (computed.gpa >= 3.0) {
      return {
        color: "bg-blue-500/15 text-blue-300 border-blue-500/30",
        label:
          lang === "ar"
            ? "قوي — مؤهل لمنح 985 / 211 والمنح الإقليمية"
            : lang === "fr"
            ? "Solide — Éligible 985/211 & Bourses Provinciales"
            : "Strong — Eligible for 985/211 & Provincial Grants",
      };
    }
    return {
      color: "bg-amber-500/15 text-amber-300 border-amber-500/30",
      label:
        lang === "ar"
          ? "مقبول — استهدف المنح الجامعية والإقليمية"
          : lang === "fr"
          ? "Admissible — Ciblez les bourses universitaires & provinciales"
          : "Eligible — Target University & Provincial Scholarships",
    };
  }, [computed.gpa, lang]);

  const updateRow = (id: string, field: keyof CourseRow, val: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: val } : r)));
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { id: `r-${Date.now()}-${prev.length}`, name: "", grade: "", coef: "1" },
    ]);
  };

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const handleSave = () => {
    if (computed.gpa === null) return;
    const formatted = computed.gpa.toFixed(2);
    saveGpaValue(formatted);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2400);
    onApplyGpa?.(formatted);
  };

  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";

  return (
    <div className={compact ? "space-y-3" : "rounded-3xl bg-[#0b1326]/90 border border-white/10 p-5 sm:p-6 space-y-4 shadow-xl"}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-white">
              {lang === "ar"
                ? "حاسبة ومحوّل المعدل التراكمي (GPA / 4.0)"
                : lang === "fr"
                ? "Calculateur & Convertisseur GPA (/ 4.0)"
                : "Weighted GPA Calculator & Converter (/ 4.0)"}
            </h3>
            <p className="text-[11px] text-slate-400">
              {lang === "ar"
                ? "حوّل نقطك على 20 أو 100 أو 5 مع المعاملات إلى معدل CSC الصيني فوراً."
                : lang === "fr"
                ? "Convertissez vos notes (/20, /100, /5) avec coefficients en GPA CSC."
                : "Convert /20, /100, /5, or /4 grades with coefficients to CSC 4.0 GPA."}
            </p>
          </div>
        </div>
      </div>

      {/* Grading Scale Selector */}
      <div>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
          {lang === "ar" ? "نظام التنقيط الخاص بك" : lang === "fr" ? "Votre système de notation" : "Your Grading Scale"}
        </label>
        <select
          value={scale}
          onChange={(e) => setScale(e.target.value as GpaScaleId)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#080f1f] border border-white/10 text-xs sm:text-sm text-white outline-none focus:border-indigo-400"
        >
          {(["20", "100", "5", "4"] as GpaScaleId[]).map((k) => (
            <option key={k} value={k} className="bg-slate-900 text-white">
              {GC_SCALES[k].label[l]}
            </option>
          ))}
        </select>
      </div>

      {/* Course Rows */}
      <div className="space-y-2">
        <div className="grid grid-cols-[1fr_84px_70px_32px] gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
          <span>{lang === "ar" ? "المادة (اختياري)" : lang === "fr" ? "Matière (opt.)" : "Course (opt.)"}</span>
          <span>
            {lang === "ar" ? `النقطة /${scaleConfig.max}` : lang === "fr" ? `Note /${scaleConfig.max}` : `Grade /${scaleConfig.max}`}
          </span>
          <span>{lang === "ar" ? "المعامل" : lang === "fr" ? "Coef." : "Weight"}</span>
          <span />
        </div>

        {rows.map((row, idx) => (
          <div key={row.id} className="grid grid-cols-[1fr_84px_70px_32px] gap-2 items-center">
            <input
              type="text"
              value={row.name}
              onChange={(e) => updateRow(row.id, "name", e.target.value)}
              placeholder={`${lang === "ar" ? "مادة" : lang === "fr" ? "Matière" : "Course"} ${idx + 1}`}
              className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder:text-slate-500 outline-none focus:border-indigo-400"
            />
            <input
              type="text"
              inputMode="decimal"
              value={row.grade}
              onChange={(e) => updateRow(row.id, "grade", e.target.value)}
              placeholder={scale === "20" ? "15.5" : scale === "100" ? "86" : scale === "5" ? "4.5" : "3.6"}
              className="px-2.5 py-2 rounded-xl bg-white/[0.06] border border-indigo-400/30 text-xs font-mono font-bold text-white placeholder:text-slate-500 outline-none focus:border-indigo-400"
            />
            <input
              type="text"
              inputMode="decimal"
              value={row.coef}
              onChange={(e) => updateRow(row.id, "coef", e.target.value)}
              placeholder="1"
              className="px-2.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono text-slate-200 placeholder:text-slate-500 outline-none focus:border-indigo-400"
            />
            <button
              type="button"
              onClick={() => removeRow(row.id)}
              disabled={rows.length <= 1}
              aria-label="Remove course"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 disabled:opacity-30 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={addRow}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-indigo-400" />
            <span>{lang === "ar" ? "إضافة مادة" : lang === "fr" ? "Ajouter une matière" : "Add course"}</span>
          </button>
          <button
            type="button"
            onClick={() => setRows(initialRows())}
            className="px-3 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{lang === "ar" ? "مسح" : lang === "fr" ? "Réinitialiser" : "Reset"}</span>
          </button>
        </div>
      </div>

      {/* Invalid Alert */}
      {computed.hasInvalid && (
        <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold">
          {lang === "ar"
            ? `يرجى إدخال نقط صالحة بين 0 و ${scaleConfig.max} ومعاملات أكبر من 0.`
            : lang === "fr"
            ? `Veuillez saisir des notes entre 0 et ${scaleConfig.max} et des coefficients > 0.`
            : `Please enter valid grades between 0 and ${scaleConfig.max} and positive weights.`}
        </div>
      )}

      {/* Live Result Strip */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/70 via-[#101830] to-emerald-950/40 border border-indigo-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {lang === "ar" ? "المعدل المكافئ (CSC 4.0)" : lang === "fr" ? "GPA Estimé (Échelle CSC)" : "Estimated CSC GPA"}
          </div>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-2xl sm:text-3xl font-black text-white font-mono">
              {computed.gpa !== null ? computed.gpa.toFixed(2) : "—"}
            </span>
            <span className="text-xs font-bold text-slate-400">/ 4.00</span>
            {computed.avg !== null && (
              <span className="text-xs text-indigo-300 font-semibold ml-1">
                ({computed.avg} / {scaleConfig.max})
              </span>
            )}
          </div>
          {cscTier && (
            <div className={`inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-full text-[11px] font-bold border ${cscTier.color}`}>
              <Award className="w-3 h-3" />
              <span>{cscTier.label}</span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={computed.gpa === null}
          className="px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-500/25 transition-all cursor-pointer whitespace-nowrap"
        >
          {savedNotice ? (
            <>
              <Check className="w-4 h-4" />
              <span>{lang === "ar" ? "تم الحفظ!" : lang === "fr" ? "Enregistré !" : "Saved!"}</span>
            </>
          ) : (
            <span>
              {actionLabel ||
                (lang === "ar"
                  ? "حفظ المعدل في ملفي"
                  : lang === "fr"
                  ? "Enregistrer ce GPA"
                  : "Save GPA to Profile")}
            </span>
          )}
        </button>
      </div>

      {/* Expandable Conversion Reference Table */}
      {scaleConfig.steps && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowTable((prev) => !prev)}
            className="text-[11px] font-semibold text-slate-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer transition-colors"
          >
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showTable ? "rotate-180" : ""}`} />
            <span>
              {lang === "ar"
                ? "عرض جدول التحويل المعتمد"
                : lang === "fr"
                ? "Voir la table de conversion estimée"
                : "View conversion scale table"}
            </span>
          </button>
          {showTable && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {scaleConfig.steps.map(([minGrade, pts]) => (
                <span
                  key={minGrade}
                  className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-[11px] font-mono text-slate-300"
                >
                  {minGrade}+ → <b className="text-emerald-300">{pts.toFixed(1)}</b>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
