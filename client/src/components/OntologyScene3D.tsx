import { useEffect, useRef } from "react";
// @ts-ignore three.js is consumed as a runtime-only dependency; graph data is typed locally.
import * as THREE from "three";

type Layer = "SEMANTIC" | "KINETIC" | "DYNAMIC";
type GraphNode = { id:string; label:string; layer:Layer; kind:string; detail:string; iri?:string; assetKey?:string };
type GraphTriple = { subject:string; predicate:string; object:string; layer:Layer; sourceId:string; targetId:string };
type Props = { nodes:GraphNode[]; triples:GraphTriple[]; selectedId:string|null; onSelect:(id:string)=>void; onSelectTriple:(triple:GraphTriple)=>void };

const colors:Record<Layer,number>={SEMANTIC:0x60a5fa,KINETIC:0x34d399,DYNAMIC:0xfbbf24};
const xByLayer:Record<Layer,number>={SEMANTIC:-7,KINETIC:0,DYNAMIC:7};

function labelSprite(text:string,color:number,scale=1) {
  const canvas=document.createElement("canvas");
  canvas.width=512; canvas.height=128;
  const ctx=canvas.getContext("2d");
  if(!ctx) return null;
  ctx.clearRect(0,0,512,128);
  ctx.font="600 42px sans-serif";
  ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.shadowColor="#020807"; ctx.shadowBlur=8;
  ctx.fillStyle="#e5f0ed";
  const label=text.length>24?text.slice(0,23)+"…":text;
  ctx.fillText(label,256,64,480);
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
  sprite.scale.set(2.9*scale,.72*scale,1);
  return sprite;
}

export default function OntologyScene3D({nodes,triples,selectedId,onSelect,onSelectTriple}:Props) {
  const mountRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const mount=mountRef.current;
    if(!mount) return;
    let renderer:THREE.WebGLRenderer;
    try {
      renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"});
    } catch {
      mount.innerHTML='<div class="flex h-full items-center justify-center p-6 text-center text-xs text-amber-200">이 브라우저에서는 WebGL을 사용할 수 없습니다. D3 2D 그래프를 이용해 주세요.</div>';
      return;
    }
    const width=Math.max(320,mount.clientWidth),height=Math.max(360,mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    renderer.setSize(width,height);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.15;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.width="100%";
    renderer.domElement.style.height="100%";
    renderer.domElement.style.display="block";
    renderer.domElement.setAttribute("aria-label","Interactive Three.js ontology graph");

    const scene=new THREE.Scene();
    scene.background=new THREE.Color("#030b0a");
    scene.fog=new THREE.Fog("#030b0a",24,48);
    const camera=new THREE.PerspectiveCamera(48,width/height,.1,100);
    camera.position.set(0,7,25);
    camera.lookAt(0,0,0);
    scene.add(new THREE.AmbientLight(0xffffff,.72));
    const keyLight=new THREE.DirectionalLight(0xd8fff1,1.25);
    keyLight.position.set(-7,12,14); scene.add(keyLight);
    const rimLight=new THREE.PointLight(0x4bd8b4,22,35);
    rimLight.position.set(0,2,8); scene.add(rimLight);
    const graph=new THREE.Group(); scene.add(graph);
    const grid=new THREE.GridHelper(32,32,0x24443c,0x142923);
    grid.position.y=-5.1; graph.add(grid);

    (["SEMANTIC","KINETIC","DYNAMIC"] as Layer[]).forEach((layer)=>{
      const color=colors[layer],x=xByLayer[layer];
      const plane=new THREE.Mesh(
        new THREE.PlaneGeometry(5.8,9.2),
        new THREE.MeshBasicMaterial({color,transparent:true,opacity:.055,side:THREE.DoubleSide,depthWrite:false})
      );
      plane.position.set(x,0,-2.8); graph.add(plane);
      const frame=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(5.8,9.2)),new THREE.LineBasicMaterial({color,transparent:true,opacity:.35}));
      frame.position.copy(plane.position); graph.add(frame);
      const title=labelSprite(layer, color,.9);
      if(title){title.position.set(x,4.7,0);graph.add(title);}
    });

    const positions=new Map<string,THREE.Vector3>();
    const nodeMeshes:THREE.Mesh[]=[];
    const perLayer:Record<Layer,number>={SEMANTIC:0,KINETIC:0,DYNAMIC:0};
    nodes.forEach((node)=>{
      const index=perLayer[node.layer]++;
      const col=index%3,row=Math.floor(index/3);
      const position=new THREE.Vector3(
        xByLayer[node.layer]+(col-1)*1.55,
        2.6-(row%5)*1.15,
        ((index%4)-1.5)*.52
      );
      positions.set(node.id,position);
      const color=colors[node.layer];
      const geometry=new THREE.SphereGeometry(node.id===selectedId ? 0.43 : 0.32,24,18);
      const material=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:node.id===selectedId ? 0.48 : 0.14,metalness:.3,roughness:.28});
      const mesh=new THREE.Mesh(geometry,material);
      mesh.position.copy(position); mesh.userData.nodeId=node.id;
      graph.add(mesh); nodeMeshes.push(mesh);
      const halo=new THREE.Mesh(new THREE.SphereGeometry(node.id===selectedId ? 0.56 : 0.4,20,16),new THREE.MeshBasicMaterial({color,transparent:true,opacity:node.id===selectedId?.17:.07,wireframe:true}));
      halo.position.copy(position); graph.add(halo);
      const label=labelSprite(node.label,color,.72);
      if(label){label.position.set(position.x,position.y-.62,position.z);graph.add(label);}
    });

    triples.forEach((triple)=>{
      const source=positions.get(triple.sourceId),target=positions.get(triple.targetId);
      if(!source||!target) return;
      const color=colors[triple.layer];
      const direction=target.clone().sub(source);
      const length=direction.length();
      if(length<.01) return;
      const start=source.clone().add(direction.clone().normalize().multiplyScalar(.38));
      const end=target.clone().sub(direction.clone().normalize().multiplyScalar(.48));
      const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([start,end]),new THREE.LineBasicMaterial({color,transparent:true,opacity:.7}));
      line.userData.triple=triple;
      graph.add(line);
      const arrow=new THREE.Mesh(new THREE.ConeGeometry(.105,.3,9),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.28}));
      arrow.position.copy(end);
      arrow.userData.triple=triple;
      arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
      graph.add(arrow);
      const mid=start.clone().add(end).multiplyScalar(.5);
      const edgeLabel=labelSprite(triple.predicate,color,.43);
      if(edgeLabel){edgeLabel.userData.triple=triple;edgeLabel.position.copy(mid);edgeLabel.position.y+=.22;graph.add(edgeLabel);}
    });

    const raycaster=new THREE.Raycaster();
    const pointer=new THREE.Vector2();
    let dragging=false,downX=0,downY=0,lastX=0,lastY=0,moved=false;
    const pointerDown=(event:PointerEvent)=>{
      dragging=true;moved=false;downX=lastX=event.clientX;downY=lastY=event.clientY;
      renderer.domElement.setPointerCapture?.(event.pointerId);
    };
    const pointerMove=(event:PointerEvent)=>{
      if(!dragging) return;
      const dx=event.clientX-lastX,dy=event.clientY-lastY;
      if(Math.abs(event.clientX-downX)+Math.abs(event.clientY-downY)>5) moved=true;
      graph.rotation.y+=dx*.006;
      graph.rotation.x=Math.max(-.35,Math.min(.35,graph.rotation.x+dy*.003));
      lastX=event.clientX;lastY=event.clientY;
    };
    const pointerUp=(event:PointerEvent)=>{
      if(!dragging) return; dragging=false;
      if(moved) return;
      const rect=renderer.domElement.getBoundingClientRect();
      pointer.x=((event.clientX-rect.left)/rect.width)*2-1;
      pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
      raycaster.setFromCamera(pointer,camera);
      raycaster.params.Line.threshold=.28;
      const hits=raycaster.intersectObjects(graph.children,true);
      const tripleHit=hits.find(hit=>hit.object.userData.triple)?.object.userData.triple as GraphTriple|undefined;
      if(tripleHit){onSelectTriple(tripleHit);return;}
      const hit=hits.find(item=>typeof item.object.userData.nodeId==="string");
      const id=hit?.object.userData.nodeId;
      if(typeof id==="string") onSelect(id);
    };
    const wheel=(event:WheelEvent)=>{event.preventDefault();camera.position.z=Math.max(14,Math.min(38,camera.position.z+event.deltaY*.018));};
    renderer.domElement.addEventListener("pointerdown",pointerDown);
    renderer.domElement.addEventListener("pointermove",pointerMove);
    renderer.domElement.addEventListener("pointerup",pointerUp);
    renderer.domElement.addEventListener("pointercancel",pointerUp);
    renderer.domElement.addEventListener("wheel",wheel,{passive:false});

    const resizeObserver=new ResizeObserver(()=>{
      if(!mount.isConnected) return;
      const w=Math.max(320,mount.clientWidth),h=Math.max(360,mount.clientHeight);
      camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);
    });
    resizeObserver.observe(mount);
    renderer.setAnimationLoop(()=>renderer.render(scene,camera));

    return ()=>{
      resizeObserver.disconnect();
      renderer.setAnimationLoop(null);
      renderer.domElement.removeEventListener("pointerdown",pointerDown);
      renderer.domElement.removeEventListener("pointermove",pointerMove);
      renderer.domElement.removeEventListener("pointerup",pointerUp);
      renderer.domElement.removeEventListener("pointercancel",pointerUp);
      renderer.domElement.removeEventListener("wheel",wheel);
      scene.traverse((object)=>{
        const item=object as THREE.Mesh;
        if(item.geometry) item.geometry.dispose();
        if(item.material){const materials=Array.isArray(item.material)?item.material:[item.material];materials.forEach(material=>{const map=(material as THREE.MeshStandardMaterial).map;if(map)map.dispose();material.dispose();});}
      });
      renderer.dispose();renderer.forceContextLoss();
      if(renderer.domElement.parentNode===mount) mount.removeChild(renderer.domElement);
    };
  },[nodes,triples,selectedId,onSelect,onSelectTriple]);

  return <div className="relative"><div ref={mountRef} className="h-[520px] w-full touch-none overflow-hidden rounded-xl bg-[#030b0a]" /><div className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-white/10 bg-black/55 px-2 py-1 text-[9px] text-white/45">Drag: rotate · Wheel: zoom · Click: inspect node / edge</div></div>;
}
