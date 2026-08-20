/**
 * PageLoadingSkeleton — 페이지 로딩 중 표시되는 스켈레톤 UI
 * React.lazy + Suspense fallback으로 사용
 */
export default function PageLoadingSkeleton() {
  return (
    <div className="min-h-screen bg-[#0A1628] flex items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        {/* 로고 펄스 애니메이션 */}
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/30 to-cyan-500/30 animate-pulse" />
          <div className="absolute inset-0 w-16 h-16 rounded-2xl border border-amber-500/20 animate-ping" style={{ animationDuration: '2s' }} />
        </div>

        {/* 로딩 바 */}
        <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-cyan-400 rounded-full"
            style={{
              animation: 'loadingBar 1.5s ease-in-out infinite',
            }}
          />
        </div>

        {/* 로딩 텍스트 */}
        <p className="text-white/40 text-sm font-mono tracking-wider">Loading...</p>
      </div>

      <style>{`
        @keyframes loadingBar {
          0% { width: 0%; margin-left: 0; }
          50% { width: 60%; margin-left: 20%; }
          100% { width: 0%; margin-left: 100%; }
        }
      `}</style>
    </div>
  );
}
