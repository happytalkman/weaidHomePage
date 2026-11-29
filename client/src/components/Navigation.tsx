import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";

const navItems = [
  { id: "hero", key: "nav.home" },
  { id: "ontology", key: "nav.ontology" },
  { id: "three-layers", key: "nav.mechanism" },
  { id: "scenario", key: "nav.healing" },
  { id: "comparison", key: "nav.comparison" },
  { id: "video", key: "nav.video" },
  { id: "personas", key: "nav.personas" },
  { id: "tech-stack", key: "nav.techstack" },
  { id: "case-study", key: "nav.casestudy" },
];

export default function Navigation() {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState("hero");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isMobileOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);

      const sections = navItems.map((item) => {
        const el = document.getElementById(item.id);
        if (!el) return { id: item.id, top: Infinity };
        return { id: item.id, top: el.getBoundingClientRect().top };
      });

      const current = sections.reduce((closest, section) => {
        if (section.top <= 200 && section.top > closest.top) return section;
        return closest;
      }, { id: "hero", top: -Infinity });

      setActiveSection(current.id);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      setIsMobileOpen(false);
    }
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? "glass-strong py-3"
            : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          {/* Logo */}
          <button onClick={() => scrollTo("hero")} className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-[oklch(0.78_0.17_75)] flex items-center justify-center">
              <span className="text-[oklch(0.12_0.015_260)] font-bold text-sm" style={{ fontFamily: "Sora" }}>W</span>
            </div>
            <span className="text-lg font-semibold text-[oklch(0.92_0.005_80)]" style={{ fontFamily: "Sora" }}>
              WeAID
            </span>
          </button>

          {/* Desktop Nav */}
          <div className="hidden xl:flex items-center gap-0.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className={`whitespace-nowrap px-2.5 py-1.5 text-sm rounded-full transition-all duration-300 ${
                  activeSection === item.id
                    ? "bg-[oklch(0.78_0.17_75/0.15)] text-[oklch(0.78_0.17_75)]"
                    : "text-[oklch(0.65_0.01_260)] hover:text-[oklch(0.85_0.005_80)]"
                }`}
              >
                {t(item.key)}
              </button>
            ))}
            <Link href="/platform" className="ml-3 whitespace-nowrap px-3 py-1.5 text-sm rounded-full transition-all bg-[oklch(0.78_0.17_75/0.12)] text-[oklch(0.78_0.17_75)] hover:bg-[oklch(0.78_0.17_75/0.2)]" style={{ fontFamily: "Sora" }}>
              {t("nav.platform")}
            </Link>
            <Link href="/education" className="whitespace-nowrap px-3 py-1.5 text-sm rounded-full transition-all bg-[oklch(0.75_0.15_210/0.12)] text-[oklch(0.75_0.15_210)] hover:bg-[oklch(0.75_0.15_210/0.2)]" style={{ fontFamily: "Sora" }}>
              {t("nav.education")}
            </Link>
            <Link href="/automation" className="whitespace-nowrap px-3 py-1.5 text-sm rounded-full transition-all bg-[oklch(0.75_0.17_155/0.12)] text-[oklch(0.8_0.17_155)] hover:bg-[oklch(0.75_0.17_155/0.2)]" style={{ fontFamily: "Sora" }}>
              {t("nav.automation")}
            </Link>
            <Link href="/voice-operator" className="whitespace-nowrap px-3 py-1.5 text-sm rounded-full transition-all bg-[oklch(0.7_0.17_25/0.12)] text-[oklch(0.78_0.15_25)] hover:bg-[oklch(0.7_0.17_25/0.2)]" style={{ fontFamily: "Sora" }}>
              {t("nav.voiceOperator")}
            </Link>
            <LanguageSwitcher className="ml-2" />
          </div>

          {/* Mobile hamburger */}
          <div className="xl:hidden flex items-center gap-2">
            <LanguageSwitcher />
            <button
              className="p-2 text-[oklch(0.85_0.005_80)] relative z-[60]"
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              aria-label="Toggle menu"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {isMobileOpen ? (
                  <path d="M18 6L6 18M6 6l12 12" />
                ) : (
                  <path d="M3 12h18M3 6h18M3 18h18" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile slide-in drawer overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-[55] bg-black/50 backdrop-blur-sm xl:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Mobile slide-in drawer */}
      <div
        className={`fixed top-0 right-0 z-[56] h-full w-72 xl:hidden transition-transform duration-300 ease-out ${
          isMobileOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{
          background: "oklch(0.12 0.015 260 / 0.97)",
          backdropFilter: "blur(20px)",
          borderLeft: "1px solid oklch(1 0 0 / 0.08)",
        }}
      >
        <div className="pt-20 px-6 pb-8 h-full overflow-y-auto flex flex-col">
          {/* Section links */}
          <div className="space-y-1 flex-1">
            <p className="text-xs font-medium tracking-wider uppercase mb-3 px-3" style={{ color: "oklch(0.45 0.01 260)", fontFamily: "JetBrains Mono" }}>
              Sections
            </p>
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                  activeSection === item.id
                    ? "bg-[oklch(0.78_0.17_75/0.12)] text-[oklch(0.78_0.17_75)]"
                    : "text-[oklch(0.65_0.01_260)] hover:text-[oklch(0.85_0.005_80)] hover:bg-[oklch(1_0_0/0.04)]"
                }`}
              >
                {t(item.key)}
              </button>
            ))}

            {/* Divider */}
            <div className="my-4 border-t" style={{ borderColor: "oklch(1 0 0 / 0.08)" }} />

            <p className="text-xs font-medium tracking-wider uppercase mb-3 px-3" style={{ color: "oklch(0.45 0.01 260)", fontFamily: "JetBrains Mono" }}>
              Pages
            </p>
            <Link
              href="/platform"
              onClick={() => setIsMobileOpen(false)}
              className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-sm text-[oklch(0.78_0.17_75)] hover:bg-[oklch(0.78_0.17_75/0.08)] transition-all"
            >
              {t("nav.platform")}
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M5 3l4 4-4 4" /></svg>
            </Link>
            <Link
              href="/education"
              onClick={() => setIsMobileOpen(false)}
              className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-sm text-[oklch(0.75_0.15_210)] hover:bg-[oklch(0.75_0.15_210/0.08)] transition-all"
            >
              {t("nav.education")}
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M5 3l4 4-4 4" /></svg>
            </Link>
            <Link
              href="/automation"
              onClick={() => setIsMobileOpen(false)}
              className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-sm text-[oklch(0.8_0.17_155)] hover:bg-[oklch(0.8_0.17_155/0.08)] transition-all"
            >
              {t("nav.automation")}
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M5 3l4 4-4 4" /></svg>
            </Link>
            <Link
              href="/voice-operator"
              onClick={() => setIsMobileOpen(false)}
              className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-sm text-[oklch(0.78_0.15_25)] hover:bg-[oklch(0.78_0.15_25/0.08)] transition-all"
            >
              {t("nav.voiceOperator")}
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M5 3l4 4-4 4" /></svg>
            </Link>
          </div>

          {/* Footer info */}
          <div className="pt-4 border-t" style={{ borderColor: "oklch(1 0 0 / 0.08)" }}>
            <p className="text-xs" style={{ color: "oklch(0.35 0.01 260)" }}>
              WeAID Home AI Hub
            </p>
            <p className="text-xs mt-1" style={{ color: "oklch(0.30 0.01 260)" }}>
              happytalkaman@weai.kr
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
