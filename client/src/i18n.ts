/**
 * WeAID i18n — Translation registry
 * Supports: Korean (ko), English (en), Indonesian (id)
 */
import { registerTranslations } from "./contexts/LanguageContext";

registerTranslations({
  /* ─── Navigation ─── */
  "nav.home": { ko: "홈", en: "Home", id: "Beranda" },
  "nav.ontology": { ko: "온톨로지", en: "Ontology", id: "Ontologi" },
  "nav.mechanism": { ko: "메커니즘", en: "Mechanism", id: "Mekanisme" },
  "nav.healing": { ko: "힐링 모드", en: "Healing Mode", id: "Mode Penyembuhan" },
  "nav.comparison": { ko: "비교", en: "Comparison", id: "Perbandingan" },
  "nav.video": { ko: "영상", en: "Video", id: "Video" },
  "nav.personas": { ko: "페르소나", en: "Personas", id: "Persona" },
  "nav.techstack": { ko: "기술 스택", en: "Tech Stack", id: "Stack Teknologi" },
  "nav.casestudy": { ko: "사례 연구", en: "Case Study", id: "Studi Kasus" },
  "nav.platform": { ko: "플랫폼", en: "Platform", id: "Platform" },
  "nav.education": { ko: "교육", en: "Education", id: "Pendidikan" },
  "nav.automation": { ko: "IT 자동화", en: "Automation", id: "Otomasi" },
  "nav.voiceOperator": { ko: "음성 운영", en: "Voice Ops", id: "Operasi Suara" },

  /* ─── Hero Section ─── */
  "hero.badge": { ko: "Ontology-Powered Home AI", en: "Ontology-Powered Home AI", id: "Home AI Berbasis Ontologi" },
  "hero.title1": { ko: "알아서 챙겨주는 집,", en: "A Home That Cares,", id: "Rumah yang Peduli," },
  "hero.title2": { ko: "WeAID", en: "WeAID", id: "WeAID" },
  "hero.desc": {
    ko: "WeAID Home AI Hub가 온톨로지 기술 기반으로 가정에 알아서 챙겨주는 집사가 되는 생활지능 파트너를 체험하세요.",
    en: "Experience WeAID Home AI Hub — an ontology-powered living intelligence partner that becomes a butler caring for your home.",
    id: "Rasakan WeAID Home AI Hub — mitra kecerdasan hidup berbasis ontologi yang menjadi butler yang merawat rumah Anda.",
  },
  "hero.stat1.value": { ko: "4.9초", en: "4.9s", id: "4,9 dtk" },
  "hero.stat1.label": { ko: "자율 환경 최적화", en: "Autonomous Optimization", id: "Optimasi Otonom" },
  "hero.stat2.value": { ko: "94%", en: "94%", id: "94%" },
  "hero.stat2.label": { ko: "맥락 이해 정확도", en: "Context Accuracy", id: "Akurasi Konteks" },
  "hero.stat3.value": { ko: "4가지", en: "4 Types", id: "4 Jenis" },
  "hero.stat3.label": { ko: "AI 페르소나", en: "AI Personas", id: "Persona AI" },
  "hero.scroll": { ko: "스크롤하여 탐험하기", en: "Scroll to explore", id: "Gulir untuk menjelajahi" },

  /* ─── Ontology Intro ─── */
  "onto.title1": { ko: "온톨로지란", en: "What is", id: "Apa itu" },
  "onto.title2": { ko: "무엇인가?", en: "Ontology?", id: "Ontologi?" },
  "onto.desc": {
    ko: "온톨로지는 AI가 세상을 이해하는 방식입니다. 데이터를 단순한 숫자가 아닌, 의미 있는 객체와 관계로 구조화합니다.",
    en: "Ontology is how AI understands the world. It structures data not as mere numbers, but as meaningful objects and relationships.",
    id: "Ontologi adalah cara AI memahami dunia. Ia menyusun data bukan sebagai angka belaka, tetapi sebagai objek dan hubungan yang bermakna.",
  },
  "onto.object": { ko: "객체 타입", en: "Object Type", id: "Tipe Objek" },
  "onto.object.desc": {
    ko: "현실 세계의 사물과 사람을 디지털 객체로 정의합니다.",
    en: "Defines real-world things and people as digital objects.",
    id: "Mendefinisikan benda dan orang di dunia nyata sebagai objek digital.",
  },
  "onto.link": { ko: "관계 타입", en: "Link Type", id: "Tipe Tautan" },
  "onto.link.desc": {
    ko: "객체 간의 관계를 정의하여 맥락을 만듭니다.",
    en: "Defines relationships between objects to create context.",
    id: "Mendefinisikan hubungan antar objek untuk menciptakan konteks.",
  },
  "onto.action": { ko: "행동 타입", en: "Action Type", id: "Tipe Aksi" },
  "onto.action.desc": {
    ko: "맥락에 기반한 구체적인 실행 행동을 정의합니다.",
    en: "Defines specific executable actions based on context.",
    id: "Mendefinisikan aksi spesifik yang dapat dieksekusi berdasarkan konteks.",
  },
  "onto.insight": {
    ko: "이 세 가지 요소가 결합되면, AI는 단순한 데이터 처리기가 아니라",
    en: "When these three elements combine, AI becomes not just a data processor, but",
    id: "Ketika ketiga elemen ini digabungkan, AI bukan sekadar pemroses data, tetapi",
  },
  "onto.insight2": {
    ko: "\"세상을 이해하고 행동하는 지능\"이 됩니다.",
    en: "\"an intelligence that understands and acts upon the world.\"",
    id: "\"kecerdasan yang memahami dan bertindak atas dunia.\"",
  },

  /* ─── Personas Section ─── */
  "persona.title1": { ko: "4대 AI 페르소나가", en: "4 AI Personas", id: "4 Persona AI" },
  "persona.title2": { ko: "가족을 돌봅니다", en: "Care for Your Family", id: "Merawat Keluarga Anda" },
  "persona.desc": {
    ko: "WeAID는 가족 구성원 각각에게 최적화된 4가지 AI 페르소나를 제공합니다. 각 페르소나는 온톨로지 기반으로 맥락을 이해하고 자율적으로 행동합니다.",
    en: "WeAID provides 4 AI personas optimized for each family member. Each persona understands context through ontology and acts autonomously.",
    id: "WeAID menyediakan 4 persona AI yang dioptimalkan untuk setiap anggota keluarga. Setiap persona memahami konteks melalui ontologi dan bertindak secara otonom.",
  },
});
