import { useState, useRef, useEffect } from "react";
import { useLanguage, type Lang } from "@/contexts/LanguageContext";
import { Globe } from "lucide-react";

const LANGS: { code: Lang; label: string; flag: string }[] = [
  { code: "ko", label: "한국어", flag: "🇰🇷" },
  { code: "en", label: "English", flag: "🇺🇸" },
  { code: "id", label: "Bahasa", flag: "🇮🇩" },
];

export default function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const current = LANGS.find((l) => l.code === lang) || LANGS[0];

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm transition-colors"
        style={{
          background: "oklch(0.18 0.02 260)",
          color: "oklch(0.78 0.17 75)",
          border: "1px solid oklch(0.25 0.02 260)",
        }}
        aria-label="언어 전환"
      >
        <Globe size={14} />
        <span>{current.flag}</span>
        <span className="hidden sm:inline">{current.label}</span>
        <svg
          className={`w-3 h-3 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-1 rounded-lg overflow-hidden z-50 shadow-xl"
          style={{
            background: "oklch(0.15 0.02 260)",
            border: "1px solid oklch(0.25 0.02 260)",
            minWidth: "140px",
          }}
        >
          {LANGS.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                setLang(l.code);
                setOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2.5 text-sm transition-colors text-left"
              style={{
                color: l.code === lang ? "oklch(0.78 0.17 75)" : "oklch(0.7 0.01 260)",
                background: l.code === lang ? "oklch(0.2 0.03 260)" : "transparent",
              }}
              onMouseEnter={(e) => {
                if (l.code !== lang) e.currentTarget.style.background = "oklch(0.18 0.02 260)";
              }}
              onMouseLeave={(e) => {
                if (l.code !== lang) e.currentTarget.style.background = "transparent";
              }}
            >
              <span>{l.flag}</span>
              <span>{l.label}</span>
              {l.code === lang && (
                <svg className="w-3.5 h-3.5 ml-auto" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
