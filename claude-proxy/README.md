# 팀 공용 AI 중계 서버 설정 (Cloudflare Worker · Google Gemini)

대시보드 어시스턴트가 방문자 누구에게나 Gemini로 답하게 하는 중계 서버입니다. API 키는 이 서버에만 두고, 공개 페이지(index.html)에는 넣지 않습니다.

## 1. Google AI Studio: Gemini API 키 만들기
1. https://aistudio.google.com 에 Google 계정(AI Pro 구독 계정)으로 로그인합니다.
2. 왼쪽 **Get API key** → **Create API key** → 프로젝트 선택(없으면 새로 만들기) → 키 복사.
3. 요금 방식
   - 결제 연결 없음(무료 등급): 비용 0원, 모델별 무료 한도 안에서만 동작합니다(분·일 요청 수 제한, 계정에 따라 무료 등급이 막혀 있을 수 있음).
   - 결제 연결(유료 등급): 사용량이 Google Cloud 결제 계정으로 청구되고, AI Pro의 월 $10 Google Cloud 크레딧이 먼저 차감됩니다.
     - https://me.developers.google.com/benefits 에서 월 크레딧을 신청하고 그 결제 계정에 적용합니다.
     - 결제 방식에 따라 최소 선불 충전이 있어야 크레딧이 차감될 수 있습니다(AI Studio 결제 화면 안내를 따릅니다).

## 2. Cloudflare: Worker 만들기
1. https://dash.cloudflare.com 가입·로그인 (무료 플랜: 하루 10만 요청).
2. Workers & Pages › Create › Create Worker → 이름 `bike-ai` → Deploy.
3. Edit code → 기존 코드를 지우고 `worker.js` 내용을 전부 붙여 넣기 → Deploy.

## 3. 키 등록 (Secret)
Worker › Settings › Variables and Secrets › Add
- Type: **Secret**, Name: `GEMINI_API_KEY`, Value: 1단계 키 → Deploy
- (선택) Type: Text, Name: `GEMINI_MODEL`, Value: 쓰고 싶은 모델 이름. 비워 두면 `gemini-flash-latest`(최신 Flash 별칭).
- (선택) Claude 크레딧이 생기면 Secret `ANTHROPIC_API_KEY`도 등록할 수 있습니다(같은 Worker의 /v1/messages 경로).

## 4. 대시보드에 연결
Worker 주소(예: `https://bike-ai.<계정>.workers.dev`)를 콘솔 관리자에게 알려 주면,
`jinkeun/console/assistant.js`의 `AI_PROXY`에 넣고 다시 빌드·배포합니다.

## 비용·남용 보호
- 허용 사이트(github.io 공개 페이지·로컬 미리보기)에서 온 요청만, IP당 1분 10회, 최근 대화 12개, 답변 1건 최대 4,096 토큰.
- 허용 사이트를 바꾸려면 `worker.js` 맨 위 `ALLOWED_ORIGINS`를 고칩니다.
- 유료 등급이면 Google Cloud 결제 › 예산 및 알림(Budgets & alerts)에서 월 예산 알림을 걸어 둡니다.
- 키가 새어 나갔다고 의심되면 AI Studio에서 키를 삭제하고 새 키를 3단계처럼 다시 등록합니다.
