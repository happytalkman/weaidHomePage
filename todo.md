# 즉시 구현 기능 목록

- [x] BackToTop 버튼 컴포넌트 생성
- [x] ScrollProgress 스크롤 진행 표시바 컴포넌트 생성
- [x] FloatingCTA 플로팅 수강 신청 버튼 (Education 전용)
- [x] Navigation 모바일 햄버거 메뉴 최적화
- [x] Home 페이지 하단에 Education 크로스 프로모션 배너 추가
- [x] Education 수강생 후기 도구명 동기화 (Cursor AI → Antigravity / Kiro)
- [x] 소셜 미디어 공유 버튼 (Footer)
- [x] App.tsx에 공통 컴포넌트 통합
- [x] 빌드 테스트
- [x] 체크포인트 저장

# 수강 신청 폼 DB 연동 + 이메일 알림

- [x] enrollments 테이블 DB 스키마 설계
- [x] DB 마이그레이션 실행
- [x] 수강 신청 API 라우트 구현 (POST enrollment)
- [x] notifyOwner로 신청 알림 발송
- [x] 프론트엔드 수강 신청 모달/폼 컴포넌트 구현
- [x] Education 페이지 Pricing 섹션에 신청 폼 연동
- [x] Vitest 테스트 작성
- [x] 빌드 테스트 및 체크포인트 저장

# DAY 3 Paperclip 핵심 기능 콘텐츠 추가

- [x] Education 커리큘럼 DAY 3에 Paperclip 핵심 기능 TOP 7 내용 추가
- [x] 다국어(ko/en/id) 번역 적용
- [x] 빌드 테스트 및 체크포인트 저장

# Paperclip AI 설치 가이드 섹션 추가

- [x] Education 페이지에 Paperclip AI 설치 가이드 섹션 구현
- [x] 단계별 설치 명령어 + 코드 블록 UI
- [x] AidOn 프레임워크 적용 가이드 포함
- [x] 다국어(ko/en/id) 번역 적용
- [x] 빌드 테스트 및 체크포인트 저장

# Education 네비게이션 앵커 링크 추가

- [x] Education 페이지 네비게이션에 '설치 가이드' 앱커 링크 추가
- [x] 빌드 테스트 및 체크포인트 저장

# Paperclip 설치 가이드 진행률 추적 기능

- [x] 단계별 체크박스 완료 상태 관리 (useState)
- [x] 프로그레스 바 UI 구현 (완료 비율 표시)
- [x] 단계 완료 시 시각적 피드백 (체크 아이콘 + 색상 변경)
- [x] localStorage에 진행 상태 저장 (재방문 시 유지)
- [x] 다국어 라벨 적용
- [x] 빌드 테스트 및 체크포인트 저장

# 강의 진행률 공유 기능

- [x] URL 파라미터 기반 진행 상태 인코딩/디코딩
- [x] 공유 링크 복사 버튼 (클립보드 복사)
- [x] 소셜 미디어 공유 (X/LinkedIn/카카오톡)
- [x] 공유 시 진행률 미리보기 카드 UI
- [x] URL에서 진행 상태 복원 기능
- [x] 다국어 라벨 적용
- [x] 빌드 테스트 및 체크포인트 저장

# Paperclip 설치 가이드 트러블슈팅 FAQ

- [x] 단계별 예상 오류 및 해결책 데이터 작성
- [x] FAQ 아코디언 UI 구현 (각 단계 하단)
- [x] 다국어(ko/en/id) 번역 적용
- [x] 빌드 테스트 및 체크포인트 저장

# Education 페이지 코드 스플리팅 및 번들 최적화

- [x] 현재 번들 크기 분석 (before 기록)
- [x] App.tsx에 React.lazy + Suspense 적용 (Home, Platform, Education)
- [x] Vite manualChunks 설정으로 vendor 분리
- [x] 로딩 스켈레톤/스피너 컴포넌트 구현
- [x] 빌드 테스트 및 번들 크기 비교 (after 기록)
- [x] 체크포인트 저장
