import { useState } from "react";
import SEO from "@/components/SEO";
import { trpc } from "@/lib/trpc";
import { Activity, ArchiveRestore, Bot, Boxes, CheckCircle2, Cpu, Database, GitBranch, LockKeyhole, Network, Play, ShieldCheck, Sparkles, Terminal, Workflow, X } from "lucide-react";

const menu=[
["overview","통합 현황",Boxes,"전체 IT 운영 상태와 자동화 흐름"],
["ops","운영관리",Workflow,"반복 업무와 Playbook 실행"],
["performance","성능관리",Activity,"메트릭·임계치·알림"],
["inventory","현황관리",Network,"서버·VM·네트워크 자산 관계"],
["change","변경관리",GitBranch,"승인·실행·검증·Rollback"],
["security","보안관리",ShieldCheck,"정책 실행과 감사 추적"],
["backup","백업관리",ArchiveRestore,"백업·무결성·복구 자동화"],
] as const;

function Topology(){
 const nodes=[["top-4 left-1/2 -translate-x-1/2","현황관리","Inventory",Network],["top-1/2 left-3 -translate-y-1/2","운영관리","Workflow",Workflow],["top-1/2 right-3 -translate-y-1/2","성능관리","Metrics",Activity],["bottom-5 left-1/2 -translate-x-1/2","백업관리","Recovery",ArchiveRestore],["bottom-7 left-16","보안관리","Policy",LockKeyhole],["bottom-7 right-16","변경관리","Approval",GitBranch]] as const;
 return <div className="relative h-[360px] overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_center,rgba(31,78,67,.42),transparent_55%),#07100f]">
 <div className="absolute inset-0 opacity-30" style={{backgroundImage:"linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px)",backgroundSize:"32px 32px"}}/>
 <svg className="absolute inset-0 h-full w-full" viewBox="0 0 800 360"><g stroke="#3b7468" strokeDasharray="5 7"><line x1="400" y1="180" x2="400" y2="42"/><line x1="400" y1="180" x2="55" y2="180"/><line x1="400" y1="180" x2="745" y2="180"/><line x1="400" y1="180" x2="400" y2="330"/><line x1="400" y1="180" x2="135" y2="310"/><line x1="400" y1="180" x2="665" y2="310"/></g><circle cx="400" cy="180" r="82" fill="none" stroke="#e44852" strokeOpacity=".14"/></svg>
 <div className="absolute left-1/2 top-1/2 flex size-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-red-400/60 bg-[#2a1518] shadow-[0_0_55px_rgba(228,72,82,.16)]"><Bot className="mb-1 size-6 text-red-300"/><b className="text-xs">WEAID CORE</b><span className="text-[9px] text-white/40">AI + Policy + Ansible</span></div>
 {nodes.map(([p,t,s,I])=><div key={t} className={`absolute ${p} flex items-center gap-2 rounded-xl border border-emerald-300/20 bg-[#0c211d]/95 px-3 py-2`}><I className="size-4 text-emerald-300"/><span><b className="block text-[10px]">{t}</b><small className="text-[9px] text-white/35">{s}</small></span></div>)}
 </div>
}

export default function AutomationHome(){
 const [active,setActive]=useState("overview"); const [notice,setNotice]=useState<string|null>(null);
 const dashboard=trpc.automation.dashboard.useQuery();
 const currentUser=trpc.auth.me.useQuery();
 const inventory=trpc.automation.inventory.list.useQuery(undefined,{enabled:Boolean(currentUser.data)});
 const ontology=trpc.automation.ontology.snapshot.useQuery(undefined,{enabled:Boolean(currentUser.data)});
 const dryRun=trpc.automation.dryRun.useMutation({onSuccess:(plan)=>toast(`미리보기 생성: ${plan.id} · 실제 실행 안 함`),onError:(error)=>toast(error.message || "미리보기 생성에 실패했습니다.")});
 const metrics=dashboard.data?.metrics;
 const jobs=dashboard.data?.jobs ?? [];
 const toast=(s:string)=>{setNotice(s);setTimeout(()=>setNotice(null),2200)};
 return <div className="min-h-screen bg-[#050d0c] text-white"><SEO title="WeAid — Sovereign IT Automation" description="WeAid Sovereign AI 기반 IT 운영 자동화 Control Plane" keywords="WeAid, Ansible, IT Automation, Sovereign AI, Ontology" canonical="https://weaid.ai"/>
 <div className="flex min-h-screen"><aside className="sticky top-0 hidden h-screen w-64 border-r border-white/10 bg-[#060f0e] px-4 py-6 lg:block"><div className="px-3"><div className="text-2xl font-black">we<span className="text-red-400">Ai</span>d</div><div className="mt-1 text-[9px] font-bold tracking-[.28em] text-white/35">SOVEREIGN IT AUTOMATION</div></div><nav className="mt-8 space-y-1">{menu.map(([k,n,I,d])=><button key={k} onClick={()=>setActive(k)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs ${active===k?"bg-white/[.07] text-white":"text-white/45 hover:bg-white/[.04]"}`}><I className="size-4 text-emerald-300"/>{n}</button>)}</nav><div className="absolute bottom-5 left-4 right-4 rounded-xl border border-white/10 p-3 text-[10px] text-white/35"><div className="mb-2 text-amber-300">● 연결 상태: 미연결</div>Demo UI · Live executor not configured</div></aside>
 <main className="w-full px-4 py-6 sm:px-6 lg:px-9"><div className="mx-auto max-w-[1500px]"><nav className="mb-5 flex gap-2 overflow-x-auto pb-2 lg:hidden">{menu.map(([k,n,I])=><button key={k} onClick={()=>setActive(k)} className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-[11px] ${active===k?"border-emerald-300/30 bg-emerald-300/10 text-white":"border-white/10 bg-white/[.03] text-white/55"}`}><I className="size-3.5"/>{n}</button>)}</nav>
 <header className="flex flex-col justify-between gap-5 lg:flex-row"><div><div className="text-[10px] font-bold tracking-[.28em] text-emerald-300">WEAID / IT OPERATIONS CONTROL PLANE</div><h1 className="mt-2 text-3xl font-black sm:text-5xl">IT 운영을 자동화하는<br/><span className="text-red-300">Sovereign AI</span> Control Plane</h1><p className="mt-4 max-w-3xl text-sm leading-6 text-white/45">eznuto의 운영 자동화 개념을 WeAid의 AI Agent · Ontology · Ansible 구조로 재해석합니다. 폐쇄망에서도 정책, 실행, 검증, 감사, Rollback까지 연결합니다.</p></div><div className="flex gap-2"><button disabled={!currentUser.data || dryRun.isPending} title={!currentUser.data ? "로그인 후 Dry Run 미리보기를 생성할 수 있습니다." : "실제 실행 없이 계획만 생성합니다."} onClick={()=>dryRun.mutate({title:"Firewall policy sync",target:"security-zone-02",playbook:"firewall-policy.yml"})} className="rounded-lg border border-white/10 bg-white/[.04] px-4 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"><Play className="mr-1 inline size-3"/>Dry Run</button><button onClick={()=>toast("자동화 요청 등록 기능은 아직 연결되지 않았습니다. 현재는 화면 시안입니다.")} className="rounded-lg bg-red-500 px-4 py-2 text-xs font-bold">+ Automation</button></div></header>
 {dashboard.isError && <div className="mt-4 rounded-xl border border-red-300/20 bg-red-300/[.06] px-4 py-3 text-xs text-red-100">대시보드 API를 불러오지 못했습니다. 서버 연결 및 인증 설정을 확인해 주세요.</div>}
 <div className="mt-7 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">{[[metrics?.servers ?? 0, "관리 대상 서버"],[`${metrics?.successRate ?? 0}%`, "자동화 성공률"],[metrics?.runningPlaybooks ?? 0, "실행 중 Playbook"],[metrics?.approvals ?? 0, "승인 대기"],[metrics?.criticalAlerts ?? 0, "Critical Alert"],[`${metrics?.auditRetentionDays ?? 0}d`, "Audit 보존"]].map(([v,l],i)=><div key={l} className={`rounded-xl border p-4 ${i===4?"border-red-400/30 bg-red-400/[.06]":"border-white/10 bg-white/[.025]"}`}><div className="text-2xl font-bold">{v}</div><div className="mt-1 text-[11px] text-white/45">{l}</div></div>)}</div>
 <div className="mt-4 grid gap-4 xl:grid-cols-[1.45fr_.85fr]"><section className="rounded-2xl border border-white/10 bg-white/[.025] p-4"><div className="mb-4 flex justify-between"><div><h2 className="text-sm font-bold">WeAid Automation Topology</h2><p className="mt-1 text-[10px] text-white/35">{menu.find(x=>x[0]===active)?.[3]}</p></div><span className="text-[9px] text-amber-300">● DEMO DATA</span></div><Topology/></section>
 <section className="rounded-2xl border border-white/10 bg-white/[.025]"><div className="border-b border-white/10 px-5 py-4"><h2 className="text-sm font-bold">Automation Queue</h2><span className="text-[9px] text-amber-300">샘플 데이터</span></div><div className="space-y-2 p-4">{jobs.map(job=><div key={job.id} className="rounded-xl border border-white/10 p-3"><div className="flex justify-between text-[8px] text-white/45"><span>{job.state}</span><b className="text-emerald-300">{job.progress ? `${job.progress}%` : job.state === "APPROVAL" ? "승인" : job.state === "SUCCESS" ? "PASS" : "SAFE"}</b></div><p className="mt-2 text-xs">{job.title}</p><p className="mt-1 text-[9px] text-white/35">{job.target}</p></div>)}</div></section></div>
 <div className="mt-4 rounded-xl border border-amber-300/20 bg-amber-300/[.06] px-4 py-3 text-[11px] leading-5 text-amber-100/80">현재 대시보드의 서버 수·성공률·작업 목록은 데모 데이터입니다. Dry Run은 미리보기만 생성하며 실제 Ansible 명령을 실행하지 않습니다.</div>
 <div className="mt-4 grid gap-4 xl:grid-cols-2">
 <section className="rounded-2xl border border-white/10 bg-white/[.025]">
  <div className="flex items-center justify-between border-b border-white/10 px-5 py-4"><div><h2 className="text-sm font-bold">Infrastructure Inventory</h2><p className="mt-1 text-[10px] text-white/35">DB-backed asset registry · execution allowlist 아님</p></div><span className="text-[10px] text-emerald-300">{inventory.data?.length ?? "—"} assets</span></div>
  <div className="p-4">
   {!currentUser.data && <p className="text-xs text-white/40">로그인하면 등록된 인프라 자산을 조회할 수 있습니다.</p>}
   {inventory.isLoading && <p className="text-xs text-white/40">Inventory 조회 중...</p>}
   {inventory.isError && <p className="text-xs text-amber-200">Inventory DB 미연결 또는 마이그레이션 미적용. DATABASE_URL 및 DB migration을 확인해 주세요.</p>}
   {inventory.data?.length===0 && <p className="text-xs text-white/40">등록된 자산이 없습니다. 관리자 API로 자산을 등록할 수 있습니다.</p>}
   {Boolean(inventory.data?.length) && <div className="overflow-x-auto"><table className="w-full text-left text-[10px]"><thead className="text-white/35"><tr><th className="pb-2">Asset</th><th className="pb-2">Type / Env</th><th className="pb-2">Zone</th><th className="pb-2">Status</th></tr></thead><tbody>{inventory.data?.slice(0,8).map(asset=><tr key={asset.id} className="border-t border-white/[.06]"><td className="py-2 pr-2"><b>{asset.displayName}</b><div className="text-white/35">{asset.assetKey}</div></td><td className="py-2 pr-2">{asset.assetType}<div className="text-white/35">{asset.environment}</div></td><td className="py-2 pr-2">{asset.networkZone}</td><td className="py-2">{asset.status}</td></tr>)}</tbody></table></div>}
  </div>
 </section>
 <section className="rounded-2xl border border-white/10 bg-white/[.025]">
  <div className="flex items-center justify-between border-b border-white/10 px-5 py-4"><div><h2 className="text-sm font-bold">Ontology Graph Registry</h2><p className="mt-1 text-[10px] text-white/35">TBox concepts · directed S-P-O relations</p></div><span className="text-[10px] text-emerald-300">{ontology.data?.concepts.length ?? "—"} concepts</span></div>
  <div className="p-4">
   {!currentUser.data && <p className="text-xs text-white/40">로그인하면 온톨로지 개념과 관계를 조회할 수 있습니다.</p>}
   {ontology.isLoading && <p className="text-xs text-white/40">Ontology 조회 중...</p>}
   {ontology.isError && <p className="text-xs text-amber-200">Ontology DB 미연결 또는 마이그레이션 미적용. DATABASE_URL 및 DB migration을 확인해 주세요.</p>}
   {ontology.data?.concepts.length===0 && <p className="text-xs text-white/40">등록된 개념이 없습니다. 관리자 API로 TBox 개념을 등록할 수 있습니다.</p>}
   {Boolean(ontology.data?.concepts.length) && <div className="space-y-2">{ontology.data?.concepts.slice(0,6).map(concept=><div key={concept.id} className="flex items-center justify-between rounded-lg border border-white/[.07] px-3 py-2"><div><b className="text-xs">{concept.label}</b><div className="max-w-[230px] truncate text-[9px] text-white/35">{concept.iri}</div></div><span className="rounded bg-emerald-300/10 px-2 py-1 text-[9px] text-emerald-200">{concept.conceptType}</span></div>)}</div>}
   {Boolean(ontology.data?.relations.length) && <div className="mt-3 border-t border-white/[.07] pt-3"><div className="mb-2 text-[9px] font-bold text-white/40">RELATION TRIPLES</div>{ontology.data?.relations.slice(0,5).map(relation=><div key={relation.id} className="mb-1 truncate font-mono text-[9px] text-white/55">{relation.subjectIri.split("/").pop()} —<span className="text-emerald-300"> {relation.predicate} </span>→ {relation.objectIri.split("/").pop()}</div>)}</div>}
  </div>
 </section>
 </div>
 <section className="mt-4 rounded-2xl border border-white/10 bg-white/[.025]"><div className="flex justify-between border-b border-white/10 px-5 py-4"><div className="flex items-center gap-2"><Terminal className="size-4 text-emerald-300"/><h2 className="text-sm font-bold">Execution Console</h2></div><span className="text-[9px] text-amber-300">예시 로그 · 실제 실행 안 함</span></div><div className="p-5"><div className="overflow-auto rounded-xl border border-emerald-300/10 bg-[#030908] p-4 font-mono text-[10px] leading-7 text-emerald-100/60"><span className="text-amber-300">[ILLUSTRATIVE OUTPUT — NOT A LIVE SESSION]</span><br/>request: Firewall policy sync<br/>inventory: <span className="text-amber-300">NOT CONNECTED</span><br/>policy evaluation: <span className="text-amber-300">NOT RUN</span><br/>ansible executor: <span className="text-amber-300">NOT CONFIGURED</span><br/>result: <span className="text-amber-300">PREVIEW ONLY · NO HOST CONTACT</span></div>
 <div className="mt-4 grid gap-2 md:grid-cols-3">{[["AI Agent","자연어 운영 요청을 정책과 실행계획으로 변환",Sparkles],["Ontology","Server · App · Network · Policy 관계를 실행 맥락으로 연결",Database],["Ansible","Playbook 실행·검증·Rollback을 자동화",Cpu]].map(([t,d,I])=><button key={t as string} onClick={()=>toast(`${t} 모듈을 선택했습니다.`)} className="rounded-xl border border-white/10 bg-black/10 p-4 text-left hover:border-emerald-300/20"><I className="size-5 text-emerald-300"/><b className="mt-2 block text-xs">{t as string}</b><p className="mt-1 text-[10px] text-white/35">{d as string}</p></button>)}</div></div></section>
 <footer className="flex justify-between py-8 text-[9px] text-white/25"><span>WEAID · SOVEREIGN IT AUTOMATION</span><span>Private Network · Policy · Audit · Rollback</span></footer>
 </div></main></div>{notice&&<div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-red-300/20 bg-[#231113] px-4 py-3 text-xs font-bold"><CheckCircle2 className="size-4 text-emerald-300"/>{notice}<button onClick={()=>setNotice(null)}><X className="size-3 text-white/40"/></button></div>}</div>
}