import SectionWrapper from "./SectionWrapper";
import { Play, Pause, Volume2, VolumeX, Maximize, Globe } from "lucide-react";
import { useState, useRef, useEffect } from "react";

type LangKey = "ko" | "en" | "id";

interface LangOption {
  key: LangKey;
  label: string;
  flag: string;
  url: string;
  scenes: { label: string; desc: string }[];
}

const LANGUAGES: LangOption[] = [
  {
    key: "ko",
    label: "한국어",
    flag: "🇰🇷",
    url: "https://d2xsxph8kpxj0f.cloudfront.net/102991268/EX8cgwR4unsd9nQ2RzkqJR/WeAID_vs_AI_KO_Sub_8ccf683f.mp4",
    scenes: [
      { label: "장면 1-2", desc: "범용 AI의 한계 — 텍스트 조언만 제공" },
      { label: "장면 3-4", desc: "WeAID 온톨로지 — 맥락 감지와 추론" },
      { label: "장면 5-6", desc: "자동 실행 — 4.9초 힐링 모드 활성화" },
    ],
  },
  {
    key: "en",
    label: "English",
    flag: "🇺🇸",
    url: "https://d2xsxph8kpxj0f.cloudfront.net/102991268/EX8cgwR4unsd9nQ2RzkqJR/WeAID_vs_AI_EN_Sub_93baa36c.mp4",
    scenes: [
      { label: "Scene 1-2", desc: "Limits of Generic AI — Text advice only" },
      { label: "Scene 3-4", desc: "WeAID Ontology — Context sensing & reasoning" },
      { label: "Scene 5-6", desc: "Auto-execution — Healing Mode in 4.9s" },
    ],
  },
  {
    key: "id",
    label: "Bahasa",
    flag: "🇮🇩",
    url: "https://d2xsxph8kpxj0f.cloudfront.net/102991268/EX8cgwR4unsd9nQ2RzkqJR/WeAID_vs_AI_ID_Sub_0850478d.mp4",
    scenes: [
      { label: "Adegan 1-2", desc: "Keterbatasan AI Umum — Hanya saran teks" },
      { label: "Adegan 3-4", desc: "Ontologi WeAID — Deteksi konteks & penalaran" },
      { label: "Adegan 5-6", desc: "Eksekusi otomatis — Healing Mode dalam 4,9 detik" },
    ],
  },
];

const HEADERS: Record<LangKey, { tag: string; title1: string; title2: string; subtitle: string; playText: string }> = {
  ko: {
    tag: "WeAID vs Generic AI",
    title1: "1분으로 이해하는",
    title2: "WeAID의 차이",
    subtitle: "범용 AI와 WeAID가 같은 상황에서 어떻게 다르게 반응하는지 확인하세요.",
    playText: "클릭하여 재생",
  },
  en: {
    tag: "WeAID vs Generic AI",
    title1: "Understand in 1 Minute",
    title2: "The WeAID Difference",
    subtitle: "See how WeAID and generic AI respond differently in the same situation.",
    playText: "Click to play",
  },
  id: {
    tag: "WeAID vs AI Umum",
    title1: "Pahami dalam 1 Menit",
    title2: "Perbedaan WeAID",
    subtitle: "Lihat bagaimana WeAID dan AI umum merespons secara berbeda dalam situasi yang sama.",
    playText: "Klik untuk memutar",
  },
};

export default function VideoSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showOverlay, setShowOverlay] = useState(true);
  const [activeLang, setActiveLang] = useState<LangKey>("ko");
  const [showLangMenu, setShowLangMenu] = useState(false);

  const currentLang = LANGUAGES.find((l) => l.key === activeLang)!;
  const header = HEADERS[activeLang];

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
      setShowOverlay(false);
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleFullscreen = () => {
    if (!videoRef.current) return;
    if (videoRef.current.requestFullscreen) {
      videoRef.current.requestFullscreen();
    }
  };

  const handleVideoEnd = () => {
    setIsPlaying(false);
    setShowOverlay(true);
  };

  const switchLanguage = (key: LangKey) => {
    if (key === activeLang) {
      setShowLangMenu(false);
      return;
    }
    // Pause current video and reset
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setIsPlaying(false);
    setShowOverlay(true);
    setActiveLang(key);
    setShowLangMenu(false);
  };

  // Reset video when language changes
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
    }
  }, [activeLang]);

  return (
    <SectionWrapper id="video" className="py-24 sm:py-32">
      <div className="max-w-5xl mx-auto px-4">
        {/* Section header */}
        <div className="max-w-3xl mb-12 text-center mx-auto">
          <span
            className="text-sm font-medium tracking-wider uppercase mb-4 block"
            style={{ fontFamily: "JetBrains Mono", color: "oklch(0.78 0.17 75)" }}
          >
            {header.tag}
          </span>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6"
            style={{ fontFamily: "Sora", color: "oklch(0.95 0.005 80)" }}
          >
            {header.title1}
            <br />
            <span style={{ color: "oklch(0.78 0.17 75)" }}>{header.title2}</span>
          </h2>
          <p className="text-lg" style={{ color: "oklch(0.65 0.01 260)" }}>
            {header.subtitle}
          </p>
        </div>

        {/* Video player */}
        <div
          className="relative rounded-2xl overflow-hidden group"
          style={{
            background: "oklch(0.12 0.016 260)",
            border: "1px solid oklch(1 0 0 / 0.06)",
            boxShadow: "0 0 60px oklch(0.78 0.17 75 / 0.08)",
          }}
        >
          {/* Aspect ratio container */}
          <div className="relative" style={{ paddingBottom: "56.25%" }}>
            <video
              ref={videoRef}
              className="absolute inset-0 w-full h-full object-cover"
              playsInline
              onEnded={handleVideoEnd}
              onClick={togglePlay}
            >
              <source src={currentLang.url} type="video/mp4" />
            </video>

            {/* Play overlay */}
            {showOverlay && (
              <div
                className="absolute inset-0 flex items-center justify-center cursor-pointer"
                onClick={togglePlay}
                style={{
                  background:
                    "linear-gradient(180deg, oklch(0.08 0.02 260 / 0.4) 0%, oklch(0.08 0.02 260 / 0.8) 100%)",
                }}
              >
                <div
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center transition-transform duration-300 hover:scale-110"
                  style={{
                    background: "oklch(0.78 0.17 75)",
                    boxShadow: "0 0 40px oklch(0.78 0.17 75 / 0.4)",
                  }}
                >
                  <Play size={36} className="ml-1" style={{ color: "oklch(0.10 0.02 260)" }} />
                </div>
                <p
                  className="absolute bottom-8 text-sm font-medium"
                  style={{ fontFamily: "Sora", color: "oklch(0.75 0.01 260)" }}
                >
                  {header.playText}
                </p>
              </div>
            )}

            {/* Controls bar */}
            <div
              className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-4 py-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{
                background: "linear-gradient(0deg, oklch(0.08 0.02 260 / 0.9) 0%, transparent 100%)",
              }}
            >
              <button
                onClick={togglePlay}
                className="p-2 rounded-lg transition-colors hover:bg-white/10"
              >
                {isPlaying ? (
                  <Pause size={20} style={{ color: "oklch(0.92 0.005 80)" }} />
                ) : (
                  <Play size={20} style={{ color: "oklch(0.92 0.005 80)" }} />
                )}
              </button>

              <div className="flex items-center gap-2">
                {/* Language selector */}
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowLangMenu(!showLangMenu);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors hover:bg-white/10"
                    style={{ border: "1px solid oklch(1 0 0 / 0.15)" }}
                  >
                    <Globe size={16} style={{ color: "oklch(0.78 0.17 75)" }} />
                    <span
                      className="text-xs font-medium"
                      style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}
                    >
                      {currentLang.flag} {currentLang.label}
                    </span>
                  </button>

                  {showLangMenu && (
                    <div
                      className="absolute bottom-full mb-2 right-0 rounded-xl overflow-hidden py-1"
                      style={{
                        background: "oklch(0.14 0.016 260)",
                        border: "1px solid oklch(1 0 0 / 0.1)",
                        boxShadow: "0 8px 32px oklch(0 0 0 / 0.4)",
                        minWidth: "140px",
                      }}
                    >
                      {LANGUAGES.map((lang) => (
                        <button
                          key={lang.key}
                          onClick={(e) => {
                            e.stopPropagation();
                            switchLanguage(lang.key);
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-left transition-colors hover:bg-white/5"
                          style={{
                            background:
                              lang.key === activeLang ? "oklch(0.78 0.17 75 / 0.1)" : "transparent",
                          }}
                        >
                          <span className="text-base">{lang.flag}</span>
                          <span
                            className="text-sm font-medium"
                            style={{
                              fontFamily: "Sora",
                              color:
                                lang.key === activeLang
                                  ? "oklch(0.78 0.17 75)"
                                  : "oklch(0.75 0.01 260)",
                            }}
                          >
                            {lang.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={toggleMute}
                  className="p-2 rounded-lg transition-colors hover:bg-white/10"
                >
                  {isMuted ? (
                    <VolumeX size={20} style={{ color: "oklch(0.92 0.005 80)" }} />
                  ) : (
                    <Volume2 size={20} style={{ color: "oklch(0.92 0.005 80)" }} />
                  )}
                </button>
                <button
                  onClick={handleFullscreen}
                  className="p-2 rounded-lg transition-colors hover:bg-white/10"
                >
                  <Maximize size={20} style={{ color: "oklch(0.92 0.005 80)" }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Video description cards */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          {currentLang.scenes.map((item, i) => (
            <div
              key={`${activeLang}-${i}`}
              className="p-4 rounded-xl"
              style={{
                background: "oklch(0.14 0.016 260)",
                border: "1px solid oklch(1 0 0 / 0.04)",
              }}
            >
              <span
                className="text-xs font-medium tracking-wider uppercase block mb-2"
                style={{ fontFamily: "JetBrains Mono", color: "oklch(0.78 0.17 75)" }}
              >
                {item.label}
              </span>
              <p className="text-sm" style={{ color: "oklch(0.65 0.01 260)" }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
