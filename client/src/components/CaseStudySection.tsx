import { useEffect, useRef, useState } from "react";
import SectionWrapper from "./SectionWrapper";

/* ═══════════════════════════════════════════════════════
   ISSB 온톨로지 기반 ESG 공시 자동화 — 구축사례
   D3.js 인터랙티브 네트워크 그래프 임베드 + 요약 카드
   ═══════════════════════════════════════════════════════ */

const roadmapStages = [
  {
    stage: "1단계",
    title: "메타데이터 맵핑",
    desc: "이중 중요성 모델링 + 상호운용성 가이드 + 디지털 택소노미 통합",
    color: "oklch(0.78 0.17 75)",
    icon: "🗂️",
  },
  {
    stage: "2단계",
    title: "ESG 지식그래프",
    desc: "가치사슬 데이터 확장 + 산업별 지표(SASB) 결합",
    color: "oklch(0.75 0.15 210)",
    icon: "🔗",
  },
  {
    stage: "3단계",
    title: "지능형 공시엔진",
    desc: "재무-비재무 연계 추론 + 기준별 자동 전환 리포팅",
    color: "oklch(0.70 0.18 140)",
    icon: "⚡",
  },
  {
    stage: "4단계",
    title: "컴플라이언스",
    desc: "의무화 로드맵 대응 + 감사 추적(Audit Trail)",
    color: "oklch(0.72 0.15 25)",
    icon: "🛡️",
  },
];

const effects = [
  {
    title: "지능적 연결",
    subtitle: "Interoperability",
    desc: "서로 다른 기준의 데이터 항목을 자동 분류·매핑하여 중복 작업 제거",
    color: "#CE93D8",
  },
  {
    title: "유연한 대응",
    subtitle: "Agility",
    desc: "규제 변화 시 코드 변경 없이 온톨로지 규칙만 업데이트",
    color: "#CE93D8",
  },
  {
    title: "논리적 일관성",
    subtitle: "Consistency",
    desc: "재무-비재무 데이터 모순 자동 탐지로 보고서 신뢰도 향상",
    color: "#CE93D8",
  },
];

const standards = [
  { name: "ISSB", desc: "국제지속가능성기준위원회", color: "#4FC3F7" },
  { name: "IFRS S1/S2", desc: "지속가능성·기후 공시 기준", color: "#4FC3F7" },
  { name: "GRI", desc: "글로벌보고이니셔티브", color: "#4FC3F7" },
  { name: "KSSB", desc: "한국 ESG 공시 기준 (2028)", color: "#4FC3F7" },
  { name: "SASB", desc: "산업별 특화 지표", color: "#4FC3F7" },
];

export default function CaseStudySection() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isGraphExpanded, setIsGraphExpanded] = useState(false);
  const [activeStage, setActiveStage] = useState(0);

  return (
    <SectionWrapper id="case-study" className="py-24 sm:py-32">
      <div className="max-w-6xl mx-auto px-4">
        {/* Section header */}
        <div className="max-w-3xl mb-16">
          <span
            className="text-sm font-medium tracking-wider uppercase mb-4 block"
            style={{ fontFamily: "JetBrains Mono", color: "oklch(0.78 0.17 75)" }}
          >
            Case Study — ISSB ESG Ontology
          </span>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6"
            style={{ fontFamily: "Sora", color: "oklch(0.95 0.005 80)" }}
          >
            구축사례:
            <br />
            <span style={{ color: "oklch(0.78 0.17 75)" }}>ISSB 온톨로지 기반 ESG 공시 자동화</span>
          </h2>
          <p className="text-lg" style={{ color: "oklch(0.65 0.01 260)" }}>
            WeAID의 온톨로지 기술은 가정 AI에만 국한되지 않습니다.
            ISSB(국제지속가능성기준위원회) 기준에 따른 ESG 공시 자동화 시스템에도
            동일한 온톨로지 아키텍처가 적용되어, 복잡한 규제 환경을 지능적으로 탐색합니다.
          </p>
        </div>

        {/* Interactive D3 Graph */}
        <div className="mb-16">
          <div
            className="rounded-2xl overflow-hidden transition-all duration-500"
            style={{
              border: "1px solid oklch(1 0 0 / 0.08)",
              background: "linear-gradient(135deg, oklch(0.14 0.02 260), oklch(0.12 0.015 260))",
              height: isGraphExpanded ? "80vh" : "500px",
            }}
          >
            <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: "1px solid oklch(1 0 0 / 0.06)" }}>
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full" style={{ background: "#ef5350" }} />
                  <div className="w-3 h-3 rounded-full" style={{ background: "#FFB74D" }} />
                  <div className="w-3 h-3 rounded-full" style={{ background: "#81C784" }} />
                </div>
                <span className="text-xs" style={{ color: "oklch(0.55 0.01 260)", fontFamily: "JetBrains Mono" }}>
                  issb-ontology-graph.html — 인터랙티브 네트워크 그래프
                </span>
              </div>
              <button
                onClick={() => setIsGraphExpanded(!isGraphExpanded)}
                className="text-xs px-3 py-1 rounded-md transition-all hover:scale-105"
                style={{
                  background: "oklch(0.78 0.17 75 / 0.12)",
                  color: "oklch(0.78 0.17 75)",
                  fontFamily: "JetBrains Mono",
                }}
              >
                {isGraphExpanded ? "축소" : "확대"}
              </button>
            </div>
            <iframe
              ref={iframeRef}
              srcDoc={ISSB_GRAPH_HTML}
              className="w-full"
              style={{ height: "calc(100% - 44px)", border: "none" }}
              title="ISSB 온톨로지 네트워크 그래프"
              sandbox="allow-scripts"
            />
          </div>
          <p className="text-xs mt-3 text-center" style={{ color: "oklch(0.45 0.01 260)" }}>
            노드를 드래그하여 구조를 탐색하세요 · 마우스 오버로 상세 정보 확인 · 스크롤로 줌 인/아웃
          </p>
        </div>

        {/* Standards Overview */}
        <div className="mb-16">
          <h3
            className="text-xl font-semibold mb-6"
            style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}
          >
            핵심 기관 및 기준 체계
          </h3>
          <div className="flex flex-wrap gap-3">
            {standards.map((s) => (
              <div
                key={s.name}
                className="px-4 py-3 rounded-xl transition-all hover:scale-[1.02]"
                style={{
                  background: `${s.color}10`,
                  border: `1px solid ${s.color}30`,
                }}
              >
                <span className="text-sm font-semibold block" style={{ color: s.color, fontFamily: "Sora" }}>
                  {s.name}
                </span>
                <span className="text-xs" style={{ color: "oklch(0.55 0.01 260)" }}>
                  {s.desc}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 4-Stage Roadmap */}
        <div className="mb-16">
          <h3
            className="text-xl font-semibold mb-8"
            style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}
          >
            4단계 자동화 로드맵
          </h3>

          {/* Stage tabs */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {roadmapStages.map((s, i) => (
              <button
                key={i}
                onClick={() => setActiveStage(i)}
                className="px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all"
                style={{
                  background: activeStage === i ? `${s.color}` : "oklch(0.16 0.02 260)",
                  color: activeStage === i ? "oklch(0.12 0.015 260)" : "oklch(0.60 0.01 260)",
                  border: `1px solid ${activeStage === i ? s.color : "oklch(1 0 0 / 0.06)"}`,
                  fontFamily: "Sora",
                }}
              >
                {s.stage}
              </button>
            ))}
          </div>

          {/* Active stage detail */}
          <div
            className="p-6 sm:p-8 rounded-2xl transition-all duration-500"
            style={{
              background: "linear-gradient(135deg, oklch(0.16 0.02 260), oklch(0.18 0.025 260))",
              border: `1px solid oklch(1 0 0 / 0.06)`,
            }}
          >
            <div className="flex items-start gap-4">
              <div className="text-3xl">{roadmapStages[activeStage].icon}</div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span
                    className="text-xs font-medium px-2 py-0.5 rounded"
                    style={{
                      background: `${roadmapStages[activeStage].color}20`,
                      color: roadmapStages[activeStage].color,
                      fontFamily: "JetBrains Mono",
                    }}
                  >
                    {roadmapStages[activeStage].stage}
                  </span>
                  <h4
                    className="text-lg font-semibold"
                    style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}
                  >
                    {roadmapStages[activeStage].title}
                  </h4>
                </div>
                <p className="text-sm" style={{ color: "oklch(0.65 0.01 260)" }}>
                  {roadmapStages[activeStage].desc}
                </p>
              </div>
            </div>

            {/* Stage progress bar */}
            <div className="mt-6 flex gap-1">
              {roadmapStages.map((s, i) => (
                <div
                  key={i}
                  className="h-1.5 flex-1 rounded-full transition-all duration-500"
                  style={{
                    background: i <= activeStage ? s.color : "oklch(0.20 0.02 260)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Expected Effects */}
        <div>
          <h3
            className="text-xl font-semibold mb-8"
            style={{ fontFamily: "Sora", color: "oklch(0.92 0.005 80)" }}
          >
            온톨로지 적용 기대효과
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {effects.map((e, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl transition-all duration-500 hover:scale-[1.02]"
                style={{
                  background: "linear-gradient(135deg, oklch(0.16 0.02 260), oklch(0.18 0.025 260))",
                  border: "1px solid oklch(1 0 0 / 0.06)",
                }}
              >
                <h4
                  className="text-base font-semibold mb-1"
                  style={{ fontFamily: "Sora", color: e.color }}
                >
                  {e.title}
                </h4>
                <span
                  className="text-xs block mb-3"
                  style={{ fontFamily: "JetBrains Mono", color: "oklch(0.50 0.01 260)" }}
                >
                  {e.subtitle}
                </span>
                <p className="text-sm" style={{ color: "oklch(0.65 0.01 260)" }}>
                  {e.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom insight */}
        <div className="mt-16 text-center">
          <div
            className="glass rounded-2xl p-8 max-w-3xl mx-auto"
          >
            <p className="text-base mb-3" style={{ color: "oklch(0.65 0.01 260)" }}>
              가정 AI에서 ESG 공시까지 — 하나의 온톨로지 엔진이
            </p>
            <p className="text-lg font-semibold" style={{ color: "oklch(0.78 0.17 75)", fontFamily: "Sora" }}>
              "도메인이 달라도, 데이터의 의미를 이해하고 행동으로 전환하는 원리는 동일합니다."
            </p>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}

/* ═══════════════════════════════════════════════════════
   Embedded ISSB Graph HTML (sanitized for iframe srcDoc)
   ═══════════════════════════════════════════════════════ */
const ISSB_GRAPH_HTML = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>ISSB 온톨로지 네트워크 그래프</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js"><\/script>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    background: #0d1117;
    color: #e0e0e0;
    overflow: hidden;
  }
  #graph-container {
    width: 100vw;
    height: 100vh;
    position: relative;
  }
  svg { display: block; }
  .legend {
    position: absolute;
    bottom: 12px;
    left: 12px;
    background: rgba(15,20,35,0.9);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 10px;
    padding: 12px 14px;
    z-index: 10;
    backdrop-filter: blur(12px);
  }
  .legend-title {
    font-size: 10px;
    font-weight: 600;
    color: #7a8ba8;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 8px;
  }
  .legend-item {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 5px;
    font-size: 11px;
    color: #b0bec5;
  }
  .legend-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .tooltip {
    position: absolute;
    background: rgba(15,20,40,0.95);
    border: 1px solid rgba(100,140,255,0.25);
    border-radius: 8px;
    padding: 10px 12px;
    font-size: 11px;
    line-height: 1.5;
    max-width: 260px;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s;
    z-index: 20;
    backdrop-filter: blur(12px);
    box-shadow: 0 8px 32px rgba(0,0,0,0.4);
  }
  .tooltip .tt-title {
    font-weight: 700;
    font-size: 12px;
    color: #fff;
    margin-bottom: 3px;
  }
  .tooltip .tt-type {
    font-size: 9px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 5px;
  }
  .tooltip .tt-desc {
    color: #9aa8c0;
  }
</style>
</head>
<body>
<div id="graph-container">
  <div class="legend">
    <div class="legend-title">카테고리</div>
    <div class="legend-item"><div class="legend-dot" style="background:#4FC3F7"></div>핵심 기관/기준</div>
    <div class="legend-item"><div class="legend-dot" style="background:#FFB74D"></div>로드맵 단계</div>
    <div class="legend-item"><div class="legend-dot" style="background:#81C784"></div>기술 요소</div>
    <div class="legend-item"><div class="legend-dot" style="background:#CE93D8"></div>기대효과</div>
    <div class="legend-item"><div class="legend-dot" style="background:#ef5350"></div>데이터/지표</div>
  </div>
  <div class="tooltip" id="tooltip"></div>
</div>
<script>
const nodes = [
  { id: "ISSB", group: "standard", label: "ISSB", desc: "국제지속가능성기준위원회 (2021 COP26 설립)", size: 28 },
  { id: "IFRS_S1", group: "standard", label: "IFRS S1", desc: "지속가능성 관련 일반 공시 요구사항 (2023.6)", size: 18 },
  { id: "IFRS_S2", group: "standard", label: "IFRS S2", desc: "기후 관련 공시 요구사항 (2023.6)", size: 18 },
  { id: "GRI", group: "standard", label: "GRI", desc: "글로벌보고이니셔티브 - 임팩트 중요성", size: 16 },
  { id: "SASB", group: "standard", label: "SASB", desc: "산업별 특화 지속가능성 지표 (ISSB 흡수)", size: 14 },
  { id: "KSSB", group: "standard", label: "KSSB", desc: "한국 ESG 공시 기준 (2028 의무화)", size: 14 },
  { id: "IFRS", group: "standard", label: "IFRS 재단", desc: "국제회계기준재단 - ISSB 상위 기구", size: 16 },
  { id: "XBRL", group: "standard", label: "XBRL", desc: "디지털 택소노미 기반 데이터 태깅 구조", size: 12 },
  { id: "S1", group: "stage", label: "1단계\\n메타데이터 맵핑", desc: "이중 중요성 모델링 + 상호운용성 가이드 + 디지털 택소노미 통합", size: 22 },
  { id: "S2", group: "stage", label: "2단계\\nESG 지식그래프", desc: "가치사슬 데이터 확장 + 산업별 지표(SASB) 결합", size: 22 },
  { id: "S3", group: "stage", label: "3단계\\n지능형 공시엔진", desc: "재무-비재무 연계 추론 + 기준별 자동 전환 리포팅", size: 22 },
  { id: "S4", group: "stage", label: "4단계\\n컴플라이언스", desc: "의무화 로드맵 대응 + 감사 추적(Audit Trail)", size: 22 },
  { id: "ONT", group: "tech", label: "온톨로지", desc: "공시 전문가의 지식을 디지털화한 지식 엔진", size: 24 },
  { id: "DM", group: "tech", label: "이중 중요성\\nDouble Materiality", desc: "GRI 임팩트 중요성 + ISSB 재무적 중요성 동시 수용", size: 15 },
  { id: "REASON", group: "tech", label: "추론 엔진\\nReasoning", desc: "재무-비재무 데이터 간 논리적 연결 및 모순 탐지", size: 15 },
  { id: "MVE", group: "tech", label: "다중 뷰 엔진", desc: "동일 데이터 → 투자자용(ISSB) / 이해관계자용(GRI) 자동 변환", size: 14 },
  { id: "AUDIT", group: "tech", label: "감사 추적\\nAudit Trail", desc: "원천 데이터·계산 논리를 온톨로지 경로로 시각화", size: 13 },
  { id: "GOV", group: "tech", label: "거버넌스 체계", desc: "국내 기준(KSSB) 변경을 실시간 반영하는 관리 체계", size: 12 },
  { id: "E1", group: "effect", label: "지능적 연결\\nInteroperability", desc: "서로 다른 기준의 데이터 항목을 자동 분류·매핑 → 중복 작업 제거", size: 16 },
  { id: "E2", group: "effect", label: "유연한 대응\\nAgility", desc: "규제 변화 시 코드 변경 없이 온톨로지 규칙만 업데이트", size: 16 },
  { id: "E3", group: "effect", label: "논리적 일관성\\nConsistency", desc: "재무-비재무 데이터 모순 자동 탐지 → 보고서 신뢰도 향상", size: 16 },
  { id: "GHG", group: "data", label: "온실가스 배출량", desc: "GRI·ISSB 공통 데이터 포인트 (Scope 1,2,3)", size: 12 },
  { id: "SC3", group: "data", label: "Scope 3\\n공급망 데이터", desc: "IFRS S2 요구 가치사슬(Value Chain) 배출량", size: 12 },
  { id: "FCON", group: "data", label: "재무적 연결성", desc: "기후 리스크 → 자산 손상, 충당부채 등 재무제표 영향", size: 12 },
  { id: "IND", group: "data", label: "산업별 지표", desc: "SASB 기반 업종별 특화 ESG 지표", size: 11 },
];
const links = [
  { source: "IFRS", target: "ISSB", label: "산하 기구", strength: 1 },
  { source: "ISSB", target: "IFRS_S1", label: "발표 기준", strength: 0.9 },
  { source: "ISSB", target: "IFRS_S2", label: "발표 기준", strength: 0.9 },
  { source: "ISSB", target: "SASB", label: "흡수 통합", strength: 0.7 },
  { source: "GRI", target: "ISSB", label: "상호운용성", strength: 0.6 },
  { source: "KSSB", target: "ISSB", label: "국내 적용", strength: 0.6 },
  { source: "XBRL", target: "ISSB", label: "디지털 택소노미", strength: 0.5 },
  { source: "ONT", target: "S1", label: "기반 구축", strength: 0.8 },
  { source: "ONT", target: "S2", label: "데이터 레이어", strength: 0.8 },
  { source: "ONT", target: "S3", label: "추론 기반", strength: 0.8 },
  { source: "ONT", target: "S4", label: "검증 체계", strength: 0.8 },
  { source: "S1", target: "DM", label: "모델링", strength: 0.7 },
  { source: "S1", target: "XBRL", label: "택소노미 통합", strength: 0.6 },
  { source: "S1", target: "GRI", label: "맵핑", strength: 0.5 },
  { source: "DM", target: "GRI", label: "임팩트 중요성", strength: 0.5 },
  { source: "DM", target: "ISSB", label: "재무적 중요성", strength: 0.5 },
  { source: "S2", target: "SC3", label: "데이터 확장", strength: 0.7 },
  { source: "S2", target: "IND", label: "지표 결합", strength: 0.6 },
  { source: "S2", target: "GHG", label: "공통 데이터", strength: 0.6 },
  { source: "SASB", target: "IND", label: "기준 제공", strength: 0.6 },
  { source: "IFRS_S2", target: "SC3", label: "요구사항", strength: 0.6 },
  { source: "S3", target: "REASON", label: "핵심 엔진", strength: 0.8 },
  { source: "S3", target: "MVE", label: "리포팅", strength: 0.7 },
  { source: "S3", target: "FCON", label: "연계 산출", strength: 0.6 },
  { source: "REASON", target: "FCON", label: "추론 연결", strength: 0.6 },
  { source: "MVE", target: "GRI", label: "이해관계자 뷰", strength: 0.4 },
  { source: "MVE", target: "ISSB", label: "투자자 뷰", strength: 0.4 },
  { source: "S4", target: "AUDIT", label: "추적 체계", strength: 0.7 },
  { source: "S4", target: "GOV", label: "관리 체계", strength: 0.7 },
  { source: "S4", target: "KSSB", label: "기준 반영", strength: 0.6 },
  { source: "GOV", target: "KSSB", label: "실시간 반영", strength: 0.5 },
  { source: "ONT", target: "E1", label: "핵심 가치", strength: 0.7 },
  { source: "ONT", target: "E2", label: "핵심 가치", strength: 0.7 },
  { source: "ONT", target: "E3", label: "핵심 가치", strength: 0.7 },
  { source: "E1", target: "GHG", label: "자동 매핑 사례", strength: 0.4 },
  { source: "E3", target: "REASON", label: "모순 탐지", strength: 0.5 },
  { source: "S1", target: "S2", label: "→", strength: 0.3 },
  { source: "S2", target: "S3", label: "→", strength: 0.3 },
  { source: "S3", target: "S4", label: "→", strength: 0.3 },
];
const colorMap = { standard: "#4FC3F7", stage: "#FFB74D", tech: "#81C784", effect: "#CE93D8", data: "#ef5350" };
const width = window.innerWidth;
const height = window.innerHeight;
const svg = d3.select("#graph-container").append("svg").attr("width", width).attr("height", height);
const defs = svg.append("defs");
const glowFilter = defs.append("filter").attr("id", "glow");
glowFilter.append("feGaussianBlur").attr("stdDeviation", "3").attr("result", "blur");
const feMerge = glowFilter.append("feMerge");
feMerge.append("feMergeNode").attr("in", "blur");
feMerge.append("feMergeNode").attr("in", "SourceGraphic");
const g = svg.append("g");
const zoom = d3.zoom().scaleExtent([0.3, 4]).on("zoom", (e) => g.attr("transform", e.transform));
svg.call(zoom);
svg.call(zoom.transform, d3.zoomIdentity.translate(width/2, height/2).scale(0.85).translate(-width/2, -height/2));
const simulation = d3.forceSimulation(nodes)
  .force("link", d3.forceLink(links).id(d => d.id).distance(d => 120 / (d.strength || 0.5)).strength(d => d.strength * 0.3))
  .force("charge", d3.forceManyBody().strength(-400))
  .force("center", d3.forceCenter(width / 2, height / 2))
  .force("collision", d3.forceCollide().radius(d => d.size + 15))
  .force("x", d3.forceX(width / 2).strength(0.03))
  .force("y", d3.forceY(height / 2).strength(0.03));
const link = g.append("g").selectAll("line").data(links).join("line")
  .attr("stroke", d => { const sNode = nodes.find(n => n.id === (typeof d.source === 'object' ? d.source.id : d.source)); return colorMap[sNode?.group] || "#555"; })
  .attr("stroke-opacity", 0.18).attr("stroke-width", d => Math.max(1, d.strength * 2.5));
const linkLabel = g.append("g").selectAll("text").data(links).join("text")
  .text(d => d.label).attr("font-size", "8px").attr("fill", "rgba(255,255,255,0.2)").attr("text-anchor", "middle").attr("dy", -3);
const node = g.append("g").selectAll("g").data(nodes).join("g")
  .call(d3.drag().on("start", dragstarted).on("drag", dragged).on("end", dragended));
node.each(function(d) {
  const gradId = "grad-" + d.id;
  const grad = defs.append("radialGradient").attr("id", gradId);
  grad.append("stop").attr("offset", "0%").attr("stop-color", colorMap[d.group]).attr("stop-opacity", 0.9);
  grad.append("stop").attr("offset", "100%").attr("stop-color", colorMap[d.group]).attr("stop-opacity", 0.15);
});
node.append("circle").attr("r", d => d.size + 4).attr("fill", "none").attr("stroke", d => colorMap[d.group]).attr("stroke-opacity", 0.1).attr("stroke-width", 3);
node.append("circle").attr("r", d => d.size).attr("fill", d => "url(#grad-" + d.id + ")").attr("stroke", d => colorMap[d.group]).attr("stroke-width", 1.5).attr("stroke-opacity", 0.6).style("cursor", "pointer").attr("filter", "url(#glow)");
node.each(function(d) {
  const lines = d.label.split('\\n');
  const el = d3.select(this);
  lines.forEach((line, i) => {
    el.append("text").text(line).attr("text-anchor", "middle")
      .attr("dy", lines.length === 1 ? "0.35em" : ((i - (lines.length-1)/2) * 1.15 + 0.35) + "em")
      .attr("font-size", d.size > 20 ? "10px" : "8px").attr("font-weight", d.size > 20 ? "700" : "500")
      .attr("fill", "#fff").attr("pointer-events", "none");
  });
});
const tooltip = d3.select("#tooltip");
node.on("mouseover", function(event, d) {
  const connected = new Set();
  links.forEach(l => {
    const sid = typeof l.source === 'object' ? l.source.id : l.source;
    const tid = typeof l.target === 'object' ? l.target.id : l.target;
    if (sid === d.id) connected.add(tid);
    if (tid === d.id) connected.add(sid);
  });
  connected.add(d.id);
  node.select("circle:nth-child(2)").attr("stroke-opacity", n => connected.has(n.id) ? 0.9 : 0.1);
  node.selectAll("text").attr("fill-opacity", n => connected.has(n.id) ? 1 : 0.15);
  link.attr("stroke-opacity", l => {
    const sid = typeof l.source === 'object' ? l.source.id : l.source;
    const tid = typeof l.target === 'object' ? l.target.id : l.target;
    return (sid === d.id || tid === d.id) ? 0.6 : 0.03;
  });
  linkLabel.attr("fill", l => {
    const sid = typeof l.source === 'object' ? l.source.id : l.source;
    const tid = typeof l.target === 'object' ? l.target.id : l.target;
    return (sid === d.id || tid === d.id) ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.05)";
  });
  const color = colorMap[d.group];
  tooltip.style("opacity", 1)
    .html('<div class="tt-title">' + d.label.replace('\\n',' ') + '</div><div class="tt-type" style="color:' + color + '">' +
      (d.group === 'standard' ? '기준/기관' : d.group === 'stage' ? '로드맵 단계' : d.group === 'tech' ? '기술 요소' : d.group === 'effect' ? '기대효과' : '데이터/지표') +
      '</div><div class="tt-desc">' + d.desc + '</div>');
}).on("mousemove", function(event) {
  tooltip.style("left", (event.pageX + 14) + "px").style("top", (event.pageY - 14) + "px");
}).on("mouseout", function() {
  node.select("circle:nth-child(2)").attr("stroke-opacity", 0.6);
  node.selectAll("text").attr("fill-opacity", 1);
  link.attr("stroke-opacity", 0.18);
  linkLabel.attr("fill", "rgba(255,255,255,0.2)");
  tooltip.style("opacity", 0);
});
simulation.on("tick", () => {
  link.attr("x1", d => d.source.x).attr("y1", d => d.source.y).attr("x2", d => d.target.x).attr("y2", d => d.target.y);
  linkLabel.attr("x", d => (d.source.x + d.target.x) / 2).attr("y", d => (d.source.y + d.target.y) / 2);
  node.attr("transform", d => "translate(" + d.x + "," + d.y + ")");
});
function dragstarted(event, d) { if (!event.active) simulation.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; }
function dragged(event, d) { d.fx = event.x; d.fy = event.y; }
function dragended(event, d) { if (!event.active) simulation.alphaTarget(0); d.fx = null; d.fy = null; }
window.addEventListener("resize", () => {
  const w = window.innerWidth, h = window.innerHeight;
  svg.attr("width", w).attr("height", h);
  simulation.force("center", d3.forceCenter(w/2, h/2));
  simulation.alpha(0.3).restart();
});
<\/script>
</body>
</html>`;
