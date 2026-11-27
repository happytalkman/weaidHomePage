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

VOICE OPERATOR 페이지에서 한국어 음성 대화를 시작할 수 있습니다. 상태는 IDLE → LISTENING → THINKING → SPEAKING → LISTENING입니다.

1차 구현은 브라우저 Web Speech Recognition + SpeechSynthesis입니다. 이후 faster-whisper / Kokoro 기반 로컬 STT/TTS로 교체할 수 있습니다.

## Ansible Action Contract

예: 웹 프로덕션 1번 서버 상태를 확인하고 이상이 있으면 재시작 계획을 만들어 줘.

OpenJarvis는 intent, target, playbook, title, parameters, requiresApproval 구조의 action marker를 반환하도록 지시받습니다.

WeAid는 이를 Inventory → Ontology → Policy → Dry Run → Approval 계층으로 전달합니다.

## 보안 경계

음성 명령만으로 shell/Ansible 실행을 허용하지 않습니다. 임의 shell command, filesystem playbook path, raw inventory host, secrets, 음성 → subprocess 직접 실행을 금지합니다.

실제 실행을 연결할 때도 Policy → Approval → Isolated Executor → Secrets Manager → Audit → Rollback 순서를 유지합니다.
