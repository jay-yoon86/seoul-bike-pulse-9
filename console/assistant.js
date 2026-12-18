/* ============================================================
 * 9조 운영 콘솔 — 메뉴 구성 · 대화형 어시스턴트 · 시작
 * ============================================================ */
MENU.push(
  {group:'PERFORMANCE',label:'성과 관리',items:['ops-status']},   // 목표 대비 달성도: 운영·매출 양쪽 성과를 보는 그룹
  {group:'OPERATION',label:'운영',items:['ops-tower','ops-control','ops-hubdx','ops-rebal','ops-return','ops-crew','ops-corp'],
   subs:[{label:'운영 관제',items:['ops-tower','ops-control','ops-hubdx']},
              {label:'운영 리소스 개선',items:['ops-rebal','ops-return','ops-crew']},   // 기존 원가(트럭·인력) 절감
         {label:'신규 매출 창출',items:['ops-corp']}]},
  {group:'ANALYSIS',label:'분석',items:['an-rides','an-stock','an-recover','an-access','an-moves','an-weather','an-dict']},
  {group:'BUSINESS',label:'사업 근거',items:['biz-basis']});   // 금액 산정 기준: 기존 메뉴 구성(팀 캡처 자료)은 그대로 두고 맨 아래 별도 섹션으로

/* 각 메뉴 상단 '왜 만들었나 · 목표' */
const PURPOSE={
  'home':['따릉이 운영 적자(2024년 127억 원, 2025년 176억 원 보도 기준)가 확대되는 가운데, 운영팀이 적자 축소 방안을 보고하려면 문제(페인포인트)·사업 대안·실행 수단을 하나의 흐름으로 제시해야 함.','원가 절감 효과가 가장 큰 트럭 재배치부터 신규 수익원(기업권)까지 과제별 실행 화면을 연결하여, 보고 대상자가 문제 → 대안 → 실행 경로를 한눈에 파악하도록 함.'],
  'ops-tower':['서울 전체에서 재고가 부족한 지역과 시급한 대여소를 빠르게 파악해야 합니다.','직전 시간과 비교해 대응 지역을 정하고, 같은 조건으로 운영 관제와 이력 분석을 연결합니다.'],
  'ops-hubdx':['반복되는 재고 부족의 지역·시간대와 주변 대체 가능성을 함께 파악해야 함.','과거 수요와 공급 공백을 비교해 보충 우선순위를 정하고 예측 성능을 검증함.'],
  'ops-control':['부족 대여소를 발견해도 언제·어디서 몇 대를 옮길지, 작업이 실제로 끝났는지를 한 화면에서 관리하기 어려움.','현재 0대·경보 대여소와 1~2시간 후 부족 위험을 보고, 공급 후보 매칭 → 재배치 실행 관리까지 이어 피크 무재고율(K1)·1시간 내 미회복률(K3)을 낮춤.'],
  'ops-rebal':['트럭 재배치는 절감 가능한 운영 원가(자전거·대여소 재배치로 트럭 이동 약 32만 번 감소 시 연 19억: 인건비 12.7억·차량비 6.3억, 최종 발표 기준)의 최대 비중을 차지하나, 트럭·인력은 한정되어 있고 어느 역권·대여소를 언제 채울지가 현장 경험에 의존하고 있음.','수요가 크고 500m 내 대체가 어려운 역권부터 우선 보충 대여소와 배차 시점을 데이터로 확정하여, 트럭 운행량 증가 없이 피크 무재고율(K1) 20%, 500m 대체 불가율(K4) 10%를 2025년 대비 감축함.'],
  'ops-return':['출퇴근 시간대 반납 쏠림(반납 막힘 연 약 350만 회, 팀 시뮬레이션)이 특정 대여소에 집중되어, 이를 해소하기 위한 트럭 재배치 수요가 반복적으로 발생함.','앱 추천과 반납 포인트(건당 150원)로 쏠림 반납을 인근 부족 대여소로 분산하여, 트럭 재배치 물량과 무재고 시간을 동시에 감축함.'],
  'ops-crew':['이용 수요는 계절·날씨에 따라 월별 최대 2.4배까지 변동하나, 재배치 인력은 연중 고정 운영되어 비수기 인건비 낭비가 발생함.','요일·날씨 유형별 권장 인원 기준을 수립하여 동절기·악천후 시 인력을 감축하고, 감축분은 시민 반납 경로 유도로 보완하여 인건비를 절감함.'],
  'ops-corp':['비용 절감만으로는 적자 해소에 한계가 있어, 기존 인프라를 활용한 반복 계약형 신규 수입원 확보가 필요함.','셔틀 정류장 인근 대여소의 출근 반납 여유·퇴근 대여 여유를 근거로 적정 발급 규모를 산정하여, 기업권 계약(기준 시나리오 연 5.4억 원, 순효과 약 +1억 원)을 체결함.'],
  'biz-basis':['최종 발표의 비용 절감 연 23.4억과 투자 11억이 어떻게 나왔는지 표로만 두면 계산 과정을 따라가기 어려움.','출발 데이터 → 단계별 계산 → 결과 → 가정·범위·출처 순서로 사업별 산정 흐름을 보여 주어, 보고 대상자가 금액의 근거를 스스로 따라가 확인하도록 함.'],
  'ops-status':['원가 절감과 신규 매출 과제가 실제 성과로 이어지는지, 그 과정에서 서비스 품질(빌릴 수 있었나)이 떨어지지 않는지를 함께 점검할 필요가 있음.','서비스 KPI 4종(K1·K2 20%, K3·K4 10% 감축, 2025년 대비)의 달성 여부와 사업 성과 지표(트럭 재배치 물량·재배치 작업량·기업 통근권 발급 규모)를 일 단위로 관리하고, 기대 효과를 정량적으로 보고함.'],
  'an-rides':['대여·반납의 시간·장소별 분포는 반납 유도 및 기업권 사업의 대상과 운영 시간대를 결정하는 기초 자료임.','쏠림이 발생하는 시간대와 대여소를 식별하여, 운영(Operation) 과제의 대상 선정 근거를 제공함.'],
  'an-stock':['정시 무재고(0대)는 시민 이용 불편과 대여 손실의 직접적 원인으로, 재배치 수요를 나타내는 핵심 지표임.','무재고가 반복되는 시간·장소를 규명하여, 트럭 재배치의 우선순위 산정 근거를 제공함.'],
  'an-recover':['무재고 발생 후 재고가 회복되기까지의 시간은 현행 재배치 체계의 대응 속도를 나타냄.','1시간 내 미회복이 빈번한 지역을 식별하여, 트럭 동선 및 배차 시점 조정의 근거를 제공함.'],
  'an-access':['무재고 시 인근 대여소에서 대체 이용이 가능한지에 따라 시민 불편의 크기와 대응 방식이 달라짐.','대체 이용이 어려운 지역을 식별하여, 반납 포인트 추천지와 트럭 재배치 역권 순서 산정의 근거를 제공함.'],
  'an-moves':['자전거 위치 변경 데이터는 현행 트럭 재배치의 규모와 방향을 추정할 수 있는 유일한 공개 자료임.','재배치 물량의 기준선을 설정하여, 반납 유도·인력 조정 시행 후의 감축 효과를 측정함.'],
  'an-weather':['기상 조건은 이용 수요와 재배치 작업량을 크게 변동시키는 외부 요인으로, 운영 계획 수립 시 반드시 고려해야 함.','기상 유형 분류 기준을 정립하여, 분석 화면의 날씨 탭과 인력 배치 계획의 공통 기준으로 활용함.'],
  'an-dict':['운영팀·보고 대상자·고객이 동일한 지표를 동일한 의미로 해석해야 의사결정의 일관성이 확보됨.','KPI 정의·목표·산식과 데이터 출처·품질 점검 결과를 일원화하여, 지표 해석과 검증의 기준을 제공함.']};

/* ---------- 어시스턴트 ----------
 * 기본: 콘솔에 실린 데이터로 바로 답하는 내장 응답(오프라인 동작).
 * 선택: 사용자가 자기 Claude API 키를 넣으면 같은 화면 맥락·팀 사업 자료를 붙여 Claude(Opus 5.5)가 스트리밍으로 답한다.
 *       키는 이 브라우저에만 보관(기본: 탭을 닫으면 지워짐, 선택 시 이 브라우저에 기억)하고 api.anthropic.com 으로만 보낸다.
 */
const AS={open:false,busy:false,history:[]};
/* 팀 공용 AI 중계 서버(Cloudflare Worker, jinkeun/claude-proxy/worker.js). 키는 Worker에만 있고 이 페이지에는 없다.
 * 주소를 넣으면 방문자 누구나 개인 키 없이 Google Gemini 답변을 받는다(Worker의 GEMINI_API_KEY 소유자 Google 계정 기준). 비워 두면 내장 응답.
 * 개인 Claude API 키를 ⚙에 넣은 사람은 그 키로 Claude가 답한다. */
const AI_PROXY='https://bike-ai.coldsjay86.workers.dev';
/* 비정형 슬라임: 같은 구조(M + C 7개)의 윤곽 3개를 오가며 꿀렁임 */
const SLIME=[
  'M50 14C68 13 84 26 86 45C88 62 82 74 86 84C88 92 74 94 64 90C56 87 50 92 40 91C26 90 14 84 14 66C14 50 20 40 26 30C32 20 40 15 50 14Z',
  'M52 17C72 16 86 30 84 48C83 62 89 72 85 83C82 92 70 91 62 88C54 85 46 93 36 90C22 87 12 78 16 62C19 48 16 38 24 28C32 18 42 17 52 17Z',
  'M48 13C66 11 80 24 85 42C89 58 80 70 84 82C87 93 76 96 66 91C58 87 52 90 42 92C28 94 15 86 13 70C11 54 22 44 27 32C32 21 38 14 48 13Z'];
const SLIME_ANIM=matchMedia('(prefers-reduced-motion: reduce)').matches?'':
  `<animate attributeName="d" dur="4.2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.33;.66;1" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1" values="${SLIME[0]};${SLIME[1]};${SLIME[2]};${SLIME[0]}"/>`;
function assistantMount(){
  const wrap=document.createElement('div');wrap.className='c-ai';
  wrap.innerHTML=`
    <button class="c-ai-fab" id="aiFab" aria-label="운영 어시스턴트 열기" aria-expanded="false">
      <svg viewBox="0 0 100 100" aria-hidden="true"><defs>
          <radialGradient id="aiG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#b9ffd9"/><stop offset=".45" stop-color="#4fe0b0"/><stop offset="1" stop-color="#1a9e8f"/></radialGradient>
          <path id="aiBlob" d="${SLIME[0]}">${SLIME_ANIM}</path></defs>
        <use href="#aiBlob" class="glow"/>
        <use href="#aiBlob" class="body" fill="url(#aiG)"/>
        <ellipse cx="34" cy="32" rx="9" ry="5" transform="rotate(-30 34 32)" class="shine"/><circle cx="46" cy="24" r="2.2" class="shine"/>
        <g class="eyes"><ellipse cx="41" cy="54" rx="4.2" ry="5.6" fill="#10303a"/><ellipse cx="61" cy="54" rx="4.2" ry="5.6" fill="#10303a"/><circle cx="42.4" cy="52" r="1.6" fill="#fff"/><circle cx="62.4" cy="52" r="1.6" fill="#fff"/></g>
        <path d="M46 64q5 4 10 0" class="smile"/>
        <use href="#aiBlob" class="rim"/></svg>
    </button>
    <section class="c-ai-panel" id="aiPanel" role="dialog" aria-label="운영 어시스턴트" hidden>
      <div class="c-ai-grip" id="aiGrip" title="끌어서 창 크기 조절 · 두 번 누르면 원래 크기"></div>
      <header><div><b>운영 어시스턴트</b><span id="aiMode"></span><span id="aiQuota" class="c-ai-quota"></span></div>
        <div><button class="c-ai-x" id="aiBig" aria-label="창 크게" title="창 크게 / 원래 크기">⤢</button><button class="c-ai-x" id="aiSet" aria-label="설정" title="LLM 연결 설정">⚙</button><button class="c-ai-x" id="aiClose" aria-label="닫기">✕</button></div></header>
      <div class="c-ai-set" id="aiSetBox" hidden>
        <label>개인 Claude API 키 (선택)<input type="password" id="aiKey" placeholder="sk-ant-api…" autocomplete="off"></label>
        <label class="c-ai-remember"><input type="checkbox" id="aiKeyKeep"> 이 브라우저에 기억 (공용 PC에서는 끄기)</label>
        <p>지금 화면의 범위·기간·KPI와 팀 사업 자료를 근거로 AI가 대화형으로 답해요. ${AI_PROXY?'키 없이도 팀 공용 연결(Google Gemini)로 답해요. 개인 Claude API 키를 넣으면 Claude(Opus 5.5)가 답하고 사용량도 그 키에 잡혀요.':'Claude API 키를 넣으면 Claude(Opus 5.5)가 답하고, 비워 두면 내장 응답으로 동작해요.'} 개인 키는 이 브라우저에만 저장되고 Anthropic API로만 전송돼요.</p>
        <div><button class="c-btn" id="aiKeyClear">지우기</button><button class="c-btn c-btn-primary" id="aiKeySave">저장</button></div>
      </div>
      <div class="c-ai-log" id="aiLog" aria-live="polite"></div>
      <div class="c-ai-sugg" id="aiSugg"></div>
      <div class="c-ai-tier" id="aiTier" role="radiogroup" aria-label="답변 방식" hidden><span>답변 방식</span><button type="button" data-t="auto" title="고급 모델부터 쓰고, 한도가 차면 예비 모델로 자동 전환">자동</button><button type="button" data-t="pro" title="Flash 계열만 사용 · 비교·계산·추론에 강함 · 하루 약 60회">고급</button><button type="button" data-t="lite" title="Flash-Lite 계열만 사용 · 약 2초 · 고급 한도를 아낄 때">빠른 답변</button></div>
      <form class="c-ai-form" id="aiForm"><input id="aiInput" placeholder="궁금한 걸 물어보세요" autocomplete="off" aria-label="질문"><button class="c-btn c-btn-primary" aria-label="보내기">↑</button></form>
    </section>`;
  document.body.appendChild(wrap);
  const key=aiKey;
  const tierSync=()=>{const t=aiTier();$('aiTier').hidden=!!key()||!AI_PROXY;$('aiTier').querySelectorAll('button').forEach(b=>{const on=b.dataset.t===t;b.classList.toggle('on',on);b.setAttribute('aria-checked',String(on));b.setAttribute('role','radio')})};
  $('aiTier').onclick=e=>{const b=e.target.closest('button');if(!b)return;try{localStorage.setItem('jkAiTier',b.dataset.t)}catch(er){}tierSync()};
  const mode=()=>{tierSync();$('aiMode').textContent=key()?'Claude Opus 5.5 · 내 API 키':AI_PROXY?'Gemini · 팀 공용 연결':'내장 응답 · 콘솔 데이터 기반';aiQuota()};
  const toggle=o=>{AS.open=o;$('aiPanel').hidden=!o;$('aiFab').setAttribute('aria-expanded',String(o));document.body.classList.toggle('c-ai-on',o);if(o){mode();if(!AS.history.length)greet();$('aiInput').focus()}};
  $('aiFab').onclick=()=>toggle(!AS.open);
  // 창 크기 조절: 왼쪽 위 모서리를 끌거나 ⤢ 버튼. 크기는 이 브라우저에 기억한다(좁은 화면에서는 꺼 둔다).
  const P=$('aiPanel'),small=()=>matchMedia('(max-width:560px)').matches;
  const fit=(w,h)=>[Math.round(Math.min(Math.max(w,320),innerWidth-44)),Math.round(Math.min(Math.max(h,360),innerHeight-120))];
  const setSize=(w,h,keep)=>{if(w==null||small()){P.style.width=P.style.height='';$('aiBig').setAttribute('aria-label','창 크게');if(keep)try{localStorage.removeItem('jkAiSize')}catch(e){}return}
    [w,h]=fit(w,h);P.style.width=w+'px';P.style.height=h+'px';$('aiBig').setAttribute('aria-label','원래 크기');if(keep)try{localStorage.setItem('jkAiSize',w+'x'+h)}catch(e){}};
  try{const m=/^(\d+)x(\d+)$/.exec(localStorage.getItem('jkAiSize')||'');if(m)setSize(+m[1],+m[2])}catch(e){}
  addEventListener('resize',()=>{if(P.style.width)setSize(P.offsetWidth,P.offsetHeight);else setSize(null)});
  $('aiBig').onclick=()=>P.style.width?setSize(null,null,true):setSize(Math.min(720,innerWidth*.6),innerHeight-140,true);
  $('aiGrip').ondblclick=()=>setSize(null,null,true);
  $('aiGrip').onpointerdown=e=>{if(small())return;e.preventDefault();const g=e.currentTarget,x0=e.clientX,y0=e.clientY,w0=P.offsetWidth,h0=P.offsetHeight;
    g.setPointerCapture(e.pointerId);document.body.classList.add('c-ai-resizing');
    g.onpointermove=m=>setSize(w0+x0-m.clientX,h0+y0-m.clientY);
    g.onpointerup=g.onpointercancel=()=>{g.onpointermove=g.onpointerup=g.onpointercancel=null;document.body.classList.remove('c-ai-resizing');setSize(P.offsetWidth,P.offsetHeight,true)}};
  $('aiClose').onclick=()=>toggle(false);
  // 화면 곳곳의 '어시스턴트에 묻기' 버튼: 창을 열고 준비된 질문을 바로 보낸다
  document.addEventListener('click',e=>{const b=e.target.closest('[data-ai-ask]');if(!b||b.closest('#aiPanel'))return;e.preventDefault();if(!AS.open)toggle(true);if(!AS.busy)ask(b.dataset.aiAsk)});
  $('aiSet').onclick=()=>{$('aiSetBox').hidden=!$('aiSetBox').hidden;$('aiKey').value=key();try{$('aiKeyKeep').checked=!!localStorage.getItem('jkAiKey')}catch(e){}};
  $('aiKeySave').onclick=()=>{const v=$('aiKey').value.trim(),keep=$('aiKeyKeep').checked;
    try{sessionStorage.removeItem('jkAiKey');localStorage.removeItem('jkAiKey');if(v)(keep?localStorage:sessionStorage).setItem('jkAiKey',v)}catch(e){}
    $('aiSetBox').hidden=true;mode();if(v)say('bot','Claude에 연결했어요. 이제 자유롭게 물어보세요.')};
  $('aiKeyClear').onclick=()=>{try{sessionStorage.removeItem('jkAiKey');localStorage.removeItem('jkAiKey')}catch(e){}$('aiKey').value='';mode()};
  $('aiForm').onsubmit=e=>{e.preventDefault();const q=$('aiInput').value.trim();if(q&&!AS.busy){$('aiInput').value='';ask(q)}};
  $('aiSugg').onclick=e=>{const b=e.target.closest('button');if(b&&!AS.busy)ask(b.textContent)};
  $('aiLog').addEventListener('click',e=>{if(e.target.closest('a[href^="#"]')&&matchMedia('(max-width: 700px)').matches)toggle(false)});
}
function aiTier(){try{const t=localStorage.getItem('jkAiTier');return ['pro','lite'].includes(t)?t:'auto'}catch(e){return 'auto'}}
function aiKey(){try{return sessionStorage.getItem('jkAiKey')||localStorage.getItem('jkAiKey')||''}catch(e){return ''}}
function sugg(){
  /* 추천 질문: 콘솔 맥락·팀 사업 자료로 답이 잘 나오는지 실제로 물어보고 고른 것(예보·실시간처럼 자료에 없는 질문은 넣지 않음) */
  const base=['지금 KPI 요약해줘','운영 적자를 줄이는 방안 요약해줘','23.4억은 어떻게 계산했어?','투자 11억은 언제 회수돼?'];
  const ctl=['재고 경보 기준이 뭐야?'];
  const byPage={home:['이 콘솔은 누가 어떻게 써?'],'ops-status':['KPI 목표는 어떻게 정했어?'],'ops-tower':ctl,'ops-control':ctl,'ops-hubdx':ctl,
    'ops-rebal':['트럭 재배치 절감액은 어떻게 나왔어?'],'ops-return':['반납 포인트 150원은 왜 그 금액이야?','반납 유도 어디부터 해?'],
    'ops-crew':['날씨별 인력 조정은 어떤 원리야?'],'ops-corp':['기업 통근권 수익 근거가 뭐야?'],'an-access':['500m 대체 불가율이 뭐야?'],'an-stock':['피크 무재고율이 뭐야?'],'biz-basis':['23.4억은 어떻게 계산했어?','19억은 어떻게 나와?','투자 11억은 언제 회수돼?']};
  $('aiSugg').innerHTML=[...new Set([...(byPage[S.page]||[]),...base])].slice(0,4).map(t=>`<button>${esc(t)}</button>`).join('');
}
function say(role,html){
  const d=document.createElement('div');d.className='c-ai-msg '+role;d.innerHTML=html;$('aiLog').appendChild(d);$('aiLog').scrollTop=1e9;return d;
}
function greet(){say('bot',`안녕하세요. <b>${esc(scopeName())}</b> · ${esc(periodLabel())} 기준으로 답해 드려요. 범위와 기간은 화면 위 필터와 캘린더를 따라가요.`);sugg()}
async function ask(q){
  AS.busy=true;say('me',esc(q));AS.history.push({role:'user',content:q});
  const wait=say('bot','<span class="c-ai-dots"><i></i><i></i><i></i></span>');
  let ans;
  try{
    const key=aiKey();
    ans=key?await askClaude(q,key,wait):AI_PROXY?await askGemini(q,wait):await answerLocal(q);
  }catch(err){ans='답을 만들지 못했어요: '+esc(err.message)+(err.llm&&aiKey()?' — 내장 응답으로 다시 시도해 보세요(⚙에서 키 지우기).':'')}
  wait.innerHTML=ans;const plain=wait.cloneNode(true);plain.querySelectorAll('.c-ai-model,.c-ai-srcs').forEach(n=>n.remove());
  AS.history.push({role:'assistant',content:plain.textContent});
  $('aiLog').scrollTop=1e9;AS.busy=false;sugg();aiQuota();
}
/* 답변 아래 '답변 모델' 표시: gemini-3.8-flash → Gemini 3.8 Flash · 고급 / Flash-Lite는 예비 */
function aiModelTag(v){
  if(!v)return '';
  const name=v.replace(/^models\//,'').replace(/^gemini-/,'Gemini ').replace(/-preview$/,'').replace(/-latest$/,'').replace(/-lite/,' Lite').replace(/-flash/,' Flash').replace(/^Gemini flash/,'Gemini Flash');
  return `<div class="c-ai-model">답변 모델 · ${esc(name)} · ${/lite/i.test(v)?'예비':'고급'}</div>`;
}
/* 팀 공용 Gemini의 오늘 남은 질문 수(중계 서버가 센 추정치). 개인 키 모드에서는 숨김 */
async function aiQuota(){
  const el=$('aiQuota');if(!el)return;
  if(aiKey()||!AI_PROXY){el.textContent='';return}
  try{
    const r=await fetch(AI_PROXY.replace(/\/$/,'')+'/usage',{cache:'no-store'});if(!r.ok)throw 0;
    const u=await r.json();if(!u.counting){el.textContent='';return}
    const reset=new Date(u.resetAt).toLocaleTimeString('ko-KR',{hour:'numeric',timeZone:'Asia/Seoul'})+' 초기화';
    const live=u.models.filter(m=>!m.exhausted&&m.limit!=null),left=m=>Math.max(0,m.limit-m.used);
    const total=live.reduce((a,m)=>a+left(m),0),good=live.filter(m=>!/lite/.test(m.model)).reduce((a,m)=>a+left(m),0);
    el.textContent=!total?`오늘 질문 한도를 모두 썼어요 · ${reset}`:
      `오늘 남은 질문 약 ${total}회${good?` (고급 모델 ${good}회 포함)`:' · 지금은 예비 모델로 답변'} · ${reset}`;
    el.classList.toggle('low',total<=5);
  }catch(e){el.textContent=''}
}
const A=(href,t)=>`<a href="${href}">${esc(t)} →</a>`;
async function contextFacts(){
  const k=await kpiSet(scopeKey(),JKP.from,JKP.to),pv=JKP.prev,kp=pv?await kpiSet(scopeKey(),pv.from,pv.to):null;
  return {k,kp};
}
/* ---------- 팀 사업 자료 지식 베이스 ----------
 * 사업화 팀 md·발표 PDF를 제목 단위 조각으로 실었다(kbData). 질문과 겹치는 글자 조각(2글자)으로 BM25 검색.
 * 내장 응답은 찾은 조각의 핵심 문장을, Claude 연결 시에는 상위 조각을 근거로 넘긴다. (모델 재학습이 아닌 검색 기반 참조) */
const KB=(()=>{const el=$('kbData');const raw=el?JSON.parse(el.textContent):[];el?.remove();raw.push(['최종 발표자료','비용 절감 23.4억 · 최종 발표 기준','최종 발표 기준(9조 최종 발표자료 『따릉이 적자, 1년에 23억 줄이는 방법』, 기본 시나리오): 비용 절감 연 23.4억 = 재배치 인건비 12.7억 + 재배치 차량비 6.3억 + 인력 재배치 6.5억 + 요금 수입 0.3억 − 시민 인센티브 1.7억 − 앱 유지·운영 0.8억(단계 합 23.3억, 반올림 차이). ①② 자전거·대여소 재배치로 트럭 이동이 약 32만 번 줄어 19억(인건비 12.7억 + 차량비 6.3억), ③ 인력 재배치 6.5억. 2025년 적자 176억의 약 13%. 투자 11억(앱 5억 + 거치대 이전 6.1억), 약 6개월 회수. 범위 보수 8.2억 ~ 낙관 51.8억. 가정: 시민 반응률 35%(서울시 시범 약 18%·뉴욕 약 30% 참고), 재배치 1건 인건비 4,000원·차량비 2,000원, 절감 몫 60%, 인건비 총액 117억 중 날씨 영향 12.5%의 절반(50%) 조정. 시범에서 실측해 다시 계산.']);raw.push(['운영 데이터 정의서','운영 관제 · 운영 데이터 분석','2025년 이력 재생. 재고 확보율 = 1대 이상 대여소 / (관측 대여소 − 장기 0대). 저재고 1~4대. 결정트리 1·2시간 후 0대 확률 50% 이상 경보. 공급 후보 1km 이내 10대 이상, 예측 시 위험 20% 미만, 8대 유지. AX 기반 사전 예측은 별도 휴리스틱 지표이며 같은 요일·시간 과거 0대율 45%, 재고 부족도 35%, 직전 1시간 순유출 비율 20%를 사용한다. 75% 이상 사전 보충, 55% 이상 75% 미만 예방 모니터링. 우선 점검은 단기 0대, 결정트리 고위험, 저재고 순. 모의 완료율 = 완료 / 등록. 관제의 과거 0대율은 선택 직전 168시간 중 장기·미관측을 제외한 단기 0대 비율. 관제는 선택 시각까지 24회 연속 0대를 장기로 보고, 이력 분석은 사후 연속 구간 전체를 제외. 정밀도와 재현율은 2025년 9~12월 서울 전체 검증 표본 기준. 사후 공급 후보 확보율은 실제 성공률이 아님.']);return raw.map(([src,title,text])=>({src,title,text}))})();
const KB_STOP=new Set(['뭐야','어떻게','알려','알려줘','설명','해줘','얼마','얼마나','무엇','어떤','있어','인가','는지','에서','으로','하는','했어','이야','근거','자료']);
function kbTok(str){
  const t=[];for(let w of String(str).toLowerCase().match(/[a-z0-9.%]+|[가-힣]+/g)||[]){
    if(KB_STOP.has(w))continue;
    if(/[가-힣]/.test(w)){w=w.replace(/(은|는|이|가|을|를|의|에|로|와|과|도|만|요|야|어|해)$/,'');if(w.length===1)t.push(w);for(let i=0;i<w.length-1;i++)t.push(w.slice(i,i+2))}
    else if(w.length>1)t.push(w)}
  return t;
}
const KBI=(()=>{const df=new Map(),docs=KB.map(d=>{const tf=new Map(),tk=kbTok(d.title+' '+d.title+' '+d.text);tk.forEach(x=>tf.set(x,(tf.get(x)||0)+1));new Set(tk).forEach(x=>df.set(x,(df.get(x)||0)+1));return {tf,len:tk.length}});
  const avg=docs.reduce((a,d)=>a+d.len,0)/(docs.length||1);return {df,docs,avg}})();
function kbSearch(q,k=4){
  const qt=[...new Set(kbTok(q))],N=KB.length;if(!qt.length)return [];
  return KBI.docs.map((d,i)=>{let sc=0;for(const x of qt){const f=d.tf.get(x);if(!f)continue;const idf=Math.log(1+(N-KBI.df.get(x)+.5)/(KBI.df.get(x)+.5));sc+=idf*f*2.2/(f+1.2*(.25+.75*d.len/KBI.avg))}return {i,sc,hit:qt.filter(x=>d.tf.has(x)).length/qt.length}})
    .filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc).slice(0,k).map(x=>({...KB[x.i],sc:x.sc,hit:x.hit}));
}
function kbLines(doc,q,n=3){
  const qt=new Set(kbTok(q));
  return doc.text.split(/\n|(?<=[다요음함])\.\s/).map(l=>l.replace(/^[#>*|\-\s]+/,'').trim()).filter(l=>l.length>8&&l.length<260)
    .map((l,i)=>({l,i,sc:kbTok(l).filter(x=>qt.has(x)).length})).filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc).slice(0,n).sort((a,b)=>a.i-b.i).map(x=>x.l);
}
function kbAnswer(q,{n=3,min=.34}={}){
  const r=kbSearch(q,3);if(!r.length||r[0].hit<min)return '';
  const top=r[0],lines=kbLines(top,q,n);if(!lines.length)return '';
  return `<b>팀 사업 자료에서 찾았어요</b><blockquote class="c-ai-quote">${lines.map(esc).join('<br>')}</blockquote><small class="c-ai-src">출처 · ${esc(top.src)} › ${esc(top.title)}${r[1]&&r[1].hit>=min?`<br>함께 보기 · ${esc(r[1].src)} › ${esc(r[1].title)}`:''}</small>`;
}
const kbMore=q=>{const a=kbAnswer(q,{n:2,min:.25});return a?'<hr class="c-ai-hr">'+a:''};

async function answerLocal(q){
  const s=q.replace(/\s+/g,'');
  // 1) 용어 정의
  const defs=[['피크','peakzero'],['손실','lost'],['미회복','unrec'],['회복','rec'],['대체','noalt'],['0대율','zero'],['무재고','zero'],['순반납','net'],['신규0대','newzero'],['유입','inflow'],['유출','outflow']];
  if(/뭐야|뜻|의미|정의|무슨|란\??$|이란/.test(s)){
    const hit=defs.find(([w])=>s.includes(w));
    if(hit){const [t,b]=M[hit[1]].tip.split('|');return `<b>${esc(t)}</b><br>${esc(b)}<br>${A(hashFor({page:'an-dict'}),'데이터 사전')}`}
    if(s.includes('역권'))return '<b>역권</b><br>지하철역 중심 반경 500m 안 대여소를 묶은 단위예요. 출퇴근·기업권처럼 역을 오가는 수요를 볼 때 써요.';
    if(s.includes('발급'))return '<b>적정 발급 규모</b><br>출근 08시 반납 여유와 퇴근 18시 대여 여유(각 하위 10%) 중 작은 값이에요. 기업권 이용권을 몇 명에게 발급해도 감당되는지의 참고치예요. '+A(hashFor({page:'ops-corp',scope:'hub',hub:Math.max(0,HUBS.findIndex(h=>h.name.startsWith('마곡나루'))),tab:null}),'기업 통근권');
  }
  // 1.5) 사업 자료 근거·수치 질문은 팀 자료부터
  if(/자료|근거|출처|가정|시뮬|산식|계산|발표|보고서|광고|사이니지|탄소|정기권|거치대|적자|순이익|매출|검증|명세|슬라이드|장표|억|회수|투자|반응률|홀드아웃|민감도|시나리오/.test(s)){const k=kbAnswer(q,{min:.25});if(k)return k}
  // 2) 사업 아이디어
  if(/기업권|통근|셔틀|LG/.test(q))return '기업권 통근복지는 셔틀 정류장 주변 대여소의 <b>출근 반납 여유</b>와 <b>퇴근 대여 여유</b>로 적정 발급 규모를 정해요. 마곡(LG전자 PoC)은 마곡나루역권이에요. '+A(hashFor({page:'ops-corp',scope:'hub',hub:Math.max(0,HUBS.findIndex(h=>h.name.startsWith('마곡나루'))),tab:null}),'기업 통근권 열기')+kbMore(q);
  if(/반납유도|포인트|인센티브|반납.*어디/.test(s)){
    const g=S.scope==='seoul'?{scope:'gu',gu:GU.indexOf('강서구')}:{};
    return '반납 유도는 반납이 몰리는 대여소와 700m 안에서 자주 바닥나는 대여소를 짝지어 150원 포인트로 옮기게 해요. 강서구(마곡)가 서울 유도 가능 건수의 약 15%로 가장 커요. '+A(hashFor({page:'ops-return',tab:null,...g}),'반납 유도 관리 열기')+kbMore(q);
  }
  if(/인력|인원|몇명|배치/.test(s))return '요일·날씨별 작업량(신규 0대 발생)으로 기준 인원 대비 권장 인원을 계산해요. 비·눈 오는 평일은 작업량이 평소와 달라져 인력을 조정할 수 있어요. '+A(hashFor({page:'ops-crew',tab:null}),'인력 배치 계획 열기')+kbMore(q);
  // 3) 현황 요약
  if(/KPI|요약|현황|어때|상태|실적/.test(q)){
    const {k,kp}=await contextFacts();
    const d=(c,p,isPct)=>p==null?'':` (${isPct?((c-p)*100>=0?'+':'')+((c-p)*100).toFixed(1)+'%p':(c/p-1>=0?'+':'')+((c/p-1)*100).toFixed(1)+'%'} 직전 대비)`;
    return `<b>${esc(scopeName())} · ${esc(periodLabel())}</b><ul>
      <li>대여 ${fmt(k.rent)}건${d(k.rent,kp?.rent)}</li>
      <li>K1 피크 무재고율 ${pct(k.peakzero)}${d(k.peakzero,kp?.peakzero,true)}</li>
      <li>K2 손실 대여 추정 ${fmt(k.lost)}건${d(k.lost,kp?.lost)}</li>
      <li>K3 1시간 내 미회복률 ${pct(k.unrec)}${d(k.unrec,kp?.unrec,true)}</li>
      <li>K4 500m 대체 불가율 ${pct(k.noalt)}${d(k.noalt,kp?.noalt,true)}</li></ul>${A(hashFor({page:'ops-status',tab:null}),'운영 현황')}`;
  }
  // 4) 어디
  if(/어디|어느|지역|자치구|구가|문제|심각|최악|높은/.test(q)){
    const [gus,hubs]=await Promise.all([peerValues('gu','peakzero',JKP.from,JKP.to),peerValues('hub','peakzero',JKP.from,JKP.to)]);
    const tg=[...gus].sort((a,b)=>(b.value??-1)-(a.value??-1)).slice(0,3),th=[...hubs].sort((a,b)=>(b.value??-1)-(a.value??-1)).slice(0,3);
    return `${esc(periodLabel())} 피크 무재고율(K1)이 높은 곳이에요.<br><b>자치구</b> ${tg.map(x=>`<a href="${hashFor({page:'ops-rebal',scope:'gu',gu:x.i,tab:null})}">${esc(x.name)} ${pct(x.value)}</a>`).join(' · ')}<br><b>역권</b> ${th.map(x=>`<a href="${hashFor({page:'ops-rebal',scope:'hub',hub:x.i,tab:null})}">${esc(x.name)} ${pct(x.value)}</a>`).join(' · ')}<br>이름을 누르면 트럭 재배치 화면으로 가요.`;
  }
  // 5) 언제
  if(/언제|몇시|시간대|출근|퇴근|피크/.test(s)){
    const src=await srcOf(),hrs=aggBy(src,JKP.from,JKP.to,t=>t%24,24);
    const top=hrs.map((a,h)=>({h,v:ratio(a[1],a[0])})).filter(x=>fin(x.v)).sort((a,b)=>b.v-a.v).slice(0,3);
    const net=hrs.map((a,h)=>({h,v:a[5]-a[4]})).sort((a,b)=>b.v-a.v)[0];
    return `${esc(scopeName())}에서 0대율이 가장 높은 시간은 ${top.map(x=>`<b>${x.h}시</b> ${pct(x.v)}`).join(', ')}예요. 반납이 가장 몰리는 시간은 <b>${net.h}시</b>예요. ${A(hashFor({page:'an-stock',tab:'when'}),'재고·무재고 · 언제')}`;
  }
  // 6) 날씨
  if(/비|눈|날씨|기온|추위|더위|강수/.test(q)){
    const src=await srcOf(),d0=JKP.len<30?0:JKP.from,d1=JKP.len<30?LAST:JKP.to;
    const ch=weatherEffect('rent',src,d0,d1).adj[1]*100;
    return `${d0===0&&d1===LAST?'2025년 전체':esc(periodLabel())} ${esc(scopeName())} 기준, 비 오는 시간의 시간당 대여는 같은 시각 평상시보다 <b>${fin(ch)?(ch>0?'+':'')+ch.toFixed(0)+'%':'—'}</b>예요. ${A(hashFor({page:'an-rides',tab:'weather'}),'대여·반납 · 날씨')}`;
  }
  // 7) 메뉴 찾기
  const page=Object.entries(PAGES).find(([,p])=>p.title&&s.includes(p.title.replace(/\s|·/g,'')));
  if(page)return `${A(hashFor({page:page[0],tab:null}),page[1].title)}<br>${esc(page[1].desc||'')}`;
  {const k=kbAnswer(q);if(k)return k}
  return `이런 걸 물어볼 수 있어요.<ul><li>지금 KPI 요약 / 어디가 제일 문제야?</li><li>몇 시가 제일 부족해? / 비 오면 얼마나 줄어?</li><li>0대율이 뭐야? / 역권이 뭐야?</li><li>사업 자료 근거: 반납 유도 효과는 어떻게 계산했어? / 광고 매출은?</li><li>반납 유도·기업권·인력 배치 화면 안내</li></ul>${AI_PROXY?'':'더 자유로운 대화는 ⚙에서 내 Claude API 키를 연결하면 Claude가 대화형으로 답해요.'}`;
}
/* Claude 연결: 공식 SDK(@anthropic-ai/sdk)를 브라우저 ESM으로 불러온다(키를 넣었을 때만 로드) */
let anthropicSdk=null;
async function claudeClient(key){
  anthropicSdk??=await import('https://esm.sh/@anthropic-ai/sdk');
  const Anthropic=anthropicSdk.default;
  return {Anthropic,client:new Anthropic({apiKey:key,dangerouslyAllowBrowser:true})};
}
/* 짧은 마크다운(굵게·목록·줄바꿈)만 HTML로 */
/* LLM 답 다듬기: LaTeX 수식 기호를 읽을 수 있는 글자로, 문장 속 [출처]는 빼서 맨 아래 '출처'로 모은다 */
const AI_TEX={Delta:'Δ',delta:'δ',kappa:'κ',rho:'ρ',alpha:'α',beta:'β',gamma:'γ',lambda:'λ',mu:'μ',sigma:'σ',Sigma:'Σ',theta:'θ',pi:'π',times:'×',cdot:'·',le:'≤',leq:'≤',ge:'≥',geq:'≥',approx:'≈',neq:'≠',pm:'±',rightarrow:'→',to:'→',sum:'Σ',infty:'∞'};
const aiTex=t=>t.replace(/\$\$?([^$\n]{1,80}?)\$\$?/g,(m,x)=>x.replace(/\\text\{([^}]*)\}/g,'$1').replace(/\\(?:frac)\{([^}]*)\}\{([^}]*)\}/g,'$1/$2').replace(/\\([A-Za-z]+)\s*/g,(z,w)=>AI_TEX[w]??'').replace(/[{}_^]/g,'').trim());
const aiIsSrc=c=>/›|\d+p\b/.test(c)||KB.some(d=>c.includes(d.src));
function aiSplitSrc(t,final){
  const src=[],add=c=>c.split(/\s*;\s*/).map(x=>x.replace(/^\s*(?:출처|사업)\s*[:,]\s*/,'').replace(/^콘솔 맥락/,'콘솔 화면').trim()).filter(Boolean).forEach(x=>{if(!src.includes(x))src.push(x)});
  t=aiTex(t).split('\n').filter(l=>{const m=l.match(/^\s*[*_]*\s*(?:출처|참고 자료|근거 자료)\s*[*_]*\s*[:：]\s*(.+)$/);if(m){add(m[1].replace(/[\[\]*]/g,''));return false}return true}).join('\n');
  t=t.replace(/\s*[\[(]([^\[\]()\n]{2,120})[\])]/g,(m,c)=>aiIsSrc(c)?(add(c),''):m);
  if(!final)t=t.replace(/\s*\[[^\]\n]*$/,'');   // 쓰는 중에 열린 '[출처…'가 잠깐 보이지 않게
  return {t:t.replace(/[ \t]+([.,)])/g,'$1').replace(/\n{3,}/g,'\n\n').trim(),src};
}
function aiRender(t,final){
  const {t:body,src}=aiSplitSrc(t,final);
  return mdLite(body)+(final&&src.length?`<small class="c-ai-src c-ai-srcs"><b>출처</b>${src.map(x=>'<br>· '+esc(x)).join('')}</small>`:'');
}
/* 한 글자씩 써 내려가는 표시: 받은 글자를 프레임마다 조금씩 내보낸다(답 길이와 상관없이 약 2.5초) */
function aiTyper(el){
  let full='',shown=0,raf=0,res;const done=new Promise(r=>res=r);let ended=false;
  const step=()=>{raf=0;const left=full.length-shown;if(left>0){shown+=Math.min(left,Math.max(2,Math.ceil(full.length/150)));el.innerHTML=aiRender(full.slice(0,shown),false)+'<span class="c-ai-caret"></span>';$('aiLog').scrollTop=1e9}
    if(shown<full.length)raf=requestAnimationFrame(step);else if(ended)res()};
  return {push(t){full=t;if(!raf)raf=requestAnimationFrame(step)},end(){ended=true;if(!raf)raf=requestAnimationFrame(step);return done}};
}
function mdLite(t){
  return esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').split('\n').map(l=>/^\s*[-•·*]\s+/.test(l)?'<li>'+l.replace(/^\s*[-•·*]\s+/,'')+'</li>':l).join('\n')
    .replace(/(<li>.*?<\/li>\n?)+/gs,m=>'<ul>'+m.replace(/\n/g,'')+'</ul>').replace(/\n/g,'<br>');
}
async function aiSystem(q){
  const {k}=await contextFacts(),kb=await kpiSet(scopeKey(),0,LAST);
  const goal=(key,v)=>({현재:v(k),기준선_2025연간:v(kb),목표:key==='lost'?v(kb)*(1-TARGET.lost):v(kb)*(1-TARGET[key])});
  const ctx={화면:PAGES[S.page].title,화면설명:PAGES[S.page].desc||'',범위:scopeName(),측정기간:periodLabel(),
    KPI:{K1_피크무재고율:goal('peakzero',x=>x.peakzero),K2_손실대여_하루평균:goal('lost',x=>Math.round(x.lost/x.days)),K3_1시간내미회복률:goal('unrec',x=>x.unrec),K4_500m대체불가율:goal('noalt',x=>x.noalt),대여:Math.round(k.rent)},
    금액기준:'최종 발표 기준(9조 최종 발표자료 『따릉이 적자, 1년에 23억 줄이는 방법』, 기본 시나리오): 비용 절감 연 23.4억 = 재배치 인건비 12.7억 + 재배치 차량비 6.3억 + 인력 재배치 6.5억 + 요금 수입 0.3억 − 시민 인센티브 1.7억 − 앱 유지·운영 0.8억(단계 합 23.3억, 반올림 차이). ①② 자전거·대여소 재배치로 트럭 이동이 약 32만 번 줄어 19억(인건비 12.7억 + 차량비 6.3억), ③ 인력 재배치 6.5억. 2025년 적자 176억의 약 13%. 투자 11억(앱 5억 + 거치대 이전 6.1억), 약 6개월 회수. 범위 보수 8.2억 ~ 낙관 51.8억. 가정: 시민 반응률 35%(서울시 시범 약 18%·뉴욕 약 30% 참고), 재배치 1건 인건비 4,000원·차량비 2,000원, 절감 몫 60%, 인건비 총액 117억 중 날씨 영향 12.5%의 절반(50%) 조정. 시범에서 실측해 다시 계산. 기업 통근권: 최종 발표에는 포함되지 않은 별도 검토안이에요. 이전 자료 기준으로 계약 연 5.4억, 혼잡비용을 뺀 순효과 약 +1억이에요.',
    산정기준:'비용 절감 23.4억(최종 발표 기준) = '+[['재배치 인건비','막힘 감소 105.8만 건 × 실제 트럭 이동 감소 50% × 절감 몫 60% ≈ 트럭 이동 약 32만 번 × 건당 4,000원',12.7],['재배치 차량비','트럭 이동 약 32만 번 × 건당 2,000원',6.3],['인력 재배치','(인건비 총액 117억 − 12.7억) × 날씨 영향 12.5% × 조정 50%',6.5],['요금 수입','못 탐 감소로 늘어난 대여 요금',0.3],['시민 인센티브','옮겨진 반납 × 150원',-1.7],['앱 유지·운영','연간 유지·운영비',-0.8]].map(x=>x[0]+': '+x[1]+' → '+fmtEok(x[2])).join(', ')+' ⇒ 합계 연 23.4억(반올림). 출처: 최종 발표자료 › 기대효과(11쪽). 여기서 50%는 시민 반응률(35%)이 아니라 줄어든 막힘 중 실제 트럭 이동이 줄어드는 비율이야.',
    판정규칙:'측정값이 목표 이하이면 달성. 목표=2025 연간 기준선×(1−감축률), K1·K2 −20%, K3·K4 −10%(팀 합의 전 제안값). 데이터는 2025년 1년뿐.',
    메뉴:Object.fromEntries(Object.entries(PAGES).filter(([id])=>id!=='ops-priority').map(([id,p])=>[p.title,p.desc||''])),
    지표정의:Object.fromEntries(Object.values(M).map(m=>m.tip.split('|'))),
    사업:['① 자전거 재배치(앱이 빈 대여소 안내, 반납 시 150원 적립, 출퇴근 6시간·넘침 상위 220곳부터, 추천 거리 평균 344m)','② 대여소 재배치(이용 하위 20% 대여소의 칸 30%, 2,023칸을 붐비는 상위 280곳으로 이전)','③ 인력 재배치(날씨·요일로 필요 인원 예측, 한산한 날 인원·교대 축소, 연 6.5억)','합계: 비용 절감 연 23.4억(최종 발표 기준)']};
  const system='너는 서울 따릉이 운영 콘솔(9조)의 운영 어시스턴트야. 사용자는 따릉이 운영팀이고, 운영 적자 축소(자전거·대여소·인력 세 가지 재배치로 비용 절감)를 팀장에게 보고해. 금액은 반드시 콘솔 맥락의 "금액기준"(최종 발표 기준)을 먼저 따르고, 팀 사업 자료 발췌의 이전 보고서 숫자(21.7억, 17억, 기업권 5.4억·+1억 등)는 사용자가 그 숫자를 직접 물을 때만 "이전 보고서 기준"이라고 밝히고 써. 기업 통근권을 물으면 금액기준의 기업 통근권 문장을 사실로 전하고, 맥락의 지시 문구를 답에 옮겨 적지 마. '+
    '아래 콘솔 맥락과 팀 사업 자료 발췌만 근거로 한국어로 답해. 비율 값은 0~1 소수이니 %로 바꿔 말하고, 사업 효과 금액은 팀 추정임을 밝혀. 맥락에 없는 숫자는 지어내지 말고 "콘솔 자료에 없어요"라고 말한 뒤 볼 만한 메뉴를 안내해. '+
    '답은 핵심부터 3~8줄로, 필요하면 "- " 목록을 써. 금액이 어떻게 계산됐는지 물으면 산정기준의 항목을 순서대로 "- 항목: 계산식 → 금액" 목록으로 보여 주고 마지막 줄에 결과를 적어. 그 금액의 출처만 적어. 수식 기호나 LaTeX($…$, \\Delta 같은 표기)는 쓰지 말고 "막힘 감소 건수"처럼 우리말로 풀어 써. '+
    '출처는 문장마다 붙이지 말고, 답 맨 끝에 한 줄로 "출처: 자료명 › 절; 자료명 › 절" 형식으로 모아 적어.\n콘솔 맥락: '+JSON.stringify(ctx)+
    '\n팀 사업 자료 발췌(인용한 자료는 답 끝 출처 줄에 적어): '+JSON.stringify(kbSearch(AS.history.slice(-3).map(m=>m.content).join(' ')+' '+q,6).map(d=>({출처:d.src+' › '+d.title,내용:d.text})));
  return system;
}
async function askClaude(q,key,el){
  const system=await aiSystem(q);
  let Anthropic,client;
  try{({Anthropic,client}=await claudeClient(key))}catch(e){const er=new Error('Claude SDK를 불러오지 못했어요(인터넷 연결 확인)');er.llm=true;throw er}
  let text='';
  try{
    const stream=client.beta.messages.stream({model:'claude-opus-5-5',max_tokens:64000,
      betas:['server-side-fallback-2026-07-01'],fallbacks:'default',   // 안전 분류기가 거절하면 서버가 다른 모델로 다시 시도
      system,messages:AS.history.slice(-10).map(m=>({role:m.role,content:m.content}))});
    stream.on('text',t=>{text+=t;el.innerHTML=aiRender(text,false);$('aiLog').scrollTop=1e9});
    const msg=await stream.finalMessage();
    if(msg.stop_reason==='refusal')return '이 질문에는 답을 드리기 어려워요. 질문을 바꿔서 다시 물어봐 주세요.';
    if(msg.stop_reason==='max_tokens')text+='\n(답이 길어 중간에 끊겼어요)';
  }catch(e){
    const er=new Error(
      e instanceof Anthropic.AuthenticationError?'API 키가 올바르지 않아요(⚙에서 다시 입력)':
      e instanceof Anthropic.PermissionDeniedError?'이 키로는 해당 모델을 쓸 수 없어요':
      e instanceof Anthropic.RateLimitError?(e.message&&/1분/.test(e.message)?'질문이 많아 잠시 막혔어요. 1분 뒤 다시 물어봐 주세요':'요청이 많아 잠시 막혔어요. 조금 뒤 다시 시도해 주세요'):
      e instanceof Anthropic.APIConnectionError?'Claude 서버에 연결하지 못했어요(네트워크 확인)':
      e instanceof Anthropic.APIError?'Claude API 오류 '+(e.status??'')+' '+(e.message||''):(e.message||String(e)));
    er.llm=true;throw er;
  }
  return aiRender(text,true);
}

/* 팀 공용 Gemini: 중계 서버 /gemini 로 보내고, Gemini 스트리밍(SSE: data: {candidates:[{content:{parts:[{text}]}}]})을 받아 바로 그린다 */
async function askGemini(q,el){
  const system=await aiSystem(q),fail=m=>{const er=new Error(m);er.llm=true;return er};
  let res;
  try{res=await fetch(AI_PROXY.replace(/\/$/,'')+'/gemini',{method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({system,tier:aiTier(),messages:AS.history.slice(-10).map(m=>({role:m.role,content:m.content}))})})}
  catch(e){throw fail('AI 서버에 연결하지 못했어요(네트워크 확인)')}
  if(!res.ok){
    let msg='';try{let j=await res.json();if(Array.isArray(j))j=j[0];msg=j?.error?.message||''}catch(e){}
    throw fail(res.status===429?(/한도를 모두/.test(msg)?msg:/1분/.test(msg)?'질문이 많아 잠시 막혔어요. 1분 뒤 다시 물어봐 주세요':'Gemini 사용 한도에 닿았어요. 잠시 뒤 다시 시도해 주세요'):
      res.status===403?'Gemini 사용 권한이 없어요(관리자: API 키·결제 설정 확인)':
      res.status===400&&/API key/i.test(msg)?'Gemini API 키가 올바르지 않아요(관리자 확인 필요)':
      'AI 서버 오류 '+res.status+(msg?' · '+msg.slice(0,120):''));
  }
  const rd=res.body.getReader(),dec=new TextDecoder(),typer=aiTyper(el);let buf='',text='',finish='',ver=res.headers.get('x-ai-model')||'';
  for(;;){
    const {value,done}=await rd.read();if(done)break;
    buf+=dec.decode(value,{stream:true});
    let n;while((n=buf.indexOf('\n'))>=0){
      const line=buf.slice(0,n).trim();buf=buf.slice(n+1);
      if(!line.startsWith('data:'))continue;
      let ev;try{ev=JSON.parse(line.slice(5))}catch(e){continue}
      if(ev.error){finish='ERROR';continue}
      if(ev.modelVersion)ver=ev.modelVersion;
      const c=ev.candidates?.[0];if(!c)continue;
      for(const p of c.content?.parts||[])if(p.text&&!p.thought)text+=p.text;
      if(c.finishReason)finish=c.finishReason;
      typer.push(text);
    }
  }
  await typer.end();
  if(!text)return finish==='SAFETY'||finish==='PROHIBITED_CONTENT'?'이 질문에는 답을 드리기 어려워요. 질문을 바꿔서 다시 물어봐 주세요.':'답을 받지 못했어요. 다시 물어봐 주세요.';
  if(finish==='MAX_TOKENS')text+='\n(답이 길어 중간에 끊겼어요)';
  else if(!finish||finish==='ERROR')text+='\n(연결이 중간에 끊겨 답이 잘렸어요. 다시 물어봐 주세요)';
  return aiRender(text,true)+aiModelTag(ver);
}

/* ---------- 시작 ---------- */
renderNav();
assistantMount();
if(!location.hash)history.replaceState(null,'',hashFor({page:'home'}));
render();
