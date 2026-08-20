import SectionWrapper from "./SectionWrapper";
import { Database, Cpu, Wifi, BarChart3, Layers, Radio } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function TechStack() {
  const { lang } = useLanguage();

  const techLayers = [
    {
      layer: "Data Ingestion",
      tech: "Apache Kafka (Edge)",
      role: { ko: "IoT 센서 실시간 이벤트 스트리밍", en: "Real-time IoT sensor event streaming", id: "Streaming event sensor IoT real-time" },
      icon: Radio,
      color: "oklch(0.75 0.15 210)",
      detail: { ko: "초당 10,000건 이상의 IoT 이벤트를 실시간 처리", en: "Processes 10,000+ IoT events per second in real-time", id: "Memproses 10.000+ event IoT per detik secara real-time" },
    },
    {
      layer: "Knowledge Store",
      tech: "Neo4j Embedded",
      role: { ko: "온톨로지 지식 그래프 저장 및 질의", en: "Ontology knowledge graph storage and query", id: "Penyimpanan dan kueri grafik pengetahuan ontologi" },
      icon: Database,
      color: "oklch(0.70 0.18 140)",
      detail: { ko: "On-Device 지식 그래프로 프라이버시 보장", en: "On-Device knowledge graph ensures privacy", id: "Grafik pengetahuan On-Device menjamin privasi" },
    },
    {
      layer: "Reasoning",
      tech: "OWL 2 + SPARQL + Rules",
      role: { ko: "규칙 기반 추론 및 패턴 매칭", en: "Rule-based reasoning and pattern matching", id: "Penalaran berbasis aturan dan pencocokan pola" },
      icon: Layers,
      color: "oklch(0.78 0.17 75)",
      detail: { ko: "온톨로지 기반 맥락 추론 및 의사결정", en: "Ontology-based context reasoning and decision-making", id: "Penalaran konteks berbasis ontologi dan pengambilan keputusan" },
    },
    {
      layer: "AI Inference",
      tech: "LLM (3B) + VLA on Hailo-8",
      role: { ko: "자연어 이해, 시각 인식, 행동 생성", en: "NLU, visual recognition, action generation", id: "NLU, pengenalan visual, pembuatan aksi" },
      icon: Cpu,
      color: "oklch(0.72 0.16 50)",
      detail: { ko: "NPU 가속으로 On-Device 실시간 추론", en: "Real-time On-Device inference with NPU acceleration", id: "Inferensi On-Device real-time dengan akselerasi NPU" },
    },
    {
      layer: "Action Execution",
      tech: "Matter / Zigbee / Wi-Fi",
      role: { ko: "스마트 기기 직접 제어", en: "Direct smart device control", id: "Kontrol langsung perangkat pintar" },
      icon: Wifi,
      color: "oklch(0.65 0.18 250)",
      detail: { ko: "다중 프로토콜 IoT 디바이스 통합 제어", en: "Multi-protocol IoT device integrated control", id: "Kontrol terintegrasi perangkat IoT multi-protokol" },
    },
    {
      layer: "Feedback Loop",
      tech: "On-Device Learning",
      role: { ko: "사용자 반응 관찰 및 온톨로지 업데이트", en: "User reaction observation and ontology update", id: "Observasi reaksi pengguna dan pembaruan ontologi" },
      icon: BarChart3,
      color: "oklch(0.68 0.15 320)",
      detail: { ko: "지속적 학습으로 개인화 정확도 향상", en: "Continuous learning improves personalization accuracy", id: "Pembelajaran berkelanjutan meningkatkan akurasi personalisasi" },
    },
  ];

  const sectionTitle = lang === "ko" ? "기술 스택" : lang === "en" ? "Tech Stack" : "Stack Teknologi";
  const sectionSuffix = lang === "ko" ? " 요약" : lang === "en" ? " Overview" : " Ikhtisar";
  const sectionDesc = lang === "ko"
    ? "WeAID의 온톨로지 기반 AI 의사결정을 가능하게 하는 6개 계층의 기술 아키텍처입니다."
    : lang === "en"
    ? "A 6-layer technology architecture that enables WeAID's ontology-based AI decision-making."
    : "Arsitektur teknologi 6 lapisan yang memungkinkan pengambilan keputusan AI berbasis ontologi WeAID.";

  return (
    <SectionWrapper id="tech-stack" className="py-24 sm:py-32">
      <div className="max-w-6xl mx-auto px-4">
        <div className="max-w-3xl mb-16">
          <span
            className="text-sm font-medium tracking-wider uppercase mb-4 block"
            style={{ fontFamily: "JetBrains Mono", color: "oklch(0.78 0.17 75)" }}
          >
            06 — Technology Stack
          </span>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6"
            style={{ fontFamily: "Sora", color: "oklch(0.95 0.005 80)" }}
          >
            <span style={{ color: "oklch(0.78 0.17 75)" }}>{sectionTitle}</span>{sectionSuffix}
          </h2>
          <p className="text-lg" style={{ color: "oklch(0.65 0.01 260)" }}>
            {sectionDesc}
          </p>
        </div>

        <div className="relative">
          <div
            className="absolute left-8 top-0 bottom-0 w-px hidden md:block"
            style={{ background: "linear-gradient(to bottom, oklch(0.75 0.15 210 / 0.3), oklch(0.68 0.15 320 / 0.3))" }}
          />

          <div className="space-y-4">
            {techLayers.map((item) => (
              <div key={item.layer} className="flex gap-4 md:gap-8 items-start group">
                <div className="relative z-10 shrink-0">
                  <div
                    className="w-16 h-16 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                    style={{ background: `${item.color}12`, border: `1px solid ${item.color}25` }}
                  >
                    <item.icon size={24} style={{ color: item.color }} />
                  </div>
                </div>

                <div
                  className="flex-1 p-5 rounded-xl transition-all duration-300 group-hover:translate-x-1"
                  style={{
                    background: "linear-gradient(135deg, oklch(0.15 0.018 260), oklch(0.16 0.02 260))",
                    border: "1px solid oklch(1 0 0 / 0.04)",
                  }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-2">
                    <span
                      className="text-xs font-medium px-2 py-0.5 rounded self-start"
                      style={{ background: `${item.color}15`, color: item.color, fontFamily: "JetBrains Mono" }}
                    >
                      {item.layer}
                    </span>
                    <h4 className="text-lg font-semibold" style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}>
                      {item.tech}
                    </h4>
                  </div>
                  <p className="text-sm mb-1" style={{ color: "oklch(0.65 0.01 260)" }}>
                    {item.role[lang]}
                  </p>
                  <p className="text-xs" style={{ color: "oklch(0.50 0.01 260)", fontFamily: "JetBrains Mono" }}>
                    {item.detail[lang]}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
