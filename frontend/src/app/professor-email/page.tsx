"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Sparkles,
  Copy,
  Check,
  Send,
  Download,
  BookOpen,
  HelpCircle,
  Clock,
  User,
  GraduationCap,
  Building2,
  FileText,
  Languages,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Award,
  AlertCircle,
  Lightbulb,
} from "lucide-react";
import StudentSidebar from "@/components/StudentSidebar";
import { useLang } from "@/lib/i18n";
import {
  generateProfessorEmail,
  GenerateProfessorEmailPayload,
  GeneratedProfessorEmailResponse,
} from "@/lib/api";

interface PredefinedExample {
  title: string;
  badge: string;
  data: GenerateProfessorEmailPayload;
}

const PRESET_EXAMPLES: PredefinedExample[] = [
  {
    title: "AI & Distributed Systems",
    badge: "Computer Science",
    data: {
      studentName: "Mehdi Benali",
      nationality: "Moroccan",
      targetDegree: "Master's Degree",
      major: "Computer Science & Artificial Intelligence",
      gpa: "16.8/20 (Top 5% Mention Très Bien)",
      researchTopic: "Edge AI and Distributed Federated Systems",
      professorName: "Prof. Zhang Wei",
      universityName: "Tsinghua University",
      includeChineseSummary: true,
    },
  },
  {
    title: "Renewable Energy & Grid",
    badge: "Electrical Engineering",
    data: {
      studentName: "Yassine Mansouri",
      nationality: "Moroccan",
      targetDegree: "Ph.D. / Doctorate",
      major: "Renewable Energy & Power Engineering",
      gpa: "17.2/20 (Major de Promotion)",
      researchTopic: "Perovskite Photovoltaics and Smart Microgrid Energy Storage",
      professorName: "Prof. Chen Guang",
      universityName: "Zhejiang University",
      includeChineseSummary: true,
    },
  },
  {
    title: "Civil & Smart Infrastructure",
    badge: "Civil Engineering",
    data: {
      studentName: "Salma El Amrani",
      nationality: "Moroccan",
      targetDegree: "Master's Degree",
      major: "Structural & Earthquake Engineering",
      gpa: "16.5/20 (Honors)",
      researchTopic: "Seismic Retrofitting of Ultra-High-Performance Concrete Bridges",
      professorName: "Prof. Wang Jian",
      universityName: "Tongji University",
      includeChineseSummary: true,
    },
  },
  {
    title: "Bioinformatics & Drug Design",
    badge: "Biomedical",
    data: {
      studentName: "Amine Touhami",
      nationality: "Moroccan",
      targetDegree: "Ph.D. / Doctorate",
      major: "Biomedical Engineering & Genomics",
      gpa: "3.90/4.00 (Summa Cum Laude)",
      researchTopic: "Deep Learning Architectures for Targeted Small-Molecule Drug Discovery",
      professorName: "Prof. Li Ming",
      universityName: "Fudan University",
      includeChineseSummary: true,
    },
  },
];

export default function ProfessorEmailPage() {
  const { lang } = useLang();
  const [activeTab, setActiveTab] = useState<"email" | "study-plan" | "tips">("email");

  // Form State
  const [formData, setFormData] = useState<GenerateProfessorEmailPayload>({
    studentName: "Mehdi Benali",
    nationality: "Moroccan",
    targetDegree: "Master's Degree",
    major: "Computer Science & Artificial Intelligence",
    gpa: "16.8/20 (Top 5% Mention Très Bien)",
    researchTopic: "Edge AI and Distributed Federated Systems",
    professorName: "Prof. Zhang Wei",
    universityName: "Tsinghua University",
    includeChineseSummary: true,
  });

  // Generated Response State
  const [generated, setGenerated] = useState<GeneratedProfessorEmailResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Trigger generation on form changes or initial load
  const triggerGeneration = async (payload: GenerateProfessorEmailPayload) => {
    setLoading(true);
    try {
      const res = await generateProfessorEmail(payload);
      if (res.data) {
        setGenerated(res.data);
      } else {
        // Fallback local generator for guaranteed offline reactivity
        setGenerated(fallbackGenerateEmail(payload));
      }
    } catch {
      setGenerated(fallbackGenerateEmail(payload));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    triggerGeneration(formData);
  }, []);

  const handleChange = (field: keyof GenerateProfessorEmailPayload, value: any) => {
    const updated = { ...formData, [field]: value };
    setFormData(updated);
  };

  const handleApplyPreset = (preset: PredefinedExample) => {
    setFormData(preset.data);
    triggerGeneration(preset.data);
    showToast(`Modèle chargé: ${preset.title}`);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const copyToClipboard = (text: string, sectionId: string, label: string) => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionId);
    showToast(`${label} copié dans le presse-papiers !`);
    setTimeout(() => {
      setCopiedSection(null);
    }, 2200);
  };

  const copyFullEmail = () => {
    if (!generated) return;
    let full = `Subject: ${generated.subject}\n\n${generated.body}`;
    if (formData.includeChineseSummary && generated.chineseSummary) {
      full += `\n\n------------------------------------------------------------\n${generated.chineseSummary}`;
    }
    copyToClipboard(full, "full-email", "Email complet avec résumé chinois");
  };

  const downloadTextFile = () => {
    if (!generated) return;
    let content = `============================================================\n`;
    content += `PROFESSOR OUTREACH DOSSIER - SCHOLARCHINA\n`;
    content += `============================================================\n\n`;
    content += `TARGET SUPERVISOR: ${formData.professorName} (${formData.universityName})\n`;
    content += `PROSPECTIVE DEGREE: ${formData.targetDegree}\n`;
    content += `RESEARCH TOPIC: ${formData.researchTopic}\n`;
    content += `CANDIDATE: ${formData.studentName} (${formData.nationality})\n\n`;
    content += `------------------------------------------------------------\n`;
    content += `1. EMAIL SUBJECT LINE\n`;
    content += `------------------------------------------------------------\n`;
    content += `${generated.subject}\n\n`;
    content += `------------------------------------------------------------\n`;
    content += `2. ENGLISH OUTREACH EMAIL\n`;
    content += `------------------------------------------------------------\n`;
    content += `${generated.body}\n\n`;

    if (formData.includeChineseSummary && generated.chineseSummary) {
      content += `------------------------------------------------------------\n`;
      content += `3. CHINESE COVER SUMMARY (导师接收函自荐摘要)\n`;
      content += `------------------------------------------------------------\n`;
      content += `${generated.chineseSummary}\n\n`;
    }

    content += `------------------------------------------------------------\n`;
    content += `4. PRELIMINARY STUDY PLAN OUTLINE (4-PHASE ROADMAP)\n`;
    content += `------------------------------------------------------------\n`;
    content += `${generated.studyPlanOutline}\n\n`;
    content += `------------------------------------------------------------\n`;
    content += `5. SUPERVISOR DISPATCH ETIQUETTE & BEST PRACTICES\n`;
    content += `------------------------------------------------------------\n`;
    generated.tips.forEach((tip, idx) => {
      content += `[Tip ${idx + 1}] ${tip}\n\n`;
    });

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Email_Prof_${formData.studentName.replace(/\s+/g, "_")}_${formData.universityName.replace(/\s+/g, "_")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Dossier complet téléchargé (.txt)");
  };

  return (
    <div className="min-h-screen text-slate-100 flex flex-col lg:flex-row antialiased selection:bg-cyan/30">
      <StudentSidebar activeTab="professor-email" />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#060a14]/75 backdrop-blur-[2px] min-h-screen">
        <div className="px-4 sm:px-8 py-8 max-w-7xl w-full mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan p-0.5 flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <div className="w-full h-full bg-[#080e1c] rounded-[14px] flex items-center justify-center">
                    <Mail className="w-5 h-5 text-cyan" />
                  </div>
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
                    Professor Email & <span className="gradient-text">Study Plan Helper</span>
                  </h1>
                  <p className="text-slate-400 text-xs sm:text-sm mt-0.5">
                    Générateur d&apos;email de premier contact pour décrocher la précieuse Lettre de Pré-Admission (导师接收函) pour les bourses CSC Type B & Présidentielles.
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Actions in Header */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={downloadTextFile}
                disabled={!generated}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5 text-cyan" />
                <span>Télécharger Dossier (.txt)</span>
              </button>

              <button
                type="button"
                onClick={copyFullEmail}
                disabled={!generated}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan hover:from-blue-500 hover:to-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan/20 transition-all cursor-pointer disabled:opacity-40"
              >
                {copiedSection === "full-email" ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-950" />
                    <span>Copié !</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copier l&apos;Email</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* Preset Pills */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Exemples Rapides Clé-en-Main :
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {PRESET_EXAMPLES.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 hover:text-white transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan" />
                  <span>{preset.title}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 font-semibold">
                    {preset.badge}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Dual Pane Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Clean Form */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[#0b1222]/90 border border-white/10 rounded-2xl p-5 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-2xl pointer-events-none" />

                <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-cyan" />
                    <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                      Informations Étudiant & Encadrant
                    </h2>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan/15 text-cyan border border-cyan/30">
                    Offline Generator
                  </span>
                </div>

                <div className="space-y-4 text-xs">
                  {/* Student Full Name & Nationality */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">
                        Nom Complet de l&apos;Étudiant
                      </label>
                      <input
                        type="text"
                        value={formData.studentName}
                        onChange={(e) => handleChange("studentName", e.target.value)}
                        placeholder="Mehdi Benali"
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">
                        Nationalité
                      </label>
                      <input
                        type="text"
                        value={formData.nationality || ""}
                        onChange={(e) => handleChange("nationality", e.target.value)}
                        placeholder="Moroccan"
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan text-xs"
                      />
                    </div>
                  </div>

                  {/* Target Degree */}
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Diplôme Visé en Chine
                    </label>
                    <select
                      value={formData.targetDegree}
                      onChange={(e) => handleChange("targetDegree", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0e172a] border border-white/10 text-white focus:outline-none focus:border-cyan text-xs"
                    >
                      <option value="Master's Degree">Master&apos;s Degree (2-3 Ans - CSC Type B)</option>
                      <option value="Ph.D. / Doctorate">Ph.D. / Doctorate (3-4 Ans - CSC High-Level)</option>
                      <option value="Post-Doctoral Fellowship">Post-Doctoral Fellowship (Post-Doc)</option>
                      <option value="Bachelor's Degree">Bachelor&apos;s Degree (Undergraduate)</option>
                    </select>
                  </div>

                  {/* Major */}
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Filière / Spécialité (Discipline)
                    </label>
                    <input
                      type="text"
                      value={formData.major}
                      onChange={(e) => handleChange("major", e.target.value)}
                      placeholder="Computer Science & Artificial Intelligence"
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan text-xs"
                    />
                  </div>

                  {/* GPA / Mention */}
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Moyenne / Classement (GPA / Distinction)
                    </label>
                    <input
                      type="text"
                      value={formData.gpa || ""}
                      onChange={(e) => handleChange("gpa", e.target.value)}
                      placeholder="16.8/20 (Top 5% Mention Très Bien)"
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan text-xs"
                    />
                  </div>

                  {/* Target Professor Name & University */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">
                        Nom du Professeur Ciblé
                      </label>
                      <input
                        type="text"
                        value={formData.professorName}
                        onChange={(e) => handleChange("professorName", e.target.value)}
                        placeholder="Prof. Zhang Wei"
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">
                        Université Ciblée
                      </label>
                      <input
                        type="text"
                        value={formData.universityName}
                        onChange={(e) => handleChange("universityName", e.target.value)}
                        placeholder="Tsinghua University"
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan text-xs"
                      />
                    </div>
                  </div>

                  {/* Research Topic */}
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Sujet de Recherche Précis (Research Topic)
                    </label>
                    <textarea
                      rows={2}
                      value={formData.researchTopic}
                      onChange={(e) => handleChange("researchTopic", e.target.value)}
                      placeholder="Edge AI and Distributed Federated Systems"
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan text-xs"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Astuce : Citez les mots-clés du laboratoire du professeur pour doubler votre taux d&apos;ouverture.
                    </p>
                  </div>

                  {/* Chinese Summary Toggle (Requested Feature) */}
                  <div className="pt-2">
                    <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-rose-500/10 border border-amber-500/25 flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-base">🇨🇳</span>
                          <span className="font-bold text-white text-xs">
                            Add Short Chinese Greeting & Summary
                          </span>
                          <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded bg-amber-400 text-slate-950">
                            Recommandé
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                          Ajoute un bloc de salutation et d&apos;auto-présentation formel en chinois (导师接收函自荐摘要). Permet aux secrétaires de labo et professeurs d&apos;évaluer votre candidature en 15 secondes.
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer flex-shrink-0 mt-1">
                        <input
                          type="checkbox"
                          checked={formData.includeChineseSummary}
                          onChange={(e) => handleChange("includeChineseSummary", e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                      </label>
                    </div>
                  </div>

                  {/* Generate Button */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => triggerGeneration(formData)}
                      disabled={loading}
                      className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {loading ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4 text-cyan" />
                      )}
                      <span>Régénérer l&apos;Email & le Plan d&apos;Études</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Strategy Card */}
              <div className="bg-[#0b1222]/60 border border-white/5 rounded-2xl p-4 text-xs space-y-2.5">
                <div className="flex items-center gap-2 text-cyan font-bold">
                  <Lightbulb className="w-4 h-4 text-amber-400" />
                  <span>Règle d&apos;or pour le CSC Type B</span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  L&apos;Acceptance Letter n&apos;est pas toujours obligatoire pour postuler, mais les candidats ayant une pré-acceptation de professeur ont un taux de réussite de <strong>+82%</strong> lors des sélections universitaires.
                </p>
              </div>
            </div>

            {/* RIGHT COLUMN: Live Preview & Tabs */}
            <div className="lg:col-span-7 space-y-4">
              {/* Tabs Navigation */}
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("email")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeTab === "email"
                        ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                        : "text-slate-400 hover:text-white bg-white/5"
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email & Résumé Chinois</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("study-plan")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeTab === "study-plan"
                        ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                        : "text-slate-400 hover:text-white bg-white/5"
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Plan d&apos;Études (4 Phases)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("tips")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeTab === "tips"
                        ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                        : "text-slate-400 hover:text-white bg-white/5"
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Conseils & Horaires Chine</span>
                  </button>
                </div>

                {/* Main One-Click Copy Button */}
                <button
                  type="button"
                  onClick={copyFullEmail}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-cyan/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                  title="Copier l'objet, le corps en anglais et le bloc chinois en un clic"
                >
                  {copiedSection === "full-email" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-950" />
                      <span>Copié !</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copier l&apos;Email</span>
                    </>
                  )}
                </button>
              </div>

              {/* Tab 1: Live Email Preview */}
              {activeTab === "email" && generated && (
                <div className="space-y-4">
                  {/* Subject Line Card */}
                  <div className="bg-[#0b1222]/90 border border-white/10 rounded-2xl p-4 shadow-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Send className="w-3.5 h-3.5 text-cyan" />
                        <span>Objet de l&apos;email (Subject Line) :</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(generated.subject, "subject", "Objet de l'email")}
                        className="text-[11px] font-semibold text-cyan hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                      >
                        {copiedSection === "subject" ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copié !</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copier</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/5 font-mono text-xs text-white selection:bg-cyan/30 break-words">
                      {generated.subject}
                    </div>
                  </div>

                  {/* English Body Card */}
                  <div className="bg-[#0b1222]/90 border border-white/10 rounded-2xl p-5 shadow-lg relative">
                    <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-base">🇬🇧</span>
                        <span className="text-xs font-bold text-white uppercase tracking-wider">
                          Corps de l&apos;Email (English Letter)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(generated.body, "body", "Corps en anglais")}
                        className="text-[11px] font-semibold text-cyan hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                      >
                        {copiedSection === "body" ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copié !</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copier</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="whitespace-pre-wrap font-sans text-xs text-slate-200 leading-relaxed bg-black/25 p-4 rounded-xl border border-white/5 selection:bg-cyan/30">
                      {generated.body}
                    </div>
                  </div>

                  {/* Chinese Summary Card (Optional / Toggled) */}
                  {formData.includeChineseSummary && generated.chineseSummary && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-gradient-to-br from-[#12111d] to-[#1c141d] border border-amber-500/30 rounded-2xl p-5 shadow-lg relative overflow-hidden"
                    >
                      <div className="flex items-center justify-between mb-3 border-b border-amber-500/20 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-base">🇨🇳</span>
                          <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                            Résumé & Salutation en Chinois (中文学术自荐摘要)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(generated.chineseSummary, "chinese", "Résumé chinois")}
                          className="text-[11px] font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
                        >
                          {copiedSection === "chinese" ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span>Copié !</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copier</span>
                            </>
                          )}
                        </button>
                      </div>
                      <div className="whitespace-pre-wrap font-sans text-xs text-amber-100/90 leading-relaxed bg-black/30 p-4 rounded-xl border border-amber-500/10 selection:bg-amber-400/30">
                        {generated.chineseSummary}
                      </div>
                    </motion.div>
                  )}

                  {/* One-click Copy Email Bottom Bar */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-900/30 via-indigo-900/30 to-blue-900/30 border border-blue-500/30 flex items-center justify-between gap-4">
                    <div className="text-xs">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Prêt pour l&apos;envoi vers {formData.professorName}</span>
                      </div>
                      <div className="text-slate-400 text-[11px] mt-0.5">
                        Collez directement dans Gmail ou Outlook. N&apos;oubliez pas de joindre votre CV en PDF unique.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={copyFullEmail}
                      className="px-4 py-2 rounded-xl bg-cyan hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-cyan/25 transition-all cursor-pointer flex-shrink-0"
                    >
                      {copiedSection === "full-email" ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-950" />
                          <span>Copié !</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copier l&apos;Email</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Tab 2: Study Plan Outline */}
              {activeTab === "study-plan" && generated && (
                <div className="space-y-4">
                  <div className="bg-[#0b1222]/90 border border-white/10 rounded-2xl p-5 shadow-lg">
                    <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-cyan" />
                        <span className="text-xs font-bold text-white uppercase tracking-wider">
                          Trame du Plan d&apos;Études (Research Proposal Outline)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(generated.studyPlanOutline, "study-plan", "Plan d'études")}
                        className="text-[11px] font-semibold text-cyan hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                      >
                        {copiedSection === "study-plan" ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copié !</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copier le Plan</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="whitespace-pre-wrap font-sans text-xs text-slate-200 leading-relaxed bg-black/30 p-4 rounded-xl border border-white/5 selection:bg-cyan/30">
                      {generated.studyPlanOutline}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 3: Etiquette & Sending Tips */}
              {activeTab === "tips" && generated && (
                <div className="space-y-3">
                  <div className="bg-[#0b1222]/90 border border-white/10 rounded-2xl p-5 shadow-lg">
                    <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
                      <Clock className="w-4 h-4 text-cyan" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                        Recommandations Stratégiques pour Contacter un Enseignant Chinois
                      </h3>
                    </div>

                    <div className="space-y-3 text-xs">
                      {generated.tips.map((tip, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-white/5 border border-white/5 flex items-start gap-3"
                        >
                          <div className="w-5 h-5 rounded-lg bg-blue-500/20 text-cyan flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5">
                            {idx + 1}
                          </div>
                          <p className="text-slate-300 leading-relaxed text-[11px]">
                            {tip}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 border border-cyan/40 text-cyan text-xs font-bold shadow-2xl flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Fallback local deterministic generator matching backend logic
function fallbackGenerateEmail(payload: GenerateProfessorEmailPayload): GeneratedProfessorEmailResponse {
  const cleanProf = payload.professorName.startsWith("Prof") || payload.professorName.startsWith("Dr")
    ? payload.professorName
    : `Professor ${payload.professorName}`;

  const subject = `Prospective ${payload.targetDegree || "Master's"} Applicant (${payload.studentName}, ${payload.nationality || "Moroccan"}) - Research Inquiry in ${payload.researchTopic}`;

  const body = `Dear ${cleanProf},

I hope this email finds you well and in good health.

My name is ${payload.studentName}, a ${payload.nationality || "Moroccan"} student holding a strong academic background in ${payload.major}. I am writing to express my profound admiration for your team's research achievements at ${payload.universityName}, particularly your groundbreaking contributions to ${payload.researchTopic}.

Having studied your recent publications, I am very inspired by your laboratory's methodological rigor and innovative experimental direction. My academic background includes:
• Degree & Major: ${payload.major}
• Academic Standing / GPA: ${payload.gpa || "Honors / High Distinction"}
• Primary Research Interest: ${payload.researchTopic}

I am preparing my application for the Chinese Government Scholarship (CSC High-Level Postgraduate Program / Type B) and ${payload.universityName} Presidential Scholarship for the upcoming admissions cycle to pursue my ${payload.targetDegree || "Master's Degree"}. 

Given the direct alignment between my academic background and your laboratory's ongoing projects, I would be deeply honored to conduct my research under your distinguished supervision. May I respectfully inquire if you will have an opening for an international graduate student in your group?

If my profile meets your expectations, I would be immensely grateful if you would consider issuing a Pre-Admission / Acceptance Letter (导师接收函) to support my scholarship application.

Attached to this email, please find:
1. My detailed Curriculum Vitae (CV)
2. Certified Academic Transcripts & Degree Certificates
3. A preliminary Research Proposal / Study Plan outline (${payload.researchTopic})
4. English/Language Proficiency Certification

Thank you very much for your precious time, consideration, and guidance. I would welcome the opportunity for a brief online interview via Zoom or Tencent Meeting (VooV) at your convenience.

With highest respect and sincere gratitude,

${payload.studentName}
Email: [Your Email]
Phone / WhatsApp: [Your Phone]
Nationality: ${payload.nationality || "Moroccan"}`;

  const shortProf = cleanProf.replace("Professor", "").replace("Prof.", "").replace("Dr.", "").trim();
  const chineseSummary = `【导师接收函自荐摘要 / Chinese Cover Summary】

尊敬的 ${shortProf} 教授：

您好！

我叫 ${payload.studentName}，来自摩洛哥（${payload.nationality || "Moroccan"}）。我长期关注您在 ${payload.universityName} 主持的课题组，对您在“${payload.researchTopic}”领域的杰出成果深表敬仰。

我本科/硕士主修 ${payload.major} 专业，学术成绩优异（GPA: ${payload.gpa || "良好"}）。我计划申请中国政府奖学金（CSC 高水平研究生项目 / B类）或 ${payload.universityName} 全额奖学金，攻读 ${payload.targetDegree || "Master's"} 学位。

冒昧致信，诚挚向您自荐！若您今年招收国际留学生，恳请您审阅我的学术背景，并考虑是否能为我提供一份初步的【导师接收意向函 / Acceptance Letter】，以支持我的奖学金申报。

随信附有我的个人英文学术简历（CV）、成绩单、初步研究计划大纲及语言证书。非常感谢您在百忙之中阅读此信，祝您科研顺利，桃李芬芳！

学生：${payload.studentName}
日期：2026年`;

  const studyPlanOutline = `RESEARCH PROPOSAL & STUDY PLAN OUTLINE
Target Degree: ${payload.targetDegree || "Master's Degree"} | Discipline: ${payload.major}
Candidate: ${payload.studentName} (${payload.nationality || "Moroccan"})
Prospective Supervisor: ${cleanProf} (${payload.universityName})
Proposed Topic: ${payload.researchTopic}

I. INTRODUCTION & PROBLEM STATEMENT
• Context: Technological challenges and current frontiers in ${payload.researchTopic}.
• Specific Motivation: Bridging international research capabilities between North Africa/Morocco and China.
• Key Research Question: Formulating specific computational/experimental questions aligned with ${payload.universityName}'s lab.

II. PHASE 1: LITERATURE REVIEW & ADVANCED FOUNDATIONS (Months 1–6)
• Complete required core graduate coursework in ${payload.major} at ${payload.universityName}.
• Master lab benchmark tools, high-performance computing setups, and domain-specific frameworks.
• Conduct systematic literature synthesis to identify unexplored niche opportunities.

III. PHASE 2: EXPERIMENTAL DESIGN & METHODOLOGY (Months 7–18)
• Formulate novel algorithmic models or laboratory testbed architecture.
• Collect empirical datasets, run baselines, and iteratively optimize pipeline parameters.
• Publish intermediate findings in peer-reviewed international conferences (e.g., IEEE / ACM / SCI).

IV. PHASE 3: ADVANCED VALIDATION & DISSERTATION COMPLETION (Months 19–30+)
• Conduct ablation experiments, real-world field validation, or industrial transferability testing.
• Draft, refine, and defend ${payload.targetDegree || "Master's Degree"} graduation dissertation under ${cleanProf}'s supervision.
• Foster bilateral international academic collaboration between Moroccan institutions and ${payload.universityName}.

V. CAREER OBJECTIVES UPON GRADUATION
• Apply doctoral/master's findings to build high-level bilateral technical partnerships and academic innovation.`;

  const tips = [
    "⏰ Best Dispatch Time: Send between 08:30 and 09:30 AM Beijing Time (Tuesday to Thursday) so your email lands on top of the professor's inbox as they arrive at their office.",
    "📎 Attachment Format: Merge your CV, Transcripts, and Research Proposal into a single consolidated PDF under 5 MB named 'CV_[YourName]_[Major].pdf'. Many professors read emails on mobile or WeChat.",
    "🎯 Subject Line Precision: Chinese professors receive dozens of spam emails daily; always specify your Name, Country, and Exact Research Topic in the subject line.",
    "⏳ Polite Follow-Up Rule: If no response after 7 to 10 working days, send exactly one polite follow-up replying to the original email thread. If no response after that, move to your next prospective supervisor.",
    "💬 Dual-Language Advantage: Including the concise Chinese summary at the bottom allows laboratory assistants and Chinese faculty to understand your request in under 15 seconds.",
  ];

  return {
    subject,
    body,
    chineseSummary,
    studyPlanOutline,
    tips,
  };
}
