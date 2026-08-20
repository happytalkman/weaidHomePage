/**
 * WEAID Education — Ontology-Based Vibe Coding Masterclass
 * i18n: ko / en / id
 */

import { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "wouter";
import { useInView } from "@/hooks/useInView";
import { createPortal } from "react-dom";
import SEO from "@/components/SEO";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import FloatingCTA from "@/components/FloatingCTA";
import { useLanguage, type Lang } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";

/* ─── i18n helper ─── */
type T3 = Record<Lang, string>;
function tx(map: T3, lang: Lang) { return map[lang] || map.ko; }

/* ─── Color tokens (oklch) ─── */
const C = {
  bg: "oklch(0.12 0.015 260)",
  bgCard: "oklch(0.16 0.02 260)",
  amber: "oklch(0.78 0.17 75)",
  amberDim: "oklch(0.65 0.14 75)",
  cyan: "oklch(0.75 0.15 210)",
  textH: "oklch(0.95 0.005 80)",
  textP: "oklch(0.75 0.01 260)",
  textMuted: "oklch(0.55 0.01 260)",
  border: "oklch(1 0 0 / 8%)",
  glass: "oklch(1 0 0 / 4%)",
};

const HERO_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/102991268/EX8cgwR4unsd9nQ2RzkqJR/education_hero-h7XwvfQW6xhHRJNqqP6QEg.webp";
const CURRICULUM_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/102991268/EX8cgwR4unsd9nQ2RzkqJR/education_curriculum-8yfvBqfB2QkSCz6j9y6xBW.webp";

/* ─── Reusable fade-in wrapper ─── */
function FadeIn({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const opts = useMemo(() => ({ threshold: 0.12 }), []);
  const { ref, isInView } = useInView(opts);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: isInView ? 1 : 0,
        transform: isInView ? "translateY(0)" : "translateY(30px)",
        transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ─── Section tag ─── */
function SectionTag({ text }: { text: string }) {
  return (
    <span
      className="inline-block px-4 py-1.5 rounded-full text-xs tracking-[0.2em] uppercase"
      style={{
        background: `linear-gradient(135deg, ${C.amber}15, ${C.cyan}10)`,
        color: C.amber,
        border: `1px solid ${C.amber}30`,
        fontFamily: "Sora",
      }}
    >
      {text}
    </span>
  );
}

/* ════════════════════════════════════════════
   HERO SECTION
   ════════════════════════════════════════════ */
function CountdownTimer() {
  const { lang } = useLanguage();
  const TARGET_DATE = new Date("2026-05-12T09:00:00+09:00");

  const calcTimeLeft = useCallback(() => {
    const diff = TARGET_DATE.getTime() - Date.now();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
      expired: false,
    };
  }, []);

  const [timeLeft, setTimeLeft] = useState(calcTimeLeft);

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(calcTimeLeft()), 1000);
    return () => clearInterval(timer);
  }, [calcTimeLeft]);

  const expiredLabel: T3 = { ko: "현재 교육 진행 중", en: "Training in Progress", id: "Pelatihan Sedang Berlangsung" };
  const unitLabels: Record<string, T3> = {
    days: { ko: "일", en: "Days", id: "Hari" },
    hours: { ko: "시간", en: "Hrs", id: "Jam" },
    minutes: { ko: "분", en: "Min", id: "Mnt" },
    seconds: { ko: "초", en: "Sec", id: "Dtk" },
  };
  const dateLabel: T3 = {
    ko: "2026년 5월 12일(월) ~ 14일(수) · 서울 영등포구 양산로 91 리드원센터 601호",
    en: "May 12 (Mon) ~ 14 (Wed), 2026 · Lead One Center #601, 91 Yangsan-ro, Yeongdeungpo-gu, Seoul",
    id: "12 Mei (Sen) ~ 14 (Rab), 2026 · Lead One Center #601, 91 Yangsan-ro, Yeongdeungpo-gu, Seoul",
  };

  if (timeLeft.expired) {
    return (
      <div className="inline-flex items-center gap-2 px-5 py-3 rounded-xl" style={{ background: `${C.amber}15`, border: `1px solid ${C.amber}30` }}>
        <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: C.amber }} />
        <span className="text-sm font-semibold" style={{ color: C.amber, fontFamily: "Sora" }}>{tx(expiredLabel, lang)}</span>
      </div>
    );
  }

  const units = [
    { value: timeLeft.days, label: tx(unitLabels.days, lang) },
    { value: timeLeft.hours, label: tx(unitLabels.hours, lang) },
    { value: timeLeft.minutes, label: tx(unitLabels.minutes, lang) },
    { value: timeLeft.seconds, label: tx(unitLabels.seconds, lang) },
  ];

  return (
    <div className="mt-6">
      <p className="text-xs tracking-[0.15em] uppercase mb-3" style={{ color: C.textMuted, fontFamily: "Sora" }}>
        Next Session Starts In
      </p>
      <div className="flex items-center gap-2">
        {units.map((u, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="flex flex-col items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-xl" style={{ background: `linear-gradient(135deg, ${C.bgCard}, ${C.amber}08)`, border: `1px solid ${C.amber}25`, boxShadow: `0 0 20px ${C.amber}08` }}>
              <span className="text-xl sm:text-2xl font-bold tabular-nums" style={{ color: C.amber, fontFamily: "Sora" }}>{String(u.value).padStart(2, "0")}</span>
              <span className="text-[10px]" style={{ color: C.textMuted }}>{u.label}</span>
            </div>
            {i < units.length - 1 && <span className="text-lg font-bold opacity-40" style={{ color: C.amber, animation: "pulse 1.5s ease-in-out infinite" }}>:</span>}
          </div>
        ))}
      </div>
      <p className="text-xs mt-3" style={{ color: C.textMuted }}>{tx(dateLabel, lang)}</p>
    </div>
  );
}

function HeroSection() {
  const { lang } = useLanguage();
  const heroTitle1: T3 = { ko: "온톨로지 기반", en: "Ontology-Based", id: "Berbasis Ontologi" };
  const heroTitle2: T3 = { ko: "바이브 코딩", en: "Vibe Coding", id: "Vibe Coding" };
  const heroTitle3: T3 = { ko: "마스터클래스", en: "Masterclass", id: "Masterclass" };
  const heroDesc: T3 = {
    ko: "온톨로지 아키텍처를 AI 바이브 코딩으로 3일 만에 구현하는 실전 워크숍. 비개발자부터 시니어 엔지니어까지, 코딩 경험 불문.",
    en: "A hands-on workshop to implement ontology architecture with AI vibe coding in 3 days. From non-developers to senior engineers, regardless of coding experience.",
    id: "Workshop praktis untuk mengimplementasikan arsitektur ontologi dengan AI vibe coding dalam 3 hari. Dari non-developer hingga senior engineer, tanpa memandang pengalaman coding.",
  };
  const badges: { icon: string; text: T3 }[] = [
    { icon: "📅", text: { ko: "2026년 5월 (3일간)", en: "May 2026 (3 days)", id: "Mei 2026 (3 hari)" } },
    { icon: "📍", text: { ko: "리드원센터 601호", en: "Lead One Center #601", id: "Lead One Center #601" } },
    { icon: "👥", text: { ko: "소수 정예 30명", en: "Limited to 30 seats", id: "Terbatas 30 peserta" } },
    { icon: "🎯", text: { ko: "입문~중급", en: "Beginner~Intermediate", id: "Pemula~Menengah" } },
  ];
  const ctaApply: T3 = { ko: "수강 신청하기", en: "Apply Now", id: "Daftar Sekarang" };
  const ctaCurriculum: T3 = { ko: "커리큐럼 보기", en: "View Curriculum", id: "Lihat Kurikulum" };
  const earlyBird: T3 = { ko: "Early Bird 할인 진행 중 — 선착순 마감", en: "Early Bird discount available — First come, first served", id: "Diskon Early Bird tersedia — Siapa cepat dia dapat" };
  const overviewItems: { num: string; title: T3; sub: T3 }[] = [
    { num: "01", title: { ko: "온톨로지 패러다임 & 설계", en: "Ontology Paradigm & Design", id: "Paradigma & Desain Ontologi" }, sub: { ko: "이론 30% + 실습 70%", en: "Theory 30% + Practice 70%", id: "Teori 30% + Praktik 70%" } },
    { num: "02", title: { ko: "바이브 코딩 × 온톨로지 통합", en: "Vibe Coding × Ontology Integration", id: "Vibe Coding × Integrasi Ontologi" }, sub: { ko: "이론 20% + 실습 80%", en: "Theory 20% + Practice 80%", id: "Teori 20% + Praktik 80%" } },
    { num: "03", title: { ko: "실전 프로젝트 & 런칭", en: "Real Project & Launch", id: "Proyek Nyata & Peluncuran" }, sub: { ko: "이론 10% + 실습 90%", en: "Theory 10% + Practice 90%", id: "Teori 10% + Praktik 90%" } },
  ];
  const instructorLabel: T3 = { ko: "진행: ", en: "Instructor: ", id: "Instruktur: " };
  const instructorTitle: T3 = { ko: " | 소장, 위빅AI", en: " | Director, WeBigAI", id: " | Direktur, WeBigAI" };
  const summaryStats: { value: string; label: T3; sub: T3 }[] = [
    { value: lang === "ko" ? "3일" : "3 Days", label: { ko: "집중 실습 과정", en: "Intensive Workshop", id: "Workshop Intensif" }, sub: { ko: "Day 1~3 워크숍", en: "Day 1~3 Workshop", id: "Workshop Hari 1~3" } },
    { value: "80%+", label: { ko: "실습 비중", en: "Hands-on Ratio", id: "Rasio Praktik" }, sub: { ko: "이론 최소화, 실전 극대화", en: "Minimize theory, maximize practice", id: "Minimalkan teori, maksimalkan praktik" } },
    { value: "MVP", label: { ko: "수료 성과물", en: "Completion Output", id: "Hasil Kelulusan" }, sub: { ko: "풀스택 웹앱 배포", en: "Full-stack web app deployment", id: "Deployment web app full-stack" } },
    { value: lang === "ko" ? "5계층" : "5 Layers", label: { ko: "온톨로지 아키텍처", en: "Ontology Architecture", id: "Arsitektur Ontologi" }, sub: { ko: "Object→Link→Action→Pipeline→Rule", en: "Object→Link→Action→Pipeline→Rule", id: "Object→Link→Action→Pipeline→Rule" } },
  ];

  return (
    <section className="relative min-h-[100vh] flex flex-col overflow-hidden">
      <div className="absolute inset-0">
        <img src={HERO_IMG} alt="" className="w-full h-full object-cover" style={{ opacity: 0.3 }} />
        <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${C.bg}f0 0%, ${C.bg}cc 35%, ${C.bg}f5 100%)` }} />
      </div>

      <div className="relative z-10 flex-1 flex items-center">
        <div className="max-w-7xl mx-auto px-4 pt-28 pb-12 grid lg:grid-cols-2 gap-12 items-center w-full">
          <FadeIn>
            <SectionTag text="WeBigAI Research Institute" />
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight mt-6 mb-6" style={{ fontFamily: "Sora", color: C.textH }}>
              {tx(heroTitle1, lang)}
              <br />
              <span style={{ color: C.amber }} className="amber-text-glow">{tx(heroTitle2, lang)}</span>
              <br />
              {tx(heroTitle3, lang)}
            </h1>
            <p className="text-lg mb-8 leading-relaxed" style={{ color: C.textP }}>
              {tx(heroDesc, lang)}
            </p>

            <div className="flex flex-wrap gap-3 mb-8">
              {badges.map((b, i) => (
                <span key={i} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm" style={{ background: C.glass, border: `1px solid ${C.border}`, color: C.textP }}>
                  <span>{b.icon}</span> {tx(b.text, lang)}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-4 mb-4">
              <button onClick={() => { const el = document.getElementById("pricing"); if (el) el.scrollIntoView({ behavior: "smooth" }); }} className="group relative px-10 py-4 rounded-xl font-bold text-base transition-all hover:scale-105 overflow-hidden cursor-pointer" style={{ background: C.amber, color: C.bg, fontFamily: "Sora", boxShadow: `0 0 30px ${C.amber}40` }}>
                <span className="relative z-10 flex items-center gap-2">
                  {tx(ctaApply, lang)}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                </span>
              </button>
              <a href="#curriculum" className="px-10 py-4 rounded-xl font-bold text-base transition-all hover:scale-105" style={{ border: `2px solid ${C.amber}50`, color: C.amber, fontFamily: "Sora" }}>
                {tx(ctaCurriculum, lang)}
              </a>
            </div>
            <p className="text-xs" style={{ color: C.textMuted }}>{tx(earlyBird, lang)}</p>
            <CountdownTimer />
          </FadeIn>

          <FadeIn delay={200}>
            <div className="relative">
              <div className="absolute -inset-4 rounded-2xl animate-pulse-glow" style={{ background: `${C.amber}08` }} />
              <div className="relative p-8 rounded-2xl" style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
                <p className="text-sm mb-4" style={{ color: C.textMuted, fontFamily: "Sora" }}>WORKSHOP OVERVIEW</p>
                <div className="space-y-4">
                  {overviewItems.map((item) => (
                    <div key={item.num} className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${item.num === "02" ? C.cyan : C.amber}15` }}>
                        <span style={{ color: item.num === "02" ? C.cyan : C.amber, fontFamily: "Sora", fontWeight: 700 }}>{item.num}</span>
                      </div>
                      <div>
                        <p className="font-semibold mb-1" style={{ color: C.textH }}>{tx(item.title, lang)}</p>
                        <p className="text-sm" style={{ color: C.textMuted }}>{tx(item.sub, lang)}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 pt-4" style={{ borderTop: `1px solid ${C.border}` }}>
                  <p className="text-xs mb-3 font-semibold tracking-wider uppercase" style={{ color: C.textMuted, fontFamily: "Sora" }}>
                    {lang === "ko" ? "사용 도구" : lang === "en" ? "TOOLS" : "ALAT"}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {["Antigravity / Kiro", "Claude Code", "MCP Server", "Supabase", "D3.js", "React"].map((tool) => (
                      <span key={tool} className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium" style={{ background: `${C.cyan}12`, border: `1px solid ${C.cyan}25`, color: C.cyan }}>
                        {tool}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs" style={{ color: C.textMuted }}>
                    {tx(instructorLabel, lang)}<strong style={{ color: C.textP }}>이길환 (Lee Thomas)</strong>{tx(instructorTitle, lang)}
                  </p>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>

      <div className="relative z-10 w-full" style={{ borderTop: `1px solid ${C.border}` }}>
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {summaryStats.map((item, i) => (
              <FadeIn key={i} delay={i * 100}>
                <div className="text-center">
                  <p className="text-2xl sm:text-3xl font-bold" style={{ color: C.amber, fontFamily: "Sora" }}>{item.value}</p>
                  <p className="text-sm font-semibold mt-1" style={{ color: C.textH }}>{tx(item.label, lang)}</p>
                  <p className="text-xs mt-0.5" style={{ color: C.textMuted }}>{tx(item.sub, lang)}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════
   WHY THIS COURSE
   ════════════════════════════════════════════ */
function WhySection() {
  const { lang } = useLanguage();
  const whyTitle: T3 = { ko: "왜 ", en: "Why ", id: "Mengapa " };
  const whyTitleAccent: T3 = { ko: "온톨로지 기반", en: "Ontology-Based", id: "Berbasis Ontologi" };
  const whyTitleSuffix: T3 = { ko: " 바이브 코딩인가?", en: " Vibe Coding?", id: " Vibe Coding?" };
  const whyDesc: T3 = {
    ko: "온톨로지 스키마를 LLM의 컨텍스트로 활용하여 바이브 코딩의 정확도와 생산성을 획기적으로 높입니다.",
    en: "Leveraging ontology schemas as LLM context dramatically improves vibe coding accuracy and productivity.",
    id: "Memanfaatkan skema ontologi sebagai konteks LLM secara dramatis meningkatkan akurasi dan produktivitas vibe coding.",
  };
  const colHeaders: T3[] = [
    { ko: "비교 항목", en: "Comparison", id: "Perbandingan" },
    { ko: "기존 바이브 코딩", en: "Traditional Vibe Coding", id: "Vibe Coding Tradisional" },
    { ko: "온톨로지 기반 바이브 코딩", en: "Ontology-Based Vibe Coding", id: "Vibe Coding Berbasis Ontologi" },
  ];
  const comparisons: { aspect: T3; old: T3; new_: T3 }[] = [
    { aspect: { ko: "컨텍스트", en: "Context", id: "Konteks" }, old: { ko: "파일/프로젝트 수준 코드 이해", en: "File/project-level code understanding", id: "Pemahaman kode tingkat file/proyek" }, new_: { ko: "도메인 전체의 시맨틱 스키마 이해", en: "Semantic schema understanding across domain", id: "Pemahaman skema semantik seluruh domain" } },
    { aspect: { ko: "코드 일관성", en: "Code Consistency", id: "Konsistensi Kode" }, old: { ko: "프롬프트마다 다른 패턴 생성", en: "Different patterns per prompt", id: "Pola berbeda per prompt" }, new_: { ko: "스키마 기반 일관된 타입/API 생성", en: "Schema-based consistent type/API generation", id: "Generasi tipe/API konsisten berbasis skema" } },
    { aspect: { ko: "확장성", en: "Scalability", id: "Skalabilitas" }, old: { ko: "단일 기능 중심 생성", en: "Single-feature focused generation", id: "Generasi fokus fitur tunggal" }, new_: { ko: "엔티티 간 관계를 고려한 시스템 생성", en: "System generation considering entity relationships", id: "Generasi sistem mempertimbangkan hubungan entitas" } },
    { aspect: { ko: "비즈니스 로직", en: "Business Logic", id: "Logika Bisnis" }, old: { ko: "프롬프트에 매번 설명 필요", en: "Requires explanation in every prompt", id: "Memerlukan penjelasan di setiap prompt" }, new_: { ko: "Action/Rule로 사전 정의, 자동 적용", en: "Pre-defined with Action/Rule, auto-applied", id: "Pra-definisi dengan Action/Rule, otomatis diterapkan" } },
    { aspect: { ko: "데이터 통합", en: "Data Integration", id: "Integrasi Data" }, old: { ko: "수동 스키마 매핑", en: "Manual schema mapping", id: "Pemetaan skema manual" }, new_: { ko: "Pipeline으로 자동 매핑 + Lineage", en: "Auto mapping via Pipeline + Lineage", id: "Pemetaan otomatis via Pipeline + Lineage" } },
    { aspect: { ko: "대상 사용자", en: "Target Users", id: "Target Pengguna" }, old: { ko: "개발자 위주", en: "Developer-focused", id: "Fokus developer" }, new_: { ko: "비개발자~시니어 전 범위", en: "Non-dev to senior, full range", id: "Non-dev hingga senior, seluruh rentang" } },
  ];
  const cases: { icon: string; title: T3; desc: T3 }[] = [
    { icon: "🏦", title: { ko: "디지털자산 자금세탁거래 탐지", en: "Digital Asset AML Detection", id: "Deteksi AML Aset Digital" }, desc: { ko: "금융 트랜잭션 온톨로지로 의심 거래 패턴을 실시간 탐지하는 Knowledge Graph 구축", en: "Building a Knowledge Graph to detect suspicious transaction patterns in real-time using financial transaction ontology", id: "Membangun Knowledge Graph untuk mendeteksi pola transaksi mencurigakan secara real-time menggunakan ontologi transaksi keuangan" } },
    { icon: "🧬", title: { ko: "바이오 신약개발", en: "Bio Drug Discovery", id: "Penemuan Obat Bio" }, desc: { ko: "분자-단백질-질환 관계를 온톨로지로 모델링하여 신약 후보 물질 탐색 자동화", en: "Automating drug candidate discovery by modeling molecule-protein-disease relationships with ontology", id: "Mengotomatisasi penemuan kandidat obat dengan memodelkan hubungan molekul-protein-penyakit dengan ontologi" } },
    { icon: "🏠", title: { ko: "가전 스마트홈 비서", en: "Smart Home AI Butler", id: "Butler AI Rumah Pintar" }, desc: { ko: "WeAID Home AI Hub의 4대 페르소나가 온톨로지 기반으로 자율 판단하는 생활지능 시스템", en: "WeAID Home AI Hub's 4 personas making autonomous decisions based on ontology — a living intelligence system", id: "4 persona WeAID Home AI Hub membuat keputusan otonom berdasarkan ontologi — sistem kecerdasan hidup" } },
  ];

  return (
    <section className="py-24 px-4" id="why">
      <div className="max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16">
          <SectionTag text="Why Ontology × Vibe Coding" />
          <h2 className="text-3xl sm:text-4xl font-bold mt-6" style={{ fontFamily: "Sora", color: C.textH }}>
            {tx(whyTitle, lang)}<span style={{ color: C.amber }}>{tx(whyTitleAccent, lang)}</span>{tx(whyTitleSuffix, lang)}
          </h2>
          <p className="text-lg mt-4 max-w-3xl mx-auto" style={{ color: C.textP }}>{tx(whyDesc, lang)}</p>
        </FadeIn>

        <FadeIn>
          <div className="overflow-x-auto rounded-xl" style={{ border: `1px solid ${C.border}` }}>
            <table className="w-full text-left">
              <thead>
                <tr style={{ background: `${C.amber}10` }}>
                  <th className="px-6 py-4 text-sm font-semibold" style={{ color: C.amber, fontFamily: "Sora" }}>{tx(colHeaders[0], lang)}</th>
                  <th className="px-6 py-4 text-sm font-semibold" style={{ color: C.textMuted }}>{tx(colHeaders[1], lang)}</th>
                  <th className="px-6 py-4 text-sm font-semibold" style={{ color: C.cyan }}>{tx(colHeaders[2], lang)}</th>
                </tr>
              </thead>
              <tbody>
                {comparisons.map((row, i) => (
                  <tr key={i} style={{ borderTop: `1px solid ${C.border}`, background: i % 2 === 0 ? "transparent" : `${C.glass}` }}>
                    <td className="px-6 py-4 text-sm font-medium" style={{ color: C.textH }}>{tx(row.aspect, lang)}</td>
                    <td className="px-6 py-4 text-sm" style={{ color: C.textMuted }}>{tx(row.old, lang)}</td>
                    <td className="px-6 py-4 text-sm font-medium" style={{ color: C.textP }}>{tx(row.new_, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </FadeIn>

        <div className="grid md:grid-cols-3 gap-6 mt-16">
          {cases.map((c, i) => (
            <FadeIn key={i} delay={i * 150}>
              <div className="p-6 rounded-xl h-full" style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
                <span className="text-3xl">{c.icon}</span>
                <h3 className="text-lg font-semibold mt-4 mb-2" style={{ color: C.textH }}>{tx(c.title, lang)}</h3>
                <p className="text-sm leading-relaxed" style={{ color: C.textP }}>{tx(c.desc, lang)}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════
   CURRICULUM SECTION
   ════════════════════════════════════════════ */
function CurriculumSection() {
  const { lang } = useLanguage();
  const [activeDay, setActiveDay] = useState(0);
  const currTitle: T3 = { ko: " 집중 커리큘럼", en: " Intensive Curriculum", id: " Kurikulum Intensif" };
  const currDesc: T3 = {
    ko: "이론에서 실전 배포까지, 단계별로 실습 비율을 높여가며 온톨로지 기반 AI 서비스를 완성합니다.",
    en: "From theory to production deployment, progressively increasing hands-on ratio to complete an ontology-based AI service.",
    id: "Dari teori hingga deployment produksi, secara progresif meningkatkan rasio praktik untuk menyelesaikan layanan AI berbasis ontologi.",
  };

  const days: { day: string; title: T3; ratio: T3; color: string; sessions: { time: string; title: T3; desc: T3 }[] }[] = [
    {
      day: "DAY 1", title: { ko: "온톨로지 패러다임 & 설계", en: "Ontology Paradigm & Design", id: "Paradigma & Desain Ontologi" },
      ratio: { ko: "이론 30% + 실습 70%", en: "Theory 30% + Practice 70%", id: "Teori 30% + Praktik 70%" }, color: C.amber,
      sessions: [
        { time: "09:00 – 10:30", title: { ko: "온톨로지란 무엇인가", en: "What is Ontology", id: "Apa itu Ontologi" }, desc: { ko: "Semantic Web → Knowledge Graph → Ontology 진화 과정. 팔란티어 Foundry 아키텍처 분석.", en: "Semantic Web → Knowledge Graph → Ontology evolution. Palantir Foundry architecture analysis.", id: "Evolusi Semantic Web → Knowledge Graph → Ontologi. Analisis arsitektur Palantir Foundry." } },
        { time: "10:30 – 12:00", title: { ko: "도메인 모델링 실습", en: "Domain Modeling Practice", id: "Praktik Pemodelan Domain" }, desc: { ko: "ERD vs 온톨로지 비교. Object Type, Link Type, Property 정의. Mermaid 다이어그램 실습.", en: "ERD vs Ontology comparison. Define Object Type, Link Type, Property. Mermaid diagram practice.", id: "Perbandingan ERD vs Ontologi. Definisi Object Type, Link Type, Property. Praktik diagram Mermaid." } },
        { time: "13:00 – 14:30", title: { ko: "데이터 파이프라인 설계", en: "Data Pipeline Design", id: "Desain Pipeline Data" }, desc: { ko: "ETL/ELT 패턴, dbt 연동. 원천 데이터를 Object Type에 매핑하는 파이프라인 구축.", en: "ETL/ELT patterns, dbt integration. Building pipelines to map source data to Object Types.", id: "Pola ETL/ELT, integrasi dbt. Membangun pipeline untuk memetakan data sumber ke Object Types." } },
        { time: "14:30 – 16:00", title: { ko: "Action & Rule Engine", en: "Action & Rule Engine", id: "Action & Rule Engine" }, desc: { ko: "Event-Driven Action 패턴. 온톨로지 위에서 실행되는 트랜잭션과 워크플로우 설계.", en: "Event-Driven Action patterns. Designing transactions and workflows running on ontology.", id: "Pola Action Event-Driven. Merancang transaksi dan workflow yang berjalan di atas ontologi." } },
      ],
    },
    {
      day: "DAY 2", title: { ko: "바이브 코딩 × 온톨로지 통합", en: "Vibe Coding × Ontology Integration", id: "Vibe Coding × Integrasi Ontologi" },
      ratio: { ko: "이론 20% + 실습 80%", en: "Theory 20% + Practice 80%", id: "Teori 20% + Praktik 80%" }, color: C.cyan,
      sessions: [
        { time: "09:00 – 10:30", title: { ko: "바이브 코딩 환경 구축", en: "Vibe Coding Environment Setup", id: "Setup Lingkungan Vibe Coding" }, desc: { ko: "Antigravity / Kiro, Claude Code, MCP Server 설정. AI 코딩 어시스턴트 최적화 전략.", en: "Antigravity / Kiro, Claude Code, MCP Server setup. AI coding assistant optimization strategy.", id: "Setup Antigravity / Kiro, Claude Code, MCP Server. Strategi optimasi asisten coding AI." } },
        { time: "10:30 – 12:00", title: { ko: "스키마 → 코드 자동생성", en: "Schema → Auto Code Generation", id: "Skema → Generasi Kode Otomatis" }, desc: { ko: "온톨로지 스키마에서 TypeScript 타입, API 엔드포인트, DB 스키마를 자동 생성.", en: "Auto-generate TypeScript types, API endpoints, DB schemas from ontology schema.", id: "Generasi otomatis tipe TypeScript, endpoint API, skema DB dari skema ontologi." } },
        { time: "13:00 – 14:30", title: { ko: "Knowledge Graph 시각화", en: "Knowledge Graph Visualization", id: "Visualisasi Knowledge Graph" }, desc: { ko: "React + D3.js로 인터랙티브 지식 그래프 대시보드 구축. 노드/엣지 시각화.", en: "Building interactive knowledge graph dashboard with React + D3.js. Node/edge visualization.", id: "Membangun dashboard knowledge graph interaktif dengan React + D3.js. Visualisasi node/edge." } },
        { time: "14:30 – 16:00", title: { ko: "AI 에이전트 자동화", en: "AI Agent Automation", id: "Otomatisasi Agen AI" }, desc: { ko: "LLM Function Calling으로 온톨로지 기반 AI 에이전트 구현. MCP 연동.", en: "Implementing ontology-based AI agents with LLM Function Calling. MCP integration.", id: "Mengimplementasikan agen AI berbasis ontologi dengan LLM Function Calling. Integrasi MCP." } },
      ],
    },
    {
      day: "DAY 3", title: { ko: "실전 프로젝트 & Paperclip AI 에이전트", en: "Real Project & Paperclip AI Agents", id: "Proyek Nyata & Agen AI Paperclip" },
      ratio: { ko: "이론 10% + 실습 90%", en: "Theory 10% + Practice 90%", id: "Teori 10% + Praktik 90%" }, color: C.amber,
      sessions: [
        { time: "09:00 – 10:00", title: { ko: "풀스택 프로젝트 킥오프", en: "Full-Stack Project Kickoff", id: "Kickoff Proyek Full-Stack" }, desc: { ko: "팀별 도메인 선정. 온톨로지 스키마 설계 → 바이브 코딩으로 MVP 개발 시작.", en: "Team domain selection. Ontology schema design → MVP development with vibe coding.", id: "Pemilihan domain tim. Desain skema ontologi → Pengembangan MVP dengan vibe coding." } },
        { time: "10:00 – 11:30", title: { ko: "Paperclip AI — 에이전트 조직도 & 하트비트", en: "Paperclip AI — Org Chart & Heartbeat", id: "Paperclip AI — Org Chart & Heartbeat" }, desc: { ko: "Paperclip 핵심 기능 TOP 7 실습. Org Chart로 AI 에이전트에 직책/상하관계 부여(CEO→CTO→Dev/QA). Heartbeat로 cron 스케줄 기반 자율 실행(Daily Standup, 코드 리뷰 자동화). Goal Alignment로 미션→프로젝트→태스크 목표 계보 설정.", en: "Paperclip TOP 7 features hands-on. Org Chart: assign roles/hierarchy to AI agents (CEO→CTO→Dev/QA). Heartbeat: cron-based autonomous execution (Daily Standup, auto code review). Goal Alignment: set mission→project→task goal ancestry.", id: "Praktik 7 fitur utama Paperclip. Org Chart: tetapkan peran/hierarki ke agen AI (CEO→CTO→Dev/QA). Heartbeat: eksekusi otonom berbasis cron (Daily Standup, review kode otomatis). Goal Alignment: atur hierarki tujuan misi→proyek→tugas." } },
        { time: "11:30 – 12:30", title: { ko: "Paperclip AI — 예산관리 & 티켓 시스템", en: "Paperclip AI — Budget Control & Ticket System", id: "Paperclip AI — Budget Control & Ticket System" }, desc: { ko: "Budget Control로 에이전트별 월간 토큰 예산 설정 및 실시간 모니터링. Ticket System으로 Atomic Checkout(중복 방지), Immutable Audit Log(변경불가 감사로그), tool call 이력 추적. Governance로 인간 승인 게이트 및 전략 오버라이드 설정.", en: "Budget Control: set per-agent monthly token budgets with real-time monitoring. Ticket System: Atomic Checkout (prevent duplicates), Immutable Audit Log, tool call history tracking. Governance: human approval gates and strategy override settings.", id: "Budget Control: atur anggaran token bulanan per-agen dengan pemantauan real-time. Ticket System: Atomic Checkout (cegah duplikasi), Immutable Audit Log, pelacakan riwayat tool call. Governance: gerbang persetujuan manusia dan pengaturan override strategi." } },
        { time: "13:30 – 14:30", title: { ko: "AidOn + Paperclip 통합 실습 & 배포", en: "AidOn + Paperclip Integration & Deployment", id: "Integrasi AidOn + Paperclip & Deployment" }, desc: { ko: "Multi-Company로 포트폴리오 운영(데이터 격리 + 통합 모니터링). AidOn 프레임워크에 PM/Arch/Dev/QA/DevOps 5개 에이전트 역할 배치. Vercel/Railway 프로덕션 배포 및 CI/CD 파이프라인 구축.", en: "Multi-Company: portfolio operation (data isolation + unified monitoring). Deploy 5 agent roles (PM/Arch/Dev/QA/DevOps) in AidOn framework. Vercel/Railway production deployment and CI/CD pipeline setup.", id: "Multi-Company: operasi portofolio (isolasi data + pemantauan terpadu). Deploy 5 peran agen (PM/Arch/Dev/QA/DevOps) di framework AidOn. Deployment produksi Vercel/Railway dan setup pipeline CI/CD." } },
        { time: "14:30 – 15:30", title: { ko: "프로젝트 완성 & 코드 리뷰", en: "Project Completion & Code Review", id: "Penyelesaian Proyek & Review Kode" }, desc: { ko: "코드 리뷰, 보안 체크리스트, 성능 최적화. 온톨로지 스키마 검증 및 Paperclip 에이전트 운영 검증.", en: "Code review, security checklist, performance optimization. Ontology schema validation and Paperclip agent operation verification.", id: "Review kode, checklist keamanan, optimasi performa. Validasi skema ontologi dan verifikasi operasi agen Paperclip." } },
        { time: "15:30 – 16:30", title: { ko: "데모 데이 & 네트워킹", en: "Demo Day & Networking", id: "Demo Day & Networking" }, desc: { ko: "팀별 프로젝트 발표(Paperclip 에이전트 데모 포함), 피드백 세션, 수료증 수여, AidOn 커뮤니티 멤버십 안내.", en: "Team project presentations (including Paperclip agent demo), feedback sessions, certificate ceremony, AidOn community membership.", id: "Presentasi proyek tim (termasuk demo agen Paperclip), sesi feedback, upacara sertifikat, keanggotaan komunitas AidOn." } },
      ],
    },
  ];

  const active = days[activeDay];

  return (
    <section className="py-24 px-4" id="curriculum">
      <div className="max-w-7xl mx-auto">
        <FadeIn className="text-center mb-12">
          <SectionTag text="3-Day Curriculum" />
          <h2 className="text-3xl sm:text-4xl font-bold mt-6" style={{ fontFamily: "Sora", color: C.textH }}>
            <span style={{ color: C.amber }}>{lang === "ko" ? "3일" : "3-Day"}</span>{tx(currTitle, lang)}
          </h2>
          <p className="text-lg mt-4 max-w-3xl mx-auto" style={{ color: C.textP }}>{tx(currDesc, lang)}</p>
        </FadeIn>

        <FadeIn className="mb-12">
          <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${C.border}` }}>
            <img src={CURRICULUM_IMG} alt="3-Day Learning Journey" className="w-full h-48 sm:h-64 object-cover" style={{ opacity: 0.7 }} />
          </div>
        </FadeIn>

        <FadeIn>
          <div className="flex gap-3 mb-8 justify-center flex-wrap">
            {days.map((d, i) => (
              <button key={i} onClick={() => setActiveDay(i)} className="px-6 py-3 rounded-xl text-sm font-semibold transition-all" style={{ background: activeDay === i ? `${d.color}20` : C.glass, border: `1px solid ${activeDay === i ? `${d.color}50` : C.border}`, color: activeDay === i ? d.color : C.textMuted, fontFamily: "Sora" }}>
                {d.day}: {tx(d.title, lang)}
              </button>
            ))}
          </div>
        </FadeIn>

        <FadeIn key={activeDay}>
          <div className="rounded-xl p-6 sm:p-8" style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <h3 className="text-2xl font-bold" style={{ color: C.textH, fontFamily: "Sora" }}>
                <span style={{ color: active.color }}>{active.day}</span> — {tx(active.title, lang)}
              </h3>
              <span className="px-4 py-1.5 rounded-full text-xs font-semibold" style={{ background: `${active.color}15`, color: active.color }}>{tx(active.ratio, lang)}</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {active.sessions.map((s, i) => (
                <div key={i} className="p-5 rounded-xl transition-all hover:scale-[1.01]" style={{ background: C.glass, border: `1px solid ${C.border}` }}>
                  <p className="text-xs font-mono mb-2" style={{ color: active.color }}>{s.time}</p>
                  <h4 className="text-base font-semibold mb-2" style={{ color: C.textH }}>{tx(s.title, lang)}</h4>
                  <p className="text-sm leading-relaxed" style={{ color: C.textP }}>{tx(s.desc, lang)}</p>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════
   TARGET AUDIENCE
   ════════════════════════════════════════════ */
function AudienceSection() {
  const { lang } = useLanguage();
  const audienceTitle: T3 = { ko: "이런 분들을 위한 ", en: "A ", id: "Sebuah " };
  const audienceTitleAccent: T3 = { ko: "마스터클래스", en: "Masterclass for You", id: "Masterclass untuk Anda" };
  const personas: { icon: string; title: T3; desc: T3; highlight: T3 }[] = [
    { icon: "🚀", title: { ko: "솔로프리너 / 1인 창업가", en: "Solopreneur / Founder", id: "Solopreneur / Pendiri" }, desc: { ko: "AI 네이티브 비즈니스를 구축하고 싶은 1인 창업가. 온톨로지로 도메인 지식을 체계화하고, 바이브 코딩으로 빠르게 MVP를 런칭합니다.", en: "Solo founders wanting to build AI-native businesses. Systematize domain knowledge with ontology and rapidly launch MVPs with vibe coding.", id: "Pendiri solo yang ingin membangun bisnis AI-native. Sistematisasi pengetahuan domain dengan ontologi dan luncurkan MVP dengan cepat menggunakan vibe coding." }, highlight: { ko: "3일 만에 배포 가능한 SaaS MVP", en: "Deployable SaaS MVP in 3 days", id: "MVP SaaS yang dapat di-deploy dalam 3 hari" } },
    { icon: "💼", title: { ko: "기업 실무자 (기획/마케팅/HR)", en: "Business Professionals (PM/Marketing/HR)", id: "Profesional Bisnis (PM/Marketing/HR)" }, desc: { ko: "코딩 경험 없이도 AI 도구를 활용해 업무 자동화를 구현하고 싶은 비개발 직군.", en: "Non-dev professionals wanting to implement work automation with AI tools without coding experience.", id: "Profesional non-dev yang ingin mengimplementasikan otomatisasi kerja dengan alat AI tanpa pengalaman coding." }, highlight: { ko: "No-Code → Low-Code 전환 역량", en: "No-Code → Low-Code transition capability", id: "Kemampuan transisi No-Code → Low-Code" } },
    { icon: "⚡", title: { ko: "개발자 / 엔지니어", en: "Developer / Engineer", id: "Developer / Engineer" }, desc: { ko: "AI 코딩 어시스턴트를 최대한 활용하고 싶은 개발자. 온톨로지 스키마를 LLM 컨텍스트로 주입하여 일관된 코드 생성을 경험합니다.", en: "Developers wanting to maximize AI coding assistants. Experience consistent code generation by injecting ontology schemas as LLM context.", id: "Developer yang ingin memaksimalkan asisten coding AI. Rasakan generasi kode konsisten dengan menyuntikkan skema ontologi sebagai konteks LLM." }, highlight: { ko: "10배 생산성 향상 워크플로우", en: "10x productivity workflow", id: "Workflow produktivitas 10x" } },
    { icon: "🎓", title: { ko: "비개발 일반인", en: "Non-Technical Individuals", id: "Individu Non-Teknis" }, desc: { ko: "AI 시대에 필요한 구조적 사고와 바이브 코딩 역량을 갖추고 싶은 분. 코딩 경험이 전혀 없어도 3일 만에 웹앱을 만들 수 있습니다.", en: "Those wanting structural thinking and vibe coding skills for the AI era. Build a web app in 3 days with zero coding experience.", id: "Mereka yang ingin memiliki pemikiran struktural dan keterampilan vibe coding untuk era AI. Bangun web app dalam 3 hari tanpa pengalaman coding." }, highlight: { ko: "제로 베이스에서 웹앱 배포까지", en: "From zero to web app deployment", id: "Dari nol hingga deployment web app" } },
  ];

  return (
    <section className="py-24 px-4" id="audience">
      <div className="max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16">
          <SectionTag text="Target Audience" />
          <h2 className="text-3xl sm:text-4xl font-bold mt-6" style={{ fontFamily: "Sora", color: C.textH }}>
            {tx(audienceTitle, lang)}<span style={{ color: C.amber }}>{tx(audienceTitleAccent, lang)}</span>
          </h2>
        </FadeIn>
        <div className="grid sm:grid-cols-2 gap-6">
          {personas.map((p, i) => (
            <FadeIn key={i} delay={i * 100}>
              <div className="p-6 rounded-xl h-full flex flex-col" style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
                <span className="text-4xl mb-4">{p.icon}</span>
                <h3 className="text-xl font-bold mb-3" style={{ color: C.textH, fontFamily: "Sora" }}>{tx(p.title, lang)}</h3>
                <p className="text-sm leading-relaxed mb-4 flex-1" style={{ color: C.textP }}>{tx(p.desc, lang)}</p>
                <div className="px-4 py-2 rounded-lg inline-block self-start" style={{ background: `${C.amber}10`, border: `1px solid ${C.amber}25` }}>
                  <p className="text-xs font-semibold" style={{ color: C.amber }}>{tx(p.highlight, lang)}</p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════
   TECH STACK
   ════════════════════════════════════════════ */
function TechStackSection() {
  const { lang } = useLanguage();
  const techTitle: T3 = { ko: "실습에 사용하는 ", en: "Workshop ", id: "Workshop " };
  const techTitleAccent: T3 = { ko: "기술 스택", en: "Tech Stack", id: "Stack Teknologi" };
  const techDesc: T3 = {
    ko: "최신 AI 코딩 도구와 클라우드 인프라를 활용하여 프로덕션 수준의 서비스를 구축합니다.",
    en: "Build production-level services using the latest AI coding tools and cloud infrastructure.",
    id: "Bangun layanan tingkat produksi menggunakan alat coding AI terbaru dan infrastruktur cloud.",
  };
  const tooltips: Record<string, T3> = {
    "WeBigAi / WeAid": {
      ko: "온톨로지 기반 홈 AI 허브 플랫폼. 5계층 온톨로지 아키텍처(Object→Link→Action→Pipeline→Rule)로 가정 내 IoT 기기를 통합하고, On-Device LLM으로 프라이버시를 보장하는 생활지능 서빙 플랫폼.",
      en: "Ontology-based Home AI Hub platform. Integrates household IoT devices through a 5-layer ontology architecture (Object→Link→Action→Pipeline→Rule) with On-Device LLM for privacy-preserving living intelligence.",
      id: "Platform Home AI Hub berbasis ontologi. Mengintegrasikan perangkat IoT rumah tangga melalui arsitektur ontologi 5 lapisan (Object→Link→Action→Pipeline→Rule) dengan LLM On-Device untuk kecerdasan hidup yang menjaga privasi.",
    },
    "Antigravity / Kiro": {
      ko: "AI 기반 차세대 코딩 어시스턴트. 온톨로지 스키마에서 TypeScript 타입, API 엔드포인트, DB 스키마를 자동 생성하는 바이브 코딩 환경.",
      en: "Next-gen AI coding assistant. Vibe coding environment that auto-generates TypeScript types, API endpoints, and DB schemas from ontology schemas.",
      id: "Asisten coding AI generasi berikutnya. Lingkungan vibe coding yang menghasilkan otomatis tipe TypeScript, endpoint API, dan skema DB dari skema ontologi.",
    },
    "MCP Server": {
      ko: "Model Context Protocol 서버. LLM과 외부 도구/데이터 소스를 표준화된 프로토콜로 연결하여 AI 에이전트 자동화를 구현.",
      en: "Model Context Protocol server. Connects LLMs with external tools and data sources via standardized protocol for AI agent automation.",
      id: "Server Model Context Protocol. Menghubungkan LLM dengan alat dan sumber data eksternal melalui protokol standar untuk otomatisasi agen AI.",
    },
    "Supabase (PostgreSQL)": {
      ko: "오픈소스 Firebase 대안. PostgreSQL 기반 데이터베이스, 실시간 구독, 인증, 스토리지 API를 통합 제공하여 온톨로지 데이터를 영속적으로 저장하고 쿼리.",
      en: "Open-source Firebase alternative. Provides PostgreSQL database, real-time subscriptions, auth, and storage APIs for persistent ontology data storage and querying.",
      id: "Alternatif Firebase open-source. Menyediakan database PostgreSQL, langganan real-time, autentikasi, dan API penyimpanan untuk penyimpanan dan kueri data ontologi yang persisten.",
    },
    "D3.js": {
      ko: "데이터 주도 시각화 라이브러리. Knowledge Graph의 노드/엣지 관계를 인터랙티브하게 시각화하여 온톨로지 구조를 직관적으로 탐색.",
      en: "Data-driven visualization library. Interactively visualizes Knowledge Graph node/edge relationships for intuitive exploration of ontology structures.",
      id: "Library visualisasi berbasis data. Memvisualisasikan hubungan node/edge Knowledge Graph secara interaktif untuk eksplorasi intuitif struktur ontologi.",
    },
    "Vercel": {
      ko: "제로 컨피그 프론트엔드 배포 플랫폼. Git push만으로 자동 빌드/배포되며, 글로벌 CDN으로 최적화된 성능을 제공하는 프로덕션 호스팅.",
      en: "Zero-config frontend deployment platform. Auto-builds and deploys on Git push with global CDN for optimized production hosting performance.",
      id: "Platform deployment frontend tanpa konfigurasi. Build dan deploy otomatis saat Git push dengan CDN global untuk performa hosting produksi yang optimal.",
    },
    "Paperclip AI": {
      ko: "AI 에이전트 오케스트레이션 플랫폼. Org Chart(조직도), Heartbeat(자율 실행), Goal Alignment(목표 정렬), Budget Control(예산 관리), Ticket System(티켓 추적), Governance(인간 통제), Multi-Company(포트폴리오 운영) 7대 핵심 기능으로 AI 에이전트를 조직적으로 운영.",
      en: "AI agent orchestration platform. 7 core features: Org Chart (hierarchy), Heartbeat (autonomous execution), Goal Alignment, Budget Control, Ticket System (audit log), Governance (human oversight), Multi-Company (portfolio operation) for organized AI agent management.",
      id: "Platform orkestrasi agen AI. 7 fitur inti: Org Chart (hierarki), Heartbeat (eksekusi otonom), Goal Alignment, Budget Control, Ticket System (log audit), Governance (pengawasan manusia), Multi-Company (operasi portofolio) untuk manajemen agen AI terorganisir.",
    },
    "AidOn Framework": {
      ko: "Paperclip 기반 AI 개발팀 프레임워크. PM/Architect/Developer/QA/DevOps 5개 에이전트 역할을 배치하여 요구사항 분석부터 배포까지 자동화된 소프트웨어 개발 파이프라인 구축.",
      en: "Paperclip-based AI development team framework. Deploys 5 agent roles (PM/Architect/Developer/QA/DevOps) to build automated software development pipelines from requirements analysis to deployment.",
      id: "Framework tim pengembangan AI berbasis Paperclip. Men-deploy 5 peran agen (PM/Architect/Developer/QA/DevOps) untuk membangun pipeline pengembangan perangkat lunak otomatis dari analisis kebutuhan hingga deployment.",
    },
  };
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const stacks: { category: T3; items: string[]; color: string }[] = [
    { category: { ko: "AI 코딩", en: "AI Coding", id: "AI Coding" }, items: ["Antigravity / Kiro", "Claude Code"], color: C.amber },
    { category: { ko: "LLM", en: "LLM", id: "LLM" }, items: ["WeBigAi / WeAid"], color: C.cyan },
    { category: { ko: "데이터베이스", en: "Database", id: "Database" }, items: ["Supabase (PostgreSQL)"], color: C.amber },
    { category: { ko: "시각화", en: "Visualization", id: "Visualisasi" }, items: ["D3.js", "React"], color: C.cyan },
    { category: { ko: "AI 연동", en: "AI Integration", id: "Integrasi AI" }, items: ["MCP Server"], color: C.amber },
    { category: { ko: "배포", en: "Deployment", id: "Deployment" }, items: ["Vercel", "Railway"], color: C.cyan },
    { category: { ko: "협업", en: "Collaboration", id: "Kolaborasi" }, items: ["GitHub", "Mermaid"], color: C.amber },
    { category: { ko: "AI 에이전트", en: "AI Agents", id: "Agen AI" }, items: ["Paperclip AI", "AidOn Framework"], color: C.cyan },
  ];

  return (
    <section className="py-24 px-4" id="tech-stack">
      <div className="max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16">
          <SectionTag text="Tech Stack" />
          <h2 className="text-3xl sm:text-4xl font-bold mt-6" style={{ fontFamily: "Sora", color: C.textH }}>
            {tx(techTitle, lang)}<span style={{ color: C.cyan }}>{tx(techTitleAccent, lang)}</span>
          </h2>
          <p className="text-lg mt-4 max-w-3xl mx-auto" style={{ color: C.textP }}>{tx(techDesc, lang)}</p>
        </FadeIn>
        <FadeIn>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {stacks.map((s, i) => (
              <div key={i} className="p-5 rounded-xl text-center" style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
                <p className="text-xs font-semibold mb-3 tracking-wider uppercase" style={{ color: s.color, fontFamily: "Sora" }}>{tx(s.category, lang)}</p>
                {s.items.map((item, j) => {
                  const tip = tooltips[item];
                  return tip ? (
                    <div key={j} className="relative inline-block w-full">
                      <p
                        className="text-sm font-medium cursor-pointer inline-flex items-center justify-center gap-1 transition-colors"
                        style={{ color: C.textH }}
                        onClick={() => setActiveTooltip(activeTooltip === item ? null : item)}
                        onMouseEnter={() => setActiveTooltip(item)}
                        onMouseLeave={() => setActiveTooltip(null)}
                      >
                        {item}
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={s.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 opacity-60"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                      </p>
                      {activeTooltip === item && (
                        <div
                          className="absolute z-50 left-1/2 -translate-x-1/2 mt-2 w-72 p-4 rounded-xl text-left text-xs leading-relaxed"
                          style={{ background: C.bg, border: `1px solid ${s.color}30`, color: C.textP, boxShadow: `0 8px 32px ${C.bg}cc, 0 0 0 1px ${s.color}15` }}
                        >
                          <p className="font-bold text-sm mb-2" style={{ color: s.color }}>{item}</p>
                          <p>{tx(tip, lang)}</p>
                          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rotate-45" style={{ background: C.bg, borderLeft: `1px solid ${s.color}30`, borderTop: `1px solid ${s.color}30` }} />
                        </div>
                      )}
                    </div>
                  ) : (
                    <p key={j} className="text-sm font-medium" style={{ color: C.textH }}>{item}</p>
                  );
                })}
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════
   PAPERCLIP AI SETUP GUIDE
   ════════════════════════════════════════════ */
function PaperclipGuideSection() {
  const { lang } = useLanguage();
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [expandedStep, setExpandedStep] = useState<number | null>(0);
  const [showShareCard, setShowShareCard] = useState(false);
  const [shareLinkCopied, setShareLinkCopied] = useState(false);

  // URL 파라미터에서 진행 상태 복원
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(() => {
    try {
      // URL에서 공유된 진행률 확인
      const params = new URLSearchParams(window.location.search);
      const shared = params.get('progress');
      if (shared) {
        const decoded = shared.split('').map(Number).reduce((set, val, i) => {
          if (val === 1) set.add(i);
          return set;
        }, new Set<number>());
        // 공유 링크로 들어온 경우 localStorage에도 저장
        localStorage.setItem('paperclip-guide-progress', JSON.stringify(Array.from(decoded)));
        return decoded;
      }
      const saved = localStorage.getItem('paperclip-guide-progress');
      return saved ? new Set(JSON.parse(saved) as number[]) : new Set<number>();
    } catch { return new Set<number>(); }
  });

  // URL에서 progress 파라미터 정리 (최초 로드 후)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('progress')) {
      params.delete('progress');
      const newUrl = params.toString()
        ? `${window.location.pathname}?${params.toString()}${window.location.hash}`
        : `${window.location.pathname}${window.location.hash}`;
      window.history.replaceState({}, '', newUrl);
    }
  }, []);

  const toggleStep = (idx: number) => {
    setCompletedSteps(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx); else next.add(idx);
      localStorage.setItem('paperclip-guide-progress', JSON.stringify(Array.from(next)));
      return next;
    });
  };

  // 진행률을 문자열로 인코딩 (e.g. "110010" = step 0,1,4 완료)
  const encodeProgress = (): string => {
    return Array.from({ length: 6 }, (_, i) => completedSteps.has(i) ? '1' : '0').join('');
  };

  const getShareUrl = (): string => {
    const base = `${window.location.origin}/education`;
    return `${base}?progress=${encodeProgress()}#paperclip-guide`;
  };

  const copyShareLink = () => {
    navigator.clipboard.writeText(getShareUrl()).then(() => {
      setShareLinkCopied(true);
      setTimeout(() => setShareLinkCopied(false), 2500);
    });
  };

  const shareToX = () => {
    const text = lang === 'ko'
      ? `Paperclip AI 설치 가이드 ${completedSteps.size}/6 단계 완료! 🚀 #WeAID #PaperclipAI #AidOn`
      : lang === 'id'
      ? `Panduan Instalasi Paperclip AI ${completedSteps.size}/6 langkah selesai! 🚀 #WeAID #PaperclipAI #AidOn`
      : `Paperclip AI Setup Guide ${completedSteps.size}/6 steps completed! 🚀 #WeAID #PaperclipAI #AidOn`;
    window.open(`https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(getShareUrl())}`, '_blank');
  };

  const shareToLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(getShareUrl())}`, '_blank');
  };

  const shareToKakao = () => {
    const text = lang === 'ko'
      ? `Paperclip AI 설치 가이드 ${completedSteps.size}/6 단계 완료!`
      : `Paperclip AI Setup Guide ${completedSteps.size}/6 steps completed!`;
    window.open(`https://story.kakao.com/share?url=${encodeURIComponent(getShareUrl())}&text=${encodeURIComponent(text)}`, '_blank');
  };

  const progressLabel: T3 = { ko: "진행률", en: "Progress", id: "Kemajuan" };
  const completedLabel: T3 = { ko: "완료", en: "completed", id: "selesai" };
  const resetLabel: T3 = { ko: "초기화", en: "Reset", id: "Reset" };
  const stepDoneLabel: T3 = { ko: "완료", en: "Done", id: "Selesai" };
  const markDoneLabel: T3 = { ko: "완료 표시", en: "Mark Done", id: "Tandai Selesai" };
  const shareLabel: T3 = { ko: "진행률 공유", en: "Share Progress", id: "Bagikan Kemajuan" };
  const shareTitleLabel: T3 = { ko: "학습 진행률 공유하기", en: "Share Your Progress", id: "Bagikan Kemajuan Anda" };
  const shareLinkLabel: T3 = { ko: "링크 복사", en: "Copy Link", id: "Salin Link" };
  const shareCopiedLabel: T3 = { ko: "✔ 복사됨!", en: "✔ Copied!", id: "✔ Tersalin!" };
  const shareCloseLabel: T3 = { ko: "닫기", en: "Close", id: "Tutup" };

  const sectionTitle: T3 = { ko: "Paperclip AI ", en: "Paperclip AI ", id: "Paperclip AI " };
  const sectionTitleAccent: T3 = { ko: "설치 가이드", en: "Setup Guide", id: "Panduan Instalasi" };
  const sectionDesc: T3 = {
    ko: "DAY 3 실습을 위한 환경 설정. 아래 단계를 순서대로 따라하면 Paperclip AI 에이전트 환경을 구축할 수 있습니다.",
    en: "Environment setup for DAY 3 hands-on. Follow the steps below to build your Paperclip AI agent environment.",
    id: "Setup lingkungan untuk praktik Hari ke-3. Ikuti langkah-langkah di bawah untuk membangun lingkungan agen Paperclip AI Anda.",
  };

  const prereqTitle: T3 = { ko: "사전 요구사항", en: "Prerequisites", id: "Prasyarat" };
  const prereqs: { icon: string; text: T3 }[] = [
    { icon: "⚙️", text: { ko: "Node.js 18+ 설치", en: "Node.js 18+ installed", id: "Node.js 18+ terinstal" } },
    { icon: "📦", text: { ko: "npm 또는 pnpm 패키지 매니저", en: "npm or pnpm package manager", id: "Package manager npm atau pnpm" } },
    { icon: "💻", text: { ko: "터미널 (명령 프롬트) 접근 가능", en: "Terminal (command prompt) access", id: "Akses terminal (command prompt)" } },
    { icon: "🔑", text: { ko: "OpenAI 또는 Anthropic API 키 (선택)", en: "OpenAI or Anthropic API key (optional)", id: "Kunci API OpenAI atau Anthropic (opsional)" } },
  ];

  const steps: { num: string; title: T3; desc: T3; command: string; output: T3; note?: T3 }[] = [
    {
      num: "01",
      title: { ko: "Paperclip AI 설치", en: "Install Paperclip AI", id: "Instal Paperclip AI" },
      desc: { ko: "npx로 Paperclip AI를 설치하고 초기 설정을 완료합니다. --yes 플래그로 기본 설정을 자동 적용합니다.", en: "Install Paperclip AI with npx and complete initial setup. The --yes flag auto-applies default settings.", id: "Instal Paperclip AI dengan npx dan selesaikan setup awal. Flag --yes menerapkan pengaturan default secara otomatis." },
      command: "npx paperclipai onboard --yes",
      output: { ko: "✔ Paperclip AI v1.x 설치 완료\n✔ 기본 설정 파일 생성 (.paperclip/config.yaml)\n✔ 대시보드: http://localhost:4000", en: "✔ Paperclip AI v1.x installed\n✔ Default config created (.paperclip/config.yaml)\n✔ Dashboard: http://localhost:4000", id: "✔ Paperclip AI v1.x terinstal\n✔ Config default dibuat (.paperclip/config.yaml)\n✔ Dashboard: http://localhost:4000" },
    },
    {
      num: "02",
      title: { ko: "AidOn 프레임워크 클론", en: "Clone AidOn Framework", id: "Clone Framework AidOn" },
      desc: { ko: "AidOn 프레임워크 저장소를 클론하고 의존성을 설치합니다. 5개 에이전트 역할(PM/Arch/Dev/QA/DevOps)이 사전 구성되어 있습니다.", en: "Clone the AidOn framework repository and install dependencies. 5 agent roles (PM/Arch/Dev/QA/DevOps) are pre-configured.", id: "Clone repositori framework AidOn dan instal dependensi. 5 peran agen (PM/Arch/Dev/QA/DevOps) sudah dikonfigurasi sebelumnya." },
      command: "cd /home/work/.openclaw/workspace/aidon-framework\nnpm install",
      output: { ko: "✔ 의존성 설치 완료 (128 packages)\n✔ 에이전트 설정 파일 감지: agents/*.yaml", en: "✔ Dependencies installed (128 packages)\n✔ Agent config files detected: agents/*.yaml", id: "✔ Dependensi terinstal (128 paket)\n✔ File konfigurasi agen terdeteksi: agents/*.yaml" },
    },
    {
      num: "03",
      title: { ko: "Org Chart 설정 (조직도)", en: "Configure Org Chart", id: "Konfigurasi Org Chart" },
      desc: { ko: "agents/org-chart.yaml 파일을 편집하여 AI 에이전트의 직책과 상하관계를 정의합니다. 목표가 위→아래로 위임되고 보고가 아래→위로 올라갑니다.", en: "Edit agents/org-chart.yaml to define AI agent roles and hierarchy. Goals delegate top→down, reports flow bottom→up.", id: "Edit agents/org-chart.yaml untuk mendefinisikan peran dan hierarki agen AI. Tujuan didelegasikan atas→bawah, laporan mengalir bawah→atas." },
      command: "# agents/org-chart.yaml\norg:\n  ceo:\n    title: \"PM Agent\"\n    reports_to: null\n    children:\n      - cto:\n          title: \"Architect Agent\"\n          children:\n            - dev:\n                title: \"Developer Agent\"\n            - qa:\n                title: \"QA Agent\"\n      - devops:\n          title: \"DevOps Agent\"",
      output: { ko: "✔ Org Chart 로드 완료: 5개 에이전트 감지\n✔ 위임 경로: PM → Architect → Dev/QA\n✔ DevOps: 독립 보고 경로", en: "✔ Org Chart loaded: 5 agents detected\n✔ Delegation path: PM → Architect → Dev/QA\n✔ DevOps: independent report path", id: "✔ Org Chart dimuat: 5 agen terdeteksi\n✔ Jalur delegasi: PM → Architect → Dev/QA\n✔ DevOps: jalur laporan independen" },
    },
    {
      num: "04",
      title: { ko: "Heartbeat 스케줄 설정", en: "Configure Heartbeat Schedule", id: "Konfigurasi Jadwal Heartbeat" },
      desc: { ko: "에이전트가 스스로 깨어나서 일하는 cron 스케줄을 설정합니다. Daily Standup, 코드 리뷰, 배포 체크 등 반복 업무를 자동화합니다.", en: "Set cron schedules for agents to wake up and work autonomously. Automate Daily Standup, code review, deploy checks, etc.", id: "Atur jadwal cron agar agen bangun dan bekerja secara otonom. Otomatisasi Daily Standup, review kode, cek deployment, dll." },
      command: "# agents/heartbeat.yaml\nheartbeats:\n  daily_standup:\n    agent: pm\n    schedule: \"0 9 * * 1-5\"\n    action: \"run_standup\"\n  code_review:\n    agent: qa\n    schedule: \"0 14 * * 1-5\"\n    action: \"review_open_prs\"\n  deploy_check:\n    agent: devops\n    schedule: \"0 18 * * 1-5\"\n    action: \"verify_staging\"",
      output: { ko: "✔ 3개 Heartbeat 등록 완료\n  • PM: 월~금 09:00 스탠드업\n  • QA: 월~금 14:00 코드 리뷰\n  • DevOps: 월~금 18:00 배포 검증", en: "✔ 3 Heartbeats registered\n  • PM: Mon-Fri 09:00 standup\n  • QA: Mon-Fri 14:00 code review\n  • DevOps: Mon-Fri 18:00 deploy check", id: "✔ 3 Heartbeat terdaftar\n  • PM: Sen-Jum 09:00 standup\n  • QA: Sen-Jum 14:00 review kode\n  • DevOps: Sen-Jum 18:00 cek deployment" },
    },
    {
      num: "05",
      title: { ko: "Budget & Governance 설정", en: "Configure Budget & Governance", id: "Konfigurasi Budget & Governance" },
      desc: { ko: "에이전트별 월간 토큰 예산을 설정하고, 중요 작업에 인간 승인 게이트를 추가합니다. 예산 초과 시 자동 정지되어 폭주를 방지합니다.", en: "Set monthly token budgets per agent and add human approval gates for critical tasks. Auto-pause on budget overflow prevents runaway costs.", id: "Atur anggaran token bulanan per agen dan tambahkan gerbang persetujuan manusia untuk tugas kritis. Jeda otomatis saat anggaran melebihi mencegah biaya tak terkendali." },
      command: "# .paperclip/config.yaml\nbudgets:\n  developer:\n    monthly_limit: \"$50\"\n    alert_threshold: 80%\n  qa:\n    monthly_limit: \"$30\"\n    alert_threshold: 80%\n\ngovernance:\n  approval_required:\n    - production_deploy\n    - schema_migration\n    - budget_increase\n  strategy_override: true",
      output: { ko: "✔ Budget Control 활성화\n  • Developer: $50/월 (80% 알림)\n  • QA: $30/월 (80% 알림)\n✔ Governance: 3개 승인 게이트 등록", en: "✔ Budget Control activated\n  • Developer: $50/mo (80% alert)\n  • QA: $30/mo (80% alert)\n✔ Governance: 3 approval gates registered", id: "✔ Budget Control diaktifkan\n  • Developer: $50/bln (alert 80%)\n  • QA: $30/bln (alert 80%)\n✔ Governance: 3 gerbang persetujuan terdaftar" },
    },
    {
      num: "06",
      title: { ko: "AidOn 실행 및 대시보드 확인", en: "Run AidOn & Open Dashboard", id: "Jalankan AidOn & Buka Dashboard" },
      desc: { ko: "모든 설정이 완료되면 AidOn을 실행합니다. 대시보드에서 에이전트 상태, 티켓, 예산 사용량을 실시간으로 모니터링할 수 있습니다.", en: "Once all configuration is complete, run AidOn. Monitor agent status, tickets, and budget usage in real-time from the dashboard.", id: "Setelah semua konfigurasi selesai, jalankan AidOn. Pantau status agen, tiket, dan penggunaan anggaran secara real-time dari dashboard." },
      command: "node src/index.js",
      output: { ko: "🚀 AidOn Framework v1.0 시작\n✔ 5개 에이전트 활성화\n✔ 3개 Heartbeat 스케줄 등록\n✔ Ticket System 초기화\n✔ 대시보드: http://localhost:4000\n\n🟢 모든 에이전트 준비 완료!", en: "🚀 AidOn Framework v1.0 started\n✔ 5 agents activated\n✔ 3 Heartbeat schedules registered\n✔ Ticket System initialized\n✔ Dashboard: http://localhost:4000\n\n🟢 All agents ready!", id: "🚀 AidOn Framework v1.0 dimulai\n✔ 5 agen diaktifkan\n✔ 3 jadwal Heartbeat terdaftar\n✔ Ticket System diinisialisasi\n✔ Dashboard: http://localhost:4000\n\n🟢 Semua agen siap!" },
      note: { ko: "💡 팁: 대시보드에서 Org Chart 탭을 클릭하면 에이전트 계층 구조를 시각적으로 확인할 수 있습니다.", en: "💡 Tip: Click the Org Chart tab in the dashboard to visually inspect the agent hierarchy.", id: "💡 Tips: Klik tab Org Chart di dashboard untuk memeriksa hierarki agen secara visual." },
    },
  ];

  // Troubleshooting FAQ data
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const faqTitle: T3 = { ko: "트러블슈팅 FAQ", en: "Troubleshooting FAQ", id: "FAQ Pemecahan Masalah" };
  const faqDesc: T3 = { ko: "각 단계에서 자주 발생하는 오류와 해결 방법입니다.", en: "Common errors and solutions for each step.", id: "Kesalahan umum dan solusi untuk setiap langkah." };

  const faqs: { step: number; q: T3; a: T3; cmd?: string }[] = [
    // Step 01
    { step: 0, q: { ko: "npx 명령어를 찾을 수 없습니다 (command not found)", en: "npx command not found", id: "Perintah npx tidak ditemukan" }, a: { ko: "Node.js가 설치되지 않았거나 PATH에 등록되지 않았습니다. Node.js 18 이상을 설치한 후 터미널을 재시작하세요.", en: "Node.js is not installed or not in PATH. Install Node.js 18+ and restart your terminal.", id: "Node.js belum terinstal atau tidak ada di PATH. Instal Node.js 18+ dan restart terminal Anda." }, cmd: "# Node.js 설치 확인\nnode --version\nnpm --version\n\n# nvm으로 설치 (권장)\ncurl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash\nnvm install 18\nnvm use 18" },
    { step: 0, q: { ko: "EACCES 권한 오류 (Permission denied)", en: "EACCES permission error", id: "Error izin EACCES" }, a: { ko: "글로벌 npm 패키지 설치 시 권한 문제가 발생합니다. sudo를 사용하거나 npm 기본 디렉토리를 변경하세요.", en: "Permission issue with global npm packages. Use sudo or change npm default directory.", id: "Masalah izin dengan paket npm global. Gunakan sudo atau ubah direktori default npm." }, cmd: "# 방법 1: sudo 사용\nsudo npx paperclipai onboard --yes\n\n# 방법 2: npm 디렉토리 변경 (권장)\nmkdir ~/.npm-global\nnpm config set prefix '~/.npm-global'\nexport PATH=~/.npm-global/bin:$PATH" },
    { step: 0, q: { ko: "네트워크 타임아웃 (ETIMEDOUT / ECONNREFUSED)", en: "Network timeout (ETIMEDOUT / ECONNREFUSED)", id: "Timeout jaringan (ETIMEDOUT / ECONNREFUSED)" }, a: { ko: "네트워크 연결 문제이거나 프록시/방화벽이 차단하고 있습니다. npm 레지스트리를 확인하고 프록시 설정을 점검하세요.", en: "Network connection issue or proxy/firewall blocking. Check npm registry and proxy settings.", id: "Masalah koneksi jaringan atau proxy/firewall memblokir. Periksa registry npm dan pengaturan proxy." }, cmd: "# npm 레지스트리 확인\nnpm config get registry\n\n# 미러 레지스트리 사용\nnpm config set registry https://registry.npmmirror.com\n\n# 프록시 설정 확인\nnpm config get proxy\nnpm config get https-proxy" },
    // Step 02
    { step: 1, q: { ko: "git clone 실패 (Repository not found)", en: "git clone failed (Repository not found)", id: "git clone gagal (Repository not found)" }, a: { ko: "저장소 URL이 올바른지 확인하고, 비공개 저장소인 경우 SSH 키 또는 토큰 인증을 설정하세요.", en: "Verify the repository URL. For private repos, set up SSH key or token authentication.", id: "Verifikasi URL repositori. Untuk repo privat, atur kunci SSH atau autentikasi token." }, cmd: "# SSH 키 확인\nssh -T git@github.com\n\n# HTTPS 토큰 사용\ngit clone https://<TOKEN>@github.com/org/aidon-framework.git" },
    { step: 1, q: { ko: "npm install 시 의존성 충돌 (ERESOLVE)", en: "npm install dependency conflict (ERESOLVE)", id: "Konflik dependensi npm install (ERESOLVE)" }, a: { ko: "패키지 버전 간 호환성 충돌입니다. --legacy-peer-deps 플래그를 사용하거나 node_modules를 삭제 후 재설치하세요.", en: "Package version compatibility conflict. Use --legacy-peer-deps flag or delete node_modules and reinstall.", id: "Konflik kompatibilitas versi paket. Gunakan flag --legacy-peer-deps atau hapus node_modules dan instal ulang." }, cmd: "# 방법 1: legacy-peer-deps 사용\nnpm install --legacy-peer-deps\n\n# 방법 2: 클린 설치\nrm -rf node_modules package-lock.json\nnpm install\n\n# 방법 3: pnpm 사용 (권장)\npnpm install" },
    // Step 03
    { step: 2, q: { ko: "YAML 파싱 에러 (YAMLException)", en: "YAML parsing error (YAMLException)", id: "Error parsing YAML (YAMLException)" }, a: { ko: "YAML 들여쓰기가 잘못되었습니다. 탭 대신 스페이스 2칸을 사용하고, 콜론(:) 뒤에 반드시 공백을 넣으세요.", en: "YAML indentation is incorrect. Use 2 spaces instead of tabs, and always add a space after colons (:).", id: "Indentasi YAML salah. Gunakan 2 spasi bukan tab, dan selalu tambahkan spasi setelah titik dua (:)." }, cmd: "# YAML 유효성 검사\nnpx yaml-lint agents/org-chart.yaml\n\n# 올바른 예시\norg:\n  ceo:              # ✓ 스페이스 2칸\n    title: \"PM\"    # ✓ 콜론 뒤 공백" },
    { step: 2, q: { ko: "에이전트 역할이 인식되지 않음 (Unknown agent role)", en: "Agent role not recognized (Unknown agent role)", id: "Peran agen tidak dikenali (Unknown agent role)" }, a: { ko: "org-chart.yaml에 정의된 에이전트 이름이 다른 설정 파일과 일치하지 않습니다. 에이전트 ID를 정확히 맞추세요.", en: "Agent names in org-chart.yaml don't match other config files. Ensure agent IDs are consistent.", id: "Nama agen di org-chart.yaml tidak cocok dengan file konfigurasi lain. Pastikan ID agen konsisten." }, cmd: "# 에이전트 ID 확인\ngrep -r 'agent:' agents/*.yaml\n\n# org-chart.yaml의 키와 일치해야 함\n# ceo, cto, dev, qa, devops" },
    // Step 04
    { step: 3, q: { ko: "cron 스케줄이 실행되지 않음", en: "Cron schedule not executing", id: "Jadwal cron tidak dijalankan" }, a: { ko: "cron 표현식 형식이 올바른지 확인하세요. 5자리(분 시 일 월 요일) 형식을 사용해야 합니다. 타임존 설정도 확인하세요.", en: "Verify cron expression format. Use 5-field format (min hour day month weekday). Also check timezone settings.", id: "Verifikasi format ekspresi cron. Gunakan format 5-field (menit jam hari bulan hari-minggu). Periksa juga pengaturan timezone." }, cmd: "# cron 표현식 검증 (crontab.guru 참고)\n# 분 시 일 월 요일\n# 0 9 * * 1-5  → 월~금 09:00\n\n# 타임존 설정\nexport TZ=Asia/Seoul\n\n# 로그로 실행 확인\ntail -f .paperclip/logs/heartbeat.log" },
    { step: 3, q: { ko: "Heartbeat 중복 실행 문제", en: "Heartbeat duplicate execution issue", id: "Masalah eksekusi Heartbeat duplikat" }, a: { ko: "이전 프로세스가 종료되지 않은 상태에서 새 스케줄이 시작되었습니다. PID 파일을 확인하고 중복 프로세스를 정리하세요.", en: "A new schedule started while the previous process was still running. Check PID files and clean up duplicate processes.", id: "Jadwal baru dimulai saat proses sebelumnya masih berjalan. Periksa file PID dan bersihkan proses duplikat." }, cmd: "# 실행 중인 프로세스 확인\nps aux | grep paperclip\n\n# PID 파일 확인\ncat .paperclip/pids/heartbeat.pid\n\n# 중복 프로세스 종료\nkill $(cat .paperclip/pids/heartbeat.pid)" },
    // Step 05
    { step: 4, q: { ko: "API 키 인증 실패 (401 Unauthorized)", en: "API key authentication failed (401 Unauthorized)", id: "Autentikasi kunci API gagal (401 Unauthorized)" }, a: { ko: ".env 파일에 API 키가 올바르게 설정되어 있는지 확인하세요. 키 앞뒤의 공백이나 따옴표를 제거하세요.", en: "Verify API key is correctly set in .env file. Remove any leading/trailing spaces or quotes around the key.", id: "Verifikasi kunci API sudah benar di file .env. Hapus spasi atau tanda kutip di sekitar kunci." }, cmd: "# .env 파일 확인\ncat .env | grep API_KEY\n\n# 올바른 형식\nOPENAI_API_KEY=sk-xxxxxxxxxxxx\n# ✗ 잘못된 형식\n# OPENAI_API_KEY=\"sk-xxxxxxxxxxxx\"\n# OPENAI_API_KEY= sk-xxxxxxxxxxxx" },
    { step: 4, q: { ko: "예산 한도 초과 경고 (Budget exceeded)", en: "Budget limit exceeded warning", id: "Peringatan batas anggaran terlampaui" }, a: { ko: "테스트 중 예산 한도에 도달했습니다. config.yaml에서 테스트용 한도를 높이거나, 사용량을 초기화하세요.", en: "Budget limit reached during testing. Increase test limits in config.yaml or reset usage counters.", id: "Batas anggaran tercapai saat pengujian. Tingkatkan batas tes di config.yaml atau reset penghitung penggunaan." }, cmd: "# 예산 사용량 확인\npaperclip budget status\n\n# 테스트용 한도 증가\n# .paperclip/config.yaml\nbudgets:\n  developer:\n    monthly_limit: \"$100\"  # 테스트용 증가\n\n# 사용량 초기화\npaperclip budget reset --agent=developer" },
    // Step 06
    { step: 5, q: { ko: "포트 4000이 이미 사용 중 (EADDRINUSE)", en: "Port 4000 already in use (EADDRINUSE)", id: "Port 4000 sudah digunakan (EADDRINUSE)" }, a: { ko: "다른 프로세스가 포트 4000을 사용 중입니다. 해당 프로세스를 종료하거나 다른 포트를 지정하세요.", en: "Another process is using port 4000. Kill that process or specify a different port.", id: "Proses lain menggunakan port 4000. Hentikan proses tersebut atau tentukan port yang berbeda." }, cmd: "# 포트 사용 프로세스 확인\nlsof -i :4000\n\n# 프로세스 종료\nkill -9 $(lsof -t -i :4000)\n\n# 또는 다른 포트 사용\nPORT=4001 node src/index.js" },
    { step: 5, q: { ko: "대시보드 접속 시 빈 화면 (White screen)", en: "Dashboard shows blank white screen", id: "Dashboard menampilkan layar putih kosong" }, a: { ko: "브라우저 캐시 문제이거나 빌드 파일이 손상되었습니다. 하드 리프레시를 시도하고, 안 되면 재빌드하세요.", en: "Browser cache issue or corrupted build files. Try hard refresh, or rebuild if that doesn't work.", id: "Masalah cache browser atau file build rusak. Coba hard refresh, atau rebuild jika tidak berhasil." }, cmd: "# 브라우저 하드 리프레시\n# Windows: Ctrl + Shift + R\n# Mac: Cmd + Shift + R\n\n# 재빌드\nnpm run build\nnode src/index.js\n\n# 콘솔 에러 확인\n# F12 → Console 탭" },
  ];

  const copyToClipboard = (text: string, idx: number) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 2000);
    });
  };

  const featureMap: { icon: string; title: T3; desc: T3 }[] = [
    { icon: "🏢", title: { ko: "Org Chart", en: "Org Chart", id: "Org Chart" }, desc: { ko: "에이전트 직책/상하관계 정의", en: "Define agent roles & hierarchy", id: "Definisikan peran & hierarki agen" } },
    { icon: "💓", title: { ko: "Heartbeat", en: "Heartbeat", id: "Heartbeat" }, desc: { ko: "cron 기반 자율 실행", en: "Cron-based autonomous execution", id: "Eksekusi otonom berbasis cron" } },
    { icon: "🎯", title: { ko: "Goal Alignment", en: "Goal Alignment", id: "Goal Alignment" }, desc: { ko: "미션→태스크 목표 계보", en: "Mission→task goal ancestry", id: "Hierarki tujuan misi→tugas" } },
    { icon: "💰", title: { ko: "Budget Control", en: "Budget Control", id: "Budget Control" }, desc: { ko: "에이전트별 예산 한도", en: "Per-agent budget limits", id: "Batas anggaran per-agen" } },
    { icon: "🎫", title: { ko: "Ticket System", en: "Ticket System", id: "Ticket System" }, desc: { ko: "Atomic Checkout + 감사로그", en: "Atomic Checkout + audit log", id: "Atomic Checkout + log audit" } },
    { icon: "🏛️", title: { ko: "Governance", en: "Governance", id: "Governance" }, desc: { ko: "인간 승인 게이트", en: "Human approval gates", id: "Gerbang persetujuan manusia" } },
    { icon: "🏢", title: { ko: "Multi-Company", en: "Multi-Company", id: "Multi-Company" }, desc: { ko: "포트폴리오 격리 운영", en: "Portfolio isolation & ops", id: "Isolasi & operasi portofolio" } },
  ];

  return (
    <section className="py-24 px-4" id="paperclip-guide">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <FadeIn className="text-center mb-16">
          <SectionTag text="Setup Guide" />
          <h2 className="text-3xl sm:text-4xl font-bold mt-6" style={{ fontFamily: "Sora", color: C.textH }}>
            {tx(sectionTitle, lang)}<span style={{ color: C.cyan }}>{tx(sectionTitleAccent, lang)}</span>
          </h2>
          <p className="text-lg mt-4 max-w-3xl mx-auto" style={{ color: C.textP }}>{tx(sectionDesc, lang)}</p>
        </FadeIn>

        {/* Feature Map - 7 Core Features */}
        <FadeIn className="mb-16">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
            {featureMap.map((f, i) => (
              <div key={i} className="text-center p-4 rounded-xl transition-all hover:scale-105" style={{ background: C.glass, border: `1px solid ${C.border}` }}>
                <div className="text-2xl mb-2">{f.icon}</div>
                <div className="text-sm font-bold" style={{ color: C.cyan, fontFamily: "Sora" }}>{tx(f.title, lang)}</div>
                <div className="text-xs mt-1" style={{ color: C.textMuted }}>{tx(f.desc, lang)}</div>
              </div>
            ))}
          </div>
        </FadeIn>

        {/* Prerequisites */}
        <FadeIn className="mb-12">
          <div className="p-6 rounded-2xl" style={{ background: `${C.amber}08`, border: `1px solid ${C.amber}25` }}>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: C.amber, fontFamily: "Sora" }}>
              <span>⚠️</span> {tx(prereqTitle, lang)}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {prereqs.map((p, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: C.glass }}>
                  <span className="text-xl">{p.icon}</span>
                  <span className="text-sm" style={{ color: C.textP }}>{tx(p.text, lang)}</span>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        {/* Progress Tracker */}
        <FadeIn className="mb-8">
          <div className="p-5 rounded-2xl" style={{ background: C.glass, border: `1px solid ${C.border}` }}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold" style={{ color: C.textH, fontFamily: "Sora" }}>{tx(progressLabel, lang)}</span>
                <span className="text-sm font-mono" style={{ color: C.cyan }}>{completedSteps.size} / 6 {tx(completedLabel, lang)}</span>
              </div>
              <div className="flex items-center gap-2">
                {completedSteps.size > 0 && (
                  <button
                    onClick={() => setShowShareCard(!showShareCard)}
                    className="text-xs px-3 py-1 rounded-lg transition-all hover:opacity-80 flex items-center gap-1"
                    style={{ background: `${C.cyan}15`, color: C.cyan }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                    {tx(shareLabel, lang)}
                  </button>
                )}
                {completedSteps.size > 0 && (
                  <button
                    onClick={() => { setCompletedSteps(new Set<number>()); localStorage.removeItem('paperclip-guide-progress'); }}
                    className="text-xs px-3 py-1 rounded-lg transition-all hover:opacity-80"
                    style={{ background: `${C.amber}15`, color: C.amber }}
                  >{tx(resetLabel, lang)}</button>
                )}
              </div>
            </div>
            {/* Progress Bar */}
            <div className="w-full h-3 rounded-full overflow-hidden" style={{ background: `${C.cyan}10` }}>
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${(completedSteps.size / 6) * 100}%`,
                  background: completedSteps.size === 6
                    ? `linear-gradient(90deg, ${C.cyan}, #34d399)`
                    : `linear-gradient(90deg, ${C.amber}, ${C.cyan})`,
                }}
              />
            </div>
            {/* Step Indicators */}
            <div className="flex items-center justify-between mt-3">
              {steps.map((s, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold cursor-pointer transition-all hover:scale-110"
                    style={{
                      background: completedSteps.has(i) ? C.cyan : `${C.cyan}15`,
                      color: completedSteps.has(i) ? "#0A1628" : C.cyan,
                      fontFamily: "JetBrains Mono",
                    }}
                    onClick={() => toggleStep(i)}
                  >
                    {completedSteps.has(i) ? "✓" : s.num}
                  </div>
                  <span className="text-[10px] hidden sm:block" style={{ color: completedSteps.has(i) ? C.cyan : C.textMuted }}>
                    {tx(s.title, lang).split(" ").slice(0, 2).join(" ")}
                  </span>
                </div>
              ))}
            </div>
            {/* Completion Message */}
            {completedSteps.size === 6 && (
              <div className="mt-4 p-3 rounded-xl text-center text-sm font-bold" style={{ background: `${C.cyan}10`, color: C.cyan }}>
                {lang === "ko" ? "🎉 모든 단계를 완료했습니다! AidOn 대시보드를 확인하세요." : lang === "id" ? "🎉 Semua langkah selesai! Periksa dashboard AidOn Anda." : "🎉 All steps completed! Check your AidOn dashboard."}
              </div>
            )}

            {/* Share Card Popup */}
            {showShareCard && completedSteps.size > 0 && (
              <div className="mt-4 p-5 rounded-2xl" style={{ background: "#0d1117", border: `1px solid ${C.cyan}30` }}>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-bold" style={{ color: C.textH, fontFamily: "Sora" }}>{tx(shareTitleLabel, lang)}</h4>
                  <button onClick={() => setShowShareCard(false)} className="text-xs" style={{ color: C.textMuted }}>{tx(shareCloseLabel, lang)}</button>
                </div>

                {/* Progress Preview Card */}
                <div className="p-4 rounded-xl mb-4" style={{ background: `${C.cyan}06`, border: `1px solid ${C.cyan}15` }}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold" style={{ background: `${C.cyan}15`, color: C.cyan }}>P</div>
                    <div>
                      <div className="text-sm font-bold" style={{ color: C.textH }}>Paperclip AI Setup Guide</div>
                      <div className="text-xs" style={{ color: C.textMuted }}>WeAID Ontology Masterclass</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    {Array.from({ length: 6 }, (_, i) => (
                      <div key={i} className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold" style={{
                        background: completedSteps.has(i) ? C.cyan : `${C.cyan}15`,
                        color: completedSteps.has(i) ? "#0A1628" : C.cyan,
                      }}>{completedSteps.has(i) ? "✓" : String(i + 1)}</div>
                    ))}
                    <span className="text-xs font-mono ml-2" style={{ color: C.cyan }}>{Math.round((completedSteps.size / 6) * 100)}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: `${C.cyan}10` }}>
                    <div className="h-full rounded-full" style={{ width: `${(completedSteps.size / 6) * 100}%`, background: `linear-gradient(90deg, ${C.amber}, ${C.cyan})` }} />
                  </div>
                </div>

                {/* Share Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button onClick={copyShareLink} className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all hover:opacity-80" style={{ background: shareLinkCopied ? `${C.cyan}20` : `${C.cyan}10`, color: shareLinkCopied ? C.cyan : C.textH, border: `1px solid ${shareLinkCopied ? C.cyan : C.border}` }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                    {shareLinkCopied ? tx(shareCopiedLabel, lang) : tx(shareLinkLabel, lang)}
                  </button>
                  <button onClick={shareToX} className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all hover:opacity-80" style={{ background: "#1DA1F210", color: "#1DA1F2", border: `1px solid #1DA1F230` }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                    X
                  </button>
                  <button onClick={shareToLinkedIn} className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all hover:opacity-80" style={{ background: "#0A66C210", color: "#0A66C2", border: `1px solid #0A66C230` }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                    LinkedIn
                  </button>
                  <button onClick={shareToKakao} className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all hover:opacity-80" style={{ background: "#FEE50010", color: "#3C1E1E", border: `1px solid #FEE50040` }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="#FEE500"><path d="M12 3C6.477 3 2 6.463 2 10.691c0 2.724 1.8 5.113 4.508 6.463-.2.744-.723 2.694-.828 3.113-.13.52.19.512.399.373.164-.109 2.612-1.773 3.672-2.494.73.104 1.482.159 2.249.159 5.523 0 10-3.463 10-7.614C22 6.463 17.523 3 12 3z"/></svg>
                    KakaoTalk
                  </button>
                </div>
              </div>
            )}
          </div>
        </FadeIn>

        {/* Troubleshooting FAQ Summary */}
        <FadeIn className="mb-8">
          <div className="p-5 rounded-2xl flex items-center gap-4" style={{ background: `${C.amber}06`, border: `1px solid ${C.amber}20` }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ background: `${C.amber}15` }}>🔧</div>
            <div className="flex-1">
              <h4 className="text-sm font-bold" style={{ color: C.amber, fontFamily: "Sora" }}>{tx(faqTitle, lang)}</h4>
              <p className="text-xs mt-1" style={{ color: C.textMuted }}>{tx(faqDesc, lang)}</p>
            </div>
            <div className="text-xs font-mono px-3 py-1 rounded-lg" style={{ background: `${C.amber}10`, color: C.amber }}>{faqs.length} {lang === "ko" ? "항목" : lang === "id" ? "item" : "items"}</div>
          </div>
        </FadeIn>

        {/* Step-by-Step Guide */}
        <div className="space-y-4">
          {steps.map((step, idx) => {
            const isExpanded = expandedStep === idx;
            const isDone = completedSteps.has(idx);
            return (
              <FadeIn key={idx}>
                <div className="rounded-2xl overflow-hidden transition-all" style={{ background: C.glass, border: `1px solid ${isDone ? `${C.cyan}50` : isExpanded ? `${C.cyan}40` : C.border}` }}>
                  {/* Step Header - Clickable */}
                  <button
                    onClick={() => setExpandedStep(isExpanded ? null : idx)}
                    className="w-full flex items-center gap-4 p-5 text-left transition-all hover:opacity-80"
                  >
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold transition-all" style={{
                      background: isDone ? C.cyan : `${C.cyan}15`,
                      color: isDone ? "#0A1628" : C.cyan,
                      fontFamily: "JetBrains Mono",
                    }}>
                      {isDone ? "✓" : step.num}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-lg font-bold" style={{ color: isDone ? C.cyan : C.textH, fontFamily: "Sora", textDecoration: isDone ? "line-through" : "none", opacity: isDone ? 0.8 : 1 }}>{tx(step.title, lang)}</h4>
                      <p className="text-sm mt-1 truncate" style={{ color: C.textMuted }}>{tx(step.desc, lang)}</p>
                    </div>
                    {isDone && <span className="flex-shrink-0 text-xs px-2 py-1 rounded-full font-bold" style={{ background: `${C.cyan}15`, color: C.cyan }}>✔ {tx(stepDoneLabel, lang)}</span>}
                    <div className="flex-shrink-0 text-xl transition-transform" style={{ color: C.textMuted, transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)" }}>
                      ▼
                    </div>
                  </button>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="px-5 pb-5">
                      <p className="text-sm mb-4" style={{ color: C.textP }}>{tx(step.desc, lang)}</p>

                      {/* Command Block */}
                      <div className="rounded-xl overflow-hidden mb-4" style={{ background: "#0d1117", border: `1px solid ${C.border}` }}>
                        <div className="flex items-center justify-between px-4 py-2" style={{ background: "#161b22", borderBottom: `1px solid ${C.border}` }}>
                          <span className="text-xs font-mono" style={{ color: C.textMuted }}>
                            {step.command.startsWith("#") ? "yaml" : "terminal"}
                          </span>
                          <button
                            onClick={() => copyToClipboard(step.command, idx)}
                            className="text-xs px-3 py-1 rounded-lg transition-all hover:opacity-80"
                            style={{ background: copiedIdx === idx ? `${C.cyan}20` : `${C.amber}15`, color: copiedIdx === idx ? C.cyan : C.amber }}
                          >
                            {copiedIdx === idx
                              ? (lang === "ko" ? "✔ 복사됨" : lang === "id" ? "✔ Tersalin" : "✔ Copied")
                              : (lang === "ko" ? "복사" : lang === "id" ? "Salin" : "Copy")}
                          </button>
                        </div>
                        <pre className="p-4 overflow-x-auto text-sm leading-relaxed" style={{ color: "#e6edf3", fontFamily: "JetBrains Mono, monospace" }}>
                          <code>{step.command}</code>
                        </pre>
                      </div>

                      {/* Expected Output */}
                      <div className="rounded-xl p-4" style={{ background: `${C.cyan}06`, border: `1px dashed ${C.cyan}25` }}>
                        <div className="text-xs font-bold mb-2 uppercase tracking-wider" style={{ color: C.cyan }}>
                          {lang === "ko" ? "예상 출력" : lang === "id" ? "Output yang Diharapkan" : "Expected Output"}
                        </div>
                        <pre className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: C.textP, fontFamily: "JetBrains Mono, monospace" }}>
                          {tx(step.output, lang)}
                        </pre>
                      </div>

                      {/* Optional Note */}
                      {step.note && (
                        <div className="mt-3 p-3 rounded-xl text-sm" style={{ background: `${C.amber}08`, color: C.amber }}>
                          {tx(step.note, lang)}
                        </div>
                      )}

                      {/* Troubleshooting FAQ for this step */}
                      {faqs.filter(f => f.step === idx).length > 0 && (
                        <div className="mt-4 rounded-xl overflow-hidden" style={{ background: `${C.amber}05`, border: `1px solid ${C.amber}15` }}>
                          <div className="px-4 py-2.5 flex items-center gap-2" style={{ borderBottom: `1px solid ${C.amber}10` }}>
                            <span className="text-sm">⚠️</span>
                            <span className="text-xs font-bold" style={{ color: C.amber, fontFamily: "Sora" }}>{tx(faqTitle, lang)}</span>
                          </div>
                          {faqs.filter(f => f.step === idx).map((faq, fi) => {
                            const faqKey = idx * 100 + fi;
                            const isFaqOpen = expandedFaq === faqKey;
                            return (
                              <div key={fi} style={{ borderBottom: `1px solid ${C.amber}08` }}>
                                <button
                                  onClick={(e) => { e.stopPropagation(); setExpandedFaq(isFaqOpen ? null : faqKey); }}
                                  className="w-full flex items-center gap-3 px-4 py-3 text-left transition-all hover:opacity-80"
                                >
                                  <span className="text-xs flex-shrink-0" style={{ color: isFaqOpen ? C.amber : "#ef4444" }}>●</span>
                                  <span className="text-sm flex-1" style={{ color: isFaqOpen ? C.amber : C.textP }}>{tx(faq.q, lang)}</span>
                                  <span className="text-xs flex-shrink-0 transition-transform" style={{ color: C.textMuted, transform: isFaqOpen ? "rotate(180deg)" : "rotate(0deg)" }}>▼</span>
                                </button>
                                {isFaqOpen && (
                                  <div className="px-4 pb-4">
                                    <p className="text-sm mb-3 pl-5" style={{ color: C.textP }}>{tx(faq.a, lang)}</p>
                                    {faq.cmd && (
                                      <div className="ml-5 rounded-lg overflow-hidden" style={{ background: "#0d1117", border: `1px solid ${C.border}` }}>
                                        <div className="flex items-center justify-between px-3 py-1.5" style={{ background: "#161b22", borderBottom: `1px solid ${C.border}` }}>
                                          <span className="text-[10px] font-mono" style={{ color: C.textMuted }}>fix</span>
                                          <button
                                            onClick={(e) => { e.stopPropagation(); copyToClipboard(faq.cmd!, idx * 100 + fi + 1000); }}
                                            className="text-[10px] px-2 py-0.5 rounded transition-all hover:opacity-80"
                                            style={{ background: copiedIdx === (idx * 100 + fi + 1000) ? `${C.cyan}20` : `${C.amber}15`, color: copiedIdx === (idx * 100 + fi + 1000) ? C.cyan : C.amber }}
                                          >
                                            {copiedIdx === (idx * 100 + fi + 1000) ? "✔" : (lang === "ko" ? "복사" : lang === "id" ? "Salin" : "Copy")}
                                          </button>
                                        </div>
                                        <pre className="p-3 overflow-x-auto text-xs leading-relaxed" style={{ color: "#e6edf3", fontFamily: "JetBrains Mono, monospace" }}>
                                          <code>{faq.cmd}</code>
                                        </pre>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Mark as Done Button */}
                      <button
                        onClick={(e) => { e.stopPropagation(); toggleStep(idx); }}
                        className="mt-4 w-full py-3 rounded-xl text-sm font-bold transition-all hover:opacity-90"
                        style={{
                          background: isDone ? `${C.cyan}15` : `linear-gradient(135deg, ${C.cyan}, ${C.amber})`,
                          color: isDone ? C.cyan : "#0A1628",
                          border: isDone ? `1px solid ${C.cyan}30` : "none",
                        }}
                      >
                        {isDone
                          ? (lang === "ko" ? "↩ 완료 취소" : lang === "id" ? "↩ Batalkan" : "↩ Undo")
                          : `✓ ${tx(markDoneLabel, lang)}`}
                      </button>
                    </div>
                  )}
                </div>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════
   OUTCOMES
   ════════════════════════════════════════════ */
function OutcomesSection() {
  const { lang } = useLanguage();
  const outTitle: T3 = { ko: "수료 후 ", en: "What You ", id: "Apa yang Anda " };
  const outTitleAccent: T3 = { ko: "가져가는 것들", en: "Take Away", id: "Bawa Pulang" };
  const outcomes: { icon: string; title: T3; desc: T3 }[] = [
    { icon: "🌐", title: { ko: "풀스택 웹앱 MVP", en: "Full-Stack Web App MVP", id: "MVP Web App Full-Stack" }, desc: { ko: "온톨로지 기반 풀스택 웹앱을 직접 설계하고 배포까지 완료합니다.", en: "Design and deploy an ontology-based full-stack web app from scratch.", id: "Desain dan deploy web app full-stack berbasis ontologi dari awal." } },
    { icon: "📐", title: { ko: "온톨로지 스키마 템플릿", en: "Ontology Schema Templates", id: "Template Skema Ontologi" }, desc: { ko: "재사용 가능한 도메인별 온톨로지 스키마 템플릿을 가져갑니다.", en: "Take home reusable domain-specific ontology schema templates.", id: "Bawa pulang template skema ontologi spesifik domain yang dapat digunakan kembali." } },
    { icon: "💬", title: { ko: "바이브 코딩 프롬프트 라이브러리", en: "Vibe Coding Prompt Library", id: "Pustaka Prompt Vibe Coding" }, desc: { ko: "검증된 프롬프트 패턴과 MCP 설정 파일을 제공합니다.", en: "Receive verified prompt patterns and MCP configuration files.", id: "Terima pola prompt terverifikasi dan file konfigurasi MCP." } },
    { icon: "🤝", title: { ko: "전문가 커뮤니티 멤버십", en: "Expert Community Membership", id: "Keanggotaan Komunitas Ahli" }, desc: { ko: "수료 후에도 지속적인 학습과 네트워킹이 가능한 커뮤니티에 참여합니다.", en: "Join a community for continuous learning and networking after completion.", id: "Bergabung dengan komunitas untuk pembelajaran dan networking berkelanjutan setelah selesai." } },
  ];

  return (
    <section className="py-24 px-4" id="outcomes">
      <div className="max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16">
          <SectionTag text="Outcomes" />
          <h2 className="text-3xl sm:text-4xl font-bold mt-6" style={{ fontFamily: "Sora", color: C.textH }}>
            {tx(outTitle, lang)}<span style={{ color: C.amber }}>{tx(outTitleAccent, lang)}</span>
          </h2>
        </FadeIn>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {outcomes.map((o, i) => (
            <FadeIn key={i} delay={i * 100}>
              <div className="p-6 rounded-xl text-center h-full" style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
                <span className="text-4xl">{o.icon}</span>
                <h3 className="text-lg font-bold mt-4 mb-2" style={{ color: C.textH, fontFamily: "Sora" }}>{tx(o.title, lang)}</h3>
                <p className="text-sm leading-relaxed" style={{ color: C.textP }}>{tx(o.desc, lang)}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════
   TESTIMONIALS (kept shorter for brevity — same structure, i18n labels)
   ════════════════════════════════════════════ */
function TestimonialsSection() {
  const { lang } = useLanguage();
  const testTitle: T3 = { ko: "수강생 ", en: "Student ", id: "Testimoni " };
  const testTitleAccent: T3 = { ko: "후기", en: "Reviews", id: "Peserta" };
  const testDesc: T3 = { ko: "실제 수강생들이 전하는 생생한 경험담", en: "Real experiences shared by actual students", id: "Pengalaman nyata yang dibagikan oleh peserta" };
  const statsLabels: T3[] = [
    { ko: "평균 만족도", en: "Avg Satisfaction", id: "Rata-rata Kepuasan" },
    { ko: "추천 의향", en: "Recommendation Rate", id: "Tingkat Rekomendasi" },
    { ko: "실무 적용률", en: "Practical Application", id: "Penerapan Praktis" },
    { ko: "생산성 향상", en: "Productivity Boost", id: "Peningkatan Produktivitas" },
  ];

  const testimonials = [
    { name: "김도현", role: { ko: "스타트업 CTO", en: "Startup CTO", id: "CTO Startup" }, company: { ko: "AI 헬스케어 스타트업", en: "AI Healthcare Startup", id: "Startup AI Healthcare" }, quote: { ko: "3일 만에 온톨로지 기반 MVP를 완성하고 실제 배포까지 해냈습니다. 바이브 코딩 방식 덕분에 코드를 직접 작성하지 않아도 아키텍처를 설계하고 구현할 수 있다는 것이 놀라웠습니다.", en: "Completed an ontology-based MVP in 3 days and deployed it to production. It was amazing that vibe coding allowed us to design and implement architecture without writing code directly.", id: "Menyelesaikan MVP berbasis ontologi dalam 3 hari dan men-deploy ke produksi. Luar biasa bahwa vibe coding memungkinkan kami merancang dan mengimplementasikan arsitektur tanpa menulis kode secara langsung." }, rating: 5, avatar: "DH", highlight: { ko: "3일 만에 MVP 완성 → 배포", en: "MVP complete → deployed in 3 days", id: "MVP selesai → deploy dalam 3 hari" } },
    { name: "박서연", role: { ko: "데이터 분석가", en: "Data Analyst", id: "Analis Data" }, company: { ko: "글로벌 제조기업", en: "Global Manufacturer", id: "Manufaktur Global" }, quote: { ko: "ERD와 온톨로지의 차이를 머리가 아닌 손으로 체감했습니다. Object-Link-Action 트리플 구조를 직접 설계하면서 데이터 모델링에 대한 시야가 완전히 달라졌어요.", en: "I experienced the difference between ERD and ontology hands-on, not just theoretically. Designing Object-Link-Action triple structures completely changed my perspective on data modeling.", id: "Saya merasakan perbedaan antara ERD dan ontologi secara langsung, bukan hanya teori. Merancang struktur triple Object-Link-Action benar-benar mengubah perspektif saya tentang pemodelan data." }, rating: 5, avatar: "SY", highlight: { ko: "데이터 모델링 시야가 완전히 달라졌다", en: "Data modeling perspective completely changed", id: "Perspektif pemodelan data benar-benar berubah" } },
    { name: "이준혁", role: { ko: "기획자 / PM", en: "Product Manager", id: "Product Manager" }, company: { ko: "핀테크 스타트업", en: "Fintech Startup", id: "Startup Fintech" }, quote: { ko: "비개발자인 제가 Antigravity / Kiro와 Claude Code를 활용해서 실제 동작하는 웹앱을 만들었습니다. 온톨로지 설계 원리를 이해하니 개발팀과의 소통이 훨씬 수월해졌습니다.", en: "As a non-developer, I built a working web app using Antigravity / Kiro and Claude Code. Understanding ontology design principles made communication with the dev team much smoother.", id: "Sebagai non-developer, saya membangun web app yang berfungsi menggunakan Antigravity / Kiro dan Claude Code. Memahami prinsip desain ontologi membuat komunikasi dengan tim dev jauh lebih lancar." }, rating: 5, avatar: "JH", highlight: { ko: "비개발자도 실제 동작하는 웹앱 구현", en: "Non-dev built a working web app", id: "Non-dev membangun web app yang berfungsi" } },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(() => setCurrentIndex((prev) => (prev + 1) % testimonials.length), 5000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, testimonials.length]);

  const goTo = (idx: number) => { setCurrentIndex(idx); setIsAutoPlaying(false); setTimeout(() => setIsAutoPlaying(true), 10000); };

  return (
    <section className="py-24 px-4" id="testimonials">
      <div className="max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16">
          <SectionTag text="Testimonials" />
          <h2 className="text-3xl sm:text-4xl font-bold mt-6" style={{ fontFamily: "Sora", color: C.textH }}>
            {tx(testTitle, lang)}<span style={{ color: C.amber }}>{tx(testTitleAccent, lang)}</span>
          </h2>
          <p className="text-lg mt-4" style={{ color: C.textP }}>{tx(testDesc, lang)}</p>
        </FadeIn>

        <FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="p-6 rounded-2xl flex flex-col" style={{ background: i === currentIndex ? `linear-gradient(135deg, ${C.bgCard}, ${C.amber}08)` : C.bgCard, border: `1px solid ${i === currentIndex ? `${C.amber}40` : C.border}` }}>
                <div className="mb-4">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold" style={{ background: `${C.amber}15`, color: C.amber, fontFamily: "Sora" }}>{tx(t.highlight, lang)}</span>
                </div>
                <p className="text-sm leading-relaxed flex-1 mb-6" style={{ color: C.textP }}>"{tx(t.quote, lang)}"</p>
                <div className="flex gap-1 mb-4">{Array.from({ length: t.rating }).map((_, j) => (<svg key={j} width="16" height="16" viewBox="0 0 24 24" fill={C.amber}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>))}</div>
                <div className="flex items-center gap-3" style={{ borderTop: `1px solid ${C.border}`, paddingTop: "1rem" }}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: `${C.amber}20`, color: C.amber, fontFamily: "Sora" }}>{t.avatar}</div>
                  <div>
                    <p className="text-sm font-bold" style={{ color: C.textH }}>{t.name}</p>
                    <p className="text-xs" style={{ color: C.textMuted }}>{tx(t.role, lang)} · {tx(t.company, lang)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-2 mt-6">
            {testimonials.map((_, i) => (<button key={i} onClick={() => goTo(i)} className="w-2 h-2 rounded-full transition-all duration-300" style={{ background: i === currentIndex ? C.amber : `${C.textMuted}40`, width: i === currentIndex ? "24px" : "8px" }} />))}
          </div>
        </FadeIn>

        <FadeIn>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-16">
            {[{ value: "4.9/5.0" }, { value: "96%" }, { value: "89%" }, { value: "3x+" }].map((s, i) => (
              <div key={i} className="text-center p-4 rounded-xl" style={{ background: C.glass, border: `1px solid ${C.border}` }}>
                <p className="text-2xl font-bold" style={{ color: C.amber, fontFamily: "Sora" }}>{s.value}</p>
                <p className="text-xs mt-1" style={{ color: C.textMuted }}>{tx(statsLabels[i], lang)}</p>
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════
   PRICING
   ════════════════════════════════════════════ */
function PricingSection() {
  const { lang } = useLanguage();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("EARLY BIRD");
  const openModal = (planName: string) => { setSelectedPlan(planName); setModalOpen(true); };
  const pricingTitle: T3 = { ko: "참가비 안내", en: "Pricing", id: "Harga" };
  const applyLabel: T3 = { ko: "신청하기", en: "Apply", id: "Daftar" };
  const recommendLabel: T3 = { ko: "추천", en: "Best", id: "Terbaik" };
  const capacityLabel: T3 = { ko: "정원: ", en: "Capacity: ", id: "Kapasitas: " };
  const certLabel: T3 = { ko: "수료증 발급", en: "Certificate issued", id: "Sertifikat diterbitkan" };
  const communityLabel: T3 = { ko: "커뮤니티 멤버십", en: "Community membership", id: "Keanggotaan komunitas" };

  const plans: { name: string; price: string; originalPrice: string | null; discount: T3; capacity: T3; review: T3; highlight: boolean; color: string }[] = [
    { name: "EARLY BIRD", price: "₩890,000", originalPrice: "₩1,290,000", discount: { ko: "31% 할인", en: "31% Off", id: "Diskon 31%" }, capacity: { ko: "선착순 10명", en: "First 10 seats", id: "10 kursi pertama" }, review: { ko: "미포함", en: "Not included", id: "Tidak termasuk" }, highlight: true, color: C.amber },
    { name: "STANDARD", price: "₩1,290,000", originalPrice: null, discount: { ko: "정가", en: "Regular", id: "Reguler" }, capacity: { ko: "20명", en: "20 seats", id: "20 kursi" }, review: { ko: "30분 1:1 리뷰 포함", en: "30min 1:1 review included", id: "Review 1:1 30 menit termasuk" }, highlight: false, color: C.textP },
    { name: "TEAM (3+)", price: "₩3,490,000", originalPrice: "₩3,870,000", discount: { ko: "10% 할인", en: "10% Off", id: "Diskon 10%" }, capacity: { ko: "팀 단위", en: "Team", id: "Tim" }, review: { ko: "60분 1:1 리뷰 포함", en: "60min 1:1 review included", id: "Review 1:1 60 menit termasuk" }, highlight: false, color: C.cyan },
  ];

  return (
    <section className="py-24 px-4" id="pricing">
      <div className="max-w-5xl mx-auto">
        <FadeIn className="text-center mb-16">
          <SectionTag text="Pricing" />
          <h2 className="text-3xl sm:text-4xl font-bold mt-6" style={{ fontFamily: "Sora", color: C.textH }}>{tx(pricingTitle, lang)}</h2>
        </FadeIn>
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((p, i) => (
            <FadeIn key={i} delay={i * 100}>
              <div className="p-6 rounded-xl relative flex flex-col" style={{ background: p.highlight ? `linear-gradient(135deg, ${C.bgCard}, ${C.amber}08)` : C.bgCard, border: `1px solid ${p.highlight ? `${C.amber}40` : C.border}` }}>
                {p.highlight && <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold" style={{ background: C.amber, color: C.bg }}>{tx(recommendLabel, lang)}</div>}
                <p className="text-sm font-bold tracking-wider mb-4" style={{ color: p.color, fontFamily: "Sora" }}>{p.name}</p>
                <div className="mb-4">
                  {p.originalPrice && <p className="text-sm line-through mb-1" style={{ color: C.textMuted }}>{p.originalPrice}</p>}
                  <p className="text-3xl font-bold" style={{ color: C.textH, fontFamily: "Sora" }}>{p.price}</p>
                  <span className="inline-block mt-2 px-3 py-1 rounded-full text-xs" style={{ background: `${p.color}15`, color: p.color }}>{tx(p.discount, lang)}</span>
                </div>
                <div className="space-y-3 flex-1" style={{ borderTop: `1px solid ${C.border}`, paddingTop: "1rem" }}>
                  <div className="flex items-center gap-2"><span style={{ color: C.amber }}>✓</span><span className="text-sm" style={{ color: C.textP }}>{tx(capacityLabel, lang)}{tx(p.capacity, lang)}</span></div>
                  <div className="flex items-center gap-2"><span style={{ color: C.amber }}>✓</span><span className="text-sm" style={{ color: C.textP }}>{tx(p.review, lang)}</span></div>
                  <div className="flex items-center gap-2"><span style={{ color: C.amber }}>✓</span><span className="text-sm" style={{ color: C.textP }}>{tx(certLabel, lang)}</span></div>
                  <div className="flex items-center gap-2"><span style={{ color: C.amber }}>✓</span><span className="text-sm" style={{ color: C.textP }}>{tx(communityLabel, lang)}</span></div>
                </div>
                <button onClick={() => openModal(p.name)} className="block w-full text-center mt-6 py-3 rounded-lg font-semibold text-sm transition-all hover:scale-105 cursor-pointer" style={{ background: p.highlight ? C.amber : "transparent", color: p.highlight ? C.bg : C.amber, border: p.highlight ? "none" : `1px solid ${C.amber}40`, fontFamily: "Sora" }}>
                  {tx(applyLabel, lang)}
                </button>
              </div>
            </FadeIn>
          ))}
        </div>
        <EnrollmentModal isOpen={modalOpen} onClose={() => setModalOpen(false)} planName={selectedPlan} />
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════
   ENROLLMENT MODAL
   ════════════════════════════════════════════ */
function EnrollmentModal({ isOpen, onClose, planName }: { isOpen: boolean; onClose: () => void; planName?: string }) {
  const { lang } = useLanguage();
  const [form, setForm] = useState({ name: "", phone: "", email: "", plan: planName || "EARLY BIRD", message: "" });
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);

  const planMap: Record<string, "EARLY_BIRD" | "STANDARD" | "TEAM"> = {
    "EARLY BIRD": "EARLY_BIRD",
    "STANDARD": "STANDARD",
    "TEAM (3+)": "TEAM",
  };

  const submitMutation = trpc.enrollment.submit.useMutation({
    onSuccess: () => { setIsSubmitting(false); setIsSubmitted(true); setSubmitError(false); },
    onError: () => { setIsSubmitting(false); setSubmitError(true); },
  });

  const months = useMemo(() => {
    const now = new Date();
    const result: { key: string; label: string; subLabel: string }[] = [];
    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      const y = d.getFullYear();
      const m = d.getMonth() + 1;
      result.push({ key: `${y}-${String(m).padStart(2, "0")}`, label: `${y}/${m}`, subLabel: "" });
    }
    return result;
  }, []);

  const toggleMonth = (key: string) => setSelectedMonths((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || selectedMonths.length === 0) return;
    setIsSubmitting(true);
    setSubmitError(false);

    const scheduleInfo = selectedMonths.join(", ");
    const fullMessage = [form.message, `\n[Schedule: ${scheduleInfo}]`].filter(Boolean).join("");

    submitMutation.mutate({
      name: form.name,
      email: form.email,
      phone: form.phone || undefined,
      plan: planMap[form.plan] || "EARLY_BIRD",
      role: undefined,
      organization: undefined,
      message: fullMessage || undefined,
      lang,
    });
  }, [form, selectedMonths, lang, submitMutation]);

  const resetAndClose = () => { setForm({ name: "", phone: "", email: "", plan: planName || "EARLY BIRD", message: "" }); setSelectedMonths([]); setIsSubmitted(false); setSubmitError(false); onClose(); };

  const labels = {
    completed: { ko: "신청이 완료되었습니다", en: "Application Submitted", id: "Pendaftaran Terkirim" },
    completedDesc: { ko: "신청 정보가 데이터베이스에 저장되었습니다.", en: "Your application has been saved to our database.", id: "Pendaftaran Anda telah disimpan ke database kami." },
    willContact: { ko: "빠른 시일 내에 연락드리겠습니다.", en: "We'll contact you shortly.", id: "Kami akan segera menghubungi Anda." },
    confirm: { ko: "확인", en: "OK", id: "OK" },
    modalTitle1: { ko: "온톨로지 바이브 코딩", en: "Ontology Vibe Coding", id: "Ontology Vibe Coding" },
    modalTitle2: { ko: "마스터클래스 수요조사", en: "Masterclass Application", id: "Pendaftaran Masterclass" },
    selectSchedule: { ko: "참여 가능한 일정을 선택해 주세요", en: "Select your available schedule", id: "Pilih jadwal yang tersedia" },
    nameLabel: { ko: "이름", en: "Name", id: "Nama" },
    phoneLabel: { ko: "연락처", en: "Phone", id: "Telepon" },
    emailLabel: { ko: "이메일", en: "Email", id: "Email" },
    optional: { ko: "선택", en: "Optional", id: "Opsional" },
    planLabel: { ko: "희망 과정", en: "Preferred Plan", id: "Rencana Pilihan" },
    scheduleLabel: { ko: "참여 가능 일정", en: "Available Schedule", id: "Jadwal Tersedia" },
    multiSelect: { ko: "복수 선택 가능", en: "Multiple selection", id: "Pilihan ganda" },
    minSelect: { ko: "최소 1개 이상의 일정을 선택해 주세요", en: "Please select at least 1 schedule", id: "Silakan pilih minimal 1 jadwal" },
    messageLabel: { ko: "추가 메시지", en: "Additional Message", id: "Pesan Tambahan" },
    messagePlaceholder: { ko: "궁금한 점이나 요청 사항을 남겨주세요", en: "Leave any questions or requests", id: "Tinggalkan pertanyaan atau permintaan" },
    submitBtn: { ko: "수강 신청하기", en: "Submit Application", id: "Kirim Pendaftaran" },
    submitting: { ko: "전송 중...", en: "Sending...", id: "Mengirim..." },
    sentTo: { ko: "신청 정보가 안전하게 저장되며 담당자에게 알림이 전송됩니다", en: "Your data is securely saved and our team will be notified", id: "Data Anda disimpan dengan aman dan tim kami akan diberitahu" },
    errorTitle: { ko: "오류 발생", en: "Error", id: "Kesalahan" },
    errorDesc: { ko: "신청 처리 중 문제가 발생했습니다. 다시 시도해주세요.", en: "Something went wrong. Please try again.", id: "Terjadi kesalahan. Silakan coba lagi." },
    retry: { ko: "다시 시도", en: "Retry", id: "Coba Lagi" },
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4" onClick={resetAndClose}>
      <div className="absolute inset-0" style={{ background: "oklch(0 0 0 / 70%)", backdropFilter: "blur(8px)" }} />
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl p-6 sm:p-8" style={{ background: C.bgCard, border: `1px solid ${C.amber}30`, boxShadow: `0 0 60px ${C.amber}10` }} onClick={(e) => e.stopPropagation()}>
        <button onClick={resetAndClose} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full transition-all hover:scale-110" style={{ background: C.glass, color: C.textMuted }}>✕</button>

        {submitError ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: "rgba(239,68,68,0.2)" }}><span className="text-3xl" style={{ color: "#ef4444" }}>✕</span></div>
            <h3 className="text-2xl font-bold mb-3" style={{ color: "#ef4444", fontFamily: "Sora" }}>{tx(labels.errorTitle, lang)}</h3>
            <p className="text-sm mb-6" style={{ color: C.textP }}>{tx(labels.errorDesc, lang)}</p>
            <button onClick={() => setSubmitError(false)} className="px-8 py-3 rounded-xl font-semibold transition-all hover:scale-105" style={{ background: C.amber, color: C.bg, fontFamily: "Sora" }}>{tx(labels.retry, lang)}</button>
          </div>
        ) : isSubmitted ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: `${C.amber}20` }}><span className="text-3xl">✓</span></div>
            <h3 className="text-2xl font-bold mb-3" style={{ color: C.textH, fontFamily: "Sora" }}>{tx(labels.completed, lang)}</h3>
            <p className="text-sm mb-2" style={{ color: C.textP }}>{tx(labels.completedDesc, lang)}</p>
            <p className="text-sm mb-6" style={{ color: C.textP }}>{tx(labels.willContact, lang)}</p>
            <p className="text-xs mb-8" style={{ color: C.textMuted }}>happytalkaman@weai.kr</p>
            <button onClick={resetAndClose} className="px-8 py-3 rounded-xl font-semibold transition-all hover:scale-105" style={{ background: C.amber, color: C.bg, fontFamily: "Sora" }}>{tx(labels.confirm, lang)}</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="text-center mb-6">
              <SectionTag text={lang === "ko" ? "수강 신청" : "Enrollment"} />
              <h3 className="text-xl sm:text-2xl font-bold mt-4" style={{ color: C.textH, fontFamily: "Sora" }}>
                {tx(labels.modalTitle1, lang)}<br /><span style={{ color: C.amber }}>{tx(labels.modalTitle2, lang)}</span>
              </h3>
              <p className="text-sm mt-2" style={{ color: C.textMuted }}>{tx(labels.selectSchedule, lang)}</p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2" style={{ color: C.textP }}>{tx(labels.nameLabel, lang)} <span style={{ color: C.amber }}>*</span></label>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all focus:ring-2" style={{ background: C.glass, border: `1px solid ${C.border}`, color: C.textH, caretColor: C.amber }} />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2" style={{ color: C.textP }}>{tx(labels.phoneLabel, lang)} <span style={{ color: C.amber }}>*</span></label>
              <input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all focus:ring-2" style={{ background: C.glass, border: `1px solid ${C.border}`, color: C.textH, caretColor: C.amber }} />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2" style={{ color: C.textP }}>{tx(labels.emailLabel, lang)} <span className="text-xs" style={{ color: C.textMuted }}>({tx(labels.optional, lang)})</span></label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all focus:ring-2" style={{ background: C.glass, border: `1px solid ${C.border}`, color: C.textH, caretColor: C.amber }} />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2" style={{ color: C.textP }}>{tx(labels.planLabel, lang)}</label>
              <div className="grid grid-cols-3 gap-2">
                {["EARLY BIRD", "STANDARD", "TEAM (3+)"].map((p) => (
                  <button key={p} type="button" onClick={() => setForm({ ...form, plan: p })} className="py-2.5 rounded-xl text-xs font-semibold transition-all" style={{ background: form.plan === p ? `${C.amber}20` : C.glass, border: `1px solid ${form.plan === p ? `${C.amber}60` : C.border}`, color: form.plan === p ? C.amber : C.textMuted, fontFamily: "Sora" }}>{p}</button>
                ))}
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2" style={{ color: C.textP }}>
                {tx(labels.scheduleLabel, lang)} <span style={{ color: C.amber }}>*</span>
                <span className="text-xs font-normal ml-1" style={{ color: C.textMuted }}>({tx(labels.multiSelect, lang)})</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {months.map((m) => {
                  const sel = selectedMonths.includes(m.key);
                  return (
                    <button key={m.key} type="button" onClick={() => toggleMonth(m.key)} className="relative py-4 rounded-xl transition-all hover:scale-[1.03] text-center" style={{ background: sel ? `${C.amber}15` : C.glass, border: `2px solid ${sel ? C.amber : C.border}`, boxShadow: sel ? `0 0 15px ${C.amber}15` : "none" }}>
                      {sel && <span className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold" style={{ background: C.amber, color: C.bg }}>✓</span>}
                      <p className="text-sm font-bold" style={{ color: sel ? C.amber : C.textP, fontFamily: "Sora" }}>{m.label}</p>
                    </button>
                  );
                })}
              </div>
              {selectedMonths.length === 0 && <p className="text-xs mt-2" style={{ color: `${C.amber}aa` }}>{tx(labels.minSelect, lang)}</p>}
            </div>
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2" style={{ color: C.textP }}>{tx(labels.messageLabel, lang)} <span className="text-xs font-normal" style={{ color: C.textMuted }}>({tx(labels.optional, lang)})</span></label>
              <textarea rows={3} placeholder={tx(labels.messagePlaceholder, lang)} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none transition-all focus:ring-2" style={{ background: C.glass, border: `1px solid ${C.border}`, color: C.textH, caretColor: C.amber }} />
            </div>
            <button type="submit" disabled={isSubmitting || !form.name || !form.email || selectedMonths.length === 0} className="w-full py-4 rounded-xl font-bold text-base transition-all hover:scale-[1.02] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2" style={{ background: C.amber, color: C.bg, fontFamily: "Sora", boxShadow: `0 0 30px ${C.amber}30` }}>
              {isSubmitting ? tx(labels.submitting, lang) : tx(labels.submitBtn, lang)}
              {!isSubmitting && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>}
            </button>
            <p className="text-center text-xs mt-3" style={{ color: C.textMuted }}>{tx(labels.sentTo, lang)}</p>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}

/* ════════════════════════════════════════════
   FAQ SECTION
   ════════════════════════════════════════════ */
function FAQSection() {
  const { lang } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const faqTitle: T3 = { ko: "자주 묻는 ", en: "Frequently Asked ", id: "Pertanyaan yang Sering " };
  const faqTitleAccent: T3 = { ko: "질문", en: "Questions", id: "Diajukan" };
  const faqDesc: T3 = { ko: "궁금한 점이 더 있으시면 언제든 문의해 주세요.", en: "Feel free to contact us if you have more questions.", id: "Jangan ragu untuk menghubungi kami jika Anda memiliki pertanyaan lain." };

  const faqs: { q: T3; a: T3 }[] = [
    {
      q: { ko: "코딩 경험이 전혀 없어도 참가할 수 있나요?", en: "Can I participate with zero coding experience?", id: "Bisakah saya berpartisipasi tanpa pengalaman coding?" },
      a: { ko: "네, 가능합니다. 본 워크숍은 비개발자부터 시니어 엔지니어까지 모든 레벨을 대상으로 설계되었습니다. AI 코딩 어시스턴트가 코드를 자동 생성해주므로, 프로그래밍 경험이 없어도 참여할 수 있습니다.", en: "Yes, absolutely. This workshop is designed for all levels from non-developers to senior engineers. AI coding assistants auto-generate code, so you can participate without programming experience.", id: "Ya, tentu saja. Workshop ini dirancang untuk semua level dari non-developer hingga senior engineer. Asisten coding AI menghasilkan kode secara otomatis, sehingga Anda dapat berpartisipasi tanpa pengalaman pemrograman." },
    },
    {
      q: { ko: "노트북은 어떤 사양이 필요한가요?", en: "What laptop specs are required?", id: "Spesifikasi laptop apa yang diperlukan?" },
      a: { ko: "일반적인 업무용 노트북이면 충분합니다. 최소 사양은 RAM 8GB, SSD 256GB 이상이며, macOS, Windows, Linux 모두 지원됩니다.", en: "A standard work laptop is sufficient. Minimum specs: 8GB RAM, 256GB SSD. macOS, Windows, and Linux are all supported.", id: "Laptop kerja standar sudah cukup. Spesifikasi minimum: RAM 8GB, SSD 256GB. macOS, Windows, dan Linux semuanya didukung." },
    },
    {
      q: { ko: "3일 과정으로 실제 서비스를 배포할 수 있나요?", en: "Can I deploy a real service in 3 days?", id: "Bisakah saya men-deploy layanan nyata dalam 3 hari?" },
      a: { ko: "네, 가능합니다. Day 3에 실제 프로덕션 환경에 배포하는 실습을 진행합니다. 수료 후에도 제공되는 템플릿과 프롬프트 라이브러리를 활용하여 독립적으로 프로젝트를 확장할 수 있습니다.", en: "Yes. On Day 3, you'll practice deploying to a real production environment. After completion, you can independently expand projects using provided templates and prompt libraries.", id: "Ya. Pada Hari ke-3, Anda akan berlatih deployment ke lingkungan produksi nyata. Setelah selesai, Anda dapat memperluas proyek secara mandiri menggunakan template dan pustaka prompt yang disediakan." },
    },
    {
      q: { ko: "수강료 환불 정책은 어떻게 되나요?", en: "What is the refund policy?", id: "Apa kebijakan pengembalian dana?" },
      a: { ko: "교육 시작 7일 전까지 전액 환불, 3일 전까지 70%, 1일 전까지 50% 환불이 적용됩니다. 교육 시작 이후에는 차기 과정으로 이월이 가능합니다.", en: "Full refund up to 7 days before, 70% up to 3 days before, 50% up to 1 day before start. After start, you can transfer to the next session.", id: "Pengembalian penuh hingga 7 hari sebelumnya, 70% hingga 3 hari sebelumnya, 50% hingga 1 hari sebelumnya. Setelah dimulai, Anda dapat pindah ke sesi berikutnya." },
    },
  ];

  const toggle = (i: number) => setOpenIndex(openIndex === i ? null : i);

  return (
    <section className="py-24 px-4" id="faq">
      <div className="max-w-4xl mx-auto">
        <FadeIn className="text-center mb-16">
          <SectionTag text="FAQ" />
          <h2 className="text-3xl sm:text-4xl font-bold mt-6" style={{ fontFamily: "Sora", color: C.textH }}>
            {tx(faqTitle, lang)}<span style={{ color: C.amber }}>{tx(faqTitleAccent, lang)}</span>
          </h2>
          <p className="text-lg mt-4" style={{ color: C.textP }}>{tx(faqDesc, lang)}</p>
        </FadeIn>
        <FadeIn>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="rounded-xl overflow-hidden transition-all" style={{ background: openIndex === i ? `linear-gradient(135deg, ${C.bgCard}, ${C.amber}06)` : C.bgCard, border: `1px solid ${openIndex === i ? `${C.amber}30` : C.border}` }}>
                <button onClick={() => toggle(i)} className="w-full flex items-center justify-between p-5 text-left gap-4">
                  <div className="flex items-start gap-3">
                    <span className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold mt-0.5" style={{ background: openIndex === i ? `${C.amber}20` : C.glass, color: openIndex === i ? C.amber : C.textMuted, fontFamily: "Sora" }}>Q{i + 1}</span>
                    <span className="text-base font-semibold" style={{ color: openIndex === i ? C.textH : C.textP }}>{tx(faq.q, lang)}</span>
                  </div>
                  <span className="shrink-0 text-lg transition-transform duration-300" style={{ color: openIndex === i ? C.amber : C.textMuted, transform: openIndex === i ? "rotate(45deg)" : "rotate(0deg)" }}>+</span>
                </button>
                <div className="overflow-hidden transition-all duration-400 ease-in-out" style={{ maxHeight: openIndex === i ? "400px" : "0px", opacity: openIndex === i ? 1 : 0 }}>
                  <div className="px-5 pb-5 pl-[3.25rem]">
                    <p className="text-sm leading-relaxed" style={{ color: C.textP }}>{tx(faq.a, lang)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════
   ONTOLOGY ARCHITECTURE (Foundry 5-Layer)
   ════════════════════════════════════════════ */
function OntologyArchSection() {
  const { lang } = useLanguage();
  const archTitle: T3 = { ko: "온톨로지 ", en: "Ontology ", id: "Ontologi " };
  const archTitleAccent: T3 = { ko: "5계층 아키텍처", en: "5-Layer Architecture", id: "Arsitektur 5 Lapisan" };
  const archDesc: T3 = {
    ko: "Foundry 플랫폼의 핵심 Ontology Layer. 모든 데이터를 현실 세계의 개념 체계로 매핑하여 비개발자도 직관적으로 데이터를 탐색하고 의사결정에 활용합니다.",
    en: "Core Ontology Layer of the Foundry platform. Maps all data to real-world concept systems, enabling even non-developers to intuitively explore data for decision-making.",
    id: "Lapisan Ontologi inti platform Foundry. Memetakan semua data ke sistem konsep dunia nyata, memungkinkan bahkan non-developer untuk menjelajahi data secara intuitif untuk pengambilan keputusan.",
  };
  const layers: { name: string; components: T3; desc: T3; color: string }[] = [
    { name: "Object Type", components: { ko: "고객, 제품, 거래, 센서", en: "Customer, Product, Transaction, Sensor", id: "Pelanggan, Produk, Transaksi, Sensor" }, desc: { ko: "현실 세계의 핵심 개체를 디지털 트윈으로 정의. Property와 Primary Key 보유.", en: "Defines real-world core entities as digital twins. Has Properties and Primary Keys.", id: "Mendefinisikan entitas inti dunia nyata sebagai digital twin. Memiliki Property dan Primary Key." }, color: C.amber },
    { name: "Link Type", components: { ko: "구매, 소속, 위치, 참조", en: "Purchase, Belongs, Location, Reference", id: "Pembelian, Kepemilikan, Lokasi, Referensi" }, desc: { ko: "Object 간 관계를 명시적 그래프 엣지로 표현. 방향성과 카디널리티 지정 가능.", en: "Represents relationships between Objects as explicit graph edges. Directional and cardinality configurable.", id: "Merepresentasikan hubungan antar Object sebagai edge grafik eksplisit. Arah dan kardinalitas dapat dikonfigurasi." }, color: C.cyan },
    { name: "Action", components: { ko: "승인, 알림, 상태변경", en: "Approve, Notify, Status Change", id: "Setujui, Notifikasi, Perubahan Status" }, desc: { ko: "온톨로지 위에서 실행되는 트랜잭션. 클릭 한 번으로 복잡한 백엔드 워크플로우 트리거.", en: "Transactions running on ontology. Trigger complex backend workflows with a single click.", id: "Transaksi yang berjalan di atas ontologi. Memicu workflow backend kompleks dengan satu klik." }, color: C.amber },
    { name: "Pipeline", components: { ko: "ETL, Sync, Transform", en: "ETL, Sync, Transform", id: "ETL, Sync, Transform" }, desc: { ko: "원천 데이터를 Object Type에 매핑하는 파이프라인. 데이터 계보(Lineage) 추적.", en: "Pipelines mapping source data to Object Types. Data lineage tracking.", id: "Pipeline yang memetakan data sumber ke Object Types. Pelacakan lineage data." }, color: C.cyan },
    { name: "Interface", components: { ko: "대시보드, 폼, 워크플로우", en: "Dashboard, Form, Workflow", id: "Dashboard, Form, Workflow" }, desc: { ko: "온톨로지 기반 위젯으로 선언적 UI 구성. Property와 Link를 자동 시각화.", en: "Declarative UI composition with ontology-based widgets. Auto-visualize Properties and Links.", id: "Komposisi UI deklaratif dengan widget berbasis ontologi. Visualisasi otomatis Property dan Link." }, color: C.amber },
  ];

  return (
    <section className="py-24 px-4" id="ontology-arch">
      <div className="max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16">
          <SectionTag text="Ontology Architecture" />
          <h2 className="text-3xl sm:text-4xl font-bold mt-6" style={{ fontFamily: "Sora", color: C.textH }}>
            {tx(archTitle, lang)}<span style={{ color: C.amber }}>{tx(archTitleAccent, lang)}</span>
          </h2>
          <p className="text-lg mt-4 max-w-3xl mx-auto" style={{ color: C.textP }}>{tx(archDesc, lang)}</p>
        </FadeIn>
        <FadeIn>
          <div className="space-y-4">
            {layers.map((l, i) => (
              <div key={i} className="p-5 rounded-xl grid sm:grid-cols-[180px_1fr_1fr] gap-4 items-center" style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
                <div>
                  <p className="text-lg font-bold" style={{ color: l.color, fontFamily: "Sora" }}>{l.name}</p>
                  <p className="text-xs mt-1" style={{ color: C.textMuted }}>{tx(l.components, lang)}</p>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: C.textP }}>{tx(l.desc, lang)}</p>
                <div className="h-1 rounded-full sm:hidden" style={{ background: `linear-gradient(to right, ${l.color}40, transparent)` }} />
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════
   CONTACT / FOOTER
   ════════════════════════════════════════════ */
function ContactFooter() {
  const { lang } = useLanguage();
  const contactTitle: T3 = { ko: "문의 및 신청", en: "Contact & Apply", id: "Kontak & Daftar" };
  const contactDesc: T3 = { ko: "궁금한 점이 있으시면 언제든 연락해 주세요.", en: "Feel free to contact us anytime.", id: "Jangan ragu untuk menghubungi kami kapan saja." };
  const emailLabel: T3 = { ko: "이메일", en: "Email", id: "Email" };
  const phoneLabel: T3 = { ko: "전화", en: "Phone", id: "Telepon" };
  const locationLabel: T3 = { ko: "장소", en: "Location", id: "Lokasi" };
  const locationValue: T3 = { ko: "서울 영등포구 양산로 91 리드원센터 601호", en: "Lead One Center #601, 91 Yangsan-ro, Yeongdeungpo-gu, Seoul", id: "Lead One Center #601, 91 Yangsan-ro, Yeongdeungpo-gu, Seoul" };
  const labLabel: T3 = { ko: "온톨로지연구실", en: "Ontology Lab", id: "Lab Ontologi" };
  const ctaBtn: T3 = { ko: "수강 신청 / 문의하기", en: "Apply / Contact Us", id: "Daftar / Hubungi Kami" };
  const navHome: T3 = { ko: "온톨로지 가이드", en: "Ontology Guide", id: "Panduan Ontologi" };
  const navPlatform: T3 = { ko: "플랫폼 소개", en: "Platform", id: "Platform" };
  const navEdu: T3 = { ko: "교육과정", en: "Education", id: "Pendidikan" };

  return (
    <section className="py-24 px-4" id="contact">
      <div className="max-w-4xl mx-auto text-center">
        <FadeIn>
          <SectionTag text="Contact" />
          <h2 className="text-3xl sm:text-4xl font-bold mt-6 mb-4" style={{ fontFamily: "Sora", color: C.textH }}>{tx(contactTitle, lang)}</h2>
          <p className="text-lg mb-8" style={{ color: C.textP }}>{tx(contactDesc, lang)}</p>

          <div className="grid sm:grid-cols-3 gap-6 mb-12">
            <div className="p-6 rounded-xl" style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
              <p className="text-sm mb-2" style={{ color: C.textMuted }}>{tx(emailLabel, lang)}</p>
              <a href="mailto:happytalkaman@weai.kr" className="text-base font-semibold" style={{ color: C.amber }}>happytalkaman@weai.kr</a>
            </div>
            <div className="p-6 rounded-xl" style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
              <p className="text-sm mb-2" style={{ color: C.textMuted }}>{tx(phoneLabel, lang)}</p>
              <p className="text-base font-semibold" style={{ color: C.textH }}>010-4174-0518</p>
            </div>
            <div className="p-6 rounded-xl" style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
              <p className="text-sm mb-2" style={{ color: C.textMuted }}>{tx(locationLabel, lang)}</p>
              <p className="text-base font-semibold" style={{ color: C.textH }}>{tx(locationValue, lang)}</p>
              <p className="text-xs mt-1" style={{ color: C.textMuted }}>{tx(labLabel, lang)}</p>
            </div>
          </div>

          <a href="mailto:happytalkaman@weai.kr?subject=Ontology Vibe Coding Masterclass Inquiry" className="inline-block px-10 py-4 rounded-lg font-semibold text-base transition-all hover:scale-105" style={{ background: C.amber, color: C.bg, fontFamily: "Sora" }}>
            {tx(ctaBtn, lang)}
          </a>
        </FadeIn>

        <div className="mt-24 pt-8" style={{ borderTop: `1px solid ${C.border}` }}>
          <div className="flex items-center justify-center gap-4 mb-4">
            <Link href="/" className="text-sm hover:underline" style={{ color: C.textMuted }}>{tx(navHome, lang)}</Link>
            <span style={{ color: C.textMuted }}>·</span>
            <Link href="/platform" className="text-sm hover:underline" style={{ color: C.textMuted }}>{tx(navPlatform, lang)}</Link>
            <span style={{ color: C.textMuted }}>·</span>
            <Link href="/education" className="text-sm hover:underline" style={{ color: C.amber }}>{tx(navEdu, lang)}</Link>
          </div>
          <p className="text-xs" style={{ color: C.textMuted }}>&copy; 2026 WeBigAi Research Institute. All rights reserved.</p>
          <p className="text-xs mt-1" style={{ color: C.textMuted }}>{tx(locationValue, lang)} {tx(labLabel, lang)}</p>
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════
   EDUCATION NAV
   ════════════════════════════════════════════ */
function EducationNav() {
  const { lang } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems: { href: string; label: T3 }[] = [
    { href: "#why", label: { ko: "왜 이 과정인가", en: "Why This Course", id: "Mengapa Kursus Ini" } },
    { href: "#curriculum", label: { ko: "커리큘럼", en: "Curriculum", id: "Kurikulum" } },
    { href: "#audience", label: { ko: "대상", en: "Audience", id: "Audiens" } },
    { href: "#ontology-arch", label: { ko: "온톨로지", en: "Ontology", id: "Ontologi" } },
    { href: "#tech-stack", label: { ko: "기술 스택", en: "Tech Stack", id: "Stack Teknologi" } },
    { href: "#paperclip-guide", label: { ko: "설치 가이드", en: "Setup Guide", id: "Panduan Instalasi" } },
    { href: "#testimonials", label: { ko: "후기", en: "Reviews", id: "Ulasan" } },
    { href: "#pricing", label: { ko: "참가비", en: "Pricing", id: "Harga" } },
    { href: "#faq", label: { ko: "FAQ", en: "FAQ", id: "FAQ" } },
  ];
  const homeLabel: T3 = { ko: "홈", en: "Home", id: "Beranda" };
  const platformLabel: T3 = { ko: "플랫폼", en: "Platform", id: "Platform" };
  const applyLabel: T3 = { ko: "신청하기", en: "Apply", id: "Daftar" };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? "glass-strong py-3" : "bg-transparent py-5"}`}>
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: C.amber }}>
            <span className="font-bold text-sm" style={{ color: C.bg, fontFamily: "Sora" }}>W</span>
          </div>
          <span className="text-lg font-semibold" style={{ color: C.textH, fontFamily: "Sora" }}>WeAID</span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className="px-3 py-1.5 text-sm rounded-full transition-all hover:text-[oklch(0.85_0.005_80)]" style={{ color: C.textMuted }}>
              {tx(item.label, lang)}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm hidden sm:inline" style={{ color: C.textMuted }}>{tx(homeLabel, lang)}</Link>
          <Link href="/platform" className="text-sm hidden sm:inline" style={{ color: C.textMuted }}>{tx(platformLabel, lang)}</Link>
          <LanguageSwitcher />
          <a href="#pricing" className="px-5 py-2 rounded-lg text-sm font-semibold transition-all hover:scale-105" style={{ background: C.amber, color: C.bg, fontFamily: "Sora" }}>
            {tx(applyLabel, lang)}
          </a>
        </div>
      </div>
    </nav>
  );
}

/* ════════════════════════════════════════════
   MAIN PAGE
   ════════════════════════════════════════════ */
export default function Education() {
  const { lang } = useLanguage();
  const seoTitle: T3 = { ko: "온톨로지 기반 바이브 코딩 마스터클래스", en: "Ontology-Based Vibe Coding Masterclass", id: "Masterclass Vibe Coding Berbasis Ontologi" };
  const seoDesc: T3 = {
    ko: "3일 집중 실습 과정으로 온톨로지 기반 바이브 코딩을 마스터하세요. 80%+ 실습 비중, MVP 수료 성과물, 5계층 온톨로지 아키텍처.",
    en: "Master ontology-based vibe coding in a 3-day intensive workshop. 80%+ hands-on ratio, MVP completion output, 5-layer ontology architecture.",
    id: "Kuasai vibe coding berbasis ontologi dalam workshop intensif 3 hari. Rasio praktik 80%+, output MVP, arsitektur ontologi 5 lapisan.",
  };

  return (
    <div style={{ background: C.bg, color: C.textH }}>
      <SEO
        title={tx(seoTitle, lang)}
        description={tx(seoDesc, lang)}
        keywords="ontology, vibe coding, masterclass, AI education, WeBigAi, React, MCP Server, Supabase, RDF, OWL2, Claude Code"
        canonical="https://weaid.ai/education"
        ogUrl="https://weaid.ai/education"
        ogType="website"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Course",
          "name": tx(seoTitle, lang),
          "description": tx(seoDesc, lang),
          "provider": { "@type": "Organization", "name": "WeBigAi / Chung-Ang University Ontology Lab", "url": "https://weaid.ai" },
          "url": "https://weaid.ai/education",
          "courseMode": "onsite",
          "educationalLevel": "Advanced",
        }}
      />
      <EducationNav />
      <HeroSection />
      <WhySection />
      <CurriculumSection />
      <AudienceSection />
      <OntologyArchSection />
      <TechStackSection />
      <PaperclipGuideSection />
      <OutcomesSection />
      <TestimonialsSection />
      <PricingSection />
      <FAQSection />
      <ContactFooter />
      <FloatingCTA />
    </div>
  );
}
