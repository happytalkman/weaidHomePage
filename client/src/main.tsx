import { Component, lazy, ReactNode, Suspense, useLayoutEffect } from "react";
import { trpc } from "@/lib/trpc";
import { UNAUTHED_ERR_MSG } from "@shared/const";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink, TRPCClientError } from "@trpc/client";
import superjson from "superjson";
import { createRoot } from "react-dom/client";
import { getLoginUrl } from "./const";
import "./index.css";

const App = lazy(() => import("./App"));
const queryClient = new QueryClient();

const redirectToLoginIfUnauthorized = (error: unknown) => {
  if (!(error instanceof TRPCClientError)) return;
  if (typeof window === "undefined") return;
  if (error.message !== UNAUTHED_ERR_MSG) return;
  window.location.href = getLoginUrl();
};

queryClient.getQueryCache().subscribe(event => {
  if (event.type === "updated" && event.action.type === "error") {
    const error = event.query.state.error;
    redirectToLoginIfUnauthorized(error);
    console.error("[API Query Error]", error);
  }
});

queryClient.getMutationCache().subscribe(event => {
  if (event.type === "updated" && event.action.type === "error") {
    const error = event.mutation.state.error;
    redirectToLoginIfUnauthorized(error);
    console.error("[API Mutation Error]", error);
  }
});

const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: "/api/trpc",
      transformer: superjson,
      fetch(input, init) {
        return globalThis.fetch(input, {
          ...(init ?? {}),
          credentials: "include",
        });
      },
    }),
  ],
});

class BootstrapErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{minHeight:"100vh",background:"#050d0c",color:"#e8f2ef",display:"flex",alignItems:"center",justifyContent:"center",padding:24,fontFamily:"system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif"}}>
          <div style={{width:"min(720px,100%)",border:"1px solid rgba(248,113,113,.25)",borderRadius:20,padding:24,background:"rgba(255,255,255,.025)"}}>
            <div style={{fontSize:28,fontWeight:800}}>we<span style={{color:"#f87171"}}>Ai</span>d</div>
            <div style={{marginTop:8,fontSize:11,letterSpacing:".24em",color:"#8aa39c"}}>SOVEREIGN IT AUTOMATION</div>
            <h1 style={{marginTop:28,fontSize:20}}>Control Plane 초기화 오류</h1>
            <p style={{color:"#9fb3ad",fontSize:13,lineHeight:1.7}}>화면 엔진은 실행되었지만 Control Plane 모듈을 불러오지 못했습니다.</p>
            <pre style={{marginTop:16,padding:14,overflow:"auto",borderRadius:12,background:"#020605",color:"#fca5a5",fontSize:11,whiteSpace:"pre-wrap"}}>{this.state.error.stack || this.state.error.message}</pre>
            <button onClick={()=>window.location.reload()} style={{marginTop:16,border:0,borderRadius:10,padding:"10px 16px",background:"#f87171",color:"#07100f",fontWeight:800}}>다시 연결</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function BootShell() {
  return (
    <div style={{minHeight:"100vh",background:"#050d0c",color:"#e8f2ef",display:"flex",alignItems:"center",justifyContent:"center",padding:24,fontFamily:"system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif"}}>
      <div style={{width:"min(920px,100%)",textAlign:"center"}}>
        <div style={{fontSize:42,fontWeight:900,letterSpacing:"-.05em"}}>we<span style={{color:"#f87171"}}>Ai</span>d</div>
        <div style={{marginTop:10,fontSize:11,fontWeight:700,letterSpacing:".3em",color:"#8aa39c"}}>SOVEREIGN IT AUTOMATION</div>
        <div style={{margin:"42px auto 0",maxWidth:760,border:"1px solid rgba(255,255,255,.08)",borderRadius:24,padding:28,background:"linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,.015))"}}>
          <div style={{fontSize:10,letterSpacing:".2em",color:"#6ee7b7"}}>WEAID CONTROL PLANE</div>
          <h1 style={{margin:"12px 0 8px",fontSize:26}}>Sovereign IT Operations</h1>
          <p style={{margin:0,color:"#8fa9a2",fontSize:13}}>AI Agent · Ontology · Observability · Policy · Ansible</p>
          <div style={{marginTop:22,height:4,borderRadius:99,background:"linear-gradient(90deg,#f87171,#6ee7b7,#f87171)",backgroundSize:"200% 100%",animation:"weaidPulse 1.4s linear infinite"}} />
        </div>
      </div>
      <style>{`@keyframes weaidPulse{from{background-position:0 0}to{background-position:200% 0}}`}</style>
    </div>
  );
}

// Keep the static HTML fallback for catastrophic JS-load failures, then hand
// off to React only after its first successful commit (including Suspense or
// the error boundary). A layout effect removes the duplicate screen before paint.
function BootFallbackHandoff() {
  useLayoutEffect(() => {
    document.getElementById("weaid-boot-fallback")?.remove();
  }, []);
  return null;
}

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("WeAid root element is missing");

createRoot(rootElement).render(
  <>
    <BootstrapErrorBoundary>
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>
          <Suspense fallback={<BootShell />}>
            <App />
          </Suspense>
        </QueryClientProvider>
      </trpc.Provider>
    </BootstrapErrorBoundary>
    <BootFallbackHandoff />
  </>
);
