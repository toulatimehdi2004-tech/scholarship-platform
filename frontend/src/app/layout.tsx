import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PortalGate from "@/components/PortalGate";
import AnimatedBackground from "@/components/AnimatedBackground";
import RouteTracker from "@/components/RouteTracker";
import { ThemeProvider } from "@/lib/ThemeContext";
import { LanguageProvider } from "@/lib/i18n";
import { ApplicationModeProvider } from "@/lib/ApplicationModeContext";

export const metadata: Metadata = {
  title: "ScholarChina — Your scholarship in China, without the stress.",
  description:
    "Pick 3 Chinese universities. Your advisor prepares, translates and submits your file — and you watch every step move in your live tracker with official scholarship sources.",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html lang="en" className="dark h-full" data-sc-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600;700&family=Space+Grotesk:wght@600;700&display=swap"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var l = localStorage.getItem('site-lang');
                if (l === 'ar') {
                  document.documentElement.dir = 'rtl';
                  document.documentElement.lang = 'ar';
                } else if (l === 'fr') {
                  document.documentElement.lang = 'fr';
                  document.documentElement.dir = 'ltr';
                }

                // Landing page scoped theme (defaults to dark, persists light/dark)
                var scTheme = localStorage.getItem('sc-theme');
                document.documentElement.setAttribute('data-sc-theme', scTheme === 'light' ? 'light' : 'dark');

                // Enforce Dark Mode as the Default Theme for inner app
                var t = localStorage.getItem('theme');
                if (!t || t === 'light') {
                  localStorage.setItem('theme', 'dark');
                }
                document.documentElement.classList.add('dark');
                document.documentElement.classList.remove('light');
              } catch(e) {
                document.documentElement.classList.add('dark');
                document.documentElement.setAttribute('data-sc-theme', 'dark');
              }
            `,
          }}
        />
      </head>
      <body className="min-h-full bg-[#030712] text-foreground antialiased selection:bg-cyan/30">
        <ThemeProvider>
          <LanguageProvider>
            <ApplicationModeProvider>
              <RouteTracker />
              <AnimatedBackground />
              <PortalGate navbar={<Navbar />} footer={<Footer />}>
                {children}
              </PortalGate>
            </ApplicationModeProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
