"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getToken } from "@/lib/api";
import LiveCommunicationWidget from "@/components/LiveCommunicationWidget";
import MandatoryChoiceGateModal from "@/components/MandatoryChoiceGateModal";
import NotificationToastContainer from "@/components/NotificationToastContainer";
import PhoneWelcomeToast from "@/components/PhoneWelcomeToast";

interface PortalGateProps {
  navbar: React.ReactNode;
  children: React.ReactNode;
  footer: React.ReactNode;
}

export default function PortalGate({ navbar, children, footer }: PortalGateProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [userRole, setUserRole] = useState<string>("student");

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("is_premium");
        localStorage.removeItem("vip_pass");
        localStorage.removeItem("vip_pass_1");
        localStorage.removeItem("vip_pass_undefined");

        // Keep user in localStorage strictly in sync with paid_vip_accounts
        const userStr = localStorage.getItem("user");
        if (userStr) {
          const u = JSON.parse(userStr);
          const paid = JSON.parse(localStorage.getItem("paid_vip_accounts") || "[]");
          const isPaid = paid.includes(u.username?.toLowerCase());
          if (u.student_profile && u.student_profile.is_premium !== isPaid) {
            u.student_profile.is_premium = isPaid;
            localStorage.setItem("user", JSON.stringify(u));
          }
        }

        const savedRole = localStorage.getItem("portal_role") || "student";
        setUserRole(savedRole);
      } catch {}
    }
    setMounted(true);
  }, [pathname]);

  // The Root page `/` renders the dedicated SaaS Landing Page cleanly
  if (pathname === "/") {
    return (
      <>
        <main>{children}</main>
        <MandatoryChoiceGateModal />
        <NotificationToastContainer />
        <PhoneWelcomeToast />
      </>
    );
  }

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0c12]">
        <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-400 rounded-full animate-spin" />
      </div>
    );
  }

  // Email verification bypass
  if (pathname.startsWith("/auth/verify")) {
    return (
      <>
        {navbar}
        <main className="relative z-10 pt-16 min-h-[calc(100vh-4rem)]">{children}</main>
        {footer}
        <LiveCommunicationWidget />
        <NotificationToastContainer />
        <PhoneWelcomeToast />
      </>
    );
  }

  // Dedicated Dashboard Layout with Left Sidebar (matching Screenshot 1)
  if (
    pathname === "/student-portal" ||
    pathname.startsWith("/student-portal") ||
    pathname.startsWith("/assisted-service") ||
    pathname.startsWith("/scholarships") ||
    pathname.startsWith("/scholarship") ||
    pathname.startsWith("/tracker") ||
    pathname.startsWith("/universities") ||
    pathname.startsWith("/university") ||
    pathname.startsWith("/services") ||
    pathname.startsWith("/medical-guide") ||
    pathname.startsWith("/morocco-guide") ||
    pathname.startsWith("/flights") ||
    pathname.startsWith("/documents") ||
    pathname.startsWith("/csca") ||
    pathname.startsWith("/profile") ||
    pathname.startsWith("/apply") ||
    pathname.startsWith("/compare") ||
    pathname.startsWith("/pricing") ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/sop") ||
    pathname.startsWith("/writing-studio") ||
    pathname.startsWith("/intake-calendar") ||
    pathname.startsWith("/professor-email") ||
    pathname.startsWith("/pre-departure") ||
    pathname.startsWith("/eligibility")
  ) {
    return (
      <>
        <main className="relative z-10 min-h-screen bg-transparent">{children}</main>
        <MandatoryChoiceGateModal />
        <LiveCommunicationWidget />
        <NotificationToastContainer />
        <PhoneWelcomeToast />
      </>
    );
  }

  // University and Provider Portals full screen layout
  if (pathname.startsWith("/university-portal") || pathname.startsWith("/provider-portal")) {
    return (
      <>
        <main className="relative z-10 min-h-screen">{children}</main>
        <LiveCommunicationWidget />
        <NotificationToastContainer />
        <PhoneWelcomeToast />
      </>
    );
  }

  // All other public routes: scholarships, universities, tracker, csca, etc.
  return (
    <>
      {navbar}
      <main className="relative z-10 pt-16 min-h-[calc(100vh-4rem)]">{children}</main>
      <MandatoryChoiceGateModal />
      {footer}
      <LiveCommunicationWidget />
      <NotificationToastContainer />
      <PhoneWelcomeToast />
    </>
  );
}
