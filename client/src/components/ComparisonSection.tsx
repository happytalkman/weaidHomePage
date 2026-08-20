import SectionWrapper from "./SectionWrapper";
import { MessageSquare, Search, Heart, Sparkles } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function ComparisonSection() {
  const { lang } = useLanguage();

  const generalAI = [
    {
      name: "ChatGPT",
      icon: MessageSquare,
      response: {
        ko: "\"피로 회복에 좋은 방법을 알려드릴게요. 1) 충분한 수면...\"",
        en: "\"Let me tell you good ways to recover from fatigue. 1) Sufficient sleep...\"",
        id: "\"Saya akan memberi tahu cara yang baik untuk memulihkan kelelahan. 1) Tidur yang cukup...\"",
      },
      type: { ko: "텍스트 답변", en: "Text Answer", id: "Jawaban Teks" },
      color: "oklch(0.55 0.15 160)",
    },
    {
      name: "Gemini",
      icon: Search,
      response: {
        ko: "\"스트레칭을 해보세요. 여기 영상이 있어요...\"",
        en: "\"Try stretching. Here's a video for you...\"",
        id: "\"Coba peregangan. Ini ada video untuk Anda...\"",
      },
      type: { ko: "정보 검색", en: "Info Search", id: "Pencarian Info" },
      color: "oklch(0.60 0.15 250)",
    },
    {
      name: "Claude",
      icon: Heart,
      response: {
        ko: "\"힘드셨군요. 오늘 하루 어떠셨나요?\"",
        en: "\"That sounds tough. How was your day?\"",
        id: "\"Kedengarannya berat. Bagaimana hari Anda?\"",
      },
      type: { ko: "공감 대화", en: "Empathy Chat", id: "Obrolan Empati" },
      color: "oklch(0.65 0.15 30)",
    },
  ];

  const weaidSteps = [
    {
      step: "Vision (VLA)",
      desc: { ko: "카메라로 피로한 표정과 자세를 감지", en: "Camera detects tired expression and posture", id: "Kamera mendeteksi ekspresi dan postur lelah" },
      icon: "👁️",
    },
    {
      step: "Ontology",
      desc: { ko: "\"아빠 + 피곤 + 저녁 + 거실\" 맥락 조합", en: "\"Dad + tired + evening + living room\" context combination", id: "Kombinasi konteks \"Ayah + lelah + malam + ruang tamu\"" },
      icon: "🧠",
    },
    {
      step: "LAM",
      desc: { ko: "조명, 음악, 온도, 커튼 동시 제어 계획", en: "Simultaneous control plan for lights, music, temperature, curtains", id: "Rencana kontrol simultan untuk lampu, musik, suhu, tirai" },
      icon: "⚡",
    },
    {
      step: "Action",
      desc: { ko: "4.9초 만에 힐링 모드 완전 활성화", en: "Full Healing Mode activation in 4.9 seconds", id: "Aktivasi penuh Mode Penyembuhan dalam 4,9 detik" },
      icon: "🏠",
    },
    {
      step: "Learning",
      desc: { ko: "아빠의 반응을 관찰하여 다음번 더 정확하게", en: "Observes Dad's reaction for better accuracy next time", id: "Mengamati reaksi Ayah untuk akurasi lebih baik di lain waktu" },
      icon: "📈",
    },
  ];

  const sectionTitle1 = lang === "ko" ? "범용 AI와의" : lang === "en" ? "The Critical Difference" : "Perbedaan Kritis";
  const sectionTitle2 = lang === "ko" ? "결정적 차이" : lang === "en" ? "from General AI" : "dari AI Umum";
  const sectionDesc = lang === "ko"
    ? "\"나 피곤해\"라고 말했을 때 범용 AI는 정보를 제공합니다. WeAID는 말하지 않아도 환경을 바꿔줍니다."
    : lang === "en"
    ? "When you say \"I'm tired,\" general AI provides information. WeAID changes the environment without you saying a word."
    : "Ketika Anda berkata \"Saya lelah,\" AI umum memberikan informasi. WeAID mengubah lingkungan tanpa Anda berkata sepatah kata pun.";

  const generalTitle = lang === "ko"
    ? "범용 AI — \"나 피곤해\" 입력 시"
    : lang === "en"
    ? "General AI — When \"I'm tired\" is input"
    : "AI Umum — Saat \"Saya lelah\" diinput";
  const weaidTitle = lang === "ko" ? "WeAID — 말하지 않아도" : lang === "en" ? "WeAID — Without saying a word" : "WeAID — Tanpa berkata sepatah kata pun";

  const verdictGeneral = lang === "ko"
    ? { line1: "모두 \"정보를 제공\"할 뿐,", line2: "\"실제로 환경을 바꿔주지는 못합니다\"" }
    : lang === "en"
    ? { line1: "They all just \"provide information,\"", line2: "\"they can't actually change the environment\"" }
    : { line1: "Mereka semua hanya \"memberikan informasi,\"", line2: "\"mereka tidak bisa benar-benar mengubah lingkungan\"" };

  return (
    <SectionWrapper id="comparison" className="py-24 sm:py-32">
      <div className="max-w-6xl mx-auto px-4">
        {/* Section header */}
        <div className="max-w-3xl mb-16">
          <span
            className="text-sm font-medium tracking-wider uppercase mb-4 block"
            style={{ fontFamily: "JetBrains Mono", color: "oklch(0.78 0.17 75)" }}
          >
            04 — Why Ontology Matters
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

        {/* Comparison grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* General AI side */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-3 h-3 rounded-full" style={{ background: "oklch(0.50 0.01 260)" }} />
              <h3 className="text-xl font-semibold" style={{ fontFamily: "Sora", color: "oklch(0.65 0.01 260)" }}>
                {generalTitle}
              </h3>
            </div>

            <div className="space-y-4">
              {generalAI.map((ai) => (
                <div
                  key={ai.name}
                  className="p-5 rounded-xl"
                  style={{ background: "oklch(0.14 0.016 260)", border: "1px solid oklch(1 0 0 / 0.04)" }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <ai.icon size={18} style={{ color: ai.color }} />
                    <span className="font-semibold" style={{ fontFamily: "Sora", color: "oklch(0.80 0.005 80)" }}>
                      {ai.name}
                    </span>
                    <span
                      className="text-xs px-2 py-0.5 rounded"
                      style={{ background: `${ai.color}15`, color: ai.color, fontFamily: "JetBrains Mono" }}
                    >
                      {ai.type[lang]}
                    </span>
                  </div>
                  <p className="text-sm italic" style={{ color: "oklch(0.55 0.01 260)" }}>
                    {ai.response[lang]}
                  </p>
                </div>
              ))}

              <div
                className="p-4 rounded-xl text-center"
                style={{ background: "oklch(0.50 0.01 260 / 0.1)", border: "1px dashed oklch(1 0 0 / 0.1)" }}
              >
                <p className="text-sm" style={{ color: "oklch(0.55 0.01 260)" }}>
                  <strong>{verdictGeneral.line1}</strong>
                  <br />
                  <strong>{verdictGeneral.line2}</strong>
                </p>
              </div>
            </div>
          </div>

          {/* WeAID side */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-3 h-3 rounded-full animate-pulse-glow" style={{ background: "oklch(0.78 0.17 75)" }} />
              <h3 className="text-xl font-semibold" style={{ fontFamily: "Sora", color: "oklch(0.78 0.17 75)" }}>
                {weaidTitle}
              </h3>
            </div>

            <div className="space-y-3">
              {weaidSteps.map((item, i) => (
                <div
                  key={item.step}
                  className="flex items-start gap-4 p-4 rounded-xl transition-all duration-300 hover:scale-[1.01]"
                  style={{
                    background: `linear-gradient(135deg, oklch(0.78 0.17 75 / ${0.03 + i * 0.02}), oklch(0.16 0.02 260))`,
                    border: "1px solid oklch(0.78 0.17 75 / 0.08)",
                  }}
                >
                  <div className="text-2xl shrink-0 mt-0.5">{item.icon}</div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold" style={{ fontFamily: "Sora", color: "oklch(0.78 0.17 75)" }}>
                        {item.step}
                      </span>
                      <span
                        className="text-xs px-1.5 py-0.5 rounded"
                        style={{ background: "oklch(0.78 0.17 75 / 0.1)", color: "oklch(0.65 0.14 75)", fontFamily: "JetBrains Mono" }}
                      >
                        Step {i + 1}
                      </span>
                    </div>
                    <p className="text-sm" style={{ color: "oklch(0.70 0.01 260)" }}>
                      {item.desc[lang]}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div
              className="mt-4 p-5 rounded-xl text-center amber-glow"
              style={{
                background: "linear-gradient(135deg, oklch(0.78 0.17 75 / 0.12), oklch(0.16 0.02 260))",
                border: "1px solid oklch(0.78 0.17 75 / 0.25)",
              }}
            >
              <Sparkles size={24} className="mx-auto mb-2" style={{ color: "oklch(0.78 0.17 75)" }} />
              <p className="text-sm font-medium" style={{ color: "oklch(0.92 0.005 80)" }}>
                {lang === "ko"
                  ? <>범용 AI는 <strong>"질문에 답하는 도구(Tool)"</strong>이고,</>
                  : lang === "en"
                  ? <>General AI is a <strong>"tool that answers questions,"</strong></>
                  : <>AI umum adalah <strong>"alat yang menjawab pertanyaan,"</strong></>}
              </p>
              <p className="text-base font-bold mt-1" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>
                {lang === "ko"
                  ? "WeAID는 생활지능 파트너로서 \"가족을 돌보는 집사(Butler)\"입니다."
                  : lang === "en"
                  ? "WeAID is a living intelligence partner — a \"Butler that cares for your family.\""
                  : "WeAID adalah mitra kecerdasan hidup — \"Butler yang merawat keluarga Anda.\""}
              </p>
            </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
