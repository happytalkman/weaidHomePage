import SectionWrapper from "./SectionWrapper";
import { useState } from "react";
import { Scale, Stethoscope, GraduationCap, ChefHat } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const PERSONA_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/102991268/EX8cgwR4unsd9nQ2RzkqJR/persona_grid-GkcViQTJG39FA8bmTXbWrH.webp";

interface Persona {
  id: string;
  name: Record<string, string>;
  nameEn: string;
  icon: typeof Scale;
  color: string;
  scenarios: {
    situation: Record<string, string>;
    query: string;
    decision: Record<string, string>;
    action: Record<string, string>;
  }[];
}

const personas: Persona[] = [
  {
    id: "butler",
    name: { ko: "집사 (변호사 + 주치의)", en: "Butler (Lawyer + Doctor)", id: "Butler (Pengacara + Dokter)" },
    nameEn: "Butler",
    icon: Scale,
    color: "oklch(0.78 0.17 75)",
    scenarios: [
      {
        situation: { ko: "보험 갱신일 D-30", en: "Insurance renewal D-30", id: "Perpanjangan asuransi D-30" },
        query: "Person:Dad.contracts WHERE deadline < NOW()+30d",
        decision: { ko: "갱신 필요 판단", en: "Renewal needed", id: "Perpanjangan diperlukan" },
        action: {
          ko: "\"아빠, 자동차 보험이 30일 후 만료됩니다. 갱신 옵션 3가지를 준비했어요.\"",
          en: "\"Dad, your car insurance expires in 30 days. I've prepared 3 renewal options.\"",
          id: "\"Ayah, asuransi mobil Anda berakhir dalam 30 hari. Saya telah menyiapkan 3 opsi perpanjangan.\"",
        },
      },
      {
        situation: { ko: "어르신 활동량 감소", en: "Elderly activity decrease", id: "Penurunan aktivitas lansia" },
        query: "Person:Grandma.activity WHERE steps < avg(7d)*0.5",
        decision: { ko: "건강 이상 감지", en: "Health anomaly detected", id: "Anomali kesehatan terdeteksi" },
        action: {
          ko: "\"할머니의 오늘 활동량이 평소의 절반입니다. 건강 체크를 권해드릴까요?\"",
          en: "\"Grandma's activity today is half of usual. Shall I recommend a health check?\"",
          id: "\"Aktivitas Nenek hari ini setengah dari biasanya. Haruskah saya merekomendasikan pemeriksaan kesehatan?\"",
        },
      },
      {
        situation: { ko: "약 복용 시간", en: "Medication time", id: "Waktu minum obat" },
        query: "Person:Mom.medication WHERE time = NOW()",
        decision: { ko: "복약 알림", en: "Medication reminder", id: "Pengingat obat" },
        action: {
          ko: "\"엄마, 혈압약 드실 시간이에요. 물 한 잔 준비해 드릴까요?\"",
          en: "\"Mom, it's time for your blood pressure medication. Shall I prepare a glass of water?\"",
          id: "\"Ibu, sudah waktunya minum obat tekanan darah. Haruskah saya menyiapkan segelas air?\"",
        },
      },
    ],
  },
  {
    id: "tutor",
    name: { ko: "튜터(가정교사/심리상담사)", en: "Tutor (Teacher/Counselor)", id: "Tutor (Guru/Konselor)" },
    nameEn: "Tutor",
    icon: GraduationCap,
    color: "oklch(0.65 0.18 250)",
    scenarios: [
      {
        situation: { ko: "공부 시간 도래", en: "Study time arrived", id: "Waktu belajar tiba" },
        query: "Person:Child.schedule WHERE subject = \"Math\" AND time = NOW()",
        decision: { ko: "공부 모드 전환", en: "Switch to study mode", id: "Beralih ke mode belajar" },
        action: {
          ko: "TV 차단 + 조명 학습모드 + \"수학 문제 10개 준비했어. 시작할까?\"",
          en: "TV blocked + study lighting + \"I've prepared 10 math problems. Shall we start?\"",
          id: "TV diblokir + pencahayaan belajar + \"Saya telah menyiapkan 10 soal matematika. Mulai?\"",
        },
      },
      {
        situation: { ko: "집중력 저하 감지", en: "Focus decline detected", id: "Penurunan fokus terdeteksi" },
        query: "Person:Child.attention WHERE focus < 0.4 AND duration > 20min",
        decision: { ko: "휴식 권유", en: "Break recommended", id: "Istirahat direkomendasikan" },
        action: {
          ko: "\"20분 열심히 했네! 5분 쉬고 다시 하자. 간식 먹을래?\"",
          en: "\"Great job for 20 minutes! Let's take a 5-min break. Want a snack?\"",
          id: "\"Kerja bagus selama 20 menit! Istirahat 5 menit dulu. Mau camilan?\"",
        },
      },
    ],
  },
  {
    id: "doctor",
    name: { ko: "개인 트레이너", en: "Personal Trainer", id: "Pelatih Pribadi" },
    nameEn: "Personal Trainer",
    icon: Stethoscope,
    color: "oklch(0.70 0.18 140)",
    scenarios: [
      {
        situation: { ko: "운동 부족", en: "Lack of exercise", id: "Kurang olahraga" },
        query: "Person:Dad.health WHERE bmi > 25 AND activity < target",
        decision: { ko: "운동 권유", en: "Exercise recommended", id: "Olahraga direkomendasikan" },
        action: {
          ko: "\"아빠, 오늘 목표 걸음수까지 2,000보 남았어요. 저녁 산책 어떠세요?\"",
          en: "\"Dad, you're 2,000 steps short of today's goal. How about an evening walk?\"",
          id: "\"Ayah, Anda kurang 2.000 langkah dari target hari ini. Bagaimana kalau jalan sore?\"",
        },
      },
      {
        situation: { ko: "수면 패턴 이상", en: "Abnormal sleep pattern", id: "Pola tidur abnormal" },
        query: "Person:Mom.sleep WHERE quality < 0.5 AND duration > 3d",
        decision: { ko: "수면 개선 제안", en: "Sleep improvement suggested", id: "Perbaikan tidur disarankan" },
        action: {
          ko: "\"엄마, 최근 3일간 수면 질이 낮아요. 취침 1시간 전 블루라이트 차단 모드를 켤까요?\"",
          en: "\"Mom, your sleep quality has been low for 3 days. Shall I enable blue light filter 1 hour before bed?\"",
          id: "\"Ibu, kualitas tidur Anda rendah selama 3 hari. Haruskah saya mengaktifkan filter cahaya biru 1 jam sebelum tidur?\"",
        },
      },
    ],
  },
  {
    id: "chef",
    name: { ko: "전속 세프", en: "Private Chef", id: "Chef Pribadi" },
    nameEn: "Private Chef",
    icon: ChefHat,
    color: "oklch(0.72 0.16 50)",
    scenarios: [
      {
        situation: { ko: "식재료 부족", en: "Low ingredients", id: "Bahan makanan menipis" },
        query: "Space:Kitchen.inventory WHERE item.quantity < threshold",
        decision: { ko: "식재료 부족 감지", en: "Low stock detected", id: "Stok rendah terdeteksi" },
        action: {
          ko: "\"계란이 2개 남았어요. 내일 아침 메뉴를 고려하면 주문이 필요합니다.\"",
          en: "\"Only 2 eggs left. Considering tomorrow's breakfast menu, an order is needed.\"",
          id: "\"Hanya tersisa 2 telur. Mempertimbangkan menu sarapan besok, pesanan diperlukan.\"",
        },
      },
      {
        situation: { ko: "청소년 정서 변화", en: "Teen mood change", id: "Perubahan suasana hati remaja" },
        query: "Person:Teen.mood WHERE sentiment < 0.3 AND duration > 2h",
        decision: { ko: "정서 케어 필요", en: "Emotional care needed", id: "Perawatan emosional diperlukan" },
        action: {
          ko: "조명을 따뜻하게 + \"요즘 힘든 일 있어? 이야기하고 싶으면 언제든 말해.\"",
          en: "Warm lighting + \"Having a tough time lately? Talk to me whenever you want.\"",
          id: "Pencahayaan hangat + \"Ada hal yang sulit akhir-akhir ini? Bicara kapan saja.\"",
        },
      },
    ],
  },
];

export default function PersonasSection() {
  const [activePersona, setActivePersona] = useState(0);
  const current = personas[activePersona];
  const { t, lang } = useLanguage();

  const situationLabel = lang === "ko" ? "상황" : lang === "en" ? "Situation" : "Situasi";
  const queryLabel = lang === "ko" ? "온톨로지 질의" : lang === "en" ? "Ontology Query" : "Kueri Ontologi";
  const decisionLabel = lang === "ko" ? "판단" : lang === "en" ? "Decision" : "Keputusan";
  const actionLabel = lang === "ko" ? "실행" : lang === "en" ? "Action" : "Aksi";

  return (
    <SectionWrapper id="personas" className="py-24 sm:py-32">
      <div className="max-w-6xl mx-auto px-4">
        {/* Section header */}
        <div className="max-w-3xl mb-16">
          <span
            className="text-sm font-medium tracking-wider uppercase mb-4 block"
            style={{ fontFamily: "JetBrains Mono", color: "oklch(0.78 0.17 75)" }}
          >
            05 — Four AI Personas
          </span>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6"
            style={{ fontFamily: "Sora", color: "oklch(0.95 0.005 80)" }}
          >
            {t("persona.title1")}
            <br />
            <span style={{ color: "oklch(0.78 0.17 75)" }}>{t("persona.title2")}</span>
          </h2>
          <p className="text-lg" style={{ color: "oklch(0.65 0.01 260)" }}>
            {t("persona.desc")}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Persona image + tabs */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden mb-6" style={{ height: "280px" }}>
              <img src={PERSONA_IMG} alt="4 AI Personas" className="w-full h-full object-cover" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {personas.map((persona, i) => (
                <button
                  key={persona.id}
                  onClick={() => setActivePersona(i)}
                  className="flex items-center gap-3 p-3 rounded-xl transition-all duration-300 text-left"
                  style={{
                    background: activePersona === i ? `${persona.color}12` : "oklch(0.14 0.016 260)",
                    border: `1px solid ${activePersona === i ? `${persona.color}30` : "oklch(1 0 0 / 0.04)"}`,
                  }}
                >
                  <persona.icon
                    size={20}
                    style={{ color: activePersona === i ? persona.color : "oklch(0.40 0.01 260)" }}
                  />
                  <div>
                    <div
                      className="text-sm font-semibold"
                      style={{
                        fontFamily: "Sora",
                        color: activePersona === i ? "oklch(0.92 0.005 80)" : "oklch(0.55 0.01 260)",
                      }}
                    >
                      {persona.nameEn}
                    </div>
                    <div
                      className="text-xs"
                      style={{ color: activePersona === i ? persona.color : "oklch(0.40 0.01 260)" }}
                    >
                      {persona.name[lang]}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Scenarios */}
          <div className="lg:col-span-7">
            <div className="space-y-4">
              {current.scenarios.map((scenario, i) => (
                <div
                  key={i}
                  className="p-5 rounded-xl transition-all duration-300"
                  style={{
                    background: "linear-gradient(135deg, oklch(0.15 0.018 260), oklch(0.16 0.02 260))",
                    border: `1px solid ${current.color}12`,
                  }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span
                      className="text-xs px-2 py-0.5 rounded"
                      style={{ background: `${current.color}15`, color: current.color, fontFamily: "JetBrains Mono" }}
                    >
                      {situationLabel}
                    </span>
                    <span className="text-sm font-medium" style={{ color: "oklch(0.85 0.005 80)" }}>
                      {scenario.situation[lang]}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg mb-3" style={{ background: "oklch(0.12 0.015 260)" }}>
                    <span className="text-xs block mb-1" style={{ color: "oklch(0.45 0.01 260)", fontFamily: "JetBrains Mono" }}>
                      {queryLabel}
                    </span>
                    <code className="text-xs break-all" style={{ color: current.color, fontFamily: "JetBrains Mono" }}>
                      {scenario.query}
                    </code>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="shrink-0">
                      <span
                        className="text-xs px-2 py-0.5 rounded"
                        style={{ background: "oklch(0.70 0.18 140 / 0.15)", color: "oklch(0.70 0.18 140)", fontFamily: "JetBrains Mono" }}
                      >
                        {decisionLabel}
                      </span>
                      <p className="text-xs mt-1" style={{ color: "oklch(0.55 0.01 260)" }}>
                        {scenario.decision[lang]}
                      </p>
                    </div>
                    <svg width="24" height="16" viewBox="0 0 24 16" className="shrink-0 mt-2" style={{ color: "oklch(0.35 0.01 260)" }}>
                      <path d="M0 8h18M14 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" fill="none" />
                    </svg>
                    <div className="flex-1">
                      <span
                        className="text-xs px-2 py-0.5 rounded"
                        style={{ background: `${current.color}15`, color: current.color, fontFamily: "JetBrains Mono" }}
                      >
                        {actionLabel}
                      </span>
                      <p className="text-sm mt-1" style={{ color: "oklch(0.80 0.005 80)" }}>
                        {scenario.action[lang]}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
