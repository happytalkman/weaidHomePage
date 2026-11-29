import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY,
  type SimulationLinkDatum, type SimulationNodeDatum,
} from "d3-force";
import { trpc } from "@/lib/trpc";
import OntologyScene3D from "@/components/OntologyScene3D";
import { Search, Network, Layers3, BrainCircuit, Workflow, Box, Info } from "lucide-react";

type Layer = "SEMANTIC" | "KINETIC" | "DYNAMIC";
type GraphNode = SimulationNodeDatum & {
  id: string; label: string; layer: Layer; kind: string; detail: string;
  iri?: string; assetKey?: string; x?: number; y?: number;
};
type GraphLink = SimulationLinkDatum<GraphNode> & {
  sourceId: string; targetId: string; predicate: string; layer: Layer;
};
type ContextResult = {
  question: string;
  questionIntent: string;
  parsedSPO: {
    subject:string; predicate:string; object:string;
    candidates:{subjects:string[];predicates:string[];objects:string[]};
  };
  matchedTerms: string[];
  matchedConceptCount: number;
  nodes: Array<{id:string;label:string;layer:Layer;kind:string;detail:string;iri?:string;assetKey?:string}>;
  triples: Array<{subject:string;predicate:string;object:string;layer:Layer;sourceId:string;targetId:string}>;
  layers: {
    semantic:{concepts:number;relations:number;description:string};
    kinetic:{assets:number;links:number;description:string};
    dynamic:{policies:number;jobs:number;description:string};
  };
  explanation: string;
  competencyQuestions: string[];
  inferredTriples: Array<{subject:string;predicate:string;object:string;layer:Layer;sourceId:string;targetId:string;inferred:boolean;rule:string}>;
  inference: {enabled:boolean;rules:string[];maxDepth:number};
};

const layerMeta: Record<Layer,{label:string;color:string;description:string;icon:typeof BrainCircuit}> = {
  SEMANTIC:{label:"Semantic",color:"#60a5fa",description:"개념·타입·규칙·업무 의미",icon:BrainCircuit},
  KINETIC:{label:"Kinetic",color:"#34d399",description:"실제 자산·인스턴스·운영 상태",icon:Network},
  DYNAMIC:{label:"Dynamic",color:"#fbbf24",description:"정책·Action·승인·작업 상태",icon:Workflow},
};

export default function OntologyExplorer() {
  const [draft,setDraft]=useState("운영 애플리케이션과 서버의 의존 관계 및 관련 정책을 보여 주세요");
  const [question,setQuestion]=useState("");
  const [selected,setSelected]=useState<string|null>(null);
  const [selectedTriple,setSelectedTriple]=useState<ContextResult["triples"][number]|null>(null);
  const [viewMode,setViewMode]=useState<"2D"|"3D">("2D");
  const handleNodeSelect=useCallback((id:string)=>{setSelected(id);setSelectedTriple(null);},[]);
  const handleTripleSelect=useCallback((triple:ContextResult["triples"][number])=>{setSelected(null);setSelectedTriple(triple);},[]);
  const [visible,setVisible]=useState<Record<Layer,boolean>>({SEMANTIC:true,KINETIC:true,DYNAMIC:true});
  const query=trpc.automation.ontology.contextQuery.useQuery({question},{enabled:question.length>1,staleTime:15000});
  const result=query.data as ContextResult|undefined;
  const nodes=useMemo(()=>result?.nodes.filter(n=>visible[n.layer])??[],[result,visible]);
  const triples=useMemo(()=>{if(!result)return [];const all=[...result.triples,...result.inferredTriples];return all.filter(t=>visible[t.layer]&&nodes.some(n=>n.id===t.sourceId)&&nodes.some(n=>n.id===t.targetId));},[result,visible,nodes]);
  const [positions,setPositions]=useState<Record<string,{x:number;y:number}>>({});
  const nodeById=useMemo(()=>new Map(nodes.map(n=>[n.id,n])),[nodes]);
  const selectedNode=selected?nodeById.get(selected):undefined;

  useEffect(()=>{
    if(!nodes.length){setPositions({});return;}
    const width=1000,height=540;
    const xByLayer:Record<Layer,number>={SEMANTIC:190,KINETIC:500,DYNAMIC:810};
    const simNodes:GraphNode[]=nodes.map((node,index)=>({...node,x:xByLayer[node.layer]+(index%3-1)*24,y:100+(index*67)%330}));
    const ids=new Set(simNodes.map(n=>n.id));
    const simLinks:GraphLink[]=triples.filter(t=>ids.has(t.sourceId)&&ids.has(t.targetId)).map(t=>({source:t.sourceId,target:t.targetId,sourceId:t.sourceId,targetId:t.targetId,predicate:t.predicate,layer:t.layer}));
    const simulation=forceSimulation<GraphNode>(simNodes)
      .force("link",forceLink<GraphNode,GraphLink>(simLinks).id(d=>d.id).distance(150).strength(.42))
      .force("charge",forceManyBody<GraphNode>().strength(-210))
      .force("x",forceX<GraphNode>(d=>xByLayer[d.layer]).strength(.16))
      .force("y",forceY<GraphNode>(height/2).strength(.035))
      .force("collide",forceCollide<GraphNode>(42))
      .on("tick",()=>{
        const next:Record<string,{x:number;y:number}>={};
        for(const node of simNodes) next[node.id]={x:Math.max(55,Math.min(width-55,node.x??width/2)),y:Math.max(55,Math.min(height-55,node.y??height/2))};
        setPositions(next);
      });
    return ()=>{simulation.stop();};
  },[nodes,triples]);

  const submit=(event:FormEvent)=>{event.preventDefault();setSelected(null);setSelectedTriple(null);setQuestion(draft.trim());};
  const display=(id:string)=>positions[id]??{x:500,y:270};
  const toggle=(layer:Layer)=>setVisible(prev=>({...prev,[layer]:!prev[layer]}));

  return <section className="mt-5 overflow-hidden rounded-2xl border border-cyan-300/15 bg-[#071211]">
    <div className="border-b border-white/10 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><div className="flex items-center gap-2 text-cyan-200"><Layers3 className="size-4"/><span className="text-[10px] font-bold tracking-[.22em]">WEAID · ONTOLOGY CONTEXT ENGINE</span></div><h2 className="mt-2 text-lg font-bold">자연어 → S-P-O → 3계층 지식그래프</h2><p className="mt-1 text-xs text-white/40">Semantic 의미 · Kinetic 운영 인스턴스 · Dynamic 정책과 Action 맥락을 연결합니다.</p></div>
        <span className="rounded-full border border-cyan-300/20 px-3 py-1 text-[9px] text-cyan-100/70">AUTHENTICATED CONTEXT</span>
      </div>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-white/30"/><input value={draft} onChange={e=>setDraft(e.target.value)} maxLength={500} placeholder="예: 결제 서비스가 의존하는 서버와 관련 정책은 무엇인가요?" className="w-full rounded-xl border border-white/10 bg-black/30 py-3 pl-10 pr-3 text-xs text-white outline-none focus:border-cyan-300/40"/></div>
        <button disabled={query.isFetching||draft.trim().length<2} className="rounded-xl bg-cyan-300/15 px-5 py-3 text-xs font-bold text-cyan-100 disabled:opacity-40">{query.isFetching?"맥락 분석 중...":"질의 분석"}</button>
      </form>
      <div className="mt-2 flex flex-wrap gap-2">{["서버와 애플리케이션의 의존 관계","운영 환경의 정책과 승인 작업","백업 작업이 영향을 주는 자산"].map(example=><button key={example} onClick={()=>setDraft(example)} className="rounded-full border border-white/[.08] px-2.5 py-1 text-[9px] text-white/45 hover:border-cyan-300/30 hover:text-cyan-100">{example}</button>)}</div>
    </div>
    <div className="grid gap-3 p-4 md:grid-cols-3">
      {(Object.keys(layerMeta) as Layer[]).map(layer=>{const meta=layerMeta[layer],Icon=meta.icon;const counts=result?.layers[layer.toLowerCase() as "semantic"|"kinetic"|"dynamic"] as Partial<Record<"concepts"|"relations"|"assets"|"links"|"policies"|"jobs",number>>|undefined;return <button key={layer} onClick={()=>toggle(layer)} className={`rounded-xl border p-3 text-left transition ${visible[layer]?"border-white/15 bg-white/[.04]":"border-white/[.05] bg-black/20 opacity-45"}`}><div className="flex items-center justify-between"><span className="flex items-center gap-2 text-xs font-bold"><Icon className="size-4" style={{color:meta.color}}/>{meta.label}</span><span className="text-[9px] text-white/40">{visible[layer]?"표시 중":"숨김"}</span></div><p className="mt-1 text-[9px] text-white/35">{meta.description}</p><div className="mt-2 text-[10px] text-white/65">{layer==="SEMANTIC"?`${counts?.concepts??0} Concepts · ${counts?.relations??0} Relations`:layer==="KINETIC"?`${counts?.assets??0} Assets · ${counts?.links??0} Links`:`${counts?.policies??0} Policies · ${counts?.jobs??0} Jobs`}</div></button>})}
    </div>
    {query.isError&&<div className="mx-4 mb-3 rounded-lg border border-amber-300/20 bg-amber-300/[.05] p-3 text-xs text-amber-100">온톨로지 조회 실패: DB 연결 및 마이그레이션을 확인해 주세요.</div>}
    {result&&<div className="px-4 pb-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div className="text-[10px] text-white/50">질의 의도: <b className="text-cyan-100">{result.questionIntent}</b> · 추출 용어: {result.matchedTerms.join(", ")||"없음"}</div><div className="text-[9px] text-white/35">{nodes.length} Nodes · {triples.length} S-P-O</div></div>
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#040b0a]">
        <div className="flex justify-end gap-2 border-b border-white/[.07] px-3 py-2"><button onClick={()=>setViewMode("2D")} className={`rounded-md px-3 py-1.5 text-[9px] font-bold ${viewMode==="2D"?"bg-cyan-300/15 text-cyan-100":"text-white/40"}`}>D3 · 2D</button><button onClick={()=>setViewMode("3D")} className={`rounded-md px-3 py-1.5 text-[9px] font-bold ${viewMode==="3D"?"bg-cyan-300/15 text-cyan-100":"text-white/40"}`}>Three.js · 3D</button></div>{viewMode==="2D"?<svg viewBox="0 0 1000 540" role="img" aria-label="Semantic Kinetic Dynamic ontology graph" className="h-auto w-full">
          <defs><pattern id="ontology-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M 28 0 L 0 0 0 28" fill="none" stroke="#ffffff" strokeOpacity=".045" strokeWidth="1"/></pattern><marker id="ontology-arrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#8ba8a0"/></marker></defs>
          <rect width="1000" height="540" fill="url(#ontology-grid)"/>
          {[0,1,2].map((i)=>{const layer=(["SEMANTIC","KINETIC","DYNAMIC"] as Layer[])[i],meta=layerMeta[layer];return <g key={layer}><rect x={i*333+4} y="4" width="325" height="532" rx="14" fill={meta.color} fillOpacity=".025" stroke={meta.color} strokeOpacity=".13" strokeDasharray="4 7"/><text x={i*333+20} y="32" fill={meta.color} fontSize="13" fontWeight="700">{meta.label.toUpperCase()}</text><text x={i*333+20} y="49" fill="#94a3a0" fontSize="9">{meta.description}</text></g>})}
          {triples.map((edge,index)=>{const a=display(edge.sourceId),b=display(edge.targetId);return <g key={index} onClick={()=>{setSelected(null);setSelectedTriple(edge)}} style={{cursor:"pointer"}}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={layerMeta[edge.layer].color} strokeOpacity=".58" strokeWidth="1.5" markerEnd="url(#ontology-arrow)"/><text x={(a.x+b.x)/2} y={(a.y+b.y)/2-6} textAnchor="middle" fill="#cbd5d1" fontSize="9">{edge.predicate}</text></g>})}
          {nodes.map(node=>{const p=display(node.id),meta=layerMeta[node.layer],active=selected===node.id;return <g key={node.id} onClick={()=>{setSelected(node.id);setSelectedTriple(null)}} style={{cursor:"pointer"}}><circle cx={p.x} cy={p.y} r={active?25:19} fill={meta.color} fillOpacity={active?".35":".16"} stroke={meta.color} strokeWidth={active?3:1.5}/><circle cx={p.x} cy={p.y} r="4" fill={meta.color}/><text x={p.x} y={p.y+34} textAnchor="middle" fill="#e5eeeb" fontSize="11" fontWeight="600">{node.label.length>19?node.label.slice(0,18)+"…":node.label}</text><text x={p.x} y={p.y+47} textAnchor="middle" fill="#91a39d" fontSize="8">{node.kind}</text></g>})}
          {!nodes.length&&<text x="500" y="270" textAnchor="middle" fill="#91a39d" fontSize="14">질의를 실행하면 연결된 온톨로지 노드가 표시됩니다.</text>}
        </svg>:<OntologyScene3D nodes={nodes} triples={triples} selectedId={selected} onSelect={handleNodeSelect} onSelectTriple={handleTripleSelect}/>}</div>
      <div className="mt-3 rounded-xl border border-cyan-300/10 bg-cyan-300/[.025] p-3">
        <div className="mb-2 flex items-center gap-2 text-[10px] font-bold text-cyan-100"><BrainCircuit className="size-3.5"/>PARSED S-P-O</div>
        <div className="grid gap-2 md:grid-cols-3">
          <div className="rounded-lg border border-white/[.07] p-2"><div className="text-[8px] tracking-wider text-white/30">SUBJECT</div><div className="mt-1 truncate text-xs text-white/80">{result.parsedSPO.subject}</div></div>
          <div className="rounded-lg border border-cyan-300/10 p-2"><div className="text-[8px] tracking-wider text-cyan-100/35">PREDICATE</div><div className="mt-1 truncate text-xs font-semibold text-cyan-100">{result.parsedSPO.predicate}</div></div>
          <div className="rounded-lg border border-white/[.07] p-2"><div className="text-[8px] tracking-wider text-white/30">OBJECT</div><div className="mt-1 truncate text-xs text-white/80">{result.parsedSPO.object}</div></div>
        </div>
        <div className="mt-2 text-[9px] text-white/30">후보 Subject: {result.parsedSPO.candidates.subjects.join(" · ")||"—"} · Predicate: {result.parsedSPO.candidates.predicates.join(" · ")||"—"} · Object: {result.parsedSPO.candidates.objects.join(" · ")||"—"}</div>
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-xl border border-violet-300/10 bg-violet-300/[.025] p-3">
          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold text-violet-100"><BrainCircuit className="size-3.5"/>COMPETENCY QUESTIONS</div>
          <div className="space-y-1.5">{result.competencyQuestions.map((cq,i)=><div key={i} className="rounded-lg border border-white/[.06] px-2.5 py-2 text-[9px] text-white/60">{cq}</div>)}</div>
        </div>
        <div className="rounded-xl border border-emerald-300/10 bg-emerald-300/[.02] p-3">
          <div className="mb-2 flex items-center justify-between text-[10px] font-bold text-emerald-100"><span>INFERENCE</span><span className="text-[8px] text-white/35">max depth {result.inference.maxDepth}</span></div>
          <div className="text-[9px] text-white/40">{result.inference.enabled?"bounded RDF-style reasoning enabled":"reasoning disabled"} · {result.inferredTriples.length} inferred triples</div>
          {result.inferredTriples.slice(0,5).map((t,i)=><div key={i} className="mt-1.5 grid grid-cols-[1fr_auto_1fr] gap-2 rounded border border-white/[.05] px-2 py-1.5 text-[8px]"><span className="truncate">{t.subject}</span><span className="text-emerald-200">{t.predicate}</span><span className="truncate">{t.object}</span></div>)}
        </div>
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-[1.2fr_.8fr]">
        <div className="rounded-xl border border-white/[.08] p-3"><div className="mb-2 text-[10px] font-bold text-white/65">S-P-O TRIPLE EXPLORER</div>{triples.length?triples.slice(0,12).map((triple,i)=><div key={i} className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-t border-white/[.06] py-2 text-[10px]"><span className="truncate text-white/75">{triple.subject}</span><span className="rounded bg-cyan-300/10 px-2 py-1 text-[9px] text-cyan-100">{triple.predicate}</span><span className="truncate text-white/75">{triple.object}</span></div>):<p className="text-[10px] text-white/35">질의와 연결된 S-P-O 관계가 없습니다. 개념과 자산 간 링크를 먼저 등록해 주세요.</p>}</div>
        <div className="rounded-xl border border-white/[.08] p-3"><div className="mb-2 flex items-center gap-2 text-[10px] font-bold text-white/65"><Info className="size-3"/> SELECTED NODE / EDGE</div>{selectedTriple?<><div className="text-[9px] font-bold" style={{color:layerMeta[selectedTriple.layer].color}}>{selectedTriple.layer} · EDGE / PREDICATE</div><div className="mt-3 text-xs font-bold text-white/80">{selectedTriple.subject}</div><div className="my-2 inline-flex rounded bg-cyan-300/10 px-2 py-1 text-[10px] text-cyan-100">{selectedTriple.predicate}</div><div className="text-xs font-bold text-white/80">{selectedTriple.object}</div><p className="mt-3 text-[9px] text-white/35">Subject → Predicate → Object</p></>:selectedNode?<><div className="text-sm font-bold" style={{color:layerMeta[selectedNode.layer].color}}>{selectedNode.label}</div><div className="mt-1 text-[9px] text-white/40">{selectedNode.layer} · {selectedNode.kind}</div><p className="mt-3 break-words text-[10px] leading-5 text-white/65">{selectedNode.detail}</p>{selectedNode.iri&&<p className="mt-2 break-all font-mono text-[9px] text-white/30">{selectedNode.iri}</p>}</>:<p className="text-[10px] text-white/35">그래프의 노드 또는 엣지를 선택하면 개념과 S-P-O 맥락을 확인할 수 있습니다.</p>}</div>
      </div>
      <p className="mt-3 text-[10px] leading-5 text-white/40">{result.explanation}</p>
      <div className="mt-2 flex items-center gap-2 rounded-lg border border-amber-300/15 bg-amber-300/[.04] p-2 text-[9px] text-amber-100/70"><Info className="size-3 shrink-0"/> Dynamic 계층의 정책·승인·작업은 맥락 정보입니다. 이 그래프는 실행을 시작하지 않으며 승인 상태도 실행 완료를 뜻하지 않습니다. D3 force 기반 2D 그래프와 Three.js WebGL 3D 장면을 전환할 수 있습니다. 3D 장면은 드래그 회전·휠 줌·노드 선택을 지원합니다.</div>
    </div>}
    {!question&&<div className="px-5 pb-5 text-[10px] text-white/35">자연어 질문을 입력하면 서버가 등록된 온톨로지·인벤토리·정책·작업 이력을 조회해 S-P-O 맥락을 구성합니다.</div>}
  </section>;
}
