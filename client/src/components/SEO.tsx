import { Helmet } from "react-helmet-async";
import { useLanguage, type Lang } from "@/contexts/LanguageContext";

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
  ogType?: string;
  twitterCard?: string;
  canonical?: string;
  jsonLd?: Record<string, unknown>;
}

const SITE_NAME = "WeAID — WeBigAi Ontology AI Guide";
const DEFAULT_IMAGE = "https://d2xsxph8kpxj0f.cloudfront.net/102991268/EX8cgwR4unsd9nQ2RzkqJR/hero_bg-6fRTyfjhdWEsNvhnsnBZTA.webp";
const BASE_URL = "https://weaid.ai";

const LOCALE_MAP: Record<Lang, string> = {
  ko: "ko_KR",
  en: "en_US",
  id: "id_ID",
};

const DEFAULT_DESC: Record<Lang, string> = {
  ko: "WeAID Home AI Hub가 온톨로지 기술기반으로 가정에 알아서 챙겨주는 집사가 되는 생활지능파트너를 체험하세요.",
  en: "Experience WeAID Home AI Hub — an ontology-based living intelligence partner that acts as a smart butler for your home.",
  id: "Rasakan WeAID Home AI Hub — partner kecerdasan hidup berbasis ontologi yang bertindak sebagai butler pintar untuk rumah Anda.",
};

export default function SEO({
  title,
  description,
  keywords,
  ogTitle,
  ogDescription,
  ogImage,
  ogUrl,
  ogType = "website",
  twitterCard = "summary_large_image",
  canonical,
  jsonLd,
}: SEOProps) {
  const { lang } = useLanguage();
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  const metaDescription = description || DEFAULT_DESC[lang] || DEFAULT_DESC.ko;
  const metaImage = ogImage || DEFAULT_IMAGE;
  const metaUrl = ogUrl || canonical || BASE_URL;

  return (
    <Helmet>
      {/* Basic Meta */}
      <html lang={lang} />
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="author" content="WeBigAi" />
      <meta name="robots" content="index, follow" />
      {canonical && <link rel="canonical" href={canonical} />}

      {/* Open Graph */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={ogTitle || fullTitle} />
      <meta property="og:description" content={ogDescription || metaDescription} />
      <meta property="og:image" content={metaImage} />
      <meta property="og:url" content={metaUrl} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content={LOCALE_MAP[lang]} />

      {/* Twitter Card */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:title" content={ogTitle || fullTitle} />
      <meta name="twitter:description" content={ogDescription || metaDescription} />
      <meta name="twitter:image" content={metaImage} />

      {/* JSON-LD Structured Data */}
      {jsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      )}
    </Helmet>
  );
}
