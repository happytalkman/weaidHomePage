# WeAID Ontology Guide — 디자인 브레인스토밍

## 프로젝트 컨텍스트
팔란티어 온톨로지가 WeAID 홈AI의 의사결정을 돕는 방식을 대화형으로 체험할 수 있는 가이드 웹사이트.
콘텐츠: 온톨로지 3계층 구조, Healing Mode 시나리오, 범용 AI 비교, 4대 페르소나 서비스.

---

<response>
<text>
## Idea 1: "Neural Constellation" — 데이터 노드 시각화 중심

**Design Movement**: Generative Data Art + Information Design (Giorgia Lupi 스타일)
**Core Principles**:
1. 온톨로지의 노드-엣지 관계를 시각적 모티프로 활용
2. 스크롤에 따라 지식 그래프가 확장되는 내러티브
3. 다크 배경 위 발광하는 노드로 "AI의 사고 과정"을 표현
4. 각 섹션이 하나의 "인지 단계"를 체험하게 함

**Color Philosophy**: 딥 네이비(#0A1628)를 캔버스로, 앰버(#F5A623)를 "활성화된 인지"로, 시안(#00D4FF)을 "데이터 흐름"으로 표현. 어둠 속에서 빛나는 뉴런처럼.

**Layout Paradigm**: 풀스크린 세로 스크롤. 각 섹션이 뷰포트 전체를 차지하며, 스크롤 시 노드 그래프가 점진적으로 확장. 좌측에 고정된 미니맵 네비게이션.

**Signature Elements**:
- 점과 선으로 이루어진 동적 지식 그래프 배경
- 섹션 전환 시 노드가 연결되는 애니메이션
- "Healing Mode" 시나리오를 타임라인 형태로 체험

**Interaction Philosophy**: 스크롤이 곧 "AI의 사고 깊이"를 탐험하는 행위. 호버 시 노드가 확장되어 상세 정보 표시.

**Animation**: 부드러운 패럴랙스 스크롤, 노드 연결 시 빛줄기 애니메이션, 섹션 진입 시 fade-in-up.

**Typography**: Space Grotesk (제목, 기하학적 정밀함) + DM Sans (본문, 가독성). 제목 48-64px, 본문 16-18px.
</text>
<probability>0.08</probability>
</response>

<response>
<text>
## Idea 2: "Living Blueprint" — 건축 도면 + 기술 문서 하이브리드

**Design Movement**: Swiss Brutalist Typography + Technical Blueprint Aesthetic
**Core Principles**:
1. 온톨로지 구조를 건축 도면처럼 정밀하게 표현
2. 그리드 라인이 보이는 "설계도" 느낌의 레이아웃
3. 모노스페이스 코드와 다이어그램이 콘텐츠의 핵심
4. "기술 문서를 읽는 듯한" 몰입감 있는 학습 경험

**Color Philosophy**: 오프화이트(#F8F6F0) 배경에 네이비(#1A2332) 텍스트. 앰버(#E8A838)를 "활성 상태"로, 연한 그리드 라인(#E0DDD5)으로 도면 느낌. 기술적 정밀함과 따뜻함의 공존.

**Layout Paradigm**: 좌측 고정 사이드바(목차) + 우측 메인 콘텐츠. 콘텐츠 영역에 그리드 오버레이. 코드 블록과 다이어그램이 인라인으로 배치.

**Signature Elements**:
- 배경에 미세한 그리드 라인 (도면 느낌)
- 코드 블록이 터미널 스타일로 렌더링
- 섹션 번호가 대형 타이포로 표시 (01, 02, 03...)

**Interaction Philosophy**: 사이드바 클릭으로 섹션 이동. 코드 블록 호버 시 하이라이트. 다이어그램 요소 클릭 시 설명 팝오버.

**Animation**: 최소한의 모션. 섹션 전환 시 부드러운 스크롤. 코드 블록 타이핑 효과. 다이어그램 요소 순차 등장.

**Typography**: JetBrains Mono (코드/라벨) + Inter (본문). 섹션 번호는 Playfair Display 120px. 본문 16px, 줄간격 1.8.
</text>
<probability>0.05</probability>
</response>

<response>
<text>
## Idea 3: "Ambient Intelligence" — 몰입형 스토리텔링

**Design Movement**: Cinematic Storytelling + Ambient UI (Apple Vision Pro 영감)
**Core Principles**:
1. "Healing Mode Activated" 시나리오를 영화처럼 체험
2. 각 섹션이 하나의 "장면(Scene)"으로 구성
3. 글래스모피즘과 깊이감 있는 레이어링
4. 어두운 공간에서 따뜻한 빛이 퍼지는 앰비언트 무드

**Color Philosophy**: 차콜 블랙(#111318)에서 미드나잇 블루(#0D1B2A)로 이어지는 그라데이션 배경. 앰버 골드(#F5A623)가 "WeAID의 인지"를 상징. 글래스 패널은 반투명 화이트(rgba(255,255,255,0.06)).

**Layout Paradigm**: 풀스크린 씬 기반. 히어로에서 시작하여 스크롤 다운하면 각 씬이 시네마틱하게 전개. 중앙 정렬 콘텐츠 + 좌우로 부유하는 정보 카드.

**Signature Elements**:
- 글래스모피즘 패널 (backdrop-blur + 미세한 보더)
- 앰버 글로우 효과 (WeAID가 "인지"할 때 빛남)
- 거실 씬을 배경으로 한 인터랙티브 데모

**Interaction Philosophy**: 스크롤이 "시간의 흐름"을 의미. 아빠가 귀가하는 순간부터 힐링 모드가 활성화되기까지의 4.9초를 체험. 각 단계에서 멈추어 상세 설명 확인.

**Animation**: 시네마틱 페이드, 글로우 펄스, 패럴랙스 레이어링, 카운터 애니메이션(4.9초 카운트다운).

**Typography**: Sora (제목, 미래지향적 곡선) + DM Sans (본문). 히어로 타이틀 72px, 섹션 타이틀 40px, 본문 17px.
</text>
<probability>0.07</probability>
</response>

---

## 선택: Idea 3 — "Ambient Intelligence"

WeAID의 핵심 가치인 "알아서 챙겨주는 AI"를 가장 직관적으로 전달할 수 있는 시네마틱 스토리텔링 접근법을 선택합니다. 사용자가 스크롤하면서 "Healing Mode Activated" 시나리오를 영화처럼 체험하고, 그 과정에서 온톨로지의 3단계 의사결정 루프를 자연스럽게 이해하게 됩니다.
