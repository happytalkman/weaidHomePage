import { useEffect, useMemo, useRef, useState } from "react";
import { Mic, MicOff, Volume2, Square, ShieldCheck, Server, Workflow, Activity, Send, HeartPulse, Trash2, Play, MessageCircle, StopCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";

type VoiceState = "IDLE" | "LISTENING" | "THINKING" | "SPEAKING" | "ERROR";
type Message = { role: "user" | "assistant"; content: string; createdAt: number };
type ActionPlan = {
  intent: "ANSWER" | "ANSIBLE_PREVIEW" | "UNKNOWN";
  target?: string;
  playbook?: string;
  title?: string;
  parameters?: Record<string, string>;
  requiresApproval?: boolean;
};
type TrainingRun = { id: string; asset: string; playbook: string; evidence: string; outcome: string; at: number };

declare global {
  interface Window {
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}

const OPENJARVIS_SYSTEM = `You are WeAid Voice Operator, a Korean infrastructure operations copilot.
Speak natural, concise Korean as a patient operations instructor. Keep the conversation contextual: refer to the user's previous turns, explain unfamiliar terms plainly, and ask only one short question when required information is missing. The user's goal is to learn IT asset operations through a WeAid training simulator.
Explain the learning flow when relevant: Splunk-style telemetry evidence → inventory asset and ontology Subject-Predicate-Object relationships → policy evaluation → read-only Ansible plan → human approval → simulated training result. The Splunk evidence and LAB assets shown by the demo are fixed examples, never claim they came from a real Splunk instance. Do not invent connected services, assets, or policies; say when a service is disconnected.
The user speaks natural language. Understand the request semantically, but never execute an Ansible command yourself.
You must separate conversation from infrastructure action.

When an infrastructure operation is requested, return a concise Korean answer and append a JSON block exactly like:
<WEAID_ACTION>{"intent":"ANSIBLE_PREVIEW","target":"WEB-PROD-01","playbook":"site.yml","title":"웹 서버 상태 점검","parameters":{"check":"status"},"requiresApproval":true}</WEAID_ACTION>

Rules:
- target must be an uppercase WeAid inventory asset key when one is explicitly identifiable.
- playbook must be a repository playbook identifier, never a filesystem path or shell command.
- If target/playbook are unclear, use intent UNKNOWN and ask one short clarification.
- Never claim that an operation was executed.
- Use short sentences suitable for natural speech. Avoid reading JSON, markdown tables, or long bullet lists aloud.
- For ordinary questions, use intent ANSWER and omit the action block.
- Default infrastructure action mode is preview + policy evaluation + human approval.`;

export default function VoiceOperator() {
  const [state, setState] = useState<VoiceState>("IDLE");
  const [continuous, setContinuous] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState("");
  const [jarvisUrl, setJarvisUrl] = useState("확인 중");
  const [inputText, setInputText] = useState("");
  const [health, setHealth] = useState<"checking" | "online" | "offline">("checking");
  const [simulationMode, setSimulationMode] = useState(false);
  const [trainingRuns, setTrainingRuns] = useState<TrainingRun[]>([]);
  const [speechHealth, setSpeechHealth] = useState({ speechToText: false, textToSpeech: false, ttsBackend: "" });
  const [lastAction, setLastAction] = useState<ActionPlan | null>(null);
  const [pendingApproval, setPendingApproval] = useState<ActionPlan | null>(null);
  const recognitionRef = useRef<any>(null);
  const stopRequestedRef = useRef(false);
  const continuousRef = useRef(false);
  const stateRef = useRef<VoiceState>("IDLE");
  const messagesRef = useRef<Message[]>([]);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const dryRun = trpc.automation.dryRun.useMutation();
  const requestJob = trpc.automation.jobs.request.useMutation();

  useEffect(() => { messagesRef.current = messages; }, [messages]);
  useEffect(() => { continuousRef.current = continuous; }, [continuous]);
  useEffect(() => { stateRef.current = state; }, [state]);

  const speechSupported = useMemo(() => Boolean(window.SpeechRecognition || window.webkitSpeechRecognition), []);

  const stopSpeaking = () => {
    window.speechSynthesis?.cancel();
    audioRef.current?.pause();
    audioRef.current = null;
    if (state === "SPEAKING") setState("IDLE");
  };

  const speak = async (text: string) => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    if (!simulationMode) {
      if (health !== "online" || !speechHealth.textToSpeech) {
        setError("고품질 음성 출력을 위해 OpenJarvis와 신경망 TTS 백엔드 연결이 필요합니다. 연결 전에는 텍스트로 응답합니다.");
        setState("IDLE");
        return;
      }
      try {
        const response = await fetch("/api/openjarvis/speech/synthesize", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: text.slice(0, 5000) }),
        });
        if (!response.ok) throw new Error("OpenJarvis TTS 요청에 실패했습니다.");
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        audio.onplay = () => setState("SPEAKING");
        audio.onended = () => { URL.revokeObjectURL(audioUrl); audioRef.current = null; setState("IDLE"); if (continuousRef.current && !stopRequestedRef.current) window.setTimeout(startListening, 180); };
        await audio.play();
        return;
      } catch (error) {
        setError(error instanceof Error ? error.message : "OpenJarvis TTS 연결에 실패했습니다.");
        setState("IDLE");
        return;
      }
    }
    if (!("speechSynthesis" in window)) { setState("IDLE"); return; }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ko-KR";
    utterance.rate = 0.94;
    utterance.pitch = 1;
    const koreanVoices = window.speechSynthesis.getVoices().filter(voice => voice.lang.toLowerCase().startsWith("ko"));
    const preferredVoice = koreanVoices.find(voice => /yuna|sora|enhanced|premium|natural|google/i.test(voice.name)) || koreanVoices[0];
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.onstart = () => setState("SPEAKING");
    utterance.onend = () => {
      setState("IDLE");
      if (continuousRef.current && !stopRequestedRef.current) window.setTimeout(startListening, 180);
    };
    utterance.onerror = () => {
      setState("IDLE");
      if (continuous && !stopRequestedRef.current) window.setTimeout(startListening, 180);
    };
    window.speechSynthesis.speak(utterance);
  };

  const parseAction = (text: string): ActionPlan | null => {
    const match = text.match(/<WEAID_ACTION>([\s\S]*?)<\/WEAID_ACTION>/);
    if (!match) return null;
    try { return JSON.parse(match[1]) as ActionPlan; } catch { return null; }
  };

  const cleanAssistantText = (text: string) =>
    text.replace(/<WEAID_ACTION>[\s\S]*?<\/WEAID_ACTION>/g, "").trim();

  const checkHealth = async () => {
    setHealth("checking");
    try {
      const response = await fetch("/api/openjarvis/health", { cache: "no-store" });
      const data = await response.json();
      setJarvisUrl(data?.upstream || "OpenJarvis");
      setHealth(data?.available ? "online" : "offline");
      setSpeechHealth({ speechToText: data?.speechToText === true, textToSpeech: data?.textToSpeech === true, ttsBackend: String(data?.ttsBackend || "") });
      return Boolean(data?.available);
    } catch {
      setHealth("offline");
      setSpeechHealth({ speechToText: false, textToSpeech: false, ttsBackend: "" });
      setJarvisUrl("API 연결 실패");
      return false;
    }
  };

  const callOpenJarvis = async (userText: string) => {
    if (simulationMode) {
      const dbCase = /데이터베이스|DB|connection|연결/i.test(userText);
      const assetKey = dbCase ? "LAB-DB-01" : "LAB-WEB-01";
      const evidence = dbCase ? "가상 Splunk 근거: 10분 동안 DB connection pool 사용률 96%, timeout 18건. 기준 임계치 85%를 초과한 교육 시나리오." : "가상 Splunk 근거: 15분 동안 HTTP 502 5건, nginx 응답 지연 p95 4.2초. 기준 임계치 2초를 넘은 교육 시나리오.";
      const playbook = dbCase ? "db_connection_diagnostics" : "service_health_check";
      const action: ActionPlan = { intent: "ANSIBLE_PREVIEW", target: assetKey, playbook, title: `${assetKey} 가상 상태 진단`, parameters: { mode: "check_only", simulation: "true" }, requiresApproval: true };
      const answer = /자산|목록|inventory/i.test(userText)
        ? "[가상 인벤토리] LAB-WEB-01(웹 서버, LAB), LAB-DB-01(데이터베이스, LAB). 모두 훈련용 자산이며 실제 호스트가 아닙니다."
        : `[고정 교육 시나리오 · 실제 Splunk 조회 및 AI 추론 아님] ${evidence}\n이 근거를 바탕으로 읽기 전용 진단 계획을 제안합니다.\n<WEAID_ACTION>${JSON.stringify(action)}</WEAID_ACTION>`;
      return answer;
    }
    if (health !== "online") throw new Error("OpenJarvis가 아직 연결되지 않았습니다. 서버 URL과 대화 엔진을 연결한 뒤 실제 음성 대화를 시작할 수 있습니다. 교육 시뮬레이션을 켜면 고정 시나리오를 체험할 수 있습니다.");
    const history = messagesRef.current.slice(-10).map(m => ({ role: m.role, content: m.content }));
    const response = await fetch("/api/openjarvis/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        messages: [
          { role: "system", content: OPENJARVIS_SYSTEM },
          ...history,
          { role: "user", content: userText },
        ],
      }),
    });
    if (!response.ok) {
      const detail = await response.text();
      throw new Error(detail || "OpenJarvis 연결에 실패했습니다.");
    }
    const data = await response.json();
    return String(data?.choices?.[0]?.message?.content ?? data?.content ?? "");
  };

  const transcribeRecording = async (blob: Blob) => {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("녹음 파일을 읽지 못했습니다."));
      reader.readAsDataURL(blob);
    });
    const response = await fetch("/api/openjarvis/speech/transcribe", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ audioBase64: dataUrl.split(",")[1], mimeType: blob.type || "audio/webm" }),
    });
    const result = await response.json();
    if (!response.ok || typeof result?.text !== "string") {
      const reason = response.status === 503 ? "OpenJarvis 주소가 서버에 설정되지 않았습니다. 연결 설정 전에는 실제 AI 음성 대화를 시작할 수 없습니다." : response.status === 501 ? "OpenJarvis에 한국어 STT 백엔드가 설정되지 않았습니다." : String(result?.error || "OpenJarvis 음성 인식에 실패했습니다.");
      throw new Error(reason);
    }
    return result.text.trim();
  };

  const requestApproval = async (action: ActionPlan, sourceText: string) => {
    if (!action.target || !action.playbook) return;
    if (simulationMode) {
      const run: TrainingRun = { id: `TRAIN-${Date.now()}`, asset: action.target, playbook: action.playbook, evidence: action.target === "LAB-DB-01" ? "connection pool 96% · timeout 18" : "HTTP 502 5건 · p95 4.2초", outcome: "가상 진단 성공 · 변경 없음", at: Date.now() };
      setTrainingRuns(prev => [run, ...prev].slice(0, 10));
      const message = `[훈련 결과 · 시뮬레이션] 승인 요청 ${run.id}를 가상으로 승인하고 ${action.playbook} 읽기 전용 점검을 실행한 것으로 처리했습니다. 결과: ${run.outcome}. 실제 Job/호스트에는 전송하지 않았습니다.`;
      setMessages(prev => [...prev, { role: "assistant", content: message, createdAt: Date.now() }]);
      speak(message);
      return;
    }
    try {
      const result = await requestJob.mutateAsync({
        title: action.title || sourceText,
        assetKey: action.target,
        playbookId: action.playbook,
        idempotencyKey: crypto.randomUUID(),
      });
      const message = result.status === "AWAITING_APPROVAL"
        ? `승인 요청을 생성했습니다. 작업 ID는 ${result.jobId}입니다. 승인 전에는 실행되지 않습니다.`
        : `작업 요청 결과: ${result.status} (${result.jobId})`;
      setMessages(prev => [...prev, { role: "assistant", content: message, createdAt: Date.now() }]);
      speak(message);
    } catch (e) {
      const message = e instanceof Error ? e.message : "승인 요청을 생성하지 못했습니다.";
      setMessages(prev => [...prev, { role: "assistant", content: message, createdAt: Date.now() }]);
      speak("승인 요청을 생성하지 못했습니다.");
    }
  };

  const handleUserText = async (text: string) => {

    const normalized = text.trim();
    if (!normalized) return;
    setTranscript(normalized);
    setMessages(prev => [...prev, { role: "user", content: normalized, createdAt: Date.now() }]);
    setState("THINKING");
    setError("");
    try {
      const raw = await callOpenJarvis(normalized);
      const action = parseAction(raw);
      setLastAction(action);
      const answer = cleanAssistantText(raw) || "요청을 분석했습니다.";
      setMessages(prev => [...prev, { role: "assistant", content: answer, createdAt: Date.now() }]);

      if (action?.intent === "ANSIBLE_PREVIEW") {
        setPendingApproval(null);
        if (!action.target || !action.playbook) {
          const clarification = "대상 서버와 플레이북을 정확히 확인할 수 없습니다. 대상 자산 키와 플레이북을 말씀해 주세요.";
          setMessages(prev => [...prev, { role: "assistant", content: clarification, createdAt: Date.now() }]);
          speak(clarification);
          return;
        }
        if (simulationMode) {
          const lesson = `[고정 교육 시나리오 · 실행 아님] ${action.playbook}은 ${action.target}에서 nginx 상태만 조회하는 예시 계획입니다. 변경 작업은 포함하지 않습니다. 단계: 가상 대상 확인 → 서비스 상태 확인 예시 → 결과 보고 예시. 실제 Splunk·Ansible에는 연결하지 않았고 AI 모델 추론도 수행하지 않았습니다.`;
          setMessages(prev => [...prev, { role: "assistant", content: lesson, createdAt: Date.now() }]);
          setPendingApproval(action);
          speak(lesson);
          return;
        }
        try {
          const preview = await dryRun.mutateAsync({
            title: action.title || normalized,
            target: action.target,
            playbook: action.playbook,
          });
          const policy = preview.policy;
          const policyText = `미리보기 결과입니다. 대상 ${action.target}, 플레이북 ${action.playbook}. 정책은 ${policy.decision === "ALLOW" ? "허용" : "거부"}이며, 현재 시스템에서는 실제 실행을 시작하지 않습니다. 승인 후 격리된 실행기가 연결되는 구조입니다.`;
          setMessages(prev => [...prev, { role: "assistant", content: policyText, createdAt: Date.now() }]);
          if (policy.decision === "ALLOW") {
            setPendingApproval(action);
            setMessages(prev => [...prev, { role: "assistant", content: "정책상 승인 요청을 만들 수 있습니다. “승인 요청을 만들어 줘”라고 말씀하시거나 아래 버튼을 누르시면 됩니다.", createdAt: Date.now() }]);
            if (/승인 요청|요청 생성|진행해|승인해/.test(normalized)) { await requestApproval(action, normalized); setPendingApproval(null); }
          } else { setPendingApproval(null); }
          speak(policyText);
        } catch (e) {
          const msg = e instanceof Error ? e.message : "정책 평가에 실패했습니다.";
          setMessages(prev => [...prev, { role: "assistant", content: `요청은 이해했지만 정책 미리보기를 수행하지 못했습니다. ${msg}`, createdAt: Date.now() }]);
          speak("요청은 이해했지만 정책 미리보기를 수행하지 못했습니다.");
        }
      } else {
        speak(answer);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "음성 운영 엔진 오류";
      setError(msg);
      setState("ERROR");
      speak("운영 엔진에 연결할 수 없습니다.");
    }
  };

  const sendText = () => {
    const value = inputText.trim();
    if (!value) return;
    setInputText("");
    void handleUserText(value);
  };

  const runQuickCommand = (command: string) => {
    stopSpeaking();
    setInputText("");
    void handleUserText(command);
  };

  const clearConversation = () => {
    stopSpeaking();
    setMessages([]);
    setTranscript("");
    setLastAction(null);
    setError("");
    setState("IDLE");
  };

  useEffect(() => {
    void checkHealth();
    const timer = window.setInterval(() => void checkHealth(), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const startListening = () => {
    if (recognitionRef.current) return;
    if (!simulationMode && (health !== "online" || !speechHealth.speechToText)) {
      setError("OpenJarvis의 대화 및 한국어 STT가 연결되지 않았습니다. 교육 시뮬레이션을 켜서 바로 체험하거나, 서버 연결 후 다시 시도해 주세요.");
      return;
    }
    if (!simulationMode && typeof MediaRecorder !== "undefined" && navigator.mediaDevices?.getUserMedia) {
      void (async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
          mediaStreamRef.current = stream;
          const mimeType = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"].find(type => MediaRecorder.isTypeSupported(type));
          const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
          const chunks: BlobPart[] = [];
          recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
          recorder.onstop = () => {
            const recording = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
            stream.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
            recorderRef.current = null;
            if (!recording.size) { setState("IDLE"); return; }
            setState("THINKING");
            void transcribeRecording(recording).then(transcriptText => {
              if (!transcriptText) throw new Error("음성을 인식하지 못했습니다. 조금 더 크게 말씀해 주세요.");
              return handleUserText(transcriptText);
            }).catch(error => {
              const message = error instanceof Error ? error.message : "OpenJarvis STT 연결에 실패했습니다.";
              setError(speechHealth.speechToText ? message : "OpenJarvis STT가 연결되지 않았습니다. 데모 모드를 켜거나 텍스트 입력을 사용해 주세요.");
              setState("ERROR");
            });
          };
          recorder.start(250);
          recorderRef.current = recorder;
          setState("LISTENING");
          setError("");
        } catch (error) {
          const message = error instanceof Error ? error.message : "마이크를 시작할 수 없습니다.";
          setError(message);
          setState("ERROR");
        }
      })();
      return;
    }
    if (!speechSupported) {
      setError("이 브라우저는 음성 인식을 지원하지 않습니다. 텍스트 입력을 사용해 주세요.");
      return;
    }
    window.speechSynthesis?.cancel();
    stopRequestedRef.current = false;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new Recognition();
    recognition.lang = "ko-KR";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => { setState("LISTENING"); setError(""); };
    recognition.onresult = (event: any) => {
      let finalText = "";
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += text;
        else interim += text;
      }
      setTranscript(finalText || interim);
      if (finalText) void handleUserText(finalText);
    };
    recognition.onerror = (event: any) => {
      if (event.error !== "aborted" && event.error !== "no-speech") {
        setError(`음성 입력 오류: ${event.error}`);
        setState("ERROR");
      } else {
        setState("IDLE");
        if (continuousRef.current && !stopRequestedRef.current) window.setTimeout(startListening, 250);
      }
    };
    recognition.onend = () => {
      recognitionRef.current = null;
      if (stateRef.current === "LISTENING") setState("IDLE");
    };
    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    stopRequestedRef.current = true;
    setContinuous(false);
    continuousRef.current = false;
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    mediaStreamRef.current?.getTracks().forEach(track => track.stop());
    mediaStreamRef.current = null;
    audioRef.current?.pause();
    audioRef.current = null;
    window.speechSynthesis?.cancel();
    setState("IDLE");
  };

  const toggleVoice = () => {
    if (state === "LISTENING" || state === "SPEAKING" || state === "THINKING") {
      stopListening();
      return;
    }
    setContinuous(true);
    continuousRef.current = true;
    startListening();
  };

  return (
    <main className="min-h-screen bg-[#030807] text-white">
      <div className="mx-auto max-w-6xl px-5 py-10 md:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2 text-[10px] font-bold tracking-[0.28em] text-cyan-300/70">WEAID · VOICE OPERATIONS CONTROL PLANE</div>
            <h1 className="text-3xl font-bold md:text-5xl">말로 지시하고, 온톨로지로 이해하고, 정책으로 통제합니다.</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-white/50">OpenJarvis를 자연어 추론 계층으로 연결하고, WeAid의 Semantic–Kinetic–Dynamic 맥락과 정책 엔진을 거쳐 Ansible 요청을 실행 전 미리보기로 변환합니다.</p>
          </div>
          <div className="rounded-xl border border-emerald-300/15 bg-emerald-300/[.04] px-4 py-3 text-xs text-emerald-100">
            <div className="flex items-center gap-2"><ShieldCheck className="size-4"/> 실행 차단 기본값</div>
            <div className="mt-1 text-[10px] text-white/35">음성 → 계획 → 정책 → 승인 → 격리 실행기</div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 rounded-xl border border-amber-300/20 bg-amber-300/[.05] px-4 py-3 text-xs text-amber-100"><input type="checkbox" checked={simulationMode} onChange={e=>setSimulationMode(e.target.checked)} /> 고정 응답 교육 시뮬레이션 · AI/Splunk/Ansible 미연결</label>
            <div className="text-[10px] text-white/40">OpenJarvis: {health === "online" ? "대화 연결됨" : "미연결"} · STT: {speechHealth.speechToText ? "연결됨" : "미연결"} · TTS: {speechHealth.textToSpeech ? speechHealth.ttsBackend || "연결됨" : "미연결"}</div>
          </div>
        </div>

        <section className="grid gap-5 lg:grid-cols-[1.35fr_.65fr]">
          <div className="rounded-2xl border border-cyan-300/10 bg-cyan-300/[.025] p-5 shadow-2xl shadow-cyan-950/20">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-100"><Mic className="size-4"/> VOICE CONVERSATION</div>
              <div className="text-[9px] text-white/30">{state}</div>
            </div>
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-white/[.06] bg-black/20 p-6 text-center">
              <div className={`mb-5 flex size-28 items-center justify-center rounded-full border ${state === "LISTENING" ? "border-cyan-300/70 bg-cyan-300/10 shadow-[0_0_70px_rgba(34,211,238,.22)]" : state === "THINKING" ? "border-violet-300/60 bg-violet-300/10" : state === "SPEAKING" ? "border-amber-300/70 bg-amber-300/10 shadow-[0_0_70px_rgba(251,191,36,.18)]" : "border-white/10 bg-white/[.03]"}`}>
                {state === "LISTENING" ? <Mic className="size-10 text-cyan-200"/> : state === "SPEAKING" ? <Volume2 className="size-10 text-amber-200"/> : state === "THINKING" ? <Activity className="size-10 animate-pulse text-violet-200"/> : <MicOff className="size-10 text-white/25"/>}
              </div>
              <div className="text-sm text-white/80">{state === "LISTENING" ? "듣고 있습니다…" : state === "THINKING" ? "온톨로지와 운영 정책을 해석하고 있습니다…" : state === "SPEAKING" ? "응답을 말하고 있습니다…" : "말씀하시면 됩니다."}</div>
              <div className="mt-3 min-h-6 max-w-xl text-xs text-cyan-100/70">{transcript}</div>
              <div className="mt-5 flex w-full max-w-xl gap-2">
                <input
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") sendText(); }}
                  placeholder="말로 하거나 여기에 입력하세요…"
                  className="min-w-0 flex-1 rounded-full border border-white/10 bg-white/[.04] px-4 py-3 text-xs text-white outline-none placeholder:text-white/25 focus:border-cyan-300/40"
                />
                <button onClick={sendText} disabled={!inputText.trim() || state === "THINKING"} className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 text-cyan-100 disabled:opacity-30">
                  <Send className="size-4" />
                </button>
              </div>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                <button onClick={toggleVoice} className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-[10px] font-bold text-cyan-100 transition hover:bg-cyan-300/20">
                {state === "LISTENING" || state === "SPEAKING" || state === "THINKING" ? <><Square className="mr-2 inline size-3"/> 대화 중지</> : <><Mic className="mr-2 inline size-3"/> 음성 대화 시작</>}
              </button>
            </div>
            {error && <div className="mt-3 rounded-lg border border-rose-300/15 bg-rose-300/[.04] p-3 text-[10px] text-rose-100">{error}</div>}
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {[
                ["서버 상태 확인", "웹 프로덕션 1번 서버 상태를 확인해 줘."],
                ["자산 조회", "현재 WeAid에 등록된 운영 자산을 보여 줘."],
                ["정책 미리보기", "웹 프로덕션 1번 서버의 상태 점검 정책을 미리 평가해 줘."],
                ["장애 대응 계획", "웹 프로덕션 1번 서버에 이상이 있다고 가정하고 재시작 계획을 만들어 줘."],
              ].map(([label, command]) => (
                <button key={label} onClick={() => runQuickCommand(command)} className="rounded-xl border border-white/[.07] bg-white/[.025] p-3 text-left transition hover:border-cyan-300/25 hover:bg-cyan-300/[.04]">
                  <div className="text-[10px] font-bold text-cyan-100"><Play className="mr-1 inline size-3"/> {label}</div>
                  <div className="mt-1 text-[9px] leading-4 text-white/35">{command}</div>
                </button>
              ))}
            </div>
            {pendingApproval && <div className="mt-3 rounded-xl border border-amber-300/25 bg-amber-300/[.05] p-3 text-[10px]">
              <div className="font-bold text-amber-100">승인 대기</div>
              <div className="mt-2 text-white/55">{pendingApproval.title || "인프라 작업"} · {pendingApproval.target} · {pendingApproval.playbook}</div>
              <button onClick={() => { const action = pendingApproval; setPendingApproval(null); void requestApproval(action, action.title || "음성 운영 요청"); }} className="mt-3 rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-2 text-[10px] font-bold text-amber-100 hover:bg-amber-300/20">승인 요청 생성</button>
            </div>}
            {lastAction && <div className="mt-3 rounded-xl border border-violet-300/15 bg-violet-300/[.035] p-3 text-[10px]">
              <div className="font-bold text-violet-100">Action Plan</div>
              <div className="mt-2 grid gap-1 text-white/50">
                <div>Intent: <span className="text-white/75">{lastAction.intent}</span></div>
                <div>Target: <span className="text-white/75">{lastAction.target || "미확정"}</span></div>
                <div>Playbook: <span className="text-white/75">{lastAction.playbook || "미확정"}</span></div>
                <div>Approval: <span className="text-white/75">{lastAction.requiresApproval ? "필요" : "불필요"}</span></div>
              </div>
            </div>}
            <div className="mt-3 flex items-center justify-between text-[9px] text-white/30">
              <span>OpenJarvis: {health === "online" ? "● 연결됨" : health === "checking" ? "● 확인 중" : "● 연결 안 됨"}</span>
              <span>{jarvisUrl}</span>
            </div>
            <div className="mt-2 text-[9px] text-white/25">교육 모드는 브라우저 음성으로 동작합니다. 교육 모드를 끄면 한국어 음성 녹음을 OpenJarvis STT에 보내고, OpenJarvis 대화 맥락과 설정된 신경망 TTS로 응답합니다. iPhone 카카오톡에서는 마이크 허용이 필요하며, 텍스트 입력도 사용할 수 있습니다.</div>
          </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-2xl border border-white/[.08] bg-white/[.02] p-5">
              <div className="mb-4 text-[10px] font-bold tracking-widest text-white/50">PIPELINE</div>
              <div className="space-y-3 text-xs">
                {[
                  ["01", "VOICE", "한국어 자연어 음성"],
                  ["02", "OPENJARVIS", "로컬 추론 · Agent"],
                  ["03", "S-P-O", "Subject / Predicate / Object"],
                  ["04", "WEAID", "Semantic · Kinetic · Dynamic"],
                  ["05", "POLICY", "Deny-by-default · Approval"],
                  ["06", "ANSIBLE", "Preview → 승인 → 격리 실행기"],
                ].map(([n, a, b]) => <div key={n} className="flex items-center gap-3 rounded-lg border border-white/[.05] p-2.5"><span className="text-[9px] text-white/25">{n}</span><span className="w-24 text-[9px] font-bold text-cyan-100">{a}</span><span className="text-[10px] text-white/50">{b}</span></div>)}
              </div>
            </div>
            <div className="rounded-2xl border border-amber-300/10 bg-amber-300/[.025] p-5">
              <div className="mb-3 flex items-center gap-2 text-[10px] font-bold text-amber-100"><Server className="size-3.5"/> 예시 명령</div>
              <p className="text-xs leading-6 text-white/65">“웹 프로덕션 1번 서버 상태를 확인하고 이상이 있으면 재시작 계획을 만들어 줘.”</p>
              <div className="mt-3 text-[9px] leading-5 text-white/35">이 요청은 곧바로 shell을 실행하지 않고 대상 자산 → playbook → 정책 → 승인 조건으로 분해됩니다.</div>
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-white/[.08] bg-white/[.015] p-5">
          <div className="mb-4 flex items-center gap-2 text-[10px] font-bold text-white/55"><Workflow className="size-3.5"/> CONVERSATION LOG</div>
          <div className="max-h-[360px] space-y-2 overflow-auto pr-1">
            {!messages.length && <div className="rounded-lg border border-dashed border-white/[.08] p-6 text-center text-[10px] text-white/25">아직 대화가 없습니다.</div>}
            {messages.map((m, i) => <div key={m.createdAt + i} className={`rounded-lg border p-3 ${m.role === "user" ? "border-cyan-300/10 bg-cyan-300/[.025]" : "border-white/[.06] bg-white/[.02]"}`}><div className="mb-1 text-[8px] font-bold tracking-widest text-white/25">{m.role === "user" ? "YOU" : "WEAID OPERATOR"}</div><div className="whitespace-pre-wrap text-xs leading-5 text-white/70">{m.content}</div></div>)}
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-amber-300/15 bg-amber-300/[.025] p-5" aria-label="훈련 이력">
          <div className="mb-3 flex items-center justify-between"><div className="text-[10px] font-bold tracking-widest text-amber-100">SIMULATION TRAINING RUNS</div><span className="text-[10px] text-white/40">{trainingRuns.length}회 완료</span></div>
          {!trainingRuns.length && <p className="text-xs text-white/40">음성 또는 텍스트로 서버나 DB 장애를 물어보고 훈련을 시작하세요.</p>}
          <div className="space-y-2">{trainingRuns.map(run=><article key={run.id} className="grid gap-2 rounded-lg border border-white/[.07] p-3 text-[10px] sm:grid-cols-4"><span className="font-mono text-amber-100">{run.id}</span><span>{run.asset} · {run.playbook}</span><span className="text-white/55">가상 근거: {run.evidence}</span><span className="text-emerald-200">{run.outcome}</span></article>)}</div>
        </section>

        <section className="mt-5 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-blue-300/10 bg-blue-300/[.02] p-4"><div className="text-[9px] font-bold text-blue-200">SEMANTIC</div><div className="mt-2 text-xs text-white/50">“웹 서버”라는 개념과 dependsOn/provides 같은 관계를 해석합니다.</div></div>
          <div className="rounded-xl border border-emerald-300/10 bg-emerald-300/[.02] p-4"><div className="text-[9px] font-bold text-emerald-200">KINETIC</div><div className="mt-2 text-xs text-white/50">실제 inventory asset, 상태, 환경을 연결합니다.</div></div>
          <div className="rounded-xl border border-amber-300/10 bg-amber-300/[.02] p-4"><div className="text-[9px] font-bold text-amber-200">DYNAMIC</div><div className="mt-2 text-xs text-white/50">Policy, Job, Approval을 연결하고 실행 여부를 통제합니다.</div></div>
        </section>
      </div>
    </main>
  );
}

