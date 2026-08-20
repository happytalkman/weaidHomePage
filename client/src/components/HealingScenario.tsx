import SectionWrapper from "./SectionWrapper";
import { useInView } from "@/hooks/useInView";
import { useCountUp } from "@/hooks/useCountUp";
import { useState, useEffect } from "react";
import { DoorOpen, Camera, Thermometer, Sun, Music, Wind, MessageCircle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface StepData {
  time: string;
  icon: typeof DoorOpen;
  label: Record<string, string>;
  title: Record<string, string>;
  desc: Record<string, string>;
  sensors: Record<string, string[]>;
  color: string;
}

const steps: StepData[] = [
  {
    time: "19:32:00",
    icon: DoorOpen,
    label: { ko: "데이터 수집", en: "Data Collection", id: "Pengumpulan Data" },
    title: { ko: "현관문 열림 감지", en: "Front Door Open Detected", id: "Pintu Depan Terbuka Terdeteksi" },
    desc: {
      ko: "도어 센서가 현관문 열림을 감지하고, 카메라가 성인 남성(아빠)의 입장을 확인합니다.",
      en: "Door sensor detects the front door opening, camera confirms an adult male (Dad) entering.",
      id: "Sensor pintu mendeteksi pintu depan terbuka, kamera mengonfirmasi pria dewasa (Ayah) masuk.",
    },
    sensors: {
      ko: ["도어 센서: 현관문 열림", "카메라: 성인 남성 입장", "마이크: 한숨 소리 감지"],
      en: ["Door sensor: Front door open", "Camera: Adult male entering", "Mic: Sigh detected"],
      id: ["Sensor pintu: Pintu depan terbuka", "Kamera: Pria dewasa masuk", "Mikrofon: Desahan terdeteksi"],
    },
    color: "oklch(0.75 0.15 210)",
  },
  {
    time: "19:32:01",
    icon: Camera,
    label: { ko: "상태 분석", en: "Status Analysis", id: "Analisis Status" },
    title: { ko: "피로도 94% 감지", en: "Fatigue Level 94% Detected", id: "Tingkat Kelelahan 94% Terdeteksi" },
    desc: {
      ko: "VLA 모델이 표정과 자세를 분석하여 피로도를 수치화합니다. 온톨로지가 맥락을 조합합니다.",
      en: "VLA model analyzes facial expression and posture to quantify fatigue. Ontology combines context.",
      id: "Model VLA menganalisis ekspresi wajah dan postur untuk mengukur kelelahan. Ontologi menggabungkan konteks.",
    },
    sensors: {
      ko: ["피로도: 94%", "심박수: 98 BPM", "스트레스: HIGH"],
      en: ["Fatigue: 94%", "Heart rate: 98 BPM", "Stress: HIGH"],
      id: ["Kelelahan: 94%", "Detak jantung: 98 BPM", "Stres: TINGGI"],
    },
    color: "oklch(0.78 0.17 75)",
  },
  {
    time: "19:32:02",
    icon: Thermometer,
    label: { ko: "환경 파악", en: "Environment Scan", id: "Pemindaian Lingkungan" },
    title: { ko: "온톨로지 추론 실행", en: "Ontology Reasoning Executed", id: "Penalaran Ontologi Dijalankan" },
    desc: {
      ko: "SPARQL 질의로 \"아빠 + 피곤 + 저녁 + 거실\" 맥락을 조합하고, 규칙 엔진이 HealingMode를 트리거합니다.",
      en: "SPARQL query combines \"Dad + tired + evening + living room\" context, rule engine triggers HealingMode.",
      id: "Kueri SPARQL menggabungkan konteks \"Ayah + lelah + malam + ruang tamu\", mesin aturan memicu HealingMode.",
    },
    sensors: {
      ko: ["온도: 28°C (높음)", "조도: 120 lux (어두움)", "시간: 저녁 (Evening)"],
      en: ["Temp: 28°C (High)", "Light: 120 lux (Dim)", "Time: Evening"],
      id: ["Suhu: 28°C (Tinggi)", "Cahaya: 120 lux (Redup)", "Waktu: Malam"],
    },
    color: "oklch(0.70 0.18 140)",
  },
  {
    time: "19:32:03",
    icon: Sun,
    label: { ko: "조명 제어", en: "Light Control", id: "Kontrol Lampu" },
    title: { ko: "2700K 앰버 조명으로 전환", en: "Switched to 2700K Amber Lighting", id: "Beralih ke Pencahayaan Amber 2700K" },
    desc: {
      ko: "LAM이 첫 번째 행동을 실행합니다. 조명을 따뜻한 2700K 앰버색으로, 밝기를 40%로 조절합니다.",
      en: "LAM executes the first action. Lights adjusted to warm 2700K amber, brightness set to 40%.",
      id: "LAM menjalankan aksi pertama. Lampu disesuaikan ke amber hangat 2700K, kecerahan diatur ke 40%.",
    },
    sensors: {
      ko: ["조명: 2700K Amber", "밝기: 40%", "실행 시간: 0.3초"],
      en: ["Light: 2700K Amber", "Brightness: 40%", "Exec time: 0.3s"],
      id: ["Lampu: 2700K Amber", "Kecerahan: 40%", "Waktu eksekusi: 0,3 dtk"],
    },
    color: "oklch(0.78 0.17 75)",
  },
  {
    time: "19:32:04",
    icon: Music,
    label: { ko: "음악 재생", en: "Music Playback", id: "Pemutaran Musik" },
    title: { ko: "재즈 음악 재생 + 커튼 닫기", en: "Jazz Music + Curtains Close", id: "Musik Jazz + Tirai Ditutup" },
    desc: {
      ko: "스피커에서 재즈 플레이리스트가 25% 볼륨으로 재생되고, 스마트 커튼이 닫힙니다.",
      en: "Jazz playlist plays at 25% volume on speakers, smart curtains close.",
      id: "Playlist jazz diputar pada volume 25% di speaker, tirai pintar ditutup.",
    },
    sensors: {
      ko: ["스피커: Jazz, 25%", "커튼: Closed", "실행 시간: 2.1초"],
      en: ["Speaker: Jazz, 25%", "Curtains: Closed", "Exec time: 2.1s"],
      id: ["Speaker: Jazz, 25%", "Tirai: Ditutup", "Waktu eksekusi: 2,1 dtk"],
    },
    color: "oklch(0.75 0.15 210)",
  },
  {
    time: "19:32:05",
    icon: Wind,
    label: { ko: "온도 조절", en: "Temperature Control", id: "Kontrol Suhu" },
    title: { ko: "에어컨 24°C 무음 모드", en: "AC 24°C Silent Mode", id: "AC 24°C Mode Senyap" },
    desc: {
      ko: "에어컨이 24°C 무음 모드로 설정되어 쾌적한 환경을 만듭니다.",
      en: "AC set to 24°C silent mode, creating a comfortable environment.",
      id: "AC diatur ke mode senyap 24°C, menciptakan lingkungan yang nyaman.",
    },
    sensors: {
      ko: ["에어컨: 24°C", "모드: Silent", "실행 시간: 0.8초"],
      en: ["AC: 24°C", "Mode: Silent", "Exec time: 0.8s"],
      id: ["AC: 24°C", "Mode: Senyap", "Waktu eksekusi: 0,8 dtk"],
    },
    color: "oklch(0.70 0.18 140)",
  },
  {
    time: "19:32:05",
    icon: MessageCircle,
    label: { ko: "음성 안내", en: "Voice Guide", id: "Panduan Suara" },
    title: { ko: "\"Healing Mode Activated\"", en: "\"Healing Mode Activated\"", id: "\"Mode Penyembuhan Diaktifkan\"" },
    desc: {
      ko: "\"오늘 하루도 수고하셨어요. 힐링 모드를 시작합니다.\" 음성 안내와 함께 모든 환경이 최적화됩니다.",
      en: "\"Great work today. Starting Healing Mode.\" Voice guidance accompanies full environment optimization.",
      id: "\"Kerja bagus hari ini. Memulai Mode Penyembuhan.\" Panduan suara mengiringi optimalisasi lingkungan penuh.",
    },
    sensors: {
      ko: ["총 소요 시간: 4.9초", "성공 확률: 94%", "힐링 모드: 활성화"],
      en: ["Total time: 4.9s", "Success rate: 94%", "Healing Mode: Active"],
      id: ["Total waktu: 4,9 dtk", "Tingkat keberhasilan: 94%", "Mode Penyembuhan: Aktif"],
    },
    color: "oklch(0.78 0.17 75)",
  },
];

export default function HealingScenario() {
  const { ref, isInView } = useInView({ threshold: 0.1 });
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const countValue = useCountUp(4.9, 3000, isInView, 1);
  const { lang } = useLanguage();

  useEffect(() => {
    if (!isPlaying) return;
    if (activeStep >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setActiveStep((prev) => prev + 1);
    }, 800);
    return () => clearTimeout(timer);
  }, [activeStep, isPlaying]);

  const handlePlay = () => {
    setActiveStep(0);
    setIsPlaying(true);
  };

  const secLabel = lang === "ko" ? "초" : lang === "en" ? "s" : "dtk";
  const timerDesc = lang === "ko"
    ? "감지부터 힐링 모드 완전 활성화까지"
    : lang === "en"
    ? "From detection to full Healing Mode activation"
    : "Dari deteksi hingga aktivasi penuh Mode Penyembuhan";
  const playLabel = lang === "ko" ? "▶ 시나리오 재생하기" : lang === "en" ? "▶ Play Scenario" : "▶ Putar Skenario";
  const playingLabel = lang === "ko" ? "실행 중..." : lang === "en" ? "Playing..." : "Memutar...";
  const sectionTitle = lang === "ko" ? "시나리오 완전 해부" : lang === "en" ? "Scenario Deep Dive" : "Analisis Mendalam Skenario";
  const sectionDesc = lang === "ko"
    ? "아빠가 아무 말도 하지 않았지만, WeAID는 4.9초 만에 최적의 힐링 환경을 만들어냅니다."
    : lang === "en"
    ? "Dad didn't say a word, but WeAID creates the optimal healing environment in just 4.9 seconds."
    : "Ayah tidak berkata apa-apa, tetapi WeAID menciptakan lingkungan penyembuhan optimal hanya dalam 4,9 detik.";

  return (
    <SectionWrapper id="scenario" className="py-24 sm:py-32">
      <div className="max-w-6xl mx-auto px-4" ref={ref}>
        {/* Section header */}
        <div className="max-w-3xl mb-16">
          <span
            className="text-sm font-medium tracking-wider uppercase mb-4 block"
            style={{ fontFamily: "JetBrains Mono", color: "oklch(0.78 0.17 75)" }}
          >
            03 — Healing Mode Scenario
          </span>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6"
            style={{ fontFamily: "Sora", color: "oklch(0.95 0.005 80)" }}
          >
            <span style={{ color: "oklch(0.78 0.17 75)" }}>Healing Mode</span>
            <br />
            {sectionTitle}
          </h2>
          <p className="text-lg" style={{ color: "oklch(0.65 0.01 260)" }}>
            {sectionDesc}
          </p>
        </div>

        {/* Timer display */}
        <div className="flex items-center justify-center mb-12">
          <div className="text-center">
            <div
              className="text-7xl sm:text-8xl font-bold amber-text-glow"
              style={{ fontFamily: "Sora", color: "oklch(0.78 0.17 75)" }}
            >
              {countValue}
              <span className="text-3xl sm:text-4xl ml-1">{secLabel}</span>
            </div>
            <p className="text-sm mt-2" style={{ color: "oklch(0.55 0.01 260)" }}>
              {timerDesc}
            </p>
          </div>
        </div>

        {/* Play button */}
        <div className="flex justify-center mb-10">
          <button
            onClick={handlePlay}
            className="px-6 py-3 rounded-xl font-medium text-sm transition-all duration-300 hover:scale-105"
            style={{
              background: "oklch(0.78 0.17 75)",
              color: "oklch(0.12 0.015 260)",
              fontFamily: "Sora",
            }}
          >
            {isPlaying ? playingLabel : playLabel}
          </button>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div
            className="absolute left-6 sm:left-8 top-0 bottom-0 w-px"
            style={{ background: "oklch(1 0 0 / 0.08)" }}
          />

          <div className="space-y-4">
            {steps.map((step, i) => {
              const isActive = i <= activeStep;
              const isCurrent = i === activeStep;

              return (
                <div
                  key={i}
                  className="relative flex gap-4 sm:gap-6 cursor-pointer group"
                  onClick={() => { setActiveStep(i); setIsPlaying(false); }}
                >
                  {/* Timeline dot */}
                  <div className="relative z-10 shrink-0">
                    <div
                      className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl flex items-center justify-center transition-all duration-500"
                      style={{
                        background: isActive ? `${step.color}20` : "oklch(0.16 0.02 260)",
                        border: `1px solid ${isActive ? `${step.color}40` : "oklch(1 0 0 / 0.06)"}`,
                        boxShadow: isCurrent ? `0 0 20px ${step.color}30` : "none",
                      }}
                    >
                      <step.icon
                        size={20}
                        style={{ color: isActive ? step.color : "oklch(0.35 0.01 260)" }}
                      />
                    </div>
                  </div>

                  {/* Content */}
                  <div
                    className="flex-1 p-4 sm:p-5 rounded-xl transition-all duration-500"
                    style={{
                      background: isCurrent
                        ? `linear-gradient(135deg, ${step.color}08, oklch(0.16 0.02 260))`
                        : isActive
                        ? "oklch(0.15 0.018 260)"
                        : "oklch(0.14 0.016 260)",
                      border: `1px solid ${isCurrent ? `${step.color}25` : "oklch(1 0 0 / 0.04)"}`,
                      opacity: isActive ? 1 : 0.4,
                    }}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span
                        className="text-xs px-2 py-0.5 rounded"
                        style={{ background: `${step.color}15`, color: step.color, fontFamily: "JetBrains Mono" }}
                      >
                        {step.time}
                      </span>
                      <span
                        className="text-xs"
                        style={{ color: "oklch(0.50 0.01 260)", fontFamily: "JetBrains Mono" }}
                      >
                        {step.label[lang]}
                      </span>
                    </div>
                    <h4
                      className="text-lg font-semibold mb-2"
                      style={{ fontFamily: "Sora", color: isActive ? "oklch(0.92 0.005 80)" : "oklch(0.50 0.01 260)" }}
                    >
                      {step.title[lang]}
                    </h4>
                    {isCurrent && (
                      <div>
                        <p className="text-sm mb-3" style={{ color: "oklch(0.65 0.01 260)" }}>
                          {step.desc[lang]}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {step.sensors[lang].map((sensor, j) => (
                            <span
                              key={j}
                              className="text-xs px-2.5 py-1 rounded-lg"
                              style={{
                                background: "oklch(0.12 0.015 260)",
                                color: "oklch(0.70 0.01 260)",
                                fontFamily: "JetBrains Mono",
                              }}
                            >
                              {sensor}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
