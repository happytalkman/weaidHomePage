import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const HERO_BG = "https://d2xsxph8kpxj0f.cloudfront.net/102991268/EX8cgwR4unsd9nQ2RzkqJR/hero_bg-6fRTyfjhdWEsNvhnsnBZTA.webp";

export default function HeroSection() {
  const { t } = useLanguage();

  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src={HERO_BG}
          alt="Smart home living room"
          className="w-full h-full object-cover"
        />
        {/* Dark overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-[oklch(0.12_0.015_260/0.7)] via-[oklch(0.12_0.015_260/0.5)] to-[oklch(0.12_0.015_260/0.95)]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[oklch(0.12_0.015_260/0.6)] to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8 animate-fade-in">
          <div className="w-2 h-2 rounded-full bg-[oklch(0.78_0.17_75)] animate-pulse-glow" />
          <span className="text-sm text-[oklch(0.78_0.17_75)]" style={{ fontFamily: "JetBrains Mono" }}>
            {t("hero.badge")}
          </span>
        </div>

        {/* Main title */}
        <h1
          className="text-4xl sm:text-5xl md:text-7xl font-bold leading-tight mb-6 animate-fade-in-up"
          style={{ fontFamily: "Sora" }}
        >
          <span className="text-[oklch(0.95_0.005_80)]">{t("hero.title1")}</span>
          <br />
          <span className="text-[oklch(0.78_0.17_75)] amber-text-glow">{t("hero.title2")}</span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg sm:text-xl text-[oklch(0.70_0.01_260)] max-w-2xl mx-auto mb-4 animate-fade-in-up delay-200">
          {t("hero.desc")}
        </p>

        {/* Key stat */}
        <div className="flex items-center justify-center gap-8 mt-10 animate-fade-in-up delay-400">
          <div className="text-center">
            <div className="text-3xl font-bold text-[oklch(0.78_0.17_75)]" style={{ fontFamily: "Sora" }}>{t("hero.stat1.value")}</div>
            <div className="text-xs text-[oklch(0.55_0.01_260)] mt-1">{t("hero.stat1.label")}</div>
          </div>
          <div className="w-px h-10 bg-[oklch(1_0_0/0.1)]" />
          <div className="text-center">
            <div className="text-3xl font-bold text-[oklch(0.75_0.15_210)]" style={{ fontFamily: "Sora" }}>{t("hero.stat2.value")}</div>
            <div className="text-xs text-[oklch(0.55_0.01_260)] mt-1">{t("hero.stat2.label")}</div>
          </div>
          <div className="w-px h-10 bg-[oklch(1_0_0/0.1)]" />
          <div className="text-center">
            <div className="text-3xl font-bold text-[oklch(0.85_0.005_80)]" style={{ fontFamily: "Sora" }}>{t("hero.stat3.value")}</div>
            <div className="text-xs text-[oklch(0.55_0.01_260)] mt-1">{t("hero.stat3.label")}</div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <button
          onClick={() => document.getElementById("ontology")?.scrollIntoView({ behavior: "smooth" })}
          className="flex flex-col items-center gap-2 text-[oklch(0.55_0.01_260)] hover:text-[oklch(0.78_0.17_75)] transition-colors"
        >
          <span className="text-xs">{t("hero.scroll")}</span>
          <ChevronDown size={20} />
        </button>
      </div>
    </section>
  );
}
