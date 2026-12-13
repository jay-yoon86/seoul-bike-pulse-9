# Seoul Bike Pulse · 따릉이 운영 콘솔 (KAIST IMMS 15기 9조)

따릉이 운영팀용 단일 HTML 대시보드입니다. 페이지: https://jay-yoon86.github.io/seoul-bike-pulse-9/

- 서비스 개요 → 성과 관리(KPI 현황) → 운영([운영 종합 현황 · 운영 관제 · 운영 데이터 분석](docs/operations.md) · 트럭 재배치 · 반납 포인트 · 날씨·계절별 인력 배치 · 기업 통근권) → 분석
- 데이터: 2025년 서울 따릉이 공개 데이터 기반 집계. 사업 효과 금액은 팀 추정치입니다.
- 운영 어시스턴트(우측 하단): ⚙에 본인 Claude API 키를 넣으면 Claude가 답합니다. 팀 공용 Gemini 연결은 `claude-proxy/README.md` 참고. 키는 저장소에 넣지 않습니다.

## 폴더 구성

| 경로 | 내용 |
| --- | --- |
| `index.html` | 빌드 결과물. GitHub Pages가 이 파일을 배포합니다 (직접 고치지 말고 소스를 고친 뒤 빌드) |
| `console/` | 화면 소스: `shell.html`·`console.css` 틀과 스타일, `core.js` 데이터·기간·범위·라우터, `charts.js` 차트, `analysis.js` ANALYSIS, `operation.js` 개요·OPERATION, `assistant.js` 메뉴·어시스턴트 |
| `console/ax/` | 운영 관제·운영 데이터 분석 화면(`ax.css`·`ax_panes.html`·`ax_module.js`) |
| `console/kb/` | 어시스턴트가 참고하는 팀 사업 자료 |
| `console/build_console.py` | 빌드 스크립트 |
| `data/` | 빌드 입력: 집계 데이터 JSON 3종, 운영 종합 현황 원본(`Seoul_Bike_Pulse_Control_Tower.html`) |
| `claude-proxy/` | 어시스턴트용 AI 중계 서버(Cloudflare Worker) 코드와 설정 안내 |
| `docs/` | 운영 화면 지표 정의·해석 |

## 수정하고 배포하기

필요한 것: Python 3 (추가 패키지 없음)

```bash
git pull                              # 1. 최신본 받기
# 2. console/ 아래 소스 수정
python3 console/build_console.py      # 3. 빌드 → index.html 갱신
python3 -m http.server 8000           # 4. http://localhost:8000 에서 확인
git add -A && git commit -m "무엇을 바꿨는지" && git push   # 5. 올리면 1~2분 뒤 페이지 반영
```

- 소스(`console/`)와 결과물(`index.html`)을 항상 함께 커밋합니다. `index.html`만 고치면 다음 빌드 때 덮어써집니다.
- 운영 종합 현황 화면을 바꾸려면 `data/Seoul_Bike_Pulse_Control_Tower.html`을 고친 뒤 빌드합니다(콘솔 안에 그대로 실립니다).
- 파일당 100MB 제한이 있습니다(현재 `index.html` 약 75MB). 50MB 초과 경고는 무시해도 됩니다.
- 같은 파일을 동시에 고치면 충돌이 나니, 작업 전에 서로 알려 주세요.
