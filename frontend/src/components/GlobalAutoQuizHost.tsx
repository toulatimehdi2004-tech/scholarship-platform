"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import SmartMatchingQuizModal from "@/components/SmartMatchingQuizModal";
import { getCurrentAccount } from "@/lib/scPlatformStore";
import { getSavedQuizResult } from "@/lib/studentId";

/**
 * Global Auto-Quiz Host (mirrors ScholarChina-site_17 app.js line 1604):
 * Automatically opens the 6-question Smart Matching Quiz 450ms after Sign Up or Login
 * on ANY student route (/plans, /student-portal, /choices, etc.) if the student
 * hasn't completed the quiz yet.
 */
export default function GlobalAutoQuizHost() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [introMode, setIntroMode] = useState(true);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    const checkAutoTrigger = () => {
      try {
        if (sessionStorage.getItem("sc_trigger_quiz") !== "1") return;
        const acc = getCurrentAccount();
        if (!acc || acc.role !== "student") return;
        sessionStorage.removeItem("sc_trigger_quiz");
        const alreadyDone = Boolean(acc.quizDone || getSavedQuizResult(acc.email));
        if (!alreadyDone) {
          timer = setTimeout(() => {
            setIntroMode(true);
            setOpen(true);
          }, 450);
        }
      } catch {}
    };

    const handleManualOpen = (ev: Event) => {
      const detail = (ev as CustomEvent<{ intro?: boolean }>).detail;
      setIntroMode(Boolean(detail?.intro));
      setOpen(true);
    };

    checkAutoTrigger();
    window.addEventListener("sc_store_updated", checkAutoTrigger);
    window.addEventListener("sc_open_quiz", handleManualOpen);

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("sc_store_updated", checkAutoTrigger);
      window.removeEventListener("sc_open_quiz", handleManualOpen);
    };
  }, [pathname]);

  if (!open) return null;

  return (
    <SmartMatchingQuizModal
      isOpen={open}
      showIntro={introMode}
      onClose={() => setOpen(false)}
    />
  );
}
