"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Phone,
  Check,
  ExternalLink,
  FileText,
  Headphones,
  MessageSquare,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import { getToken, getCurrentUser, type User as UserType } from "@/lib/api";
import { sendWelcomePhoneMessage } from "@/lib/phoneWelcomeEngine";

interface CallbackRequest {
  id: string;
  fullName: string;
  phone: string;
  topic: string;
  preferredTime: string;
  createdAt: string;
  status: "pending" | "contacted";
  channel?: "call" | "whatsapp";
  note?: string;
}

export default function LiveCommunicationWidget() {
  const { lang } = useLang();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"whatsapp" | "callback" | "tickets">("whatsapp");
  const [showGreetingBubble, setShowGreetingBubble] = useState(false);
  const [user, setUser] = useState<UserType | null>(null);

  // Callback Form states
  const [callbackName, setCallbackName] = useState("");
  const [callbackPhone, setCallbackPhone] = useState("");
  const [callbackTopic, setCallbackTopic] = useState("CSCA Exam Guidance");
  const [callbackTime, setCallbackTime] = useState("morning");
  const [callbackSubmitted, setCallbackSubmitted] = useState(false);
  const [myTickets, setMyTickets] = useState<CallbackRequest[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const savedTickets = localStorage.getItem("scholarchina_callback_tickets");
      return savedTickets ? (JSON.parse(savedTickets) as CallbackRequest[]) : [];
    } catch {
      return [];
    }
  });

  // WhatsApp Message Request Form states
  const [whatsappName, setWhatsappName] = useState("");
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [whatsappTopic, setWhatsappTopic] = useState("Bourse Complète CSC (Gouvernement Chinois)");
  const [whatsappNote, setWhatsappNote] = useState("");
  const [whatsappSubmitted, setWhatsappSubmitted] = useState(false);
  const [whatsappSubmittedTicket, setWhatsappSubmittedTicket] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (getToken()) {
      getCurrentUser().then((res) => {
        if (res.data) {
          setUser(res.data);
          setCallbackName(res.data.username || "");
          setWhatsappName(res.data.username || "");
        }
      });
    }

    const handleOpenCustom = () => {
      setIsOpen(true);
      setActiveTab("whatsapp");
      setShowGreetingBubble(false);
    };
    window.addEventListener("open_live_chat", handleOpenCustom);
    window.addEventListener("scholarchina_open_advisor_chat", handleOpenCustom);

    const timer = setTimeout(() => {
      const dismissed = sessionStorage.getItem("live_chat_greeting_dismissed");
      if (!dismissed) {
        setShowGreetingBubble(true);
      }
    }, 5000);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("open_live_chat", handleOpenCustom);
      window.removeEventListener("scholarchina_open_advisor_chat", handleOpenCustom);
    };
  }, [lang]);

  const toggleOpen = () => {
    const next = !isOpen;
    setIsOpen(next);
    if (next) {
      setShowGreetingBubble(false);
      sessionStorage.setItem("live_chat_greeting_dismissed", "true");
    }
  };

  const handleCallbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!callbackPhone.trim()) return;

    const ticketNumber = "CALL-MA-" + Math.floor(100000 + Math.random() * 900000);
    const newTicket: CallbackRequest = {
      id: ticketNumber,
      fullName: callbackName.trim() || "Étudiant Candidat",
      phone: callbackPhone.trim(),
      topic: callbackTopic,
      preferredTime: callbackTime,
      createdAt:
        new Date().toLocaleDateString() +
        " " +
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "pending",
      channel: "call",
    };

    const nextTickets = [newTicket, ...myTickets];
    setMyTickets(nextTickets);
    try {
      localStorage.setItem("scholarchina_callback_tickets", JSON.stringify(nextTickets));
    } catch {}

    setCallbackSubmitted(true);

    if (callbackPhone.trim()) {
      sendWelcomePhoneMessage(
        {
          phone: callbackPhone.trim(),
          name: callbackName.trim() || user?.username,
        },
        (lang as "en" | "fr" | "ar") || "fr"
      );
    }

    setTimeout(() => {
      setCallbackSubmitted(false);
      setActiveTab("tickets");
    }, 2200);
  };

  const handleWhatsAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whatsappPhone.trim()) return;

    let cleanPhone = whatsappPhone.trim();
    if (cleanPhone.startsWith("0") && cleanPhone.length === 10) {
      cleanPhone = "+212 " + cleanPhone.slice(1);
    } else if (!cleanPhone.startsWith("+") && cleanPhone.length >= 9) {
      cleanPhone = "+212 " + cleanPhone;
    }

    const ticketNumber = "WA-MA-" + Math.floor(100000 + Math.random() * 900000);
    const newTicket: CallbackRequest = {
      id: ticketNumber,
      fullName:
        whatsappName.trim() ||
        user?.username ||
        (lang === "ar" ? "طالب مرشح" : "Étudiant Candidat"),
      phone: cleanPhone,
      topic: whatsappTopic,
      preferredTime:
        lang === "ar"
          ? "مراسلة عبر واتساب (خلال 15 دقيقة)"
          : "Message WhatsApp (sous 15 min)",
      createdAt:
        new Date().toLocaleDateString() +
        " " +
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "pending",
      channel: "whatsapp",
      note: whatsappNote.trim() || undefined,
    };

    const nextTickets = [newTicket, ...myTickets];
    setMyTickets(nextTickets);
    try {
      localStorage.setItem("scholarchina_callback_tickets", JSON.stringify(nextTickets));
    } catch {}

    setWhatsappSubmitted(true);
    setWhatsappSubmittedTicket(ticketNumber);

    if (cleanPhone.trim()) {
      sendWelcomePhoneMessage(
        {
          phone: cleanPhone.trim(),
          name: whatsappName.trim() || user?.username,
        },
        (lang as "en" | "fr" | "ar") || "fr"
      );
    }
  };

  const getWhatsAppUrl = () => {
    const advisorNumber = "212660123456";
    const textMsg = encodeURIComponent(
      `Bonjour l'équipe ScholarChina ! Je suis candidat pour étudier en Chine (2026/2027). J'aimerais avoir des informations sur les bourses CSC, le test CSCA et l'accompagnement d'admission. Mon prénom : ${user?.username || "Étudiant"}`
    );
    return `https://wa.me/${advisorNumber}?text=${textMsg}`;
  };

  return (
    <>
      {/* Floating Widget Trigger at Bottom Corner */}
      <div
        className={`fixed z-50 transition-all duration-300 bottom-5 ${
          lang === "ar" ? "left-5" : "right-5"
        }`}
      >
        {/* Proactive Greeting Pill */}
        <AnimatePresence>
          {showGreetingBubble && !isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="mb-3 max-w-xs sm:max-w-sm p-3.5 rounded-2xl glass-dark shadow-2xl border border-emerald-500/40 relative text-left bg-slate-900/95 text-white"
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowGreetingBubble(false);
                  sessionStorage.setItem("live_chat_greeting_dismissed", "true");
                }}
                className="absolute top-2 right-2 p-1 text-slate-400 hover:text-white rounded-full hover:bg-white/10"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              <div className="flex items-start gap-2.5">
                <div className="relative flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center font-bold text-slate-950 text-xs shadow-md">
                    SC
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-900 animate-pulse" />
                </div>
                <div className="pr-4">
                  <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <span>
                      {lang === "ar"
                        ? "مستشار القبول متصل عبر واتساب"
                        : "Conseiller d'Admissions WhatsApp"}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 rounded font-normal">
                      &lt; 15 min
                    </span>
                  </p>
                  <p className="text-xs text-slate-200 mt-1 leading-snug">
                    {lang === "ar"
                      ? "هل تحتاج مساعدة في اختيار التخصص أو ملف منحة CSC؟ تواصل مباشرة مع مستشارنا عبر واتساب أو الهاتف."
                      : "Une question sur votre dossier CSC ou le test CSCA ? Parlez directement à un conseiller sur WhatsApp."}
                  </p>
                  <button
                    onClick={toggleOpen}
                    className="mt-2 text-xs font-bold text-cyan hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>
                      {lang === "ar"
                        ? "التواصل عبر واتساب ➔"
                        : "Contacter un conseiller ➔"}
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Floating Bubble Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleOpen}
          aria-label="Open Advisor Support Desk"
          className="relative px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-full bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan text-white shadow-2xl shadow-emerald-500/30 border border-emerald-400/40 flex items-center gap-2 cursor-pointer group"
        >
          <span className="relative flex h-2.5 w-2.5 sm:h-3 sm:w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 sm:h-3 sm:w-3 bg-emerald-300" />
          </span>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-white group-hover:rotate-12 transition-transform duration-300" />
            <span className="text-xs sm:text-sm font-extrabold tracking-wide hidden sm:inline-block">
              {isOpen
                ? lang === "ar"
                  ? "إغلاق"
                  : "Fermer"
                : lang === "ar"
                ? "مستشار واتساب • مباشر"
                : "Conseiller WhatsApp • Direct"}
            </span>
          </div>
        </motion.button>
      </div>

      {/* Main Slide-in Advisor Support Desk Window */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm sm:hidden z-50"
            />

            <motion.div
              initial={{ opacity: 0, y: "100%" }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className={`fixed z-50 bottom-0 inset-x-0 sm:bottom-20 sm:inset-x-auto ${
                lang === "ar" ? "sm:left-6" : "sm:right-6"
              } w-full sm:w-[440px] max-w-full sm:max-w-[440px] h-[90dvh] sm:h-[600px] max-h-[90dvh] sm:max-h-[85vh] flex flex-col rounded-t-[32px] sm:rounded-3xl bg-slate-900/98 text-slate-100 border-t sm:border border-slate-700/80 shadow-2xl backdrop-blur-2xl overflow-hidden pb-[env(safe-area-inset-bottom,0px)]`}
            >
              {/* Mobile Grabber Bar */}
              <div
                className="sm:hidden flex justify-center pt-2.5 pb-1 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 cursor-grab active:cursor-grabbing"
                onClick={() => setIsOpen(false)}
              >
                <div className="w-10 h-1.5 rounded-full bg-white/25 active:bg-white/40" />
              </div>

              {/* Header: Human Advisor Desk */}
              <div className="p-3.5 sm:p-4 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 border-b border-white/10 relative">
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                    <div className="relative flex-shrink-0">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan text-slate-950 flex items-center justify-center font-black text-xs sm:text-sm shadow-md">
                        SC
                      </div>
                      <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-400 border-2 border-slate-900" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h3 className="text-xs sm:text-sm font-black text-white truncate">
                          {lang === "ar"
                            ? "مكتب مستشاري القبول المباشر"
                            : "Desk d'Assistance & Conseillers"}
                        </h3>
                        <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase flex-shrink-0">
                          LIVE
                        </span>
                      </div>
                      <p className="text-[10px] sm:text-[11px] text-slate-300 flex items-center gap-1.5 mt-0.5 truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse flex-shrink-0" />
                        <span className="truncate">
                          {lang === "ar"
                            ? "مستشارو الرباط وبكين متاحون على واتساب والهاتف"
                            : "Conseillers humains Rabat & Pékin — WhatsApp & Appel"}
                        </span>
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsOpen(false)}
                    title={lang === "ar" ? "إغلاق النافذة" : "Fermer la fenêtre"}
                    className="p-1.5 sm:p-2 rounded-xl bg-white/10 hover:bg-rose-500/30 text-white hover:text-rose-200 border border-white/15 transition-all cursor-pointer shadow-sm flex items-center justify-center flex-shrink-0"
                    aria-label="Close advisor desk"
                  >
                    <X className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>

                {/* 3-Tab Navigation: WhatsApp, Callback, Tickets */}
                <div className="grid grid-cols-3 gap-1 mt-3 p-1 rounded-xl bg-slate-950/70 border border-white/5 text-[11px] font-bold">
                  <button
                    onClick={() => setActiveTab("whatsapp")}
                    className={`py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5 min-w-0 cursor-pointer ${
                      activeTab === "whatsapp"
                        ? "bg-emerald-500 text-slate-950 font-black shadow-sm"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">WhatsApp</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("callback")}
                    className={`py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5 min-w-0 cursor-pointer ${
                      activeTab === "callback"
                        ? "bg-emerald-500 text-slate-950 font-black shadow-sm"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Headphones className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{lang === "ar" ? "اتصال" : "Rappel"}</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("tickets")}
                    className={`py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5 min-w-0 cursor-pointer ${
                      activeTab === "tickets"
                        ? "bg-emerald-500 text-slate-950 font-black shadow-sm"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">
                      {lang === "ar" ? "طلباتي" : "Tickets"} ({myTickets.length})
                    </span>
                  </button>
                </div>
              </div>

              {/* TAB 1: WHATSAPP DIRECT */}
              {activeTab === "whatsapp" && (
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between overflow-y-auto">
                  {whatsappSubmitted ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-center space-y-3.5 my-auto"
                    >
                      <div className="w-14 h-14 rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/30">
                        <Check className="w-8 h-8 stroke-[3]" />
                      </div>

                      <div>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 uppercase">
                          Réf : {whatsappSubmittedTicket}
                        </span>
                        <h4 className="text-base font-black text-white mt-2">
                          {lang === "ar" ? "تم تسجيل رقمك بنجاح !" : "Numéro Enregistré avec Succès !"}
                        </h4>
                        <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                          {lang === "ar"
                            ? `سيقوم مستشار القبول بمراسلتك عبر واتساب على الرقم ${whatsappPhone} خلال 15 دقيقة لمساعدتك في طلبك.`
                            : `Notre conseiller d'admission va vous envoyer un message WhatsApp directement au ${whatsappPhone} dans les 15 minutes.`}
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-900/60 border border-white/10 text-xs text-left text-slate-300 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-400">{lang === "ar" ? "الموضوع:" : "Sujet :"}</span>
                          <span className="font-semibold text-emerald-300">{whatsappTopic}</span>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-400">{lang === "ar" ? "وقت الاستجابة:" : "Délai de réponse :"}</span>
                          <span className="text-white font-mono font-bold">&lt; 15 min (7j/7, 9h-21h)</span>
                        </div>
                      </div>

                      <div className="space-y-2 pt-1">
                        <button
                          onClick={() => {
                            setWhatsappSubmitted(false);
                            setWhatsappPhone("");
                            setWhatsappNote("");
                          }}
                          className="w-full py-2.5 px-3 rounded-xl glass hover:bg-white/10 text-xs font-bold text-slate-200 cursor-pointer transition-colors"
                        >
                          {lang === "ar" ? "إرسال رقم آخر" : "Envoyer un autre numéro"}
                        </button>

                        <a
                          href={getWhatsAppUrl()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <span>
                            {lang === "ar"
                              ? "أو افتح واتساب الآن بنفسك ➔"
                              : "Ou ouvrir WhatsApp maintenant vous-même ➔"}
                          </span>
                        </a>
                      </div>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleWhatsAppSubmit} className="space-y-3">
                      <div className="text-center pb-1">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-2 shadow-md shadow-emerald-500/20">
                          <MessageSquare className="w-6 h-6" />
                        </div>
                        <h4 className="text-sm font-black text-white">
                          {lang === "ar"
                            ? "سنرسل لك رسالة عبر واتساب"
                            : "Nous vous envoyons un message WhatsApp"}
                        </h4>
                        <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                          {lang === "ar"
                            ? "أدخل رقم هاتفك وسيقوم مستشارنا بمراسلتك فوراً عبر واتساب للإجابة عن أسئلتك ومراجعة ملفك."
                            : "Entrez votre numéro et notre équipe d'admission vous écrira sur WhatsApp dans les 15 minutes."}
                        </p>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                          {lang === "ar" ? "الاسم الكامل" : "Nom & Prénom"}
                        </label>
                        <input
                          type="text"
                          value={whatsappName}
                          onChange={(e) => setWhatsappName(e.target.value)}
                          placeholder="Ex: Yassine El Amrani"
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-white/10 text-xs text-white placeholder:text-slate-500 outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                          {lang === "ar"
                            ? "رقم الواتساب المغربي أو الدولي *"
                            : "Numéro WhatsApp (Maroc ou International) *"}
                        </label>
                        <div className="relative flex items-center">
                          <span className="absolute left-3 text-xs font-mono font-bold text-emerald-400 select-none flex items-center gap-1">
                            <span>🇲🇦</span>
                            <span>+212</span>
                          </span>
                          <input
                            type="tel"
                            required
                            value={whatsappPhone}
                            onChange={(e) => setWhatsappPhone(e.target.value)}
                            placeholder="06 12 34 56 78 ou 07..."
                            className="w-full pl-20 pr-3 py-2 rounded-xl bg-slate-800 border border-emerald-500/40 text-xs text-white placeholder:text-slate-500 outline-none focus:border-emerald-500 font-mono"
                          />
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {lang === "ar"
                            ? "يقبل أرقام 06 أو 07 أو +212 أو الأرقام الدولية"
                            : "Numéros 06, 07 ou format international acceptés"}
                        </p>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                          {lang === "ar" ? "ما الذي ترغب بالاستفسار عنه؟" : "Objet de votre demande"}
                        </label>
                        <select
                          value={whatsappTopic}
                          onChange={(e) => setWhatsappTopic(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-white/10 text-xs text-white outline-none focus:border-emerald-500"
                        >
                          <option value="Bourse Complète CSC (Gouvernement Chinois)">
                            Bourse Complète CSC (Exemption 100% + Logement + Salaire)
                          </option>
                          <option value="Préparation Test CSCA 2026/2027">
                            Examen National CSCA (Matières, inscription &amp; cours)
                          </option>
                          <option value="Apostille.ma & Traduction Assermentée">
                            Légalisation Apostille &amp; Traduction des diplômes
                          </option>
                          <option value="Choix de l'Université & Programme">
                            Choix de l&apos;université (Tsinghua, PKU, SJTU...) &amp; Filière
                          </option>
                          <option value="Procédure Visa Étudiant X1 & JW202">
                            Formulaire JW202 et Visa X1 à Rabat
                          </option>
                          <option value="Autre demande urgente">Autre demande urgente</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                          {lang === "ar"
                            ? "رسالة أو تفاصيل سريعة (اختياري)"
                            : "Précision ou question rapide (facultatif)"}
                        </label>
                        <input
                          type="text"
                          value={whatsappNote}
                          onChange={(e) => setWhatsappNote(e.target.value)}
                          placeholder="Ex: J'ai un Bac SM 16/20, je veux étudier le Génie Logiciel"
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-white/10 text-xs text-white placeholder:text-slate-500 outline-none focus:border-emerald-500"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={!whatsappPhone.trim()}
                        className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 transition-all cursor-pointer mt-1"
                      >
                        <Phone className="w-4 h-4" />
                        <span>
                          {lang === "ar"
                            ? "إرسال رقمي — تواصلوا معي عبر واتساب ➔"
                            : "Envoyer mon numéro — Écrivez-moi sur WhatsApp ➔"}
                        </span>
                      </button>

                      <div className="pt-1.5 text-center">
                        <a
                          href={getWhatsAppUrl()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-emerald-400 hover:underline flex items-center justify-center gap-1 font-semibold"
                        >
                          <span>
                            {lang === "ar"
                              ? "أو فتح واتساب مباشرة مع المستشار الآن"
                              : "Ou ouvrir directement WhatsApp maintenant"}
                          </span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* TAB 2: CALLBACK REQUEST */}
              {activeTab === "callback" && (
                <div className="p-5 flex-1 flex flex-col justify-between overflow-y-auto">
                  <form onSubmit={handleCallbackSubmit} className="space-y-3.5">
                    <div>
                      <h4 className="text-sm font-black text-white flex items-center gap-1.5">
                        <Headphones className="w-4 h-4 text-emerald-400" />
                        <span>
                          {lang === "ar"
                            ? "طلب مكالمة هاتفية مجانية من مستشار"
                            : "Demande de Rappel Téléphonique Gratuit"}
                        </span>
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {lang === "ar"
                          ? "اترك رقم هاتفك وسيقوم أحد مستشارينا بالاتصال بك لمناقشة ملفك."
                          : "Renseignez vos coordonnées, notre conseiller d'admissions vous appelle au créneau souhaité."}
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        {lang === "ar" ? "الاسم الكامل" : "Nom & Prénom"}
                      </label>
                      <input
                        type="text"
                        required
                        value={callbackName}
                        onChange={(e) => setCallbackName(e.target.value)}
                        placeholder="Ex: Yassine El Amrani"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-xs text-white placeholder:text-slate-500 outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        {lang === "ar"
                          ? "رقم الهاتف المغربي (WhatsApp / Appel)"
                          : "Numéro de téléphone marocain"}
                      </label>
                      <input
                        type="tel"
                        required
                        value={callbackPhone}
                        onChange={(e) => setCallbackPhone(e.target.value)}
                        placeholder="Ex: 06 12 34 56 78 ou 07 00 11 22 33"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-xs text-white placeholder:text-slate-500 outline-none focus:border-emerald-500 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        {lang === "ar" ? "موضوع الاستفسار" : "Sujet de votre question"}
                      </label>
                      <select
                        value={callbackTopic}
                        onChange={(e) => setCallbackTopic(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-xs text-white outline-none focus:border-emerald-500"
                      >
                        <option value="CSCA Exam Guidance">Examen CSCA &amp; Choix des matières</option>
                        <option value="CSC Scholarship Application">Bourses CSC &amp; Choix de l&apos;Université</option>
                        <option value="Apostille and Translation">Apostille MAEC &amp; Traductions assermentées</option>
                        <option value="JW202 and Visa X1">Formulaire JW202 &amp; Visa Ambassade Rabat</option>
                        <option value="General Admission Questions">Question générale / Bilan d&apos;orientation</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        {lang === "ar" ? "الموعد المفضل للاتصال" : "Créneau de rappel souhaité"}
                      </label>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        {[
                          { id: "asap", label: lang === "ar" ? "في أقرب وقت" : "Dès que possible" },
                          { id: "morning", label: "Matin (9h-12h)" },
                          { id: "afternoon", label: "Après-midi (14h-18h)" },
                        ].map((slot) => (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => setCallbackTime(slot.id)}
                            className={`py-2 px-1 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                              callbackTime === slot.id
                                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500"
                                : "bg-slate-800 text-slate-400 border-white/5 hover:bg-slate-700"
                            }`}
                          >
                            {slot.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan hover:from-emerald-600 hover:to-cyan-600 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer mt-2"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>
                        {lang === "ar" ? "تأكيد طلب الاتصال المجاني" : "Demander mon Appel Gratuit"}
                      </span>
                    </button>
                  </form>

                  {callbackSubmitted && (
                    <div className="mt-3 p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold text-center">
                      {lang === "ar"
                        ? "✅ تم تسجيل طلبك بنجاح! سيتصل بك المستشار في الموعد المحدد."
                        : "✅ Demande enregistrée ! Notre conseiller vous appellera sous peu."}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: MY TICKETS */}
              {activeTab === "tickets" && (
                <div className="p-4 flex-1 overflow-y-auto space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      {lang === "ar"
                        ? "طلباتك وتذاكر التواصل المفتوحة"
                        : "Mes Demandes & Tickets de Support"}
                    </h4>
                    <span className="text-[11px] font-mono text-emerald-400 font-bold">
                      {myTickets.length} {lang === "ar" ? "طلب" : "ticket(s)"}
                    </span>
                  </div>

                  {myTickets.length === 0 ? (
                    <div className="text-center py-10 text-slate-400 space-y-3">
                      <FileText className="w-10 h-10 mx-auto opacity-30 text-slate-500" />
                      <div>
                        <p className="text-xs font-semibold text-white">
                          {lang === "ar"
                            ? "لا توجد طلبات سابقة حتى الآن."
                            : "Aucune demande enregistrée pour le moment."}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {lang === "ar"
                            ? "سجل رقمك وسنتواصل معك عبر واتساب أو الهاتف."
                            : "Laissez votre numéro pour être contacté par message WhatsApp ou appel."}
                        </p>
                      </div>
                      <div className="flex items-center justify-center gap-2 pt-1">
                        <button
                          onClick={() => setActiveTab("whatsapp")}
                          className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>{lang === "ar" ? "مراسلة عبر واتساب" : "Message WhatsApp"}</span>
                        </button>
                        <button
                          onClick={() => setActiveTab("callback")}
                          className="px-3.5 py-2 rounded-xl glass hover:bg-white/10 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          {lang === "ar" ? "طلب مكالمة" : "Rappel vocal"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    myTickets.map((t) => (
                      <div
                        key={t.id}
                        className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-emerald-400">{t.id}</span>
                            {t.channel === "whatsapp" ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                                <span>WhatsApp</span>
                                <MessageSquare className="w-2.5 h-2.5" />
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1">
                                <span>Appel</span>
                                <Phone className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            {t.status === "pending"
                              ? t.channel === "whatsapp"
                                ? lang === "ar"
                                  ? "في انتظار الرسالة"
                                  : "Message à envoyer"
                                : lang === "ar"
                                ? "في انتظار الاتصال"
                                : "En attente d'appel"
                              : lang === "ar"
                              ? "تم التواصل"
                              : "Traité"}
                          </span>
                        </div>
                        <p className="text-white font-semibold">{t.topic}</p>
                        {t.note && (
                          <p className="text-[11px] text-slate-300 italic bg-white/5 p-1.5 rounded-lg border border-white/5">
                            « {t.note} »
                          </p>
                        )}
                        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                          <span className="font-mono text-emerald-400 font-bold">{t.phone}</span>
                          <span>{t.createdAt}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
