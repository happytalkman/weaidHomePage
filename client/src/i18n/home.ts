import { registerTranslations } from "@/contexts/LanguageContext";

registerTranslations({
  /* ─── Navigation ─── */
  "nav.home": { ko: "Home", en: "Home", id: "Beranda" },
  "nav.ontology": { ko: "온톨로지란", en: "Ontology", id: "Ontologi" },
  "nav.mechanism": { ko: "3단계 메커니즘", en: "3-Layer Mechanism", id: "Mekanisme 3 Lapisan" },
  "nav.healing": { ko: "Healing Mode", en: "Healing Mode", id: "Mode Penyembuhan" },
  "nav.comparison": { ko: "AI 비교", en: "AI Comparison", id: "Perbandingan AI" },
  "nav.video": { ko: "영상", en: "Video", id: "Video" },
  "nav.personas": { ko: "4대 페르소나", en: "4 Personas", id: "4 Persona" },
  "nav.techstack": { ko: "기술 스택", en: "Tech Stack", id: "Teknologi" },
  "nav.casestudy": { ko: "구축사례", en: "Case Study", id: "Studi Kasus" },
  "nav.platform": { ko: "플랫폼 소개", en: "Platform", id: "Platform" },
  "nav.education": { ko: "교육과정 소개", en: "Education", id: "Pendidikan" },
  "nav.automation": { ko: "IT 자동화", en: "Automation", id: "Otomasi" },
  "nav.voiceOperator": { ko: "음성 운영", en: "Voice Ops", id: "Operasi Suara" },

  /* ─── Hero Section ─── */
  "hero.badge": { ko: "WeBigAi Ontology × Home AI Hub", en: "WeBigAi Ontology × Home AI Hub", id: "WeBigAi Ontology × Home AI Hub" },
  "hero.title1": { ko: "WeBigAi의 온톨로지가 만드는", en: "WeBigAi Ontology Creates", id: "Ontologi WeBigAi Menciptakan" },
  "hero.title2": { ko: "AI 의사결정의 비밀", en: "The Secret of AI Decision-Making", id: "Rahasia Pengambilan Keputusan AI" },
  "hero.desc": {
    ko: "WeAID Home AI Hub가 온톨로지 기술기반으로 가정에 어떻게 \"알아서 챙겨주는 집사\"가 되는지 생활지능파트너를 체험하세요.",
    en: "Experience how WeAID Home AI Hub becomes a \"butler that takes care of everything\" for your home through ontology technology.",
    id: "Rasakan bagaimana WeAID Home AI Hub menjadi \"butler yang mengurus segalanya\" untuk rumah Anda melalui teknologi ontologi.",
  },
  "hero.stat1.value": { ko: "4.9초", en: "4.9s", id: "4,9 dtk" },
  "hero.stat1.label": { ko: "감지 → 실행", en: "Detect → Act", id: "Deteksi → Aksi" },
  "hero.stat2.value": { ko: "3단계", en: "3 Layers", id: "3 Lapisan" },
  "hero.stat2.label": { ko: "의사결정 루프", en: "Decision Loop", id: "Loop Keputusan" },
  "hero.stat3.value": { ko: "On-Device", en: "On-Device", id: "On-Device" },
  "hero.stat3.label": { ko: "프라이버시 보장", en: "Privacy Guaranteed", id: "Privasi Terjamin" },
  "hero.scroll": { ko: "스크롤하여 탐험하기", en: "Scroll to Explore", id: "Gulir untuk Menjelajahi" },

  /* ─── Ontology Intro ─── */
  "onto.tag": { ko: "Ontology 101", en: "Ontology 101", id: "Ontologi 101" },
  "onto.title1": { ko: "WeBigAi가 만든 온톨로지는", en: "How is WeBigAi's Ontology", id: "Bagaimana Ontologi WeBigAi" },
  "onto.title2": { ko: "무엇이 어떻게 다른가?", en: "Different from Others?", id: "Berbeda dari yang Lain?" },
  "onto.desc": {
    ko: "일반적으로 온톨로지는 \"존재하는 것들의 본질과 관계를 체계적으로 정의하는 학문\"에서 유래했습니다. 위빅AI는 귀납적인 이 철학적 개념을 독자AI 파운데이션 모델에 파인튜닝하여, 방대한 데이터를 하나의 멀티모달 기반 통합된 지식 그래프로 변환해서 제공합니다.",
    en: "Ontology originates from \"the study of systematically defining the essence and relationships of things that exist.\" WeBigAi fine-tunes this inductive philosophical concept into its proprietary AI foundation model, transforming vast data into a unified multimodal knowledge graph.",
    id: "Ontologi berasal dari \"studi tentang mendefinisikan secara sistematis esensi dan hubungan hal-hal yang ada.\" WeBigAi menyempurnakan konsep filosofis induktif ini ke dalam model fondasi AI miliknya, mengubah data besar menjadi grafik pengetahuan multimodal terpadu.",
  },
  "onto.object": { ko: "Object (객체)", en: "Object", id: "Objek" },
  "onto.object.desc": { ko: "사람, 장소, 기기, 센서 등 모든 존재를 디지털 쌍둥이로 정의", en: "Define all entities — people, places, devices, sensors — as digital twins", id: "Mendefinisikan semua entitas — orang, tempat, perangkat, sensor — sebagai kembaran digital" },
  "onto.link": { ko: "Link (관계)", en: "Link (Relationship)", id: "Link (Hubungan)" },
  "onto.link.desc": { ko: "객체 간의 의미 있는 관계를 연결", en: "Connect meaningful relationships between objects", id: "Menghubungkan hubungan bermakna antar objek" },
  "onto.action": { ko: "Action (행동)", en: "Action", id: "Aksi" },
  "onto.action.desc": { ko: "조건 충족 시 자동으로 트리거되는 실행 규칙", en: "Execution rules automatically triggered when conditions are met", id: "Aturan eksekusi yang dipicu otomatis saat kondisi terpenuhi" },
  "onto.insight": {
    ko: "이 3가지(s-p-o:트리플)가 결합되면, AI는 단순히 \"데이터를 검색\"하는 것이 아니라",
    en: "When these 3 elements (s-p-o: triple) combine, AI doesn't just \"search data\" but",
    id: "Ketika 3 elemen ini (s-p-o: triple) digabungkan, AI tidak hanya \"mencari data\" tetapi",
  },
  "onto.insight2": {
    ko: "\"상황을 이해하고, 무엇을 해야 하는지 판단\"할 수 있게 됩니다.",
    en: "\"understands the situation and determines what to do.\"",
    id: "\"memahami situasi dan menentukan apa yang harus dilakukan.\"",
  },

  /* ─── Three Layers ─── */
  "layers.tag": { ko: "Core Mechanism", en: "Core Mechanism", id: "Mekanisme Inti" },
  "layers.title1": { ko: "온톨로지 의사결정", en: "Ontology Decision-Making", id: "Pengambilan Keputusan Ontologi" },
  "layers.title2": { ko: "3단계 메커니즘", en: "3-Layer Mechanism", id: "Mekanisme 3 Lapisan" },

  /* ─── Healing Mode ─── */
  "healing.tag": { ko: "Live Scenario", en: "Live Scenario", id: "Skenario Langsung" },
  "healing.title1": { ko: "Healing Mode", en: "Healing Mode", id: "Mode Penyembuhan" },
  "healing.title2": { ko: "시나리오 워크스루", en: "Scenario Walkthrough", id: "Panduan Skenario" },

  /* ─── Comparison ─── */
  "comp.tag": { ko: "Comparison", en: "Comparison", id: "Perbandingan" },
  "comp.title1": { ko: "범용 AI vs", en: "General AI vs", id: "AI Umum vs" },
  "comp.title2": { ko: "WeAID", en: "WeAID", id: "WeAID" },
  "comp.conclusion1": {
    ko: "범용 AI는 \"질문에 답하는 도구(Tool)\"이고,",
    en: "General AI is a \"tool that answers questions,\"",
    id: "AI umum adalah \"alat yang menjawab pertanyaan,\"",
  },
  "comp.conclusion2": {
    ko: "WeAID는 생활지능 파트너로서 \"가족을 돌보는 집사(Butler)\"입니다.",
    en: "WeAID is a living intelligence partner — a \"butler that cares for your family.\"",
    id: "WeAID adalah mitra kecerdasan hidup — \"butler yang merawat keluarga Anda.\"",
  },

  /* ─── Video ─── */
  "video.tag": { ko: "Video", en: "Video", id: "Video" },
  "video.title1": { ko: "WeAID vs 범용 AI", en: "WeAID vs General AI", id: "WeAID vs AI Umum" },
  "video.title2": { ko: "차이점 영상", en: "Difference Video", id: "Video Perbedaan" },

  /* ─── Personas ─── */
  "persona.tag": { ko: "AI Personas", en: "AI Personas", id: "Persona AI" },
  "persona.title1": { ko: "WeBigAi 온톨로지가 만드는", en: "WeBigAi Ontology Creates", id: "Ontologi WeBigAi Menciptakan" },
  "persona.title2": { ko: "4대 AI 페르소나", en: "4 AI Personas", id: "4 Persona AI" },
  "persona.desc": {
    ko: "같은 온톨로지 엔진에서 4가지 페르소나가 각각의 상황에 따라 집사(변호사/주치의), 튜터(가정교사/심리상담사), 개인 트레이너, 전속 세프로 변신하여 사용자의 명령에 VLA 기반 XAI로서 답변하고 명령을 최우선 수행합니다.",
    en: "From the same ontology engine, 4 personas transform according to each situation — Butler (lawyer/doctor), Tutor (teacher/counselor), Personal Trainer, and Private Chef — responding to user commands as VLA-based XAI and executing commands with top priority.",
    id: "Dari mesin ontologi yang sama, 4 persona bertransformasi sesuai situasi — Butler (pengacara/dokter), Tutor (guru/konselor), Pelatih Pribadi, dan Chef Pribadi — merespons perintah pengguna sebagai XAI berbasis VLA dan menjalankan perintah dengan prioritas utama.",
  },

  /* ─── Tech Stack ─── */
  "tech.tag": { ko: "Architecture", en: "Architecture", id: "Arsitektur" },
  "tech.title1": { ko: "기술 아키텍처", en: "Technical Architecture", id: "Arsitektur Teknis" },
  "tech.title2": { ko: "온디바이스 AI 스택", en: "On-Device AI Stack", id: "Stack AI On-Device" },

  /* ─── Case Study ─── */
  "case.tag": { ko: "Case Study", en: "Case Study", id: "Studi Kasus" },
  "case.title1": { ko: "ISSB 온톨로지 기반", en: "ISSB Ontology-Based", id: "Berbasis Ontologi ISSB" },
  "case.title2": { ko: "ESG 공시 자동화", en: "ESG Disclosure Automation", id: "Otomatisasi Pengungkapan ESG" },

  /* ─── Footer ─── */
  "footer.title1": { ko: "온톨로지가 만드는", en: "Ontology Creates", id: "Ontologi Menciptakan" },
  "footer.title2": { ko: "지능형 생활의 미래", en: "The Future of Intelligent Living", id: "Masa Depan Kehidupan Cerdas" },
  "footer.desc": {
    ko: "WeAID Home AI Hub는 단순한 스마트홈이 아닙니다. 가족을 이해하고, 보호하며, 성장시키는 생활지능 파트너입니다.",
    en: "WeAID Home AI Hub is not just a smart home. It's a living intelligence partner that understands, protects, and grows with your family.",
    id: "WeAID Home AI Hub bukan sekadar rumah pintar. Ini adalah mitra kecerdasan hidup yang memahami, melindungi, dan bertumbuh bersama keluarga Anda.",
  },
  "footer.address": { ko: "중앙대학교 102관 107호 온톨로지연구실", en: "Ontology Lab, Room 107, Building 102, Chung-Ang University", id: "Lab Ontologi, Ruang 107, Gedung 102, Universitas Chung-Ang" },
});
