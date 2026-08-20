/**
 * WEAID Home AI Hub — Platform Overview Page
 * Design: "Ambient Intelligence" — Cinematic Storytelling
 * Based on whiteboard deck content (13 slides)
 * Colors: Deep Navy (#0A1628) + Amber Gold (#F5A623) + Cyan (#00D4FF)
 * Fonts: Sora (headings) + DM Sans (body)
 * i18n: ko / en / id
 */

import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { useInView } from "@/hooks/useInView";
import SEO from "@/components/SEO";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLanguage, type Lang } from "@/contexts/LanguageContext";

/* ─── CDN image URLs ─── */
const IMG = {
  hero: "https://d2xsxph8kpxj0f.cloudfront.net/102991268/EX8cgwR4unsd9nQ2RzkqJR/platform_hero-ZgPZ7iHYoXwvck5NYjJRGQ.webp",
  connectivity: "https://d2xsxph8kpxj0f.cloudfront.net/102991268/EX8cgwR4unsd9nQ2RzkqJR/platform_connectivity-XueRtv4k83gNAaxf4nb6tV.webp",
  neuralBox: "https://d2xsxph8kpxj0f.cloudfront.net/102991268/EX8cgwR4unsd9nQ2RzkqJR/platform_neural_box-drLiEpwZoq4wFRvdh3HeYA.webp",
  ontology: "https://d2xsxph8kpxj0f.cloudfront.net/102991268/EX8cgwR4unsd9nQ2RzkqJR/platform_ontology_brain-PCbMDBpbq5NFXTamR4MooD.webp",
  personas: "https://d2xsxph8kpxj0f.cloudfront.net/102991268/EX8cgwR4unsd9nQ2RzkqJR/platform_personas-X22dL8NUEUFCgYfYVvVJ5T.webp",
};

/* ─── i18n helper type ─── */
type T3 = Record<Lang, string>;
function tx(map: T3, lang: Lang) { return map[lang] || map.ko; }

/* ─── Reusable fade-in wrapper ─── */
function FadeIn({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, isInView } = useInView({ threshold: 0.15 });
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${className}`}
      style={{
        opacity: isInView ? 1 : 0,
        transform: isInView ? "translateY(0)" : "translateY(40px)",
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ─── Counter animation ─── */
function AnimatedNumber({ target, suffix = "", prefix = "" }: { target: number; suffix?: string; prefix?: string }) {
  const { ref, isInView } = useInView({ threshold: 0.3 });
  const [value, setValue] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (isInView && !hasAnimated.current) {
      hasAnimated.current = true;
      const duration = 1500;
      const steps = 40;
      const increment = target / steps;
      let current = 0;
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          setValue(target);
          clearInterval(timer);
        } else {
          setValue(Math.floor(current));
        }
      }, duration / steps);
      return () => clearInterval(timer);
    }
  }, [isInView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}{value.toLocaleString()}{suffix}
    </span>
  );
}

/* ─── Section tag ─── */
function SectionTag({ label }: { label: string }) {
  return (
    <span
      className="inline-block px-4 py-1.5 text-xs font-semibold tracking-widest uppercase rounded-full mb-6"
      style={{
        background: "oklch(0.78 0.17 75 / 0.1)",
        color: "oklch(0.78 0.17 75)",
        border: "1px solid oklch(0.78 0.17 75 / 0.2)",
        fontFamily: "Sora",
      }}
    >
      {label}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════
   HERO SECTION
   ═══════════════════════════════════════════════════════ */
function PlatformHero() {
  const { lang } = useLanguage();
  const subtitle: T3 = {
    ko: "어디서든 연결되고, 언제나 보호받는 집.",
    en: "Connected anywhere, Protected always.",
    id: "Terhubung di mana saja, Terlindungi selalu.",
  };
  const btnExplore: T3 = { ko: "플랫폼 소개 보기", en: "Explore Platform", id: "Jelajahi Platform" };
  const btnBack: T3 = { ko: "온톨로지 가이드로 돌아가기", en: "Back to Ontology Guide", id: "Kembali ke Panduan Ontologi" };
  const stats: { value: number; suffix: string; prefix: string; label: T3 }[] = [
    { value: 280, suffix: "M", prefix: "", label: { ko: "인도네시아 인구", en: "Indonesia Population", id: "Populasi Indonesia" } },
    { value: 17000, suffix: "", prefix: "", label: { ko: "섬 개수", en: "Islands", id: "Jumlah Pulau" } },
    { value: 164, suffix: "B", prefix: "$", label: { ko: "2030 시장규모", en: "2030 Market Size", id: "Ukuran Pasar 2030" } },
    { value: 34, suffix: "", prefix: "", label: { ko: "34개월 선점 우위", en: "34-Month Head Start", id: "Keunggulan 34 Bulan" } },
  ];

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      <div className="absolute inset-0">
        <img src={IMG.hero} alt="Smart home" className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, oklch(0.12 0.015 260 / 0.6), oklch(0.12 0.015 260 / 0.85))" }} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-32 pb-20 w-full">
        <FadeIn>
          <SectionTag label="Living Intelligence Platform" />
        </FadeIn>
        <FadeIn delay={150}>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold leading-tight mb-6" style={{ fontFamily: "Sora" }}>
            <span className="text-[oklch(0.95_0.005_80)]">WEAID</span>
            <br />
            <span className="text-[oklch(0.78_0.17_75)] amber-text-glow">Home AI Hub</span>
          </h1>
        </FadeIn>
        <FadeIn delay={300}>
          <p className="text-lg sm:text-xl max-w-2xl mb-10" style={{ color: "oklch(0.75 0.01 260)" }}>
            Connected anywhere, Protected always.
            <br />
            {tx(subtitle, lang)}
          </p>
        </FadeIn>
        <FadeIn delay={450}>
          <div className="flex flex-wrap gap-4">
            <a href="#problem" className="px-8 py-3.5 rounded-lg font-semibold text-sm transition-all hover:scale-105" style={{ background: "oklch(0.78 0.17 75)", color: "oklch(0.12 0.015 260)", fontFamily: "Sora" }}>
              {tx(btnExplore, lang)}
            </a>
            <Link href="/" className="px-8 py-3.5 rounded-lg font-semibold text-sm transition-all hover:scale-105 glass" style={{ color: "oklch(0.85 0.005 80)", fontFamily: "Sora" }}>
              {tx(btnBack, lang)}
            </Link>
          </div>
        </FadeIn>

        <FadeIn delay={600}>
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={tx(stat.label, lang)} className="text-center glass rounded-xl px-4 py-5">
                <div className="text-2xl sm:text-3xl font-bold" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>
                  <AnimatedNumber target={stat.value} suffix={stat.suffix} prefix={stat.prefix} />
                </div>
                <div className="text-xs mt-1" style={{ color: "oklch(0.60 0.01 260)" }}>{tx(stat.label, lang)}</div>
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   PROBLEM SECTION
   ═══════════════════════════════════════════════════════ */
function ProblemSection() {
  const { lang } = useLanguage();
  const title1: T3 = { ko: "2.8억 인구, 17,000개 섬의", en: "280M People, 17,000 Islands:", id: "280 Juta Penduduk, 17.000 Pulau:" };
  const title2: T3 = { ko: "디지털 격차", en: "Digital Divide", id: "Kesenjangan Digital" };
  const p1: T3 = {
    ko: "인도네시아는 17,000개 섬에 2.8억 인구가 분산되어 있으며, 농촌 지역의 60%가 인터넷에 접속하지 못하는 세계 최대의 디지털 격차를 보유하고 있습니다.",
    en: "Indonesia has 280M people spread across 17,000 islands, with 60% of rural areas lacking internet access — the world's largest digital divide.",
    id: "Indonesia memiliki 280 juta penduduk yang tersebar di 17.000 pulau, dengan 60% daerah pedesaan tidak memiliki akses internet — kesenjangan digital terbesar di dunia.",
  };
  const p2: T3 = {
    ko: "유선 인프라의 물리적 한계가 스마트홈 시장 진입의 최대 장벽이자, 동시에 위성 기반 솔루션에게는 최대의 기회입니다.",
    en: "Physical limitations of wired infrastructure are the biggest barrier to smart home market entry, yet the greatest opportunity for satellite-based solutions.",
    id: "Keterbatasan fisik infrastruktur kabel adalah penghalang terbesar untuk masuk ke pasar rumah pintar, namun peluang terbesar untuk solusi berbasis satelit.",
  };
  const statsData: { num: string; desc: T3 }[] = [
    { num: "60%", desc: { ko: "농촌 인터넷 미접속률", en: "Rural no-internet rate", id: "Tingkat tanpa internet pedesaan" } },
    { num: "14.5%", desc: { ko: "스마트홈 보급률", en: "Smart home penetration", id: "Penetrasi rumah pintar" } },
    { num: "85.5%", desc: { ko: "미개척 시장", en: "Untapped market", id: "Pasar yang belum tersentuh" } },
    { num: "$130B+", desc: { ko: "디지털 경제 규모", en: "Digital economy size", id: "Ukuran ekonomi digital" } },
  ];

  return (
    <section id="problem" className="py-24 relative overflow-hidden" style={{ background: "oklch(0.12 0.015 260)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <SectionTag label="Problem" />
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6" style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}>
            {tx(title1, lang)}
            <br />
            <span style={{ color: "oklch(0.78 0.17 75)" }}>{tx(title2, lang)}</span>
          </h2>
        </FadeIn>

        <div className="grid lg:grid-cols-2 gap-12 mt-12 items-center">
          <FadeIn delay={150}>
            <div className="space-y-6">
              <p className="text-base leading-relaxed" style={{ color: "oklch(0.70 0.01 260)" }}>{tx(p1, lang)}</p>
              <p className="text-base leading-relaxed" style={{ color: "oklch(0.70 0.01 260)" }}>{tx(p2, lang)}</p>
              <div className="grid grid-cols-2 gap-4 mt-8">
                {statsData.map((s) => (
                  <div key={s.num} className="glass rounded-xl p-4">
                    <div className="text-xl font-bold" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>{s.num}</div>
                    <div className="text-xs mt-1" style={{ color: "oklch(0.60 0.01 260)" }}>{tx(s.desc, lang)}</div>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={300}>
            <div className="relative rounded-2xl overflow-hidden">
              <img src={IMG.connectivity} alt="Indonesian archipelago connectivity" className="w-full h-80 lg:h-96 object-cover rounded-2xl" />
              <div className="absolute inset-0 rounded-2xl" style={{ border: "1px solid oklch(0.78 0.17 75 / 0.2)" }} />
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   MARKET & TIMING
   ═══════════════════════════════════════════════════════ */
function MarketSection() {
  const { lang } = useLanguage();
  const marketDesc: T3 = {
    ko: "인도네시아 스마트홈 시장 CAGR 30% 폭발적 성장",
    en: "Indonesia smart home market explosive growth at 30% CAGR",
    id: "Pasar rumah pintar Indonesia pertumbuhan eksplosif CAGR 30%",
  };
  const whyNow: T3 = { ko: "지금", en: "Now", id: "Sekarang" };
  const whyNowQ: T3 = { ko: "왜 ", en: "Why ", id: "Mengapa " };
  const whyNowSuffix: T3 = { ko: "인가?", en: "?", id: "?" };
  const whyNowDesc: T3 = {
    ko: "세 가지 메가트렌드가 동시에 교차하는 유일한 시점",
    en: "The only moment where three megatrends converge simultaneously",
    id: "Satu-satunya momen di mana tiga megatren bertemu secara bersamaan",
  };
  const trends: { icon: string; title: T3; date: string; desc: T3 }[] = [
    {
      icon: "🛰️",
      title: { ko: "Starlink ISP 허가", en: "Starlink ISP License", id: "Lisensi ISP Starlink" },
      date: "2024.05",
      desc: {
        ko: "인도네시아 ISP 허가 획득. 17,000개 섬 전역 고속 인터넷 가능",
        en: "ISP license obtained in Indonesia. High-speed internet across 17,000 islands",
        id: "Lisensi ISP diperoleh di Indonesia. Internet berkecepatan tinggi di 17.000 pulau",
      },
    },
    {
      icon: "🧠",
      title: { ko: "온디바이스 AI 전환", en: "On-Device AI Shift", id: "Pergeseran AI On-Device" },
      date: "2024~2026",
      desc: {
        ko: "클라우드 → 온디바이스 패러다임 전환. 프라이버시 + 저지연 동시 해결",
        en: "Cloud → On-Device paradigm shift. Privacy + low latency solved simultaneously",
        id: "Pergeseran paradigma Cloud → On-Device. Privasi + latensi rendah diselesaikan bersamaan",
      },
    },
    {
      icon: "🇮🇩",
      title: { ko: "세계 3대 Starlink 시장", en: "Top 3 Starlink Market", id: "3 Besar Pasar Starlink" },
      date: "2025",
      desc: {
        ko: "인도네시아가 세계 3대 스타링크 시장으로 부상. 정부 디지털 정책 가속",
        en: "Indonesia emerges as top 3 Starlink market globally. Government digital policy accelerated",
        id: "Indonesia muncul sebagai 3 besar pasar Starlink global. Kebijakan digital pemerintah dipercepat",
      },
    },
  ];
  const headStartLabel: T3 = { ko: "34개월 선점 우위", en: "34-Month Head Start", id: "Keunggulan 34 Bulan" };

  return (
    <section className="py-24 relative" style={{ background: "oklch(0.14 0.018 260)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <SectionTag label="Market Opportunity" />
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4" style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}>
            $33.5B → <span style={{ color: "oklch(0.78 0.17 75)" }}>$164B</span>
          </h2>
          <p className="text-lg mb-12" style={{ color: "oklch(0.65 0.01 260)" }}>{tx(marketDesc, lang)}</p>
        </FadeIn>

        <FadeIn delay={150}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
            {[
              { year: "2024", value: "$33.5B", pct: "25%" },
              { year: "2026", value: "$58B", pct: "43%" },
              { year: "2028", value: "$105B", pct: "72%" },
              { year: "2030", value: "$164B", pct: "100%" },
            ].map((item, i) => (
              <div key={item.year} className="relative">
                <div className="glass rounded-xl p-5 text-center">
                  <div className="text-sm font-semibold mb-2" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>{item.year}</div>
                  <div className="text-2xl font-bold" style={{ color: "oklch(0.92 0.005 80)", fontFamily: "Sora" }}>{item.value}</div>
                  <div className="mt-3 h-2 rounded-full" style={{ background: "oklch(0.20 0.025 260)" }}>
                    <div className="h-full rounded-full transition-all duration-1000" style={{ width: item.pct, background: "linear-gradient(90deg, oklch(0.78 0.17 75), oklch(0.75 0.15 210))" }} />
                  </div>
                </div>
                {i < 3 && (
                  <div className="hidden md:block absolute top-1/2 -right-2 w-4 text-center" style={{ color: "oklch(0.50 0.01 260)" }}>→</div>
                )}
              </div>
            ))}
          </div>
        </FadeIn>

        <FadeIn delay={300}>
          <div className="glass-strong rounded-2xl p-8 md:p-12">
            <h3 className="text-2xl font-bold mb-2" style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}>
              {tx(whyNowQ, lang)}<span style={{ color: "oklch(0.78 0.17 75)" }}>{tx(whyNow, lang)}</span>{tx(whyNowSuffix, lang)}
            </h3>
            <p className="text-sm mb-8" style={{ color: "oklch(0.60 0.01 260)" }}>{tx(whyNowDesc, lang)}</p>

            <div className="grid md:grid-cols-3 gap-6">
              {trends.map((item) => (
                <div key={tx(item.title, lang)} className="glass rounded-xl p-6">
                  <div className="text-3xl mb-3">{item.icon}</div>
                  <div className="text-xs font-semibold mb-1" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>{item.date}</div>
                  <h4 className="text-lg font-bold mb-2" style={{ color: "oklch(0.92 0.005 80)", fontFamily: "Sora" }}>{tx(item.title, lang)}</h4>
                  <p className="text-sm" style={{ color: "oklch(0.60 0.01 260)" }}>{tx(item.desc, lang)}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 text-center">
              <p className="text-sm" style={{ color: "oklch(0.60 0.01 260)" }}>
                Google AST (2027) · Amazon Leo (2028) {lang === "ko" ? "대비" : lang === "en" ? "vs." : "vs."}
              </p>
              <p className="text-xl font-bold mt-1" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>
                {tx(headStartLabel, lang)}
              </p>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   SOLUTION — 3 PILLARS
   ═══════════════════════════════════════════════════════ */
function SolutionSection() {
  const { lang } = useLanguage();
  const title: T3 = { ko: "3대 혁신", en: "3 Innovations", id: "3 Inovasi" };
  const pillars: { icon: string; title: string; subtitle: T3; desc: T3; color: string }[] = [
    {
      icon: "📡", title: "Connectivity",
      subtitle: { ko: "위성 통합 연결", en: "Satellite Integration", id: "Integrasi Satelit" },
      desc: {
        ko: "스타링크 위성 통합으로 인도네시아 17,000개 섬 전역 커버리지. 유선 인프라 없이도 고속 인터넷 제공.",
        en: "Starlink satellite integration for coverage across all 17,000 Indonesian islands. High-speed internet without wired infrastructure.",
        id: "Integrasi satelit Starlink untuk cakupan di seluruh 17.000 pulau Indonesia. Internet berkecepatan tinggi tanpa infrastruktur kabel.",
      },
      color: "oklch(0.75 0.15 210)",
    },
    {
      icon: "🧠", title: "Intelligence",
      subtitle: { ko: "온디바이스 온톨로지 AI", en: "On-Device Ontology AI", id: "AI Ontologi On-Device" },
      desc: {
        ko: "팔란티어 스타일 온톨로지 엔진이 sLLM 3B + Hailo-8 NPU 위에서 온디바이스 구동. 클라우드 없이 맥락 이해.",
        en: "Palantir-style ontology engine runs on-device with sLLM 3B + Hailo-8 NPU. Context understanding without cloud.",
        id: "Mesin ontologi gaya Palantir berjalan on-device dengan sLLM 3B + Hailo-8 NPU. Pemahaman konteks tanpa cloud.",
      },
      color: "oklch(0.78 0.17 75)",
    },
    {
      icon: "⚡", title: "Action",
      subtitle: { ko: "VLA 기반 행동형 AI", en: "VLA-Based Action AI", id: "AI Aksi Berbasis VLA" },
      desc: {
        ko: "VLA(Vision-Language-Action) 모델이 판단한 것을 실제로 실행. 조명, 에어컨, 커튼, 음악을 직접 제어.",
        en: "VLA (Vision-Language-Action) model executes decisions. Directly controls lights, AC, curtains, and music.",
        id: "Model VLA (Vision-Language-Action) mengeksekusi keputusan. Mengontrol langsung lampu, AC, tirai, dan musik.",
      },
      color: "oklch(0.70 0.18 150)",
    },
  ];

  return (
    <section className="py-24 relative" style={{ background: "oklch(0.12 0.015 260)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <SectionTag label="Solution" />
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4" style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}>
            WeAID <span style={{ color: "oklch(0.78 0.17 75)" }}>{tx(title, lang)}</span>
          </h2>
          <p className="text-lg mb-12" style={{ color: "oklch(0.65 0.01 260)" }}>Connectivity + Intelligence + Action</p>
        </FadeIn>

        <div className="grid md:grid-cols-3 gap-8">
          {pillars.map((pillar, i) => (
            <FadeIn key={pillar.title} delay={i * 150}>
              <div className="glass-strong rounded-2xl p-8 h-full flex flex-col" style={{ borderTop: `3px solid ${pillar.color}` }}>
                <div className="text-4xl mb-4">{pillar.icon}</div>
                <h3 className="text-xl font-bold mb-1" style={{ fontFamily: "Sora", color: pillar.color }}>{pillar.title}</h3>
                <p className="text-sm font-semibold mb-4" style={{ color: "oklch(0.65 0.01 260)" }}>{tx(pillar.subtitle, lang)}</p>
                <p className="text-sm flex-1" style={{ color: "oklch(0.60 0.01 260)" }}>{tx(pillar.desc, lang)}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   ONTOLOGY ARCHITECTURE
   ═══════════════════════════════════════════════════════ */
function OntologySection() {
  const { lang } = useLanguage();
  const [activeLayer, setActiveLayer] = useState(0);
  const archTitle: T3 = { ko: "팔란티어 스타일", en: "Palantir-Style", id: "Gaya Palantir" };
  const layers: { name: string; korean: T3; desc: T3; role: T3; color: string }[] = [
    {
      name: "Semantic Layer",
      korean: { ko: "의미 계층", en: "Semantic Layer", id: "Lapisan Semantik" },
      desc: {
        ko: "센서 데이터를 맥락으로 변환합니다. '28도'라는 숫자가 아니라 '아빠가 더운 거실에서 지쳐 있다'라는 의미를 이해합니다.",
        en: "Transforms sensor data into context. Understands not just '28°C' but 'Dad is exhausted in a hot living room.'",
        id: "Mengubah data sensor menjadi konteks. Memahami bukan hanya '28°C' tetapi 'Ayah kelelahan di ruang tamu yang panas.'",
      },
      role: { ko: "세상을 이해한다", en: "Understands the world", id: "Memahami dunia" },
      color: "oklch(0.75 0.15 210)",
    },
    {
      name: "Kinetic Layer",
      korean: { ko: "행동 계층", en: "Kinetic Layer", id: "Lapisan Kinetik" },
      desc: {
        ko: "맥락을 바탕으로 최적의 행동을 결정합니다. 규칙 엔진 + LAM으로 '힐링 모드를 실행하라'는 판단을 내립니다.",
        en: "Determines optimal actions based on context. Rule engine + LAM decides to 'execute Healing Mode.'",
        id: "Menentukan aksi optimal berdasarkan konteks. Mesin aturan + LAM memutuskan untuk 'menjalankan Mode Penyembuhan.'",
      },
      role: { ko: "무엇을 할지 결정한다", en: "Decides what to do", id: "Memutuskan apa yang harus dilakukan" },
      color: "oklch(0.78 0.17 75)",
    },
    {
      name: "Dynamic Layer",
      korean: { ko: "학습 계층", en: "Dynamic Layer", id: "Lapisan Dinamis" },
      desc: {
        ko: "실행 결과를 관찰하고 학습합니다. 시간이 지날수록 가족 각 구성원의 취향을 더 깊이 이해하게 됩니다.",
        en: "Observes results and learns. Over time, it understands each family member's preferences more deeply.",
        id: "Mengamati hasil dan belajar. Seiring waktu, ia memahami preferensi setiap anggota keluarga lebih mendalam.",
      },
      role: { ko: "경험에서 배운다", en: "Learns from experience", id: "Belajar dari pengalaman" },
      color: "oklch(0.70 0.18 150)",
    },
  ];
  const spoDesc: T3 = {
    ko: "AI의 맥락 이해와 자율 판단을 가능하게 합니다",
    en: "Enables AI's context understanding and autonomous decision-making",
    id: "Memungkinkan pemahaman konteks AI dan pengambilan keputusan otonom",
  };

  return (
    <section className="py-24 relative" style={{ background: "oklch(0.14 0.018 260)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <SectionTag label="Ontology Architecture" />
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4" style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}>
            {tx(archTitle, lang)}
            <br />
            <span style={{ color: "oklch(0.78 0.17 75)" }}>3-Layer Architecture</span>
          </h2>
        </FadeIn>

        <div className="grid lg:grid-cols-2 gap-12 mt-12 items-center">
          <FadeIn delay={150}>
            <div className="relative rounded-2xl overflow-hidden">
              <img src={IMG.ontology} alt="Ontology brain" className="w-full h-80 lg:h-[420px] object-cover rounded-2xl" />
              <div className="absolute inset-0 rounded-2xl" style={{ border: "1px solid oklch(0.78 0.17 75 / 0.2)" }} />
            </div>
          </FadeIn>

          <FadeIn delay={300}>
            <div className="space-y-4">
              {layers.map((layer, i) => (
                <button
                  key={layer.name}
                  onClick={() => setActiveLayer(i)}
                  className={`w-full text-left rounded-xl p-6 transition-all duration-300 ${activeLayer === i ? "glass-strong" : "glass opacity-60 hover:opacity-80"}`}
                  style={activeLayer === i ? { borderLeft: `4px solid ${layer.color}` } : {}}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ background: `${layer.color}20`, color: layer.color, fontFamily: "Sora" }}>
                      Layer {i + 1}
                    </span>
                    <h4 className="text-lg font-bold" style={{ color: "oklch(0.92 0.005 80)", fontFamily: "Sora" }}>{layer.name}</h4>
                    <span className="text-sm" style={{ color: "oklch(0.60 0.01 260)" }}>({tx(layer.korean, lang)})</span>
                  </div>
                  <p className="text-sm font-semibold mb-1" style={{ color: layer.color }}>{tx(layer.role, lang)}</p>
                  {activeLayer === i && (
                    <p className="text-sm mt-2 animate-fade-in" style={{ color: "oklch(0.65 0.01 260)" }}>{tx(layer.desc, lang)}</p>
                  )}
                </button>
              ))}

              <div className="mt-6 glass rounded-xl p-5 text-center">
                <p className="text-sm" style={{ color: "oklch(0.60 0.01 260)" }}>
                  Object — Link — Action{lang === "ko" ? "의" : "'s"} <strong style={{ color: "oklch(0.78 0.17 75)" }}>S-P-O {lang === "ko" ? "트리플" : "Triple"}</strong> {lang === "ko" ? "구조가" : lang === "en" ? "structure" : "struktur"}
                </p>
                <p className="text-base font-bold mt-1" style={{ color: "oklch(0.92 0.005 80)", fontFamily: "Sora" }}>
                  {tx(spoDesc, lang)}
                </p>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   HEALING MODE SCENARIO
   ═══════════════════════════════════════════════════════ */
function HealingSection() {
  const { lang } = useLanguage();
  const magicTitle: T3 = { ko: "의 마법", en: " of Magic", id: " Keajaiban" };
  const magicDesc: T3 = {
    ko: "아무 말도 하지 않았지만, WeAID는 알아서 챙겨줍니다",
    en: "Without saying a word, WeAID takes care of everything",
    id: "Tanpa berkata sepatah kata pun, WeAID mengurus segalanya",
  };
  const steps: { time: string; icon: string; title: T3; desc: T3 }[] = [
    { time: "0.0s", icon: "🚪", title: { ko: "귀가 감지", en: "Arrival Detected", id: "Kedatangan Terdeteksi" }, desc: { ko: "현관문 열림, 카메라 인식, 한숨 소리 감지", en: "Front door open, camera recognition, sigh detected", id: "Pintu depan terbuka, pengenalan kamera, desahan terdeteksi" } },
    { time: "0.8s", icon: "📊", title: { ko: "상태 분석", en: "Status Analysis", id: "Analisis Status" }, desc: { ko: "피로도 0.94, 축 처진 자세, 28°C", en: "Fatigue 0.94, slumped posture, 28°C", id: "Kelelahan 0,94, postur terkulai, 28°C" } },
    { time: "1.5s", icon: "🧠", title: { ko: "온톨로지 추론", en: "Ontology Reasoning", id: "Penalaran Ontologi" }, desc: { ko: "Dad + Fatigued + Evening → HealingMode", en: "Dad + Fatigued + Evening → HealingMode", id: "Ayah + Lelah + Malam → HealingMode" } },
    { time: "4.9s", icon: "✨", title: { ko: "자동 실행", en: "Auto Execution", id: "Eksekusi Otomatis" }, desc: { ko: "조명 2700K, 재즈 음악, 에어컨 24°C, 커튼 닫기", en: "Lights 2700K, jazz music, AC 24°C, curtains close", id: "Lampu 2700K, musik jazz, AC 24°C, tirai ditutup" } },
  ];
  const generalAILabel: T3 = { ko: "범용 AI", en: "General AI", id: "AI Umum" };
  const generalAIDesc: T3 = { ko: "\"스트레칭을 해보세요\" 💬", en: "\"Try stretching\" 💬", id: "\"Coba peregangan\" 💬" };
  const generalAISub: T3 = { ko: "텍스트 조언만 제공", en: "Only provides text advice", id: "Hanya memberikan saran teks" };
  const weaidDesc: T3 = { ko: "환경을 직접 바꿔줍니다 ✨", en: "Directly changes the environment ✨", id: "Langsung mengubah lingkungan ✨" };
  const weaidSub: T3 = { ko: "조명 + 음악 + 에어컨 + 커튼 자동 제어", en: "Auto control: lights + music + AC + curtains", id: "Kontrol otomatis: lampu + musik + AC + tirai" };

  return (
    <section className="py-24 relative" style={{ background: "oklch(0.12 0.015 260)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <SectionTag label="Healing Mode" />
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4" style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}>
            <span style={{ color: "oklch(0.78 0.17 75)" }}>4.9{lang === "ko" ? "초" : "s"}</span>{tx(magicTitle, lang)}
          </h2>
          <p className="text-lg mb-12" style={{ color: "oklch(0.65 0.01 260)" }}>{tx(magicDesc, lang)}</p>
        </FadeIn>

        <div className="relative">
          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px" style={{ background: "oklch(0.78 0.17 75 / 0.3)" }} />
          <div className="space-y-8 md:space-y-0">
            {steps.map((step, i) => (
              <FadeIn key={step.time} delay={i * 200}>
                <div className={`md:grid md:grid-cols-2 md:gap-12 md:py-8 ${i % 2 === 0 ? "" : "md:direction-rtl"}`}>
                  <div className={`${i % 2 === 0 ? "md:text-right md:pr-12" : "md:col-start-2 md:pl-12"}`}>
                    <div className="glass-strong rounded-xl p-6">
                      <div className="flex items-center gap-3 mb-3" style={i % 2 !== 0 ? {} : { justifyContent: "flex-end" }}>
                        <span className="text-2xl">{step.icon}</span>
                        <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: "oklch(0.78 0.17 75 / 0.15)", color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>
                          {step.time}
                        </span>
                      </div>
                      <h4 className="text-lg font-bold mb-1" style={{ color: "oklch(0.92 0.005 80)", fontFamily: "Sora" }}>{tx(step.title, lang)}</h4>
                      <p className="text-sm" style={{ color: "oklch(0.60 0.01 260)" }}>{tx(step.desc, lang)}</p>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>

        <FadeIn delay={800}>
          <div className="mt-16 glass-strong rounded-2xl p-8 text-center">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 rounded-xl" style={{ background: "oklch(0.18 0.02 260)" }}>
                <div className="text-sm font-semibold mb-2" style={{ color: "oklch(0.50 0.01 260)" }}>{tx(generalAILabel, lang)}</div>
                <p className="text-base" style={{ color: "oklch(0.60 0.01 260)" }}>{tx(generalAIDesc, lang)}</p>
                <p className="text-xs mt-2" style={{ color: "oklch(0.45 0.01 260)" }}>{tx(generalAISub, lang)}</p>
              </div>
              <div className="p-6 rounded-xl" style={{ background: "oklch(0.78 0.17 75 / 0.08)", border: "1px solid oklch(0.78 0.17 75 / 0.2)" }}>
                <div className="text-sm font-semibold mb-2" style={{ color: "oklch(0.78 0.17 75)" }}>WeAID</div>
                <p className="text-base" style={{ color: "oklch(0.92 0.005 80)" }}>{tx(weaidDesc, lang)}</p>
                <p className="text-xs mt-2" style={{ color: "oklch(0.65 0.01 260)" }}>{tx(weaidSub, lang)}</p>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   4 PERSONAS
   ═══════════════════════════════════════════════════════ */
function PersonasSection() {
  const { lang } = useLanguage();
  const [active, setActive] = useState(0);
  const sectionTitle: T3 = { ko: "가 만드는\n실질적 가치", en: " Creating\nReal Value", id: " Menciptakan\nNilai Nyata" };
  const personas: { icon: string; name: T3; role: T3; scenarios: T3[]; pricing: T3; color: string }[] = [
    {
      icon: "🎩",
      name: { ko: "집사 (Butler)", en: "Butler", id: "Butler" },
      role: { ko: "변호사 + 주치의", en: "Lawyer + Doctor", id: "Pengacara + Dokter" },
      scenarios: [
        { ko: "보험 갱신 알림", en: "Insurance renewal alert", id: "Peringatan perpanjangan asuransi" },
        { ko: "어르신 활동량 감지", en: "Elderly activity monitoring", id: "Pemantauan aktivitas lansia" },
        { ko: "복약 리마인더", en: "Medication reminder", id: "Pengingat obat" },
      ],
      pricing: { ko: "기본 탑재 (무료)", en: "Built-in (Free)", id: "Bawaan (Gratis)" },
      color: "oklch(0.78 0.17 75)",
    },
    {
      icon: "📚",
      name: { ko: "튜터 (Guru)", en: "Tutor (Guru)", id: "Tutor (Guru)" },
      role: { ko: "가정교사 + 심리상담사", en: "Teacher + Counselor", id: "Guru + Konselor" },
      scenarios: [
        { ko: "TV 차단 + 학습모드", en: "TV block + study mode", id: "Blokir TV + mode belajar" },
        { ko: "수학 흥미도 40%↑", en: "Math interest 40%↑", id: "Minat matematika 40%↑" },
        { ko: "정서 케어", en: "Emotional care", id: "Perawatan emosional" },
      ],
      pricing: { ko: "구독 서비스", en: "Subscription", id: "Langganan" },
      color: "oklch(0.75 0.15 210)",
    },
    {
      icon: "💪",
      name: { ko: "트레이너 (Coach)", en: "Trainer (Coach)", id: "Pelatih (Coach)" },
      role: { ko: "개인 피트니스 코치", en: "Personal fitness coach", id: "Pelatih kebugaran pribadi" },
      scenarios: [
        { ko: "걸음수 트래킹", en: "Step tracking", id: "Pelacakan langkah" },
        { ko: "목 통증 완화", en: "Neck pain relief", id: "Pereda nyeri leher" },
        { ko: "BMI 기반 운동 권유", en: "BMI-based exercise", id: "Olahraga berbasis BMI" },
      ],
      pricing: { ko: "구독 서비스", en: "Subscription", id: "Langganan" },
      color: "oklch(0.70 0.18 150)",
    },
    {
      icon: "👨‍🍳",
      name: { ko: "셰프 (Chef)", en: "Chef", id: "Chef" },
      role: { ko: "전속 요리사", en: "Private chef", id: "Chef pribadi" },
      scenarios: [
        { ko: "식재료 재고 감지", en: "Ingredient stock detection", id: "Deteksi stok bahan" },
        { ko: "할랄/라마단 모드", en: "Halal/Ramadan mode", id: "Mode Halal/Ramadan" },
        { ko: "음식물 쓰레기 제로", en: "Zero food waste", id: "Nol limbah makanan" },
      ],
      pricing: { ko: "구독 서비스", en: "Subscription", id: "Langganan" },
      color: "oklch(0.72 0.16 30)",
    },
  ];

  return (
    <section className="py-24 relative" style={{ background: "oklch(0.14 0.018 260)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <SectionTag label="AI Personas" />
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 whitespace-pre-line" style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}>
            <span style={{ color: "oklch(0.78 0.17 75)" }}>{lang === "ko" ? "4대 AI 페르소나" : lang === "en" ? "4 AI Personas" : "4 Persona AI"}</span>{tx(sectionTitle, lang)}
          </h2>
        </FadeIn>

        <div className="grid lg:grid-cols-2 gap-12 mt-12 items-start">
          <FadeIn delay={150}>
            <img src={IMG.personas} alt="4 AI Personas" className="w-full h-80 lg:h-[400px] object-cover rounded-2xl" style={{ border: "1px solid oklch(0.78 0.17 75 / 0.15)" }} />
          </FadeIn>

          <FadeIn delay={300}>
            <div>
              <div className="flex flex-wrap gap-2 mb-6">
                {personas.map((p, i) => (
                  <button
                    key={tx(p.name, lang)}
                    onClick={() => setActive(i)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${active === i ? "scale-105" : "opacity-50 hover:opacity-80"}`}
                    style={active === i ? { background: `${p.color}20`, color: p.color, border: `1px solid ${p.color}40` } : { color: "oklch(0.60 0.01 260)" }}
                  >
                    {p.icon} {tx(p.name, lang)}
                  </button>
                ))}
              </div>

              <div className="glass-strong rounded-xl p-6" style={{ borderLeft: `4px solid ${personas[active].color}` }}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl">{personas[active].icon}</span>
                  <div>
                    <h4 className="text-xl font-bold" style={{ color: "oklch(0.92 0.005 80)", fontFamily: "Sora" }}>{tx(personas[active].name, lang)}</h4>
                    <p className="text-sm" style={{ color: personas[active].color }}>{tx(personas[active].role, lang)}</p>
                  </div>
                </div>

                <div className="space-y-3 mb-4">
                  {personas[active].scenarios.map((s) => (
                    <div key={tx(s, lang)} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: personas[active].color }} />
                      <span className="text-sm" style={{ color: "oklch(0.70 0.01 260)" }}>{tx(s, lang)}</span>
                    </div>
                  ))}
                </div>

                <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold" style={{ background: `${personas[active].color}15`, color: personas[active].color }}>
                  {tx(personas[active].pricing, lang)}
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   TECH & PRODUCT
   ═══════════════════════════════════════════════════════ */
function TechSection() {
  const { lang } = useLanguage();
  const stack: { layer: string; tech: string; role: T3 }[] = [
    { layer: "Data Ingestion", tech: "Apache Kafka (Edge)", role: { ko: "IoT 센서 실시간 스트리밍 (10,000+ events/sec)", en: "Real-time IoT sensor streaming (10,000+ events/sec)", id: "Streaming sensor IoT real-time (10.000+ event/dtk)" } },
    { layer: "Knowledge Store", tech: "Neo4j Embedded", role: { ko: "온톨로지 지식 그래프 저장 및 질의", en: "Ontology knowledge graph storage & query", id: "Penyimpanan & kueri grafik pengetahuan ontologi" } },
    { layer: "Reasoning", tech: "OWL 2 + SPARQL + Rules", role: { ko: "규칙 기반 추론 및 패턴 매칭", en: "Rule-based reasoning & pattern matching", id: "Penalaran berbasis aturan & pencocokan pola" } },
    { layer: "AI Inference", tech: "Quantized LLM + VLA", role: { ko: "자연어 이해, 시각 인식, 행동 생성", en: "NLU, visual recognition, action generation", id: "NLU, pengenalan visual, pembuatan aksi" } },
    { layer: "Action", tech: "Matter / Zigbee / Wi-Fi", role: { ko: "스마트 기기 직접 제어", en: "Direct smart device control", id: "Kontrol langsung perangkat pintar" } },
    { layer: "Feedback", tech: "On-Device Learning", role: { ko: "사용자 반응 관찰 및 온톨로지 업데이트", en: "User reaction observation & ontology update", id: "Observasi reaksi pengguna & pembaruan ontologi" } },
  ];
  const clusterLabel: T3 = { ko: "병렬 클러스터", en: "Parallel Cluster", id: "Kluster Paralel" };
  const offlineLabel: T3 = {
    ko: "완전 오프라인 동작 · 개인정보 외부 전송 제로",
    en: "Fully offline operation · Zero external data transmission",
    id: "Operasi sepenuhnya offline · Nol transmisi data eksternal",
  };
  const pdpLabel: T3 = {
    ko: "인도네시아 PDP Law 자연 준수",
    en: "Natural compliance with Indonesia's PDP Law",
    id: "Kepatuhan alami terhadap UU PDP Indonesia",
  };

  return (
    <section className="py-24 relative" style={{ background: "oklch(0.12 0.015 260)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <SectionTag label="Technology" />
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4" style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}>
            On-Chip <span style={{ color: "oklch(0.78 0.17 75)" }}>Parallel Architecture</span>
          </h2>
        </FadeIn>

        <div className="grid lg:grid-cols-2 gap-12 mt-12 items-center">
          <FadeIn delay={150}>
            <div className="relative">
              <img src={IMG.neuralBox} alt="Neural Box" className="w-full h-80 lg:h-96 object-cover rounded-2xl" />
              <div className="absolute bottom-4 left-4 right-4 glass-strong rounded-xl p-4">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-lg font-bold" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>RPi 5 × 4</div>
                    <div className="text-xs" style={{ color: "oklch(0.60 0.01 260)" }}>{tx(clusterLabel, lang)}</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>13 TOPS</div>
                    <div className="text-xs" style={{ color: "oklch(0.60 0.01 260)" }}>Hailo-8 NPU</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>$530</div>
                    <div className="text-xs" style={{ color: "oklch(0.60 0.01 260)" }}>Unit Price</div>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={300}>
            <div className="space-y-3">
              {stack.map((item, i) => (
                <div key={item.layer} className="glass rounded-xl p-4 flex items-start gap-4">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0" style={{ background: "oklch(0.78 0.17 75 / 0.15)", color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold" style={{ color: "oklch(0.92 0.005 80)", fontFamily: "Sora" }}>{item.layer}</span>
                      <span className="text-xs px-2 py-0.5 rounded" style={{ background: "oklch(0.75 0.15 210 / 0.1)", color: "oklch(0.75 0.15 210)", fontFamily: "JetBrains Mono" }}>
                        {item.tech}
                      </span>
                    </div>
                    <p className="text-xs" style={{ color: "oklch(0.55 0.01 260)" }}>{tx(item.role, lang)}</p>
                  </div>
                </div>
              ))}

              <div className="glass-strong rounded-xl p-4 text-center mt-4">
                <p className="text-sm font-semibold" style={{ color: "oklch(0.78 0.17 75)" }}>{tx(offlineLabel, lang)}</p>
                <p className="text-xs mt-1" style={{ color: "oklch(0.55 0.01 260)" }}>{tx(pdpLabel, lang)}</p>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   COMPETITIVE ADVANTAGE
   ═══════════════════════════════════════════════════════ */
function CompetitiveSection() {
  const { lang } = useLanguage();
  const areaLabel: T3 = { ko: "영역", en: "Area", id: "Area" };
  const features: T3[] = [
    { ko: "위성 연결", en: "Satellite Connectivity", id: "Konektivitas Satelit" },
    { ko: "온디바이스 AI", en: "On-Device AI", id: "AI On-Device" },
    { ko: "오프라인 동작", en: "Offline Operation", id: "Operasi Offline" },
    { ko: "프라이버시", en: "Privacy", id: "Privasi" },
    { ko: "AIaaS 구독", en: "AIaaS Subscription", id: "Langganan AIaaS" },
  ];
  const competitors = [
    { name: "BARDI", values: ["✗", "✗", "✗", "△", "✗"] },
    { name: "Xiaomi", values: ["✗", "△", "✗", "△", "✗"] },
    { name: "Google Home", values: ["✗", "△ Cloud", "✗", "✗", "△"] },
    { name: "WeAID", values: ["✓ Starlink", "✓ sLLM+NPU", "✓ Full", "✓ On-Device", "✓ 4 Personas"], highlight: true },
  ];
  const moatData: { label: T3; value: T3 }[] = [
    { label: { ko: "특허 보유", en: "Patents", id: "Paten" }, value: { ko: "3건", en: "3", id: "3" } },
    { label: { ko: "선점 우위", en: "Head Start", id: "Keunggulan" }, value: { ko: "34개월", en: "34 months", id: "34 bulan" } },
    { label: { ko: "유일한 플레이어", en: "Only Player", id: "Satu-satunya" }, value: { ko: "위성+온디바이스+오프라인", en: "Satellite+On-Device+Offline", id: "Satelit+On-Device+Offline" } },
  ];

  return (
    <section className="py-24 relative" style={{ background: "oklch(0.14 0.018 260)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <SectionTag label="Competitive Edge" />
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-12" style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}>
            {lang === "ko" ? "경쟁사 대비 " : lang === "en" ? "Competitive " : "Keunggulan "}
            <span style={{ color: "oklch(0.78 0.17 75)" }}>{lang === "ko" ? "압도적 우위" : lang === "en" ? "Advantage" : "Kompetitif"}</span>
          </h2>
        </FadeIn>

        <FadeIn delay={200}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="text-left p-4" style={{ color: "oklch(0.60 0.01 260)" }}>{tx(areaLabel, lang)}</th>
                  {competitors.map((c) => (
                    <th key={c.name} className="p-4 text-center" style={{ color: c.highlight ? "oklch(0.78 0.17 75)" : "oklch(0.70 0.01 260)", fontFamily: "Sora", fontWeight: c.highlight ? 700 : 600 }}>
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {features.map((feature, fi) => (
                  <tr key={tx(feature, lang)} className="border-t" style={{ borderColor: "oklch(1 0 0 / 0.06)" }}>
                    <td className="p-4 font-semibold" style={{ color: "oklch(0.80 0.01 80)" }}>{tx(feature, lang)}</td>
                    {competitors.map((c) => (
                      <td key={`${c.name}-${fi}`} className="p-4 text-center" style={{ color: c.highlight ? "oklch(0.78 0.17 75)" : c.values[fi].includes("✗") ? "oklch(0.40 0.01 260)" : "oklch(0.60 0.01 260)", fontWeight: c.highlight ? 600 : 400, background: c.highlight ? "oklch(0.78 0.17 75 / 0.04)" : "transparent" }}>
                        {c.values[fi]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </FadeIn>

        <FadeIn delay={400}>
          <div className="mt-8 flex flex-wrap justify-center gap-6">
            {moatData.map((item) => (
              <div key={tx(item.label, lang)} className="glass rounded-xl px-6 py-4 text-center">
                <div className="text-lg font-bold" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>{tx(item.value, lang)}</div>
                <div className="text-xs mt-1" style={{ color: "oklch(0.55 0.01 260)" }}>{tx(item.label, lang)}</div>
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   REVENUE & FINANCIALS
   ═══════════════════════════════════════════════════════ */
function RevenueSection() {
  const { lang } = useLanguage();
  const jCurve: T3 = { ko: "J-커브 ", en: "J-Curve ", id: "J-Curve " };
  const growthModel: T3 = { ko: "성장 모델", en: "Growth Model", id: "Model Pertumbuhan" };
  const phases: { phase: string; title: T3; desc: T3; icon: string; color: string }[] = [
    { phase: "Phase 1", title: { ko: "하드웨어 판매", en: "Hardware Sales", id: "Penjualan Hardware" }, desc: { ko: "$530/unit — Cash Cow", en: "$530/unit — Cash Cow", id: "$530/unit — Cash Cow" }, icon: "📦", color: "oklch(0.75 0.15 210)" },
    { phase: "Phase 2", title: { ko: "AIaaS 구독", en: "AIaaS Subscription", id: "Langganan AIaaS" }, desc: { ko: "$9.5~$15.5/월 — High Margin", en: "$9.5~$15.5/mo — High Margin", id: "$9,5~$15,5/bln — Margin Tinggi" }, icon: "🔄", color: "oklch(0.78 0.17 75)" },
    { phase: "Phase 3", title: { ko: "B2B 솔루션", en: "B2B Solutions", id: "Solusi B2B" }, desc: { ko: "건설사 빌트인, 텔코 번들링", en: "Builder built-in, telco bundling", id: "Built-in pengembang, bundling telko" }, icon: "🏢", color: "oklch(0.70 0.18 150)" },
  ];
  const fiveYearTitle: T3 = { ko: "5년 재무 전망", en: "5-Year Financial Outlook", id: "Prospek Keuangan 5 Tahun" };
  const projections: { year: string; revenue: string; bar: string; note: T3 }[] = [
    { year: "2026", revenue: "< 100억", bar: "5%", note: { ko: "하드웨어 중심", en: "Hardware-focused", id: "Fokus hardware" } },
    { year: "2027", revenue: "500억", bar: "15%", note: { ko: "하드웨어 + 구독 시작", en: "Hardware + subscription start", id: "Hardware + mulai langganan" } },
    { year: "2028", revenue: "1,500억", bar: "35%", note: { ko: "구독 > 하드웨어 전환", en: "Subscription > hardware shift", id: "Langganan > pergeseran hardware" } },
    { year: "2029", revenue: "3,800억", bar: "65%", note: { ko: "구독 + B2B 확대", en: "Subscription + B2B expansion", id: "Langganan + ekspansi B2B" } },
    { year: "2030", revenue: "6,900억", bar: "100%", note: { ko: "B2B 본격 스케일업", en: "B2B full scale-up", id: "Scale-up penuh B2B" } },
  ];
  const marketSizeLabel: T3 = { ko: "시장 규모", en: "Market Size", id: "Ukuran Pasar" };
  const tamSam = [
    { label: "TAM", value: "$313B", desc: { ko: "글로벌 스마트홈", en: "Global Smart Home", id: "Rumah Pintar Global" } },
    { label: "SAM", value: "$95B", desc: { ko: "스타링크 커버리지", en: "Starlink Coverage", id: "Cakupan Starlink" } },
    { label: "SOM", value: "$285M", desc: { ko: "3년차 목표 (0.3%)", en: "Year 3 target (0.3%)", id: "Target tahun ke-3 (0,3%)" } },
  ];

  return (
    <section className="py-24 relative" style={{ background: "oklch(0.12 0.015 260)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <SectionTag label="Business Model" />
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-12" style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}>
            {tx(jCurve, lang)}<span style={{ color: "oklch(0.78 0.17 75)" }}>{tx(growthModel, lang)}</span>
          </h2>
        </FadeIn>

        <div className="grid lg:grid-cols-2 gap-12">
          <FadeIn delay={150}>
            <div className="space-y-4">
              {phases.map((item) => (
                <div key={item.phase} className="glass-strong rounded-xl p-6" style={{ borderLeft: `4px solid ${item.color}` }}>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{item.icon}</span>
                    <div>
                      <span className="text-xs font-bold" style={{ color: item.color, fontFamily: "Sora" }}>{item.phase}</span>
                      <h4 className="text-lg font-bold" style={{ color: "oklch(0.92 0.005 80)", fontFamily: "Sora" }}>{tx(item.title, lang)}</h4>
                    </div>
                  </div>
                  <p className="text-sm" style={{ color: "oklch(0.60 0.01 260)" }}>{tx(item.desc, lang)}</p>
                </div>
              ))}

              <div className="glass rounded-xl p-6">
                <h4 className="text-sm font-bold mb-3" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>Unit Economics</h4>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "CAC", value: "$200 → $120" },
                    { label: "LTV", value: "$500" },
                    { label: "LTV/CAC", value: "2.5x → 4.0x" },
                    { label: "Payback", value: lang === "ko" ? "13개월" : "13 months" },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="text-xs" style={{ color: "oklch(0.50 0.01 260)" }}>{item.label}</div>
                      <div className="text-base font-bold" style={{ color: "oklch(0.92 0.005 80)", fontFamily: "Sora" }}>{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={300}>
            <div className="glass-strong rounded-2xl p-8">
              <h3 className="text-xl font-bold mb-6" style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}>{tx(fiveYearTitle, lang)}</h3>
              <div className="space-y-4">
                {projections.map((item) => (
                  <div key={item.year}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-bold" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>{item.year}</span>
                      <span className="text-sm font-bold" style={{ color: "oklch(0.92 0.005 80)", fontFamily: "Sora" }}>₩{item.revenue}</span>
                    </div>
                    <div className="h-3 rounded-full" style={{ background: "oklch(0.20 0.025 260)" }}>
                      <div className="h-full rounded-full" style={{ width: item.bar, background: "linear-gradient(90deg, oklch(0.78 0.17 75), oklch(0.75 0.15 210))" }} />
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: "oklch(0.50 0.01 260)" }}>{tx(item.note, lang)}</div>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-6" style={{ borderTop: "1px solid oklch(1 0 0 / 0.08)" }}>
                <h4 className="text-sm font-bold mb-3" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>{tx(marketSizeLabel, lang)}</h4>
                <div className="grid grid-cols-3 gap-3 text-center">
                  {tamSam.map((item) => (
                    <div key={item.label} className="glass rounded-lg p-3">
                      <div className="text-xs font-bold" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>{item.label}</div>
                      <div className="text-lg font-bold" style={{ color: "oklch(0.92 0.005 80)", fontFamily: "Sora" }}>{item.value}</div>
                      <div className="text-xs" style={{ color: "oklch(0.50 0.01 260)" }}>{tx(item.desc, lang)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   INVESTOR CONTACT FORM
   ═══════════════════════════════════════════════════════ */
function InvestorContactForm() {
  const { lang } = useLanguage();
  const [formData, setFormData] = useState({ name: "", company: "", email: "", phone: "", investmentRange: "", message: "" });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      const subject = encodeURIComponent(`[Investment Inquiry] ${formData.company} - ${formData.name}`);
      const body = encodeURIComponent(`Name: ${formData.name}\nCompany: ${formData.company}\nEmail: ${formData.email}\nPhone: ${formData.phone}\nInvestment Range: ${formData.investmentRange}\n\nMessage:\n${formData.message}`);
      window.open(`mailto:happytalkaman@weai.kr?subject=${subject}&body=${body}`, "_self");
    }, 800);
  };

  const labels = {
    submitted: { ko: "문의가 접수되었습니다", en: "Inquiry Submitted", id: "Pertanyaan Terkirim" },
    submittedDesc: { ko: "이메일 클라이언트가 열렸습니다. 메일을 전송해 주시면 빠르게 회신드리겠습니다.", en: "Your email client has opened. Please send the email and we'll reply promptly.", id: "Klien email Anda telah terbuka. Silakan kirim email dan kami akan segera membalas." },
    newInquiry: { ko: "새 문의 작성", en: "New Inquiry", id: "Pertanyaan Baru" },
    contactTitle: { ko: "투자자 ", en: "Investor ", id: "Investor " },
    contactTitleAccent: { ko: "문의하기", en: "Contact", id: "Kontak" },
    contactDesc: { ko: "WEAID Home AI Hub에 관심이 있으시면 아래 양식을 작성해 주세요.", en: "If you're interested in WEAID Home AI Hub, please fill out the form below.", id: "Jika Anda tertarik dengan WEAID Home AI Hub, silakan isi formulir di bawah ini." },
    name: { ko: "이름 *", en: "Name *", id: "Nama *" },
    company: { ko: "회사/기관명 *", en: "Company *", id: "Perusahaan *" },
    email: { ko: "이메일 *", en: "Email *", id: "Email *" },
    phone: { ko: "연락처", en: "Phone", id: "Telepon" },
    investRange: { ko: "관심 투자 규모", en: "Investment Range", id: "Kisaran Investasi" },
    selectPlaceholder: { ko: "선택해 주세요", en: "Please select", id: "Silakan pilih" },
    message: { ko: "문의 내용", en: "Message", id: "Pesan" },
    messagePlaceholder: { ko: "투자 관련 질문이나 미팅 요청 사항을 자유롭게 작성해 주세요.", en: "Feel free to write any investment questions or meeting requests.", id: "Silakan tulis pertanyaan investasi atau permintaan pertemuan." },
    submit: { ko: "문의 보내기", en: "Send Inquiry", id: "Kirim Pertanyaan" },
    submitting: { ko: "전송 중...", en: "Sending...", id: "Mengirim..." },
    directContact: { ko: "또는 직접 연락: ", en: "Or contact directly: ", id: "Atau hubungi langsung: " },
    address: { ko: "주소: 서울 영등포구 양산로 91 리드원센터 601호", en: "Address: Lead One Center #601, 91 Yangsan-ro, Yeongdeungpo-gu, Seoul", id: "Alamat: Lead One Center #601, 91 Yangsan-ro, Yeongdeungpo-gu, Seoul" },
  };

  if (isSubmitted) {
    return (
      <div className="glass-strong rounded-2xl p-8 md:p-10 text-center mt-12">
        <div className="text-5xl mb-4">✉️</div>
        <h3 className="text-2xl font-bold mb-3" style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}>{tx(labels.submitted, lang)}</h3>
        <p className="text-sm mb-4" style={{ color: "oklch(0.65 0.01 260)" }}>{tx(labels.submittedDesc, lang)}</p>
        <p className="text-xs" style={{ color: "oklch(0.50 0.01 260)" }}>
          {tx(labels.directContact, lang)}<a href="mailto:happytalkaman@weai.kr" className="underline" style={{ color: "oklch(0.78 0.17 75)" }}>happytalkaman@weai.kr</a>
        </p>
        <button onClick={() => { setIsSubmitted(false); setFormData({ name: "", company: "", email: "", phone: "", investmentRange: "", message: "" }); }} className="mt-6 px-6 py-2 rounded-lg text-sm font-semibold transition-all hover:scale-105 glass" style={{ color: "oklch(0.78 0.17 75)" }}>
          {tx(labels.newInquiry, lang)}
        </button>
      </div>
    );
  }

  const inputStyle = { background: "oklch(0.16 0.02 260)", border: "1px solid oklch(1 0 0 / 0.08)", color: "oklch(0.90 0.005 80)", fontFamily: "DM Sans" };
  const inputFocusClass = "focus:outline-none focus:ring-2 focus:ring-[oklch(0.78_0.17_75/0.4)] focus:border-[oklch(0.78_0.17_75/0.5)]";
  const labelStyle = { color: "oklch(0.65 0.01 260)", fontFamily: "Sora" };

  return (
    <div className="glass-strong rounded-2xl p-8 md:p-10 mt-12 text-left" id="contact">
      <div className="text-center mb-8">
        <SectionTag label="Contact" />
        <h3 className="text-2xl sm:text-3xl font-bold mb-2" style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}>
          {tx(labels.contactTitle, lang)}<span style={{ color: "oklch(0.78 0.17 75)" }}>{tx(labels.contactTitleAccent, lang)}</span>
        </h3>
        <p className="text-sm" style={{ color: "oklch(0.60 0.01 260)" }}>{tx(labels.contactDesc, lang)}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 max-w-2xl mx-auto">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={labelStyle}>{tx(labels.name, lang)}</label>
            <input type="text" name="name" required value={formData.name} onChange={handleChange} className={`w-full px-4 py-3 rounded-lg text-sm transition-all ${inputFocusClass}`} style={inputStyle} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={labelStyle}>{tx(labels.company, lang)}</label>
            <input type="text" name="company" required value={formData.company} onChange={handleChange} className={`w-full px-4 py-3 rounded-lg text-sm transition-all ${inputFocusClass}`} style={inputStyle} />
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={labelStyle}>{tx(labels.email, lang)}</label>
            <input type="email" name="email" required value={formData.email} onChange={handleChange} className={`w-full px-4 py-3 rounded-lg text-sm transition-all ${inputFocusClass}`} style={inputStyle} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={labelStyle}>{tx(labels.phone, lang)}</label>
            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className={`w-full px-4 py-3 rounded-lg text-sm transition-all ${inputFocusClass}`} style={inputStyle} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5" style={labelStyle}>{tx(labels.investRange, lang)}</label>
          <select name="investmentRange" value={formData.investmentRange} onChange={handleChange} className={`w-full px-4 py-3 rounded-lg text-sm transition-all ${inputFocusClass}`} style={inputStyle}>
            <option value="">{tx(labels.selectPlaceholder, lang)}</option>
            <option value="~10억">~₩10B / ~$7.5M</option>
            <option value="10~50억">₩10~50B / $7.5~37.5M</option>
            <option value="50~100억">₩50~100B / $37.5~75M</option>
            <option value="100억+">₩100B+ / $75M+</option>
            <option value="미정">{lang === "ko" ? "아직 미정" : lang === "en" ? "Not decided yet" : "Belum ditentukan"}</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5" style={labelStyle}>{tx(labels.message, lang)}</label>
          <textarea name="message" value={formData.message} onChange={handleChange} rows={4} placeholder={tx(labels.messagePlaceholder, lang)} className={`w-full px-4 py-3 rounded-lg text-sm transition-all resize-none ${inputFocusClass}`} style={inputStyle} />
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
          <button type="submit" disabled={isSubmitting} className="w-full sm:w-auto px-10 py-3.5 rounded-lg font-semibold text-sm transition-all hover:scale-105 disabled:opacity-50" style={{ background: "oklch(0.78 0.17 75)", color: "oklch(0.12 0.015 260)", fontFamily: "Sora" }}>
            {isSubmitting ? tx(labels.submitting, lang) : tx(labels.submit, lang)}
          </button>
          <p className="text-xs" style={{ color: "oklch(0.45 0.01 260)" }}>
            {tx(labels.directContact, lang)}<a href="mailto:happytalkaman@weai.kr" className="underline" style={{ color: "oklch(0.78 0.17 75)" }}>happytalkaman@weai.kr</a>
          </p>
          <p className="text-xs mt-2" style={{ color: "oklch(0.45 0.01 260)" }}>{tx(labels.address, lang)}</p>
        </div>
      </form>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   CTA / CLOSING
   ═══════════════════════════════════════════════════════ */
function ClosingSection() {
  const { lang } = useLanguage();
  const closingDesc: T3 = { ko: "집을 지휘하고 보호하는 혁신 — WEAID Home AI Hub", en: "Innovation that commands and protects your home — WEAID Home AI Hub", id: "Inovasi yang mengendalikan dan melindungi rumah Anda — WEAID Home AI Hub" };
  const fundLabel: T3 = { ko: "양산", en: "Production", id: "Produksi" };
  const marketingLabel: T3 = { ko: "마케팅", en: "Marketing", id: "Pemasaran" };
  const hrLabel: T3 = { ko: "인력", en: "Talent", id: "Talenta" };
  const corpLabel: T3 = { ko: "법인설립", en: "Incorporation", id: "Pendirian" };
  const targetUsers: T3 = { ko: "2030 목표 사용자", en: "2030 Target Users", id: "Target Pengguna 2030" };
  const annualRev: T3 = { ko: "연매출 목표", en: "Annual Revenue Target", id: "Target Pendapatan Tahunan" };
  const globalExp: T3 = { ko: "글로벌 진출", en: "Global Expansion", id: "Ekspansi Global" };
  const backBtn: T3 = { ko: "온톨로지 가이드 보기", en: "View Ontology Guide", id: "Lihat Panduan Ontologi" };

  return (
    <section className="py-24 relative overflow-hidden" style={{ background: "oklch(0.14 0.018 260)" }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <FadeIn>
          <SectionTag label="Investment" />
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6" style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}>
            Connected anywhere,
            <br />
            <span style={{ color: "oklch(0.78 0.17 75)" }}>Protected always.</span>
          </h2>
          <p className="text-lg mb-12" style={{ color: "oklch(0.65 0.01 260)" }}>{tx(closingDesc, lang)}</p>
        </FadeIn>

        <FadeIn delay={200}>
          <div className="glass-strong rounded-2xl p-8 mb-12">
            <div className="text-sm font-semibold mb-2" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>Series A</div>
            <div className="text-4xl font-bold mb-4" style={{ color: "oklch(0.92 0.005 80)", fontFamily: "Sora" }}>₩150{lang === "ko" ? "억" : "B"}</div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: fundLabel, pct: "40%" },
                { label: marketingLabel, pct: "25%" },
                { label: hrLabel, pct: "20%" },
                { label: corpLabel, pct: "15%" },
              ].map((item) => (
                <div key={tx(item.label, lang)} className="glass rounded-lg p-3">
                  <div className="text-lg font-bold" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>{item.pct}</div>
                  <div className="text-xs" style={{ color: "oklch(0.55 0.01 260)" }}>{tx(item.label, lang)}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-4 text-center">
              {[
                { label: targetUsers, value: lang === "ko" ? "100만" : "1M" },
                { label: annualRev, value: lang === "ko" ? "₩5,000억" : "₩500B" },
                { label: globalExp, value: lang === "ko" ? "50개국" : lang === "en" ? "50 countries" : "50 negara" },
              ].map((item) => (
                <div key={tx(item.label, lang)}>
                  <div className="text-xl font-bold" style={{ color: "oklch(0.92 0.005 80)", fontFamily: "Sora" }}>{item.value}</div>
                  <div className="text-xs" style={{ color: "oklch(0.55 0.01 260)" }}>{tx(item.label, lang)}</div>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={400}>
          <InvestorContactForm />
        </FadeIn>

        <FadeIn delay={500}>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/" className="px-8 py-3.5 rounded-lg font-semibold text-sm transition-all hover:scale-105 glass" style={{ color: "oklch(0.85 0.005 80)", fontFamily: "Sora" }}>
              {tx(backBtn, lang)}
            </Link>
          </div>
        </FadeIn>

        <div className="mt-20 pt-8" style={{ borderTop: "1px solid oklch(1 0 0 / 0.06)" }}>
          <p className="text-xs" style={{ color: "oklch(0.40 0.01 260)" }}>
            © 2026 WeBigAi. All rights reserved. | WEAID Home AI Hub — Living Intelligence Platform
          </p>
          <p className="text-xs mt-1" style={{ color: "oklch(0.35 0.01 260)" }}>
            {lang === "ko" ? "서울 영등포구 양산로 91 리드원센터 601호" : "Lead One Center #601, 91 Yangsan-ro, Yeongdeungpo-gu, Seoul"} | happytalkaman@weai.kr
          </p>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   PLATFORM NAV
   ═══════════════════════════════════════════════════════ */
function PlatformNav() {
  const { lang } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navItems: { id: string; label: T3 }[] = [
    { id: "problem", label: { ko: "문제 정의", en: "Problem", id: "Masalah" } },
    { id: "market", label: { ko: "시장 기회", en: "Market", id: "Pasar" } },
    { id: "solution", label: { ko: "솔루션", en: "Solution", id: "Solusi" } },
    { id: "ontology-arch", label: { ko: "온톨로지", en: "Ontology", id: "Ontologi" } },
    { id: "healing", label: { ko: "Healing Mode", en: "Healing Mode", id: "Healing Mode" } },
    { id: "personas-section", label: { ko: "페르소나", en: "Personas", id: "Persona" } },
    { id: "tech", label: { ko: "기술 스택", en: "Tech Stack", id: "Stack Teknologi" } },
    { id: "competitive", label: { ko: "경쟁 우위", en: "Competitive Edge", id: "Keunggulan" } },
    { id: "revenue", label: { ko: "수익 모델", en: "Revenue", id: "Pendapatan" } },
    { id: "contact", label: { ko: "문의하기", en: "Contact", id: "Kontak" } },
  ];
  const backLabel: T3 = { ko: "온톨로지 가이드", en: "Ontology Guide", id: "Panduan Ontologi" };

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) { el.scrollIntoView({ behavior: "smooth" }); setIsMobileOpen(false); }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? "glass-strong py-3" : "bg-transparent py-5"}`}>
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
        <Link href="/platform" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-[oklch(0.78_0.17_75)] flex items-center justify-center">
            <span className="text-[oklch(0.12_0.015_260)] font-bold text-sm" style={{ fontFamily: "Sora" }}>W</span>
          </div>
          <span className="text-lg font-semibold text-[oklch(0.92_0.005_80)]" style={{ fontFamily: "Sora" }}>
            WeAID <span className="hidden sm:inline text-xs text-[oklch(0.60_0.01_260)]">Platform</span>
          </span>
        </Link>

        <div className="hidden xl:flex items-center gap-1">
          {navItems.map((item) => (
            <button key={item.id} onClick={() => scrollTo(item.id)} className="px-3 py-1.5 text-xs rounded-full transition-all text-[oklch(0.65_0.01_260)] hover:text-[oklch(0.85_0.005_80)]">
              {tx(item.label, lang)}
            </button>
          ))}
          <Link href="/" className="ml-3 px-4 py-1.5 text-xs rounded-full glass text-[oklch(0.78_0.17_75)]">
            {tx(backLabel, lang)}
          </Link>
          <LanguageSwitcher className="ml-2" />
        </div>

        <div className="xl:hidden flex items-center gap-2">
          <LanguageSwitcher />
          <button className="p-2 text-[oklch(0.85_0.005_80)]" onClick={() => setIsMobileOpen(!isMobileOpen)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {isMobileOpen ? <path d="M18 6L6 18M6 6l12 12" /> : <path d="M3 12h18M3 6h18M3 18h18" />}
            </svg>
          </button>
        </div>
      </div>

      {isMobileOpen && (
        <div className="xl:hidden glass-strong mt-2 mx-4 rounded-xl p-4">
          {navItems.map((item) => (
            <button key={item.id} onClick={() => scrollTo(item.id)} className="block w-full text-left px-4 py-2.5 rounded-lg text-sm text-[oklch(0.65_0.01_260)] hover:text-[oklch(0.85_0.005_80)]">
              {tx(item.label, lang)}
            </button>
          ))}
          <Link href="/" className="block w-full text-left px-4 py-2.5 rounded-lg text-sm text-[oklch(0.78_0.17_75)]">
            ← {tx(backLabel, lang)}
          </Link>
        </div>
      )}
    </nav>
  );
}

/* ═══════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════ */
export default function Platform() {
  const { lang } = useLanguage();
  const seoTitle: T3 = { ko: "WEAID Home AI Hub 플랫폼 소개", en: "WEAID Home AI Hub Platform Overview", id: "Ikhtisar Platform WEAID Home AI Hub" };
  const seoDesc: T3 = {
    ko: "WEAID Home AI Hub는 온톨로지 기반 생활지능 플랫폼입니다. 인도네시아 2.8억 인구를 위한 스마트홈 AI 허브, $33.5B 시장 기회, 4.9초 자율 환경 최적화.",
    en: "WEAID Home AI Hub is an ontology-based living intelligence platform. Smart home AI hub for Indonesia's 280M population, $33.5B market opportunity, 4.9s autonomous optimization.",
    id: "WEAID Home AI Hub adalah platform kecerdasan hidup berbasis ontologi. Hub AI rumah pintar untuk 280 juta penduduk Indonesia, peluang pasar $33,5B, optimasi otonom 4,9 detik.",
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEO
        title={tx(seoTitle, lang)}
        description={tx(seoDesc, lang)}
        keywords="WEAID, Home AI Hub, WeBigAi, platform, smart home, ontology, Indonesia, IoT, living intelligence, Series A, investment"
        canonical="https://weaid.ai/platform"
        ogUrl="https://weaid.ai/platform"
        ogType="website"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Product",
          "name": "WEAID Home AI Hub",
          "description": tx(seoDesc, lang),
          "brand": { "@type": "Brand", "name": "WeBigAi" },
          "url": "https://weaid.ai/platform",
        }}
      />
      <PlatformNav />
      <main>
        <PlatformHero />
        <div id="market">
          <ProblemSection />
          <MarketSection />
        </div>
        <div id="solution">
          <SolutionSection />
        </div>
        <div id="ontology-arch">
          <OntologySection />
        </div>
        <div id="healing">
          <HealingSection />
        </div>
        <div id="personas-section">
          <PersonasSection />
        </div>
        <div id="tech">
          <TechSection />
        </div>
        <div id="competitive">
          <CompetitiveSection />
        </div>
        <div id="revenue">
          <RevenueSection />
        </div>
        <ClosingSection />
      </main>
    </div>
  );
}
