import SectionWrapper from "./SectionWrapper";
import { useLanguage } from "@/contexts/LanguageContext";
import SocialShare from "./SocialShare";

export default function Footer() {
  const { lang } = useLanguage();

  const conclusionLabel = "Conclusion";
  const conclusionTitle1 = lang === "ko" ? "온톨로지는" : lang === "en" ? "Ontology is" : "Ontologi adalah";
  const conclusionTitle2 = lang === "ko" ? "\"두뇌\"" : lang === "en" ? "\"Brain\"" : "\"Otak\"";
  const conclusionTitle3 = lang === "ko" ? "이다" : lang === "en" ? "" : "";
  const conclusionDesc = lang === "ko"
    ? "팔란티어가 군사/금융/의료 분야에서 온톨로지로 \"복잡한 현실을 이해하고 최적의 결정을 내리는 AI\"를 만들었듯이, WeAID는 같은 원리를 \"가정\"이라는 도메인에 적용합니다."
    : lang === "en"
    ? "Just as Palantir used ontology to create \"AI that understands complex reality and makes optimal decisions\" in military/finance/healthcare, WeAID applies the same principle to the \"home\" domain."
    : "Sama seperti Palantir menggunakan ontologi untuk menciptakan \"AI yang memahami realitas kompleks dan membuat keputusan optimal\" di militer/keuangan/kesehatan, WeAID menerapkan prinsip yang sama ke domain \"rumah\".";

  const withoutLabel = lang === "ko" ? "온톨로지 없는 AI" : lang === "en" ? "AI without Ontology" : "AI tanpa Ontologi";
  const withoutDesc = lang === "ko"
    ? "\"눈은 있지만\n세상을 이해하지 못하는 로봇\""
    : lang === "en"
    ? "\"A robot with eyes\nbut can't understand the world\""
    : "\"Robot dengan mata\ntapi tidak bisa memahami dunia\"";
  const withLabel = lang === "ko" ? "온톨로지 있는 WeAID" : lang === "en" ? "WeAID with Ontology" : "WeAID dengan Ontologi";
  const withDesc = lang === "ko"
    ? "\"가족의 맥락을 깊이 이해하고,\n알아서 챙겨주는 집사\""
    : lang === "en"
    ? "\"A butler that deeply understands\nfamily context and takes care of everything\""
    : "\"Butler yang memahami mendalam\nkonteks keluarga dan mengurus segalanya\"";

  const footerTagline = lang === "ko"
    ? "Palantir-Style Ontology × On-Device AI — Designed for Indonesian Families"
    : lang === "en"
    ? "Palantir-Style Ontology × On-Device AI — Designed for Indonesian Families"
    : "Ontologi Gaya Palantir × AI On-Device — Dirancang untuk Keluarga Indonesia";

  const address = lang === "ko"
    ? "서울 영등포구 양산로 91 리드원센터 601호"
    : lang === "en"
    ? "91 Yangsan-ro, Yeongdeungpo-gu, Seoul, Lead One Center #601"
    : "91 Yangsan-ro, Yeongdeungpo-gu, Seoul, Lead One Center #601";

  return (
    <>
      {/* Conclusion section */}
      <SectionWrapper className="py-24 sm:py-32">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <span
            className="text-sm font-medium tracking-wider uppercase mb-6 block"
            style={{ fontFamily: "JetBrains Mono", color: "oklch(0.78 0.17 75)" }}
          >
            {conclusionLabel}
          </span>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-8 leading-tight"
            style={{ fontFamily: "Sora", color: "oklch(0.95 0.005 80)" }}
          >
            {conclusionTitle1}
            <br />
            WeAID{lang === "ko" ? "의 " : "'s "}<span className="amber-text-glow" style={{ color: "oklch(0.78 0.17 75)" }}>{conclusionTitle2}</span>{conclusionTitle3}
          </h2>
          <p className="text-lg mb-6 max-w-2xl mx-auto" style={{ color: "oklch(0.65 0.01 260)" }}>
            {conclusionDesc}
          </p>

          <div className="glass rounded-2xl p-8 max-w-2xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="text-center">
                <div className="text-4xl mb-3">🤖</div>
                <p className="text-sm font-medium mb-1" style={{ color: "oklch(0.55 0.01 260)" }}>
                  {withoutLabel}
                </p>
                <p className="text-sm whitespace-pre-line" style={{ color: "oklch(0.70 0.01 260)" }}>
                  {withoutDesc}
                </p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-3">🏠</div>
                <p className="text-sm font-medium mb-1" style={{ color: "oklch(0.78 0.17 75)" }}>
                  {withLabel}
                </p>
                <p className="text-sm font-semibold whitespace-pre-line" style={{ color: "oklch(0.85 0.005 80)" }}>
                  {withDesc}
                </p>
              </div>
            </div>
          </div>
        </div>
      </SectionWrapper>

      {/* Footer */}
      <footer className="py-12 border-t" style={{ borderColor: "oklch(1 0 0 / 0.06)" }}>
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: "oklch(0.78 0.17 75)" }}>
                <span className="text-xs font-bold" style={{ color: "oklch(0.12 0.015 260)", fontFamily: "Sora" }}>W</span>
              </div>
              <span className="text-sm font-medium" style={{ color: "oklch(0.55 0.01 260)", fontFamily: "Sora" }}>
                WeAID Home AI Hub
              </span>
            </div>
            <p className="text-xs" style={{ color: "oklch(0.40 0.01 260)" }}>
              {footerTagline}
            </p>
            <p className="text-xs" style={{ color: "oklch(0.35 0.01 260)" }}>
              &copy; 2026 WeBigAi. All rights reserved.
            </p>
          </div>
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs" style={{ color: "oklch(0.35 0.01 260)" }}>
              {address} | happytalkaman@weai.kr
            </p>
            <SocialShare />
          </div>
        </div>
      </footer>
    </>
  );
}
