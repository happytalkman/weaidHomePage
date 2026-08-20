import SectionWrapper from "./SectionWrapper";
import { Database, Link2, Zap } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function OntologyIntro() {
  const { t, lang } = useLanguage();

  const components = [
    {
      icon: Database,
      title: "Object Type",
      subtitle: t("onto.object"),
      desc: t("onto.object.desc"),
      example: lang === "ko" ? "아빠, 거실, 에어컨, 조명" : lang === "id" ? "Ayah, Ruang Tamu, AC, Lampu" : "Dad, Living Room, AC, Lights",
      color: "oklch(0.78 0.17 75)",
    },
    {
      icon: Link2,
      title: "Link Type",
      subtitle: t("onto.link"),
      desc: t("onto.link.desc"),
      example: lang === "ko" ? "아빠 → 위치 → 거실" : lang === "id" ? "Ayah → Lokasi → Ruang Tamu" : "Dad → Location → Living Room",
      color: "oklch(0.75 0.15 210)",
    },
    {
      icon: Zap,
      title: "Action Type",
      subtitle: t("onto.action"),
      desc: t("onto.action.desc"),
      example: lang === "ko" ? "조명 → 설정 → 2700K Amber" : lang === "id" ? "Lampu → Atur → 2700K Amber" : "Lights → Set → 2700K Amber",
      color: "oklch(0.70 0.18 140)",
    },
  ];

  const exLabel = lang === "ko" ? "예" : lang === "id" ? "Contoh" : "e.g.";

  return (
    <SectionWrapper id="ontology" className="py-24 sm:py-32">
      <div className="max-w-6xl mx-auto px-4">
        {/* Section header */}
        <div className="max-w-3xl mb-16">
          <span
            className="text-sm font-medium tracking-wider uppercase mb-4 block"
            style={{ fontFamily: "JetBrains Mono", color: "oklch(0.78 0.17 75)" }}
          >
            01 — What is Ontology
          </span>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6"
            style={{ fontFamily: "Sora", color: "oklch(0.95 0.005 80)" }}
          >
            {t("onto.title1")}
            <br />
            <span style={{ color: "oklch(0.78 0.17 75)" }}>{t("onto.title2")}</span>
          </h2>
          <p className="text-lg" style={{ color: "oklch(0.65 0.01 260)" }}>
            {t("onto.desc")}
          </p>
        </div>

        {/* Core formula */}
        <div className="glass rounded-2xl p-6 sm:p-8 mb-16">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
            <div className="px-6 py-3 rounded-xl" style={{ background: "oklch(0.78 0.17 75 / 0.1)" }}>
              <span className="text-sm" style={{ color: "oklch(0.55 0.01 260)", fontFamily: "JetBrains Mono" }}>Step 1</span>
              <div className="text-lg font-semibold mt-1" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>Raw Data</div>
            </div>
            <svg width="40" height="20" viewBox="0 0 40 20" className="hidden sm:block" style={{ color: "oklch(0.45 0.01 260)" }}>
              <path d="M0 10h30M25 5l5 5-5 5" stroke="currentColor" strokeWidth="2" fill="none" />
            </svg>
            <span className="sm:hidden text-2xl" style={{ color: "oklch(0.45 0.01 260)" }}>↓</span>
            <div className="px-6 py-3 rounded-xl" style={{ background: "oklch(0.75 0.15 210 / 0.1)" }}>
              <span className="text-sm" style={{ color: "oklch(0.55 0.01 260)", fontFamily: "JetBrains Mono" }}>Step 2</span>
              <div className="text-lg font-semibold mt-1" style={{ color: "oklch(0.75 0.15 210)", fontFamily: "Sora" }}>Meaningful Objects</div>
            </div>
            <svg width="40" height="20" viewBox="0 0 40 20" className="hidden sm:block" style={{ color: "oklch(0.45 0.01 260)" }}>
              <path d="M0 10h30M25 5l5 5-5 5" stroke="currentColor" strokeWidth="2" fill="none" />
            </svg>
            <span className="sm:hidden text-2xl" style={{ color: "oklch(0.45 0.01 260)" }}>↓</span>
            <div className="px-6 py-3 rounded-xl" style={{ background: "oklch(0.70 0.18 140 / 0.1)" }}>
              <span className="text-sm" style={{ color: "oklch(0.55 0.01 260)", fontFamily: "JetBrains Mono" }}>Step 3</span>
              <div className="text-lg font-semibold mt-1" style={{ color: "oklch(0.70 0.18 140)", fontFamily: "Sora" }}>Actionable Decisions</div>
            </div>
          </div>
        </div>

        {/* Three components */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {components.map((comp) => (
            <div
              key={comp.title}
              className="group relative p-6 rounded-2xl transition-all duration-500 hover:scale-[1.02]"
              style={{
                background: `linear-gradient(135deg, oklch(0.16 0.02 260), oklch(0.18 0.025 260))`,
                border: `1px solid oklch(1 0 0 / 0.06)`,
              }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                style={{ background: `${comp.color}20` }}
              >
                <comp.icon size={24} style={{ color: comp.color }} />
              </div>
              <h3 className="text-xl font-semibold mb-1" style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}>
                {comp.title}
              </h3>
              <p className="text-sm mb-3" style={{ color: comp.color, fontFamily: "JetBrains Mono" }}>
                {comp.subtitle}
              </p>
              <p className="text-sm mb-4" style={{ color: "oklch(0.60 0.01 260)" }}>
                {comp.desc}
              </p>
              <div
                className="text-xs px-3 py-2 rounded-lg"
                style={{ background: "oklch(0.12 0.015 260)", color: "oklch(0.55 0.01 260)", fontFamily: "JetBrains Mono" }}
              >
                {exLabel}: {comp.example}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom insight */}
        <div className="mt-12 text-center">
          <p className="text-base" style={{ color: "oklch(0.65 0.01 260)" }}>
            {t("onto.insight")}
          </p>
          <p className="text-lg font-semibold mt-2" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>
            {t("onto.insight2")}
          </p>
        </div>
      </div>
    </SectionWrapper>
  );
}
