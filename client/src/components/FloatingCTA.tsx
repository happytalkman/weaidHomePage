import { useState, useEffect } from "react";
import { useLanguage, type Lang } from "@/contexts/LanguageContext";

const labels: Record<Lang, string> = {
  ko: "수강 신청하기",
  en: "Enroll Now",
  id: "Daftar Sekarang",
};

export default function FloatingCTA() {
  const { lang } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      // Show after scrolling past hero (800px) and hide near footer
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const nearBottom = scrollY + winHeight > docHeight - 300;
      setVisible(scrollY > 800 && !nearBottom);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 lg:hidden">
      <a
        href="#pricing"
        className="flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold shadow-lg transition-all duration-300 hover:scale-105"
        style={{
          background: "oklch(0.78 0.17 75)",
          color: "oklch(0.12 0.015 260)",
          boxShadow: "0 4px 24px oklch(0.78 0.17 75 / 0.4)",
          fontFamily: "Sora",
        }}
      >
        {labels[lang]}
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M3 8h10M9 4l4 4-4 4" />
        </svg>
      </a>
    </div>
  );
}
