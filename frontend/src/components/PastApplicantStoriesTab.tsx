"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  Clock,
  XCircle,
  MessageSquare,
  Send,
  UserCheck,
  Building2,
  GraduationCap,
  Scale,
  Languages,
  Lightbulb,
  ShieldCheck,
  AlertCircle,
  PlusCircle,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import type {
  ScholarshipDetail,
  ScholarshipExperienceSummary,
  ApplicantExperience,
  SubmitApplicantExperiencePayload,
} from "@/lib/api";
import {
  getScholarshipExperiences,
  postScholarshipExperience,
} from "@/lib/api";

interface PastApplicantStoriesTabProps {
  scholarship: ScholarshipDetail;
}

export default function PastApplicantStoriesTab({
  scholarship,
}: PastApplicantStoriesTabProps) {
  const [data, setData] = useState<ScholarshipExperienceSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterOutcome, setFilterOutcome] = useState<string>("ALL");
  const [showModal, setShowModal] = useState(false);
  const [questionsExpanded, setQuestionsExpanded] = useState(true);

  // Form state
  const [year, setYear] = useState(new Date().getFullYear());
  const [country, setCountry] = useState("Morocco");
  const [major, setMajor] = useState("");
  const [gpaDisplay, setGpaDisplay] = useState("");
  const [languageLevel, setLanguageLevel] = useState("");
  const [outcome, setOutcome] = useState<"ACCEPTED" | "WAITLISTED" | "REJECTED">("ACCEPTED");
  const [interviewQuestions, setInterviewQuestions] = useState("");
  const [adviceTip, setAdviceTip] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  // Load experience summary and reports
  const fetchExperiences = async () => {
    if (!scholarship?.id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getScholarshipExperiences(scholarship.id);
      if (res.data) {
        setData(res.data);
      } else if (res.error) {
        setError(res.error);
      }
    } catch (err: any) {
      console.error("Failed to load experiences:", err);
      setError(err?.message || "Impossible de charger les retours d'expérience.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiences();
  }, [scholarship?.id]);

  // Filter experiences by outcome
  const filteredExperiences = useMemo(() => {
    if (!data?.experiences) return [];
    if (filterOutcome === "ALL") return data.experiences;
    return data.experiences.filter((e) => e.outcome === filterOutcome);
  }, [data?.experiences, filterOutcome]);

  // Handle form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!major.trim()) {
      setSubmitError("Veuillez renseigner votre filière ou spécialité étudiée.");
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    const payload: SubmitApplicantExperiencePayload = {
      scholarship: scholarship.id,
      application_year: Number(year),
      applicant_country: country.trim() || "Morocco",
      major: major.trim(),
      gpa_display: gpaDisplay.trim() || undefined,
      language_level: languageLevel.trim() || undefined,
      outcome,
      interview_questions: interviewQuestions.trim() || undefined,
      advice_tip: adviceTip.trim() || undefined,
      is_anonymous: isAnonymous,
    };

    try {
      const res = await postScholarshipExperience(scholarship.id, payload);
      if (res.data) {
        setSubmitSuccess(
          res.data.message ||
            "Votre retour d'expérience a été soumis avec succès ! Il sera publié après vérification anti-spam."
        );
        // Reset form
        setMajor("");
        setGpaDisplay("");
        setLanguageLevel("");
        setInterviewQuestions("");
        setAdviceTip("");
        // Re-fetch data
        setTimeout(() => {
          fetchExperiences();
        }, 1500);
      } else if (res.error) {
        setSubmitError(res.error);
      }
    } catch (err: any) {
      setSubmitError(
        err?.message ||
          "Erreur lors de l'enregistrement de votre retour d'expérience."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* ─────────────────────────────────────────────────────────────
          1. STATS OVERVIEW CARDS (Calibrated Academic Benchmarks)
      ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Verified Reports */}
        <div className="rounded-2xl bg-[#0d1627]/90 border border-white/10 p-4 sm:p-5 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Retours Vérifiés
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-cyan flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white">
            {data?.totalReports || 0}
          </div>
          <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Admissions réelles publiées</span>
          </p>
        </div>

        {/* Average Accepted GPA */}
        <div className="rounded-2xl bg-[#0d1627]/90 border border-emerald-500/30 p-4 sm:p-5 relative overflow-hidden backdrop-blur-md shadow-lg shadow-emerald-500/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
              Moyenne Admis
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-300">
            {data?.averageAcceptedGpa ? `${data.averageAcceptedGpa} / 100` : "Non spécifié"}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {data?.averageAcceptedGpa
              ? `~${(data.averageAcceptedGpa / 5).toFixed(1)} / 20 au Maroc (${(data.averageAcceptedGpa / 25).toFixed(2)}/4.0)`
              : "Basé sur les profils admis"}
          </p>
        </div>

        {/* Acceptance Rate */}
        <div className="rounded-2xl bg-[#0d1627]/90 border border-white/10 p-4 sm:p-5 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Taux d&apos;Admission
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-purple-200">
            {data?.acceptanceRate !== undefined ? `${data.acceptanceRate}%` : "0%"}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {data?.acceptedCount || 0} Admis • {data?.waitlistedCount || 0} Liste d&apos;attente
          </p>
        </div>

        {/* Call to Action Card: Share Experience */}
        <div className="rounded-2xl bg-gradient-to-br from-blue-600/30 via-indigo-600/20 to-cyan/20 border border-cyan/40 p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold text-cyan uppercase tracking-wider">
              Solidarité Étudiante
            </div>
            <div className="text-sm font-black text-white mt-1">
              Vous avez postulé à cette bourse ?
            </div>
          </div>
          <button
            onClick={() => {
              setShowModal(true);
              setSubmitSuccess(null);
              setSubmitError(null);
            }}
            className="mt-3 w-full py-2 px-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan hover:brightness-110 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/30 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Partager mon Expérience</span>
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. REAL INTERVIEW QUESTIONS ASKED ACCORDION / HIGHLIGHT
      ───────────────────────────────────────────────────────────── */}
      {data?.approvedInterviewQuestions && data.approvedInterviewQuestions.length > 0 && (
        <div className="rounded-2xl bg-[#0c1424]/90 border border-amber-500/30 p-5 shadow-lg shadow-amber-500/5">
          <div
            onClick={() => setQuestionsExpanded(!questionsExpanded)}
            className="flex items-center justify-between cursor-pointer select-none"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <HelpCircle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                  <span>Questions Posées aux Entretiens Officiels</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    {data.approvedInterviewQuestions.length} questions
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Questions réelles recueillies lors des oraux devant les commissions universitaires
                </p>
              </div>
            </div>
            <button className="text-slate-400 hover:text-white transition-colors">
              {questionsExpanded ? (
                <ChevronUp className="w-5 h-5" />
              ) : (
                <ChevronDown className="w-5 h-5" />
              )}
            </button>
          </div>

          {questionsExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-4 pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-3"
            >
              {data.approvedInterviewQuestions.map((q, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-white/[0.03] border border-white/5 p-3.5 hover:border-amber-500/30 transition-all flex items-start gap-2.5"
                >
                  <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-black flex items-center justify-center flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <p className="text-xs text-slate-200 leading-relaxed font-medium">
                    &ldquo;{q}&rdquo;
                  </p>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          3. FILTER BAR FOR EXPERIENCES
      ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-cyan" />
          <h3 className="text-sm sm:text-base font-black text-white">
            Retours d&apos;Expérience Candidats ({filteredExperiences.length})
          </h3>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10 text-xs font-bold">
          <button
            onClick={() => setFilterOutcome("ALL")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              filterOutcome === "ALL"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Tous ({data?.totalReports || 0})
          </button>
          <button
            onClick={() => setFilterOutcome("ACCEPTED")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              filterOutcome === "ACCEPTED"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-400 hover:text-emerald-300"
            }`}
          >
            🏆 Admis ({data?.acceptedCount || 0})
          </button>
          <button
            onClick={() => setFilterOutcome("WAITLISTED")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              filterOutcome === "WAITLISTED"
                ? "bg-amber-600 text-white shadow-sm"
                : "text-slate-400 hover:text-amber-300"
            }`}
          >
            ⏳ Liste d&apos;attente ({data?.waitlistedCount || 0})
          </button>
          <button
            onClick={() => setFilterOutcome("REJECTED")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              filterOutcome === "REJECTED"
                ? "bg-rose-600 text-white shadow-sm"
                : "text-slate-400 hover:text-rose-300"
            }`}
          >
            Non retenus ({data?.rejectedCount || 0})
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          4. ANONYMOUS APPLICANT RESULT CARDS
      ───────────────────────────────────────────────────────────── */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 text-sm">
          <div className="w-8 h-8 border-2 border-cyan border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Chargement des retours d&apos;expérience vérifiés...
        </div>
      ) : filteredExperiences.length === 0 ? (
        <div className="rounded-2xl bg-white/[0.02] border border-dashed border-white/10 p-8 sm:p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-white/5 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-white mb-1">
            Aucun retour pour cette catégorie pour le moment
          </h4>
          <p className="text-xs text-slate-400 max-w-md mx-auto mb-4">
            Aidez les futurs étudiants marocains et internationaux en partageant votre expérience de candidature pour cette bourse.
          </p>
          <button
            onClick={() => {
              setShowModal(true);
              setSubmitSuccess(null);
              setSubmitError(null);
            }}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-md shadow-blue-600/20"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Partager mon résultat & conseils</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredExperiences.map((exp) => {
            const isAccepted = exp.outcome === "ACCEPTED";
            const isWaitlist = exp.outcome === "WAITLISTED";

            return (
              <motion.div
                key={exp.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl bg-[#0c1424]/90 border ${
                  isAccepted
                    ? "border-emerald-500/30 hover:border-emerald-400/50"
                    : isWaitlist
                    ? "border-amber-500/30 hover:border-amber-400/50"
                    : "border-white/10 hover:border-white/20"
                } p-5 sm:p-6 backdrop-blur-md shadow-lg transition-all`}
              >
                {/* Header row: Author, Outcome, Year */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm ${
                        isAccepted
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          : isWaitlist
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          : "bg-white/10 text-slate-300 border border-white/10"
                      }`}
                    >
                      {exp.is_anonymous ? "👤" : (exp.author_display?.charAt(0) || "C")}
                    </div>
                    <div>
                      <div className="text-sm font-black text-white flex items-center gap-1.5">
                        <span>{exp.author_display || `Candidat (${exp.applicant_country})`}</span>
                        <span className="text-xs">🇲🇦</span>
                      </div>
                      <div className="text-xs text-slate-400 font-medium">
                        Session d&apos;admission {exp.application_year} • {exp.major}
                      </div>
                    </div>
                  </div>

                  {/* Outcome Badge */}
                  <div>
                    {isAccepted ? (
                      <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 flex items-center gap-1.5 shadow-sm shadow-emerald-500/20">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Admis (Bourse Décrochée 🏆)</span>
                      </span>
                    ) : isWaitlist ? (
                      <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-500/20 text-amber-300 border border-amber-400/40 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span>Sur Liste d&apos;Attente ⏳</span>
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-xs font-black bg-slate-500/20 text-slate-300 border border-slate-500/40 flex items-center gap-1.5">
                        <XCircle className="w-3.5 h-3.5 text-slate-400" />
                        <span>Non Retenu</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Academic Profile Calibration (GPA & Language Test) */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-4 p-3 rounded-xl bg-white/[0.02] border border-white/5 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                      Moyenne Déclarée
                    </span>
                    <span className="font-bold text-white mt-0.5 block">
                      {exp.gpa_display || `${exp.gpa_normalized_100 || 80}/100`}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                      Score Standardisé
                    </span>
                    <span className="font-bold text-cyan mt-0.5 block">
                      {exp.gpa_normalized_100 ? `${exp.gpa_normalized_100} / 100` : "Calculé"}
                    </span>
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                      Niveau Linguistique
                    </span>
                    <span className="font-bold text-amber-300 mt-0.5 block">
                      {exp.language_level || "Non renseigné"}
                    </span>
                  </div>
                </div>

                {/* Interview Questions block */}
                {exp.interview_questions && (
                  <div className="mb-3.5 p-3.5 rounded-xl bg-blue-950/30 border border-blue-500/20 text-xs">
                    <div className="flex items-center gap-1.5 text-cyan font-bold mb-1.5 uppercase tracking-wider text-[11px]">
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Questions posées lors de l&apos;entretien :</span>
                    </div>
                    <p className="text-slate-200 leading-relaxed whitespace-pre-line italic">
                      &ldquo;{exp.interview_questions}&rdquo;
                    </p>
                  </div>
                )}

                {/* Golden Advice Tip */}
                {exp.advice_tip && (
                  <div className="p-3.5 rounded-xl bg-amber-500/[0.07] border border-amber-500/20 text-xs">
                    <div className="flex items-center gap-1.5 text-amber-400 font-bold mb-1.5 uppercase tracking-wider text-[11px]">
                      <Lightbulb className="w-3.5 h-3.5" />
                      <span>Conseil clé pour les prochains candidats :</span>
                    </div>
                    <p className="text-slate-200 leading-relaxed whitespace-pre-line font-medium">
                      {exp.advice_tip}
                    </p>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          5. "SHARE YOUR EXPERIENCE" MODAL
      ───────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0f172a] border border-white/15 p-6 sm:p-8 shadow-2xl text-slate-100"
            >
              {/* Close Button */}
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 text-cyan font-bold text-xs uppercase tracking-wider mb-1">
                <Sparkles className="w-4 h-4" />
                <span>Transparence & Entraide Étudiante</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white mb-1">
                Partagez votre Expérience d&apos;Admission
              </h2>
              <p className="text-xs text-slate-400 mb-6">
                Pour la bourse : <strong className="text-white">{scholarship.title}</strong>
              </p>

              {submitSuccess ? (
                <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                  <h4 className="text-sm font-black text-white">Merci pour votre contribution !</h4>
                  <p className="text-xs text-emerald-200">{submitSuccess}</p>
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  {submitError && (
                    <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-200 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  {/* Outcome selector */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1.5 uppercase text-[10px] tracking-wider">
                      Résultat de votre candidature *
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { val: "ACCEPTED", label: "🏆 Admis (Gagné)", col: "hover:border-emerald-500" },
                        { val: "WAITLISTED", label: "⏳ Liste d'Attente", col: "hover:border-amber-500" },
                        { val: "REJECTED", label: "❌ Non Retenu", col: "hover:border-rose-500" },
                      ].map((item) => (
                        <button
                          key={item.val}
                          type="button"
                          onClick={() => setOutcome(item.val as any)}
                          className={`py-2 px-2 rounded-xl font-extrabold border text-center transition-all cursor-pointer ${
                            outcome === item.val
                              ? "bg-blue-600 text-white border-blue-400 shadow-md shadow-blue-500/30"
                              : `bg-white/5 text-slate-300 border-white/10 ${item.col}`
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Row: Year & Country */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-bold mb-1 text-[11px]">
                        Année d&apos;Admission *
                      </label>
                      <select
                        value={year}
                        onChange={(e) => setYear(Number(e.target.value))}
                        className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-white font-medium focus:border-cyan outline-none"
                      >
                        <option value={2026} className="bg-slate-900">Session 2026</option>
                        <option value={2025} className="bg-slate-900">Session 2025</option>
                        <option value={2024} className="bg-slate-900">Session 2024</option>
                        <option value={2023} className="bg-slate-900">Session 2023</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-bold mb-1 text-[11px]">
                        Pays d&apos;Origine
                      </label>
                      <input
                        type="text"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        placeholder="Ex: Maroc, Algérie, Tunisie"
                        className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-white font-medium focus:border-cyan outline-none"
                      />
                    </div>
                  </div>

                  {/* Field of study / Major */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1 text-[11px]">
                      Filière / Spécialité postulé(e) *
                    </label>
                    <input
                      type="text"
                      required
                      value={major}
                      onChange={(e) => setMajor(e.target.value)}
                      placeholder="Ex: Intelligence Artificielle, Commerce International, Médecine..."
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-white font-medium focus:border-cyan outline-none"
                    />
                  </div>

                  {/* Row: GPA & Language Level */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-bold mb-1 text-[11px]">
                        Votre Moyenne / Note
                      </label>
                      <input
                        type="text"
                        value={gpaDisplay}
                        onChange={(e) => setGpaDisplay(e.target.value)}
                        placeholder="Ex: 16.5/20, 3.8/4.0 ou 88%"
                        className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-white font-medium focus:border-cyan outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-300 font-bold mb-1 text-[11px]">
                        Niveau de Langue (Anglais / Chinois)
                      </label>
                      <input
                        type="text"
                        value={languageLevel}
                        onChange={(e) => setLanguageLevel(e.target.value)}
                        placeholder="Ex: IELTS 7.0, HSK 4, Duolingo 120"
                        className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-white font-medium focus:border-cyan outline-none"
                      />
                    </div>
                  </div>

                  {/* Interview Questions */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1 text-[11px]">
                      Questions posées pendant votre entretien oral (si applicable)
                    </label>
                    <textarea
                      rows={3}
                      value={interviewQuestions}
                      onChange={(e) => setInterviewQuestions(e.target.value)}
                      placeholder="Ex: 1. Pourquoi choisir cette université ? 2. Présentez votre projet de recherche..."
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-white font-medium focus:border-cyan outline-none resize-none"
                    />
                  </div>

                  {/* Advice Tip */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1 text-[11px]">
                      Votre conseil clé pour les futurs candidats marocains
                    </label>
                    <textarea
                      rows={2}
                      value={adviceTip}
                      onChange={(e) => setAdviceTip(e.target.value)}
                      placeholder="Ex: Contactez les professeurs dès octobre avec un projet de recherche de 2 pages..."
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-white font-medium focus:border-cyan outline-none resize-none"
                    />
                  </div>

                  {/* Anonymous Checkbox */}
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="anonCheck"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="rounded accent-cyan w-4 h-4 cursor-pointer"
                    />
                    <label htmlFor="anonCheck" className="text-slate-300 font-medium cursor-pointer">
                      Garder mon identité 100% anonyme (affiché comme &ldquo;Anonyme (Maroc)&rdquo;)
                    </label>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan hover:brightness-110 text-white font-extrabold text-sm shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? "Envoi en cours..." : "Publier mon retour d'expérience"}</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
