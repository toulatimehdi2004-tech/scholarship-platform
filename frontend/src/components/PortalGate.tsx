"use client";

import { usePathname } from "next/navigation";
import LiveCommunicationWidget from "@/components/LiveCommunicationWidget";
import GlobalAutoQuizHost from "@/components/GlobalAutoQuizHost";
import NotificationToastContainer from "@/components/NotificationToastContainer";
import PhoneWelcomeToast from "@/components/PhoneWelcomeToast";

interface PortalGateProps {
  navbar: React.ReactNode;
  children: React.ReactNode;
  footer: React.ReactNode;
}

const STANDALONE_PREFIXES = [
  "/auth/login",
  "/auth/register",
  "/auth/forgot-password",
  "/login",
  "/register",
  "/checkout",
  "/legal",
];

const APP_SHELL_PREFIXES = [
  "/student-portal",
  "/assisted-service",
  "/scholarships",
  "/scholarship",
  "/universities",
  "/university",
  "/news",
  "/eligibility",
  "/compare",
  "/intake-calendar",
  "/stories",
  "/success-stories",
  "/choices",
  "/tracker",
  "/documents",
  "/writing-studio",
  "/professor-email",
  "/sop",
  "/services",
  "/cart",
  "/costs",
  "/guides",
  "/medical-guide",
  "/morocco-guide",
  "/csca",
  "/pre-departure",
  "/flights",
  "/invite",
  "/profile",
  "/plans",
  "/pricing",
  "/provider-portal",
  "/university-portal",
  "/admin",
  "/apply",
  "/dashboard",
];

export default function PortalGate({ navbar, children, footer }: PortalGateProps) {
  const pathname = usePathname();

  // 1. Root Landing Page `/` renders its own full SaaS header, footer & WhatsApp FAB
  if (pathname === "/" || pathname === "") {
    return (
      <>
        <main className="relative z-10 min-h-screen">{children}</main>
        <NotificationToastContainer />
        <PhoneWelcomeToast />
      </>
    );
  }

  // 2. Clean standalone SaaS Auth, Checkout & Legal pages (matching ScholarChina-site_17)
  if (STANDALONE_PREFIXES.some((p) => pathname.startsWith(p))) {
    return (
      <>
        <main className="relative z-10 min-h-screen">{children}</main>
        <LiveCommunicationWidget />
        <NotificationToastContainer />
        <PhoneWelcomeToast />
      </>
    );
  }

  // 3. All Unified App Shell pages (each renders StudentSidebar cleanly without duplicate top Navbar)
  if (APP_SHELL_PREFIXES.some((p) => pathname.startsWith(p))) {
    return (
      <>
        <main className="relative z-10 min-h-screen">{children}</main>
        <GlobalAutoQuizHost />
        <LiveCommunicationWidget />
        <NotificationToastContainer />
        <PhoneWelcomeToast />
      </>
    );
  }

  // Fallback for any other utility route (e.g., /auth/verify)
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
