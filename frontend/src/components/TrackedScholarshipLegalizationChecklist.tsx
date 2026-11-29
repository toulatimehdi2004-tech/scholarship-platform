"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  Download,
  FileText,
  MapPin,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  AlertCircle,
  Building2,
  Sparkles,
  Check,
} from "lucide-react";
import type { CountryPairChecklist, ChecklistSummaryResponse } from "@/lib/api";
import {
  getCountryPairChecklists,
  toggleChecklistStepProgress,
  getChecklistProgressSummary,
} from "@/lib/api";

interface TrackedScholarshipLegalizationChecklistProps {
  scholarshipId: number;
  scholarshipTitle: string;
  destinationCountry?: string;
  defaultOriginCountry?: string;
  compact?: boolean;
}

export default function TrackedScholarshipLegalizationChecklist({
  scholarshipId,
  scholarshipTitle,
  destinationCountry = "China",
  defaultOriginCountry = "Morocco",
  compact = false,
}: TrackedScholarshipLegalizationChecklistProps) {
  const [originCountry, setOriginCountry] = useState(defaultOriginCountry);
  const [data, setData] = useState<ChecklistSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(!compact);
  const [togglingStepId, setTogglingStepId] = useState<number | null>(null);

  // Load checklist steps and user progress
  const loadChecklist = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getChecklistProgressSummary({
        origin: originCountry,
        destination: destinationCountry,
        scholarship: scholarshipId,
      });

      if (res.data) {
        setData(res.data);
      } else if (res.error) {
        setError(res.error);
      }
    } catch (err: any) {
      console.error("Failed to load legalization checklist:", err);
      setError("Impossible de charger la checklist de légalisation.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChecklist();
  }, [scholarshipId, originCountry, destinationCountry]);

  // Handle checking/unchecking a step
  const handleToggle = async (stepId: number, currentCompleted: boolean) => {
    setTogglingStepId(stepId);
    try {
      const res = await toggleChecklistStepProgress({
        checklist_step: stepId,
        scholarship: scholarshipId,
        is_completed: !currentCompleted,
      });

      if (res.data) {
        // Optimistic / Local update
        setData((prev) => {
          if (!prev) return prev;
          const isNowCompleted = !currentCompleted;
          const nextCompletedIds = isNowCompleted
            ? Array.from(new Set([...prev.completed_step_ids, stepId]))
            : prev.completed_step_ids.filter((id) => id !== stepId);

          const completedCount = nextCompletedIds.length;
          const total = prev.total_steps;
          const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0;

          return {
            ...prev,
            completed_steps: completedCount,
            remaining_steps: total - completedCount,
            completion_percentage: percent,
            is_fully_prepared: completedCount >= total && total > 0,
            completed_step_ids: nextCompletedIds,
          };
        });
      }
    } catch (err) {
      console.error("Failed to toggle step:", err);
    } finally {
      setTogglingStepId(null);
    }
  };

  const totalSteps = data?.total_steps || 0;
  const completedSteps = data?.completed_steps || 0;
  const percentage = data?.completion_percentage || 0;
  const isFullyPrepared = completedSteps >= totalSteps && totalSteps > 0;

  return (
    <div className="rounded-2xl bg-white dark:bg-[#0c1424] border border-slate-200 dark:border-white/10 p-3.5 sm:p-4 text-xs transition-all shadow-sm">
      {/* ─────────────────────────────────────────────────────────────
          1. HEADER ROW: From [My Country] -> To [Target Country]
      ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-blue-500/10 dark:bg-cyan/15 text-blue-600 dark:text-cyan flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-black text-slate-900 dark:text-white">
              <span>De</span>
              <span className="px-1.5 py-0.2 rounded bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-200 font-bold">
                {originCountry === "Morocco" ? "Maroc 🇲🇦" : originCountry}
              </span>
              <span>➔</span>
              <span className="px-1.5 py-0.2 rounded bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-200 font-bold">
                {destinationCountry === "China" ? "Chine 🇨🇳" : destinationCountry}
              </span>
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">
              Légalisation & Conformité Officielle
            </div>
          </div>
        </div>

        {/* Progress Badge: e.g. "4/8 Done" */}
        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-black border flex items-center gap-1 ${
              isFullyPrepared
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30"
                : "bg-blue-500/10 dark:bg-cyan/10 text-blue-700 dark:text-cyan border-blue-500/20 dark:border-cyan/30"
            }`}
          >
            {isFullyPrepared ? (
              <Check className="w-3 h-3 text-emerald-500" />
            ) : (
              <Clock className="w-3 h-3 text-blue-500 dark:text-cyan" />
            )}
            <span>
              {completedSteps}/{totalSteps} Fait ({percentage}%)
            </span>
          </span>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
            title={isExpanded ? "Réduire" : "Déplier la checklist"}
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. PROGRESS BAR
      ───────────────────────────────────────────────────────────── */}
      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden mb-3">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isFullyPrepared
              ? "bg-gradient-to-r from-emerald-500 to-teal-400"
              : "bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan"
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3. EXPANDED CHECKLIST STEPS WITH DOWNLOAD BUTTONS
      ───────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2 pt-1 border-t border-slate-100 dark:border-white/5"
          >
            {loading ? (
              <div className="py-4 text-center text-slate-400 text-[11px]">
                Chargement des étapes de légalisation...
              </div>
            ) : error ? (
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[11px] flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{error}</span>
              </div>
            ) : totalSteps === 0 ? (
              <div className="py-2 text-center text-slate-400 text-[11px]">
                Aucune étape enregistrée pour ce couple de pays.
              </div>
            ) : (
              data?.steps.map((step) => {
                const isCompleted = data.completed_step_ids.includes(step.id);
                const isToggling = togglingStepId === step.id;

                return (
                  <div
                    key={step.id}
                    className={`rounded-xl border p-2.5 sm:p-3 transition-all ${
                      isCompleted
                        ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-500/30 text-slate-700 dark:text-slate-300"
                        : "bg-slate-50/50 dark:bg-white/[0.02] border-slate-200/80 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/15"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      {/* Checkbox */}
                      <button
                        type="button"
                        disabled={isToggling}
                        onClick={() => handleToggle(step.id, isCompleted)}
                        className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border transition-all cursor-pointer flex-shrink-0 ${
                          isCompleted
                            ? "bg-emerald-500 border-emerald-600 text-white"
                            : "border-slate-300 dark:border-white/30 bg-white dark:bg-white/5 hover:border-blue-500"
                        }`}
                      >
                        {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
                      </button>

                      <div className="flex-1 min-w-0">
                        {/* Title & Step order badge */}
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className="text-[10px] font-black px-1.5 py-0.2 rounded bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300">
                            Étape {step.step_order}
                          </span>
                          <span
                            className={`text-xs font-bold leading-tight ${
                              isCompleted
                                ? "line-through text-slate-400 dark:text-slate-500"
                                : "text-slate-900 dark:text-white"
                            }`}
                          >
                            {step.title}
                          </span>
                          {step.is_mandatory && (
                            <span className="text-[9px] font-black uppercase px-1 rounded bg-rose-500/10 text-rose-500 border border-rose-500/20">
                              Obligatoire
                            </span>
                          )}
                        </div>

                        {/* Description */}
                        {step.description && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mb-1.5">
                            {step.description}
                          </p>
                        )}

                        {/* Where to Legalize highlight */}
                        {step.where_to_legalize && (
                          <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-[10px] text-amber-800 dark:text-amber-300 flex items-start gap-1.5 mb-2">
                            <MapPin className="w-3 h-3 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                            <span>
                              <strong className="font-bold">Où légaliser :</strong>{" "}
                              {step.where_to_legalize}
                            </span>
                          </div>
                        )}

                        {/* Download button for blank forms */}
                        {step.template_download_url && (
                          <a
                            href={step.template_download_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/10 hover:bg-blue-600/20 dark:bg-cyan/15 dark:hover:bg-cyan/25 border border-blue-500/30 dark:border-cyan/30 text-blue-700 dark:text-cyan text-[11px] font-bold transition-all cursor-pointer shadow-sm"
                          >
                            <Download className="w-3.5 h-3.5 text-blue-600 dark:text-cyan" />
                            <span>Télécharger Formulaire Vierge (PDF Officiel)</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
