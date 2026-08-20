import { Link } from "wouter";
import { useLanguage, type Lang } from "@/contexts/LanguageContext";

const texts: Record<string, Record<Lang, string>> = {
  label: { ko: "MASTERCLASS", en: "MASTERCLASS", id: "MASTERCLASS" },
  title: { ko: "온톨로지 기반 바이브 코딩 마스터클래스", en: "Ontology-Based Vibe Coding Masterclass", id: "Masterclass Vibe Coding Berbasis Ontologi" },
  desc: { ko: "3일 만에 온톨로지 아키텍처를 AI 바이브 코딩으로 구현하는 실전 워크숍. 비개발자부터 시니어까지.", en: "A 3-day hands-on workshop implementing ontology architecture with AI vibe coding. From non-devs to seniors.", id: "Workshop praktis 3 hari mengimplementasikan arsitektur ontologi dengan AI vibe coding. Dari non-dev hingga senior." },
  cta: { ko: "수강 신청하기", en: "Enroll Now", id: "Daftar Sekarang" },
  badge: { ko: "Early Bird 할인 중", en: "Early Bird Discount", id: "Diskon Early Bird" },
};

export default function CrossPromoBanner() {
  const { lang } = useLanguage();

  return (
    <section className="py-16 px-4">
      <div className="max-w-5xl mx-auto">
        <div
          className="relative overflow-hidden rounded-2xl p-8 sm:p-12"
          style={{
            background: "linear-gradient(135deg, oklch(0.20 0.04 75), oklch(0.15 0.02 260))",
            border: "1px solid oklch(0.78 0.17 75 / 0.2)",
          }}
        >
          {/* Decorative glow */}
          <div
            className="absolute -top-20 -right-20 w-60 h-60 rounded-full blur-3xl pointer-events-none"
            style={{ background: "oklch(0.78 0.17 75 / 0.08)" }}
          />
          <div
            className="absolute -bottom-20 -left-20 w-40 h-40 rounded-full blur-3xl pointer-events-none"
            style={{ background: "oklch(0.75 0.15 210 / 0.06)" }}
          />

          <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-10">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <span
                  className="text-xs font-medium tracking-wider uppercase px-3 py-1 rounded-full"
                  style={{ background: "oklch(0.78 0.17 75 / 0.12)", color: "oklch(0.78 0.17 75)", fontFamily: "JetBrains Mono" }}
                >
                  {texts.label[lang]}
                </span>
                <span
                  className="text-xs font-medium px-3 py-1 rounded-full animate-pulse"
                  style={{ background: "oklch(0.65 0.2 25 / 0.15)", color: "oklch(0.75 0.18 25)" }}
                >
                  {texts.badge[lang]}
                </span>
              </div>
              <h3
                className="text-xl sm:text-2xl font-bold mb-3"
                style={{ fontFamily: "Sora", color: "oklch(0.95 0.005 80)" }}
              >
                {texts.title[lang]}
              </h3>
              <p className="text-sm leading-relaxed max-w-lg" style={{ color: "oklch(0.65 0.01 260)" }}>
                {texts.desc[lang]}
              </p>
            </div>

            <Link
              href="/education"
              className="flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-all duration-300 hover:scale-105 shrink-0"
              style={{
                background: "oklch(0.78 0.17 75)",
                color: "oklch(0.12 0.015 260)",
                boxShadow: "0 4px 20px oklch(0.78 0.17 75 / 0.3)",
                fontFamily: "Sora",
              }}
            >
              {texts.cta[lang]}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
