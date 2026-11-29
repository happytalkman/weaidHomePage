# WeAid OpenJarvis Voice → Ansible

한국어 자연어 음성으로 운영 업무를 요청하면 음성 → OpenJarvis → S-P-O → Semantic/Kinetic/Dynamic → Policy → Ansible Preview → Human Approval → Isolated Runner 순서로 처리합니다.

현재 단계에서는 실제 Ansible 실행기를 연결하지 않습니다. 기존 WeAid의 deny-by-default 및 dry-run 경계를 유지합니다.

## OpenJarvis 실행

OpenJarvis는 OpenAI-compatible API server를 제공합니다.

```bash
git clone https://github.com/open-jarvis/OpenJarvis.git
cd OpenJarvis
uv sync --extra server
jarvis serve --host 127.0.0.1 --port 8000 --engine ollama --model qwen3:8b --agent orchestrator
```

WeAid 서버 환경변수:

```env
OPENJARVIS_URL=http://127.0.0.1:8000
OPENJARVIS_MODEL=qwen3:8b
```

OpenJarvis의 POST /v1/chat/completions를 WeAid의 /api/openjarvis/chat bridge에서 연결합니다.

## 음성 UX

VOICE OPERATOR에는 두 모드가 있습니다.

- 교육 시뮬레이션: 고정된 가상 Splunk 근거로 흐름을 학습합니다. 이 모드는 AI 추론을 하지 않는다고 화면에 표시합니다.
- OpenJarvis: MediaRecorder로 한국어 음성을 녹음하고 `/v1/speech/transcribe`로 전송합니다. 대화는 `/v1/chat/completions`, 응답 음성은 `/v1/speech/synthesize`를 사용합니다. 신경망 STT/TTS 백엔드는 OpenJarvis 서버에서 구성합니다.

WeAid의 서버 환경변수 `OPENJARVIS_URL`은 Vercel에서 도달 가능한 HTTPS 주소여야 합니다. 선택적 `OPENJARVIS_API_KEY`는 OpenJarvis 서버의 인증 키입니다. OpenJarvis 설정의 `[speech]`에서 STT backend와 TTS backend를 활성화해야 하며, TTS health 응답이 unavailable이면 브라우저 시스템 음성으로 대체됩니다. 서비스 상태는 페이지에서 별도로 확인할 수 있습니다.

모바일 Safari와 카카오톡 내장 브라우저는 `getUserMedia`/`MediaRecorder`를 사용하므로 사이트 마이크 권한이 필요합니다. OpenJarvis 모드의 음성 파일은 WeAid 서버를 거쳐 OpenJarvis에 전송되며, 모드가 꺼진 교육 시뮬레이션은 브라우저 음성 인식/출력을 사용합니다. 텍스트 입력은 항상 사용할 수 있습니다.

## Ansible Action Contract

예: 웹 프로덕션 1번 서버 상태를 확인하고 이상이 있으면 재시작 계획을 만들어 줘.

OpenJarvis는 intent, target, playbook, title, parameters, requiresApproval 구조의 action marker를 반환하도록 지시받습니다.

WeAid는 이를 Inventory → Ontology → Policy → Dry Run → Approval 계층으로 전달합니다.

## 보안 경계

음성 명령만으로 shell/Ansible 실행을 허용하지 않습니다. 임의 shell command, filesystem playbook path, raw inventory host, secrets, 음성 → subprocess 직접 실행을 금지합니다.

실제 실행을 연결할 때도 Policy → Approval → Isolated Executor → Secrets Manager → Audit → Rollback 순서를 유지합니다.

