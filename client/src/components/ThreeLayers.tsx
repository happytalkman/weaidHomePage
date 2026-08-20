import SectionWrapper from "./SectionWrapper";
import { useState } from "react";
import { Eye, Brain, RefreshCw } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const SCENE_SENSING = "https://d2xsxph8kpxj0f.cloudfront.net/102991268/EX8cgwR4unsd9nQ2RzkqJR/scene_sensing-SUJ7uyGzynXyTXML5VfUaN.webp";
const SCENE_ONTOLOGY = "https://d2xsxph8kpxj0f.cloudfront.net/102991268/EX8cgwR4unsd9nQ2RzkqJR/scene_ontology-MsrTiWsdrRCD2bpbA5t7ay.webp";
const SCENE_HEALING = "https://d2xsxph8kpxj0f.cloudfront.net/102991268/EX8cgwR4unsd9nQ2RzkqJR/scene_healing-ezm6AW4jE3AkPRBMHLKpaj.webp";

interface LayerData {
  id: number;
  tag: string;
  title: Record<string, string>;
  titleEn: string;
  icon: typeof Eye;
  color: string;
  image: string;
  description: Record<string, string>;
  details: Record<string, string[]>;
  coreValue: Record<string, string>;
  motto: Record<string, string>;
}

const layers: LayerData[] = [
  {
    id: 1,
    tag: "Layer 1",
    title: { ko: "의미 계층", en: "Semantic Layer", id: "Lapisan Semantik" },
    titleEn: "Semantic Layer",
    icon: Eye,
    color: "oklch(0.75 0.15 210)",
    image: SCENE_SENSING,
    description: {
      ko: "흩어진 멀티모달 데이터(텍스트, 센서, 이미지, 음성)를 의미 있는 객체와 관계로 변환합니다.",
      en: "Transforms scattered multimodal data (text, sensors, images, voice) into meaningful objects and relationships.",
      id: "Mengubah data multimodal yang tersebar (teks, sensor, gambar, suara) menjadi objek dan hubungan yang bermakna.",
    },
    details: {
      ko: [
        "온도 28°C → \"거실이 덥고 습함\"으로 해석",
        "카메라 영상 → \"아빠가 소파에서 축 처져 있음\"으로 변환",
        "도어 센서 + 시간 → \"저녁에 퇴근하여 귀가\"로 추론",
      ],
      en: [
        "Temperature 28°C → Interpreted as \"Living room is hot and humid\"",
        "Camera feed → Converted to \"Dad is slumped on the sofa\"",
        "Door sensor + time → Inferred as \"Returned home from work in the evening\"",
      ],
      id: [
        "Suhu 28°C → Ditafsirkan sebagai \"Ruang tamu panas dan lembap\"",
        "Feed kamera → Dikonversi menjadi \"Ayah terkulai di sofa\"",
        "Sensor pintu + waktu → Disimpulkan sebagai \"Pulang kerja di malam hari\"",
      ],
    },
    coreValue: {
      ko: "AI가 \"28°C\"라는 숫자를 보는 것이 아니라, \"아빠가 더운 거실에서 지쳐 있다\"라는 맥락(Context)을 이해합니다.",
      en: "AI doesn't just see the number \"28°C\" — it understands the context: \"Dad is exhausted in a hot living room.\"",
      id: "AI tidak hanya melihat angka \"28°C\" — ia memahami konteks: \"Ayah kelelahan di ruang tamu yang panas.\"",
    },
    motto: {
      ko: "세상을 이해한다",
      en: "Understands the world",
      id: "Memahami dunia",
    },
  },
  {
    id: 2,
    tag: "Layer 2",
    title: { ko: "행동 계층", en: "Kinetic Layer", id: "Lapisan Kinetik" },
    titleEn: "Kinetic Layer",
    icon: Brain,
    color: "oklch(0.78 0.17 75)",
    image: SCENE_ONTOLOGY,
    description: {
      ko: "의미 계층에서 파악한 맥락을 바탕으로, 최적의 행동 계획(Action Plan)을 수립합니다.",
      en: "Based on the context from the Semantic Layer, it formulates the optimal Action Plan.",
      id: "Berdasarkan konteks dari Lapisan Semantik, merumuskan Rencana Aksi yang optimal.",
    },
    details: {
      ko: [
        "규칙 엔진: Person.fatigue > 0.7 AND Time = Evening → HealingMode",
        "LAM이 구체적 실행 단계 생성: 조명, 커튼, 음악, 에어컨",
        "우선순위와 신뢰도(0.94) 기반 의사결정",
      ],
      en: [
        "Rule engine: Person.fatigue > 0.7 AND Time = Evening → HealingMode",
        "LAM generates specific execution steps: lights, curtains, music, AC",
        "Priority and confidence (0.94) based decision-making",
      ],
      id: [
        "Mesin aturan: Person.fatigue > 0.7 AND Time = Evening → HealingMode",
        "LAM menghasilkan langkah eksekusi spesifik: lampu, tirai, musik, AC",
        "Pengambilan keputusan berbasis prioritas dan kepercayaan (0,94)",
      ],
    },
    coreValue: {
      ko: "AI가 \"조명을 켜줘\"라는 명령을 기다리는 것이 아니라, 스스로 \"힐링 모드가 필요하다\"고 판단합니다.",
      en: "AI doesn't wait for the command \"turn on the lights\" — it determines on its own that \"Healing Mode is needed.\"",
      id: "AI tidak menunggu perintah \"nyalakan lampu\" — ia menentukan sendiri bahwa \"Mode Penyembuhan diperlukan.\"",
    },
    motto: {
      ko: "무엇을 할지 결정한다",
      en: "Decides what to do",
      id: "Memutuskan apa yang harus dilakukan",
    },
  },
  {
    id: 3,
    tag: "Layer 3",
    title: { ko: "학습 계층", en: "Dynamic Layer", id: "Lapisan Dinamis" },
    titleEn: "Dynamic Layer",
    icon: RefreshCw,
    color: "oklch(0.70 0.18 140)",
    image: SCENE_HEALING,
    description: {
      ko: "행동의 결과를 관찰하고, 온톨로지의 지식을 지속적으로 업데이트합니다.",
      en: "Observes the results of actions and continuously updates the ontology's knowledge.",
      id: "Mengamati hasil tindakan dan terus memperbarui pengetahuan ontologi.",
    },
    details: {
      ko: [
        "음악 볼륨 변경 없음 → Jazz 선호 확인",
        "30분 후 수면 감지 → HealingMode 효과 \"High\" 기록",
        "성공률 0.87 → 0.89로 업데이트",
      ],
      en: [
        "No music volume change → Jazz preference confirmed",
        "Sleep detected after 30 min → HealingMode effect recorded as \"High\"",
        "Success rate updated from 0.87 → 0.89",
      ],
      id: [
        "Tidak ada perubahan volume musik → Preferensi Jazz dikonfirmasi",
        "Tidur terdeteksi setelah 30 menit → Efek HealingMode dicatat sebagai \"Tinggi\"",
        "Tingkat keberhasilan diperbarui dari 0,87 → 0,89",
      ],
    },
    coreValue: {
      ko: "시간이 지날수록 AI가 가족 각 구성원의 취향과 패턴을 깊이 이해하여, 점점 더 정확한 서비스를 제공합니다.",
      en: "Over time, AI deeply understands each family member's preferences and patterns, providing increasingly accurate services.",
      id: "Seiring waktu, AI memahami preferensi dan pola setiap anggota keluarga secara mendalam, memberikan layanan yang semakin akurat.",
    },
    motto: {
      ko: "경험에서 배운다",
      en: "Learns from experience",
      id: "Belajar dari pengalaman",
    },
  },
];

export default function ThreeLayers() {
  const [activeLayer, setActiveLayer] = useState(0);
  const { lang } = useLanguage();
  const current = layers[activeLayer];

  const sectionTitle1 = lang === "ko" ? "AI 의사결정의" : lang === "en" ? "AI Decision-Making" : "Pengambilan Keputusan AI";
  const sectionTitle2 = lang === "ko" ? "3단계 메커니즘" : lang === "en" ? "3-Layer Mechanism" : "Mekanisme 3 Lapisan";
  const sectionDesc = lang === "ko"
    ? "각 계층을 클릭하여 온톨로지가 어떻게 데이터를 이해하고, 판단하고, 학습하는지 탐험하세요."
    : lang === "en"
    ? "Click each layer to explore how ontology understands data, makes decisions, and learns."
    : "Klik setiap lapisan untuk menjelajahi bagaimana ontologi memahami data, membuat keputusan, dan belajar.";
  const coreLabel = lang === "ko" ? "핵심 가치" : lang === "en" ? "Core Value" : "Nilai Inti";

  return (
    <SectionWrapper id="three-layers" className="py-24 sm:py-32">
      <div className="max-w-6xl mx-auto px-4">
        {/* Section header */}
        <div className="max-w-3xl mb-16">
          <span
            className="text-sm font-medium tracking-wider uppercase mb-4 block"
            style={{ fontFamily: "JetBrains Mono", color: "oklch(0.78 0.17 75)" }}
          >
            02 — Three-Layer Mechanism
          </span>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6"
            style={{ fontFamily: "Sora", color: "oklch(0.95 0.005 80)" }}
          >
            {sectionTitle1}
            <br />
            <span style={{ color: "oklch(0.78 0.17 75)" }}>{sectionTitle2}</span>
          </h2>
          <p className="text-lg" style={{ color: "oklch(0.65 0.01 260)" }}>
            {sectionDesc}
          </p>
        </div>

        {/* Layer tabs */}
        <div className="flex gap-2 sm:gap-4 mb-10">
          {layers.map((layer, i) => (
            <button
              key={layer.id}
              onClick={() => setActiveLayer(i)}
              className="flex-1 p-4 sm:p-5 rounded-xl transition-all duration-500 text-left"
              style={{
                background: activeLayer === i
                  ? `linear-gradient(135deg, ${layer.color}15, ${layer.color}08)`
                  : "oklch(0.16 0.02 260)",
                border: `1px solid ${activeLayer === i ? `${layer.color}40` : "oklch(1 0 0 / 0.06)"}`,
              }}
            >
              <div className="flex items-center gap-3 mb-2">
                <layer.icon
                  size={20}
                  style={{ color: activeLayer === i ? layer.color : "oklch(0.45 0.01 260)" }}
                />
                <span
                  className="text-xs font-medium"
                  style={{ fontFamily: "JetBrains Mono", color: activeLayer === i ? layer.color : "oklch(0.45 0.01 260)" }}
                >
                  {layer.tag}
                </span>
              </div>
              <h3
                className="text-base sm:text-lg font-semibold"
                style={{ fontFamily: "Sora", color: activeLayer === i ? "oklch(0.92 0.005 80)" : "oklch(0.55 0.01 260)" }}
              >
                {layer.title[lang]}
              </h3>
              <p
                className="text-xs mt-1 hidden sm:block"
                style={{ color: activeLayer === i ? "oklch(0.55 0.01 260)" : "oklch(0.35 0.01 260)" }}
              >
                {layer.titleEn}
              </p>
            </button>
          ))}
        </div>

        {/* Active layer content */}
        <div
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 rounded-2xl p-6 sm:p-8 transition-all duration-500"
          style={{
            background: "linear-gradient(135deg, oklch(0.14 0.018 260), oklch(0.16 0.02 260))",
            border: `1px solid ${current.color}20`,
          }}
        >
          {/* Image */}
          <div className="relative rounded-xl overflow-hidden" style={{ height: "320px" }}>
            <img
              src={current.image}
              alt={current.titleEn}
              className="w-full h-full object-cover"
              key={current.id}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[oklch(0.12_0.015_260)] to-transparent" />
            <div className="absolute bottom-4 left-4">
              <span
                className="text-xs px-3 py-1 rounded-full"
                style={{ background: `${current.color}25`, color: current.color, fontFamily: "JetBrains Mono" }}
              >
                {current.titleEn}
              </span>
            </div>
          </div>

          {/* Text content */}
          <div>
            <h3
              className="text-2xl font-bold mb-3"
              style={{ fontFamily: "Sora", color: current.color }}
            >
              {current.title[lang]}
              <span className="text-base font-normal ml-2" style={{ color: "oklch(0.50 0.01 260)" }}>
                — "{current.motto[lang]}"
              </span>
            </h3>
            <p className="text-base mb-6" style={{ color: "oklch(0.65 0.01 260)" }}>
              {current.description[lang]}
            </p>

            {/* Detail items */}
            <div className="space-y-3 mb-6">
              {current.details[lang].map((detail, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-3 rounded-lg"
                  style={{ background: "oklch(0.12 0.015 260)" }}
                >
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                    style={{ background: `${current.color}20` }}
                  >
                    <span className="text-xs font-bold" style={{ color: current.color }}>{i + 1}</span>
                  </div>
                  <span className="text-sm" style={{ color: "oklch(0.75 0.005 80)" }}>{detail}</span>
                </div>
              ))}
            </div>

            {/* Core value */}
            <div
              className="p-4 rounded-xl"
              style={{ background: `${current.color}08`, borderLeft: `3px solid ${current.color}` }}
            >
              <span className="text-xs font-medium block mb-1" style={{ color: current.color, fontFamily: "JetBrains Mono" }}>
                {coreLabel}
              </span>
              <p className="text-sm" style={{ color: "oklch(0.80 0.005 80)" }}>
                {current.coreValue[lang]}
              </p>
            </div>
          </div>
        </div>

        {/* Flow indicator */}
        <div className="flex items-center justify-center gap-4 mt-10">
          {layers.map((layer, i) => (
            <div key={layer.id} className="flex items-center gap-4">
              <div
                className="flex items-center gap-2 px-4 py-2 rounded-full cursor-pointer transition-all"
                onClick={() => setActiveLayer(i)}
                style={{
                  background: activeLayer === i ? `${layer.color}15` : "transparent",
                  border: `1px solid ${activeLayer === i ? `${layer.color}40` : "oklch(1 0 0 / 0.06)"}`,
                }}
              >
                <layer.icon size={16} style={{ color: layer.color }} />
                <span className="text-sm font-medium" style={{ color: activeLayer === i ? layer.color : "oklch(0.45 0.01 260)" }}>
                  {layer.title[lang]}
                </span>
              </div>
              {i < layers.length - 1 && (
                <svg width="24" height="12" viewBox="0 0 24 12" style={{ color: "oklch(0.35 0.01 260)" }}>
                  <path d="M0 6h18M14 2l4 4-4 4" stroke="currentColor" strokeWidth="1.5" fill="none" />
                </svg>
              )}
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
