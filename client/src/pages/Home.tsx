/**
 * WeAID Ontology AI Guide — Home Page
 * Design: "Ambient Intelligence" — Cinematic Storytelling
 * Colors: Deep Navy (#0A1628) + Amber Gold (#F5A623) + Cyan (#00D4FF)
 * Fonts: Sora (headings) + DM Sans (body) + JetBrains Mono (code)
 */

import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import HeroSection from "@/components/HeroSection";
import OntologyIntro from "@/components/OntologyIntro";
import ThreeLayers from "@/components/ThreeLayers";
import HealingScenario from "@/components/HealingScenario";
import ComparisonSection from "@/components/ComparisonSection";
import VideoSection from "@/components/VideoSection";
import PersonasSection from "@/components/PersonasSection";
import TechStack from "@/components/TechStack";
import CaseStudySection from "@/components/CaseStudySection";
import CrossPromoBanner from "@/components/CrossPromoBanner";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEO
        title="온톨로지 AI 가이드"
        description="WeBigAi의 온톨로지가 만드는 AI 의사결정의 비밀. WeAID Home AI Hub가 온톨로지 기술기반으로 가정에 알아서 챙겨주는 집사가 되는 생활지능파트너를 체험하세요."
        keywords="WeAID, WeBigAi, 온톨로지, AI 의사결정, 스마트홈, Home AI Hub, 생활지능, 4대 페르소나, Healing Mode, 온디바이스 AI"
        canonical="https://weaid.ai"
        ogUrl="https://weaid.ai"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": "WeAID — WeBigAi Ontology AI Guide",
          "url": "https://weaid.ai",
          "description": "WeBigAi의 온톨로지가 만드는 AI 의사결정의 비밀. WeAID Home AI Hub 생활지능파트너.",
          "publisher": {
            "@type": "Organization",
            "name": "WeBigAi",
            "url": "https://weaid.ai"
          }
        }}
      />
      <Navigation />
      <main>
        <HeroSection />
        <OntologyIntro />
        <ThreeLayers />
        <HealingScenario />
        <ComparisonSection />
        <VideoSection />
        <PersonasSection />
        <TechStack />
        <CaseStudySection />
        <CrossPromoBanner />
        <Footer />
      </main>
    </div>
  );
}
