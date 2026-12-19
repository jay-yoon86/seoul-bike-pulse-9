/* ============================================================
 * 9조 운영 콘솔 — OPERATION (운영자가 바로 쓰는 정제 지표)
 * 원칙: 숫자·그래프 먼저, 설명은 숫자를 누르면 툴팁으로.
 * 사업 아이디어 연결: 기업권 통근복지 · 반납 유도 포인트 · 따릉이 밸런스(재배치·거치대·인력)
 * ============================================================ */
const BIZ={corp:'사업 · 기업권 통근복지',ret:'사업 · 반납 유도 포인트',bal:'사업 · 따릉이 밸런스'};

/* ---------- 사업 아이디어 금액 산정 기준 (사업자료 원문 계산식 · 팀 추정) ----------
 * 서비스 개요·금액 산정 화면·어시스턴트가 같은 데이터를 쓴다. 단위: 억 원/년 */
// 최종 발표자료(9조 『따릉이 적자, 1년에 23억 줄이는 방법』 11쪽 기대효과, 기본 시나리오) 기준.
// 이전 보고서 숫자(반납 유도 21.7억·17억, 기업 통근권 5.4억·+1억)는 최종 발표에서 기준이 바뀌어 여기서 뺐다.
const BIZ_BASIS=[
  {id:'final',name:'비용 절감 (최종 발표 기준)',result:'연 23.4억',page:'ops-rebal',
   what:'① 자전거 재배치(앱 안내 + 150원)와 ② 대여소 재배치(안 쓰는 칸 이전)로 넘침·못 탐을 줄여 트럭 이동을 약 32만 번 줄이고, ③ 날씨·요일에 맞춰 인력을 조정해요. 시민 인센티브와 앱 운영비를 빼면 연 23.4억, 2025년 적자 176억의 약 13%예요.',
   stages:[
    {title:'재배치·인력 절감',from:'넘침·못 탐 감소 → 반납 막힘 105.8만 건 / 년 감소 (재고 시뮬레이션, 시민 반응률 35%)',
     steps:[['재배치 인건비','막힘 감소 105.8만 건 × 실제 트럭 이동 감소 50% × 절감 몫 60% ≈ 트럭 이동 약 32만 번 × 건당 4,000원',12.7],['재배치 차량비','트럭 이동 약 32만 번 × 건당 2,000원',6.3],['③ 인력 재배치','(인건비 총액 117억 − 12.7억) × 날씨 영향 12.5% × 조정 50%',6.5]],total:['절감 합계',25.5]},
    {title:'비용 절감 (순)',start:25.5,from:'절감 합계 25.5억에서 시작',
     steps:[['요금 수입','못 탐이 줄어 늘어난 대여 요금',0.3],['시민 인센티브','옮겨진 반납 × 150원',-1.7],['앱 유지·운영','연간 유지·운영비',-0.8]],total:['비용 절감',23.3,'23.4억']}],
   assume:['시민 반응률 35%: 서울시 시범 약 18%·뉴욕 약 30%를 참고한 가정','재배치 1건 인건비 4,000원·차량비 2,000원, 절감 몫 60%','50%는 시민 반응률이 아니라 줄어든 막힘 중 실제 트럭 이동이 줄어드는 비율','인건비 총액 117억 중 날씨 영향 12.5%의 절반(50%)을 조정'],
   range:'보수 8.2억(적자의 약 6%) ~ 기본 23.4억 ~ 낙관 51.8억',src:'최종 발표자료 › 11쪽 기대효과 · 밸런스 통합서비스 28p › S22·S23'},
  {id:'inv',name:'투자와 회수',result:'투자 11억 · 약 6개월 회수',page:'ops-return',
   what:'시범 착수 때 한 번 드는 투자예요. 연 23.4억 절감이면 약 6개월이면 회수하고, 투자 1원당 연 약 2.1원의 효과예요.',
   stages:[
    {title:'투자',from:'시범 착수 시 1회',
     steps:[['앱 개발','빈 대여소 안내·150원 적립 앱',5.0],['거치대 이전','하위 20% 대여소의 칸 2,023칸을 붐비는 상위 280곳으로',6.1]],total:['투자 합계',11.1,'11억']}],
   assume:['앱 개발비 5억은 가정','거치대 이전비 6.1억은 팀 산정, 시범에서 확인','회수 기간 = 투자 11억 ÷ 연 23.4억 × 12개월 ≈ 6개월'],
   range:'절감액이 보수 8.2억이면 회수 기간이 길어져요',src:'최종 발표자료 › 11쪽 기대효과 · 13쪽 로드맵'}];
const fmtEok=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(1)+'억';
register('biz-basis',{group:'BUSINESS',title:'금액 산정 기준',icon:'₩',scopes:[],
  desc:'최종 발표자료 기준 비용 절감 연 23.4억과 투자 11억이 어떤 데이터와 가정에서 출발해 어떤 계산을 거쳐 나왔는지 순서대로 보여 줘요. 금액은 팀 시뮬레이션·가정에 따른 값이에요.',
  async render(body){
    const top=`<div class="c-bb-top">${[
        ['23.4억','비용 절감 (연)','2025년 적자 176억의 약 13% · 최종 발표 기준','final'],
        ['19억','①② 자전거·대여소 재배치','트럭 이동 약 32만 번 감소 (인건비 12.7 + 차량비 6.3)','final'],
        ['6.5억','③ 인력 재배치','인건비 총액의 날씨 영향 12.5% × 50% (가정)','final'],
        ['11억 → 6개월','투자와 회수','앱 5억 + 거치대 이전 6.1억','inv']]
      .map(([v,t,d,id])=>`<button class="c-bb-tile" data-bb="${id}"><b>${esc(v)}</b><span>${esc(t)}</span><small>${esc(d)}</small></button>`).join('')}</div>
      <p class="c-bb-how"><span>읽는 순서</span> ① 출발 데이터 <i>→</i> ② 단계별 계산 <i>→</i> ③ 결과 <i>→</i> ④ 가정·범위·출처</p>`;
    const stage=st=>{let run=st.start||0;
      const start=run,pts=[run];st.steps.forEach(x=>pts.push(run=Math.round((run+x[2])*10)/10));
      const max=Math.max(...pts,0.1),pc=v=>(v/max*100).toFixed(1)+'%';let cur=start;
      const rows=st.steps.map(([l,f,v],n)=>{const a=cur,b=Math.round((cur+v)*10)/10;cur=b;
        return `<li class="${v<0?'minus':'plus'}"><span class="c-bb-no">${n+1}</span><div class="c-bb-txt"><b>${esc(l)}</b><small>${esc(f)}</small></div>
          <em>${fmtEok(v)}</em><div class="c-bb-bar"><i style="left:${pc(Math.min(a,b))};width:${pc(Math.abs(b-a))}"></i></div></li>`}).join('');
      const [tl,tv,tn]=st.total;
      return `<div class="c-bb-stage"><h4>${esc(st.title)}</h4><p class="c-bb-from"><span>출발</span>${esc(st.from)}</p>
        ${start?`<ol class="c-bb-steps"><li class="start"><span class="c-bb-no">▶</span><div class="c-bb-txt"><b>시작 금액</b><small>앞 단계 결과</small></div><em>${start.toFixed(1)}억</em><div class="c-bb-bar"><i style="left:0;width:${pc(start)}"></i></div></li>`:'<ol class="c-bb-steps">'}${rows}</ol>
        <div class="c-bb-total"><span>= ${esc(tl)}</span><b>${tn?esc(tn):tv.toFixed(1)+'억'}</b>${tn?`<small>단계 합계 ${tv.toFixed(1)}억 · 발표 표기 기준</small>`:''}</div></div>`};
    const sec=b=>`<section class="c-panel c-bb-sec" id="bb-${b.id}"><div class="c-bb-head"><div><h3>${esc(b.name)}</h3><p>${esc(b.what)}</p></div><b>${esc(b.result)}</b></div>
      <div class="c-bb-flow">${b.stages.map(stage).join('<div class="c-bb-arrow" aria-hidden="true">↓</div>')}</div>
      <div class="c-bb-meta"><div><span>주요 가정</span><ul>${b.assume.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
        <div><span>가정이 바뀌면</span><p>${esc(b.range)}</p></div><div><span>출처</span><p>${esc(b.src)}</p></div></div>
      <div class="c-bb-links"><a href="${hashFor({page:b.page,tab:null})}">${esc(PAGES[b.page]?.title||'')} 화면 →</a><button class="c-btn" data-ai-ask="${esc(b.name)} 금액은 어떻게 계산했어?">어시스턴트에 묻기</button></div></section>`;
    body.innerHTML=top+BIZ_BASIS.map(sec).join('')+`<p class="c-basis-foot">금액은 최종 발표자료 기본 시나리오 기준이에요. 재배치 1건 단가(6,000원)·인건비 총액(117억)·시민 반응률(35%)은 가정이라 시범에서 실측해 다시 계산해요. 계산 단계의 합은 반올림 때문에 발표 표기와 0.1억 안팎으로 다를 수 있어요. 이전 보고서 숫자(반납 유도 21.7억·17억, 기업 통근권 5.4억·+1억)는 기준이 달라 이 화면에서 뺐어요.</p>`;
    body.querySelector('.c-bb-top').onclick=e=>{const t=e.target.closest('[data-bb]');if(t)$('bb-'+t.dataset.bb)?.scrollIntoView({behavior:'smooth',block:'start'})};
  }});

/* ---------- 서비스 개요 ---------- */
register('home',{title:'서비스 개요',scopes:[],
  async render(body){
    const k=await kpiSet('gu:0',JKP.from,JKP.to),pv=JKP.prev,kp=pv?await kpiSet('gu:0',pv.from,pv.to):null;
    const an=MENU.find(g=>g.group==='ANALYSIS').items,op=MENU.find(g=>g.group==='OPERATION').items;
    const link=id=>`<a class="c-flow-item" href="${hashFor({page:id,tab:null})}"><span>${icon(id)}</span>${esc(PAGES[id].title)}</a>`;
    // 최종 발표자료(9조, 따릉이 적자 1년에 23억 줄이는 방법) 기준: 세 가지 재배치로 비용 23.4억 절감. 기업권은 최종 발표에서 빠짐
    const ideas=[
      ['따릉이 밸런스 (최종 제안)','연 23.4억','비용 절감 · 2025년 적자 176억의 약 13%','최종 발표자료 기준(기본 시나리오): 재배치 인건비 12.7억 + 차량비 6.3억 + 인력 재배치 6.5억 + 요금 수입 0.3억 − 인센티브 1.7억 − 앱 유지·운영 0.8억. 투자 11억(앱 5억 + 거치대 이전 6.1억)은 약 6개월이면 회수해요. 시민 반응률 35%·단가·인건비는 가정이라 시범에서 실측해요.','biz-basis'],
      ['①② 자전거·대여소 재배치','연 19억','트럭 이동 약 32만 번 감소','최종 발표자료 기준: 앱이 빈 대여소를 안내하고 반납 시 150원 적립(출퇴근 6시간·넘침 상위 220곳부터), 안 쓰는 칸 2,023칸을 붐비는 곳으로 이전. 트럭 이동이 줄어 재배치 인건비 12.7억 + 차량비 6.3억을 아껴요.','ops-return'],
      ['③ 인력 재배치','연 6.5억','날씨·요일 맞춤 인력 (가정)','최종 발표자료 기준: 인건비 총액의 12.5%가 날씨 영향이고 그 절반을 조정한다는 가정이에요(인건비 총액 117억·조정 50%는 시범에서 확인).','ops-crew']];
    // 페인포인트: 원가절감의 가장 큰 몫인 트럭 재배치를 맨 앞에 둔다 (교수님 피드백)
    const pains=[
      ['트럭 재배치 비용','19억','절감 가능 재배치 비용 / 연','최종 발표자료 기준: 자전거·대여소 재배치로 트럭 이동이 약 32만 번 줄어 재배치 인건비 12.7억 + 차량비 6.3억을 아껴요. 원가 절감에서 가장 큰 몫이라 운영 메뉴 맨 앞에 뒀어요.','ops-rebal','트럭 재배치',true],
      ['쏠림 현상','349만 회','넘침 / 연 (못 탐 339만)','재고 시뮬레이션 기준. 넘침의 45%가 출퇴근 6시간에 몰리고, 넘침 상위 220곳이 전체 넘침의 35%예요.','ops-return','반납 포인트'],
      ['거치대 칸 불균형','14배','칸당 하루 이용 · 상위 10% vs 하위 20%','칸 하나가 하루에 쓰이는 횟수가 상위 10% 대여소 9.5번, 하위 20% 0.7번이에요. 하위 20%의 칸 30%(2,023칸)를 붐비는 상위 280곳으로 옮기는 게 대여소 재배치예요.','an-stock','재고·무재고'],
      ['계절·날씨 수요 변동','2.4배','월별 이용 차이 · 비 오면 −40%','이용은 겨울이 여름의 절반도 안 되고 비·눈 오는 날은 40% 줄어요. 날씨·요일로 필요 인원을 예측해 인력을 조정해요(연 6.5억, 가정).','ops-crew','날씨·계절별 인력 배치']];
    // 금액 산정 기준은 별도 화면(biz-basis)에서 흐름대로 읽게 하고, 여기서는 숫자 관계와 바로가기만 둔다
    const basisHtml=`<section class="c-panel c-basis-jump"><div><b>금액은 어떻게 나왔나요?</b><p><span>재배치 인건비 <em>12.7억</em></span><span>재배치 차량비 <em>6.3억</em></span><span>인력 재배치 <em>6.5억</em></span><span>요금 수입 <em>0.3억</em></span><span>인센티브 <em>−1.7억</em></span><span>앱 유지·운영 <em>−0.8억</em></span><span>합계 <em>연 23.4억</em></span></p></div>
      <div class="c-basis-jump-btns"><a class="c-btn c-btn-primary" href="${hashFor({page:'biz-basis',tab:null})}">산정 흐름 보기 →</a><button class="c-btn" data-ai-ask="23.4억은 어떻게 계산했어?">어시스턴트에 묻기</button></div></section>`;
    body.innerHTML=`<div class="c-hero">
        <section class="c-hero-col bg"><span class="c-hero-tag">추진 배경</span><h3>운영 적자가 커지고 있어요</h3>
          <p class="c-hero-big">127억 <i>→</i> 176억</p><p class="c-hero-sub">2024년 → 2025년 운영 적자 (보도 기준)</p>
          <ul><li>요금은 올리기 어렵고</li><li>출퇴근 쏠림으로 트럭 재배치 비용이 계속 들어요</li></ul></section>
        <section class="c-hero-col goal"><span class="c-hero-tag">목표</span><h3>비용을 1년에 23.4억 줄인다</h3>
          <div class="c-hero-goals"><a href="${hashFor({page:'ops-rebal',tab:null})}"><em>①② 자전거·대여소 재배치</em><b>연 19억</b><small>트럭 이동 약 32만 번 감소</small></a>
          <a href="${hashFor({page:'ops-crew',tab:null})}"><em>③ 인력 재배치</em><b>연 6.5억</b><small>날씨·요일 맞춤 인력 (가정)</small></a></div>
          <p class="c-hero-sub">인센티브·앱 운영비 약 2억을 빼면 연 23.4억, 2025년 적자 176억의 약 13%예요. 투자 11억은 약 6개월이면 회수해요. 시민 반응률 35%·단가·인건비는 가정이라 시범에서 실측해요.</p></section>
        <section class="c-hero-col who"><span class="c-hero-tag">사용 대상</span><h3>따릉이 운영팀</h3>
          <ul class="c-hero-roles"><li><b>운영팀장</b><span>적자 축소 효과·KPI 확인, 보고·의사결정</span><a href="${hashFor({page:'ops-status',tab:null})}">성과 관리 →</a></li>
          <li><b>관제·재배치 담당</b><span>재고 위험 확인, 트럭 작업 지시 (매일)</span><a href="${hashFor({page:'ops-control',tab:null})}">운영 관제 →</a></li>
          <li><b>사업 담당</b><span>반납 안내·인력 배치 운영과 리포트</span><a href="${hashFor({page:'ops-return',tab:null})}">반납 포인트 →</a></li></ul></section></div>
      <div class="c-pains">${pains.map(([t,v,s,tip,p,l,first])=>`<a class="c-pain ${first?'first':''}" href="${hashFor({page:p,tab:null})}">${first?'<em>원가 절감 1순위</em>':''}<span>${esc(t)}</span><b class="c-tipable" ${tipAttr(t,tip)}>${esc(v)}</b><span>${esc(s)}</span><small>${esc(l)} →</small></a>`).join('')}</div>
      <div class="c-kpis">
        ${card('서울 대여',compact(k.rent),{sub:periodLabel(),delta:kp?delta(k.rent,kp.rent):''})}
        ${card('피크 무재고율',pct(k.peakzero),{tip:M.peakzero.tip,delta:kp?delta(k.peakzero,kp.peakzero,{goodDown:true,isPct:true}):''})}
        ${card('손실 대여 (추정)',compact(k.lost),{tip:M.lost.tip,delta:kp?delta(k.lost,kp.lost,{goodDown:true}):''})}
        ${card('500m 대체 불가율',pct(k.noalt),{tip:M.noalt.tip,delta:kp?delta(k.noalt,kp.noalt,{goodDown:true,isPct:true}):''})}</div>
      <div class="c-flow">
        <section class="c-flow-col"><div class="c-flow-head"><b>ANALYSIS</b>${tipText('데이터','ANALYSIS|따릉이 원천 데이터를 속성별(대여·반납, 재고, 회복, 대체 접근성, 이동, 기상)로 보는 영역이에요. 사업 아이디어의 근거가 여기서 나왔어요.')}</div>${an.map(link).join('')}</section>
        <div class="c-flow-arrow" aria-hidden="true">→</div>
        <section class="c-flow-col"><div class="c-flow-head"><b>BUSINESS</b>${tipText('사업 아이디어','사업 아이디어|9조 최종 제안: 분석 데이터로 도출한 세 가지 재배치(자전거·대여소·인력)로 비용을 연 23.4억 줄여요. 숫자에 마우스를 올리면 근거가 보여요.')}</div>
          ${ideas.map(([t,v,s,tip,p])=>`<a class="c-idea" href="${hashFor({page:p,tab:null})}"><span>${esc(t)}</span><b class="c-tipable" ${tipAttr(t,tip)}>${esc(v)}</b><small>${esc(s)}</small></a>`).join('')}</section>
        <div class="c-flow-arrow" aria-hidden="true">→</div>
        <section class="c-flow-col"><div class="c-flow-head"><b>OPERATION</b>${tipText('운영','OPERATION|따릉이 운영팀이 매일 쓰는 화면이에요. 원가 절감 효과가 큰 순서(트럭 재배치 → 반납 유도 → 인력 → 기업권)로 놓았고, 표마다 오른쪽에 볼 점과 할 일을 정리했어요.')}</div>${op.map(link).join('')}</section>
      </div>`+basisHtml;
  }});

const OPS_FARE={v:1000},OPS_BASE={v:'year'};   // 성과 관리 기준선: year | month
/* ---------- KPI 현황 ---------- */
register('ops-status',{group:'PERFORMANCE',title:'KPI 현황',icon:'▦',scopes:['seoul','gu','hub'],biz:[BIZ.bal],
  basis:[['재고·무재고','an-stock','when']],
  desc:'서비스 KPI 4개(빌릴 수 있었나)의 목표 대비 달성 상황과, 사업 성과 지표(트럭 재배치 물량·재배치 작업량·기업 통근권 발급 규모)를 함께 보여줘요. 조치가 필요한 지역·대여소도 골라 줘요.',
  async render(body,alive){
    const key=scopeKey(),{from:d0,to:d1}=JKP,pv=JKP.prev;
    // 기준선: 2025 연간(기본) 또는 선택 기간이 속한 달 전체(계절 영향 보정). 데이터가 2025년뿐이라 같은 달은 선택 기간을 포함해요
    const mon=d=>hDates[d].slice(0,7),bMonth=OPS_BASE.v==='month';
    const b0=bMonth?hDates.findIndex(x=>x.slice(0,7)===mon(d0)):0,b1=bMonth?hDates.length-1-[...hDates].reverse().findIndex(x=>x.slice(0,7)===mon(d1)):LAST;
    const mLbl=d=>+hDates[d].slice(5,7)+'월',baseLbl=bMonth?'2025 '+(mon(d0)===mon(d1)?mLbl(d0):mLbl(d0)+'~'+mLbl(d1)):'2025 연간';
    const [k,kp,kb,kbY]=await Promise.all([kpiSet(key,d0,d1),pv?kpiSet(key,pv.from,pv.to):null,kpiSet(key,b0,b1),kpiSet(key,0,LAST)]);
    if(!alive())return;
    const dLbl=d=>hDates[d]+'('+DOW[dowOf(d)]+')',pName=(PRESETS.find(x=>x[0]===JKP.preset)||[])[1];
    const baseChips=`<div class="c-measure">
      <div><span>측정 기간</span><b>${pName?esc(pName)+' · ':''}${dLbl(d0)}${d1>d0?' ~ '+dLbl(d1):''}</b><small>${JKP.len}일 · 카드의 큰 숫자가 이 기간 값이에요 (K2는 하루 평균)</small></div>
      <div><span>기준선</span><b>${baseLbl} · ${hDates[b0]} ~ ${hDates[b1]}</b><span class="c-chips">${[['year','2025 연간'],['month','같은 달']].map(([v,l])=>`<button data-base="${v}" class="${OPS_BASE.v===v?'on':''}">${l}</button>`).join('')}</span>
        <small>${bMonth?'측정 기간이 속한 달의 2025년 값 · 계절 영향을 줄여요 (측정 기간 포함)':'2025년 1년 전체 값'}</small></div>
      <div><span>목표</span><b>기준선 × (1 − 감축률)</b><small>K1·K2 −20% · K3·K4 −10% (팀 합의 전 제안값) · 측정값이 목표 이하면 달성</small></div></div>`;
    const lostDay=x=>x.lost/x.days;
    const KQ={peakzero:'얼마나 자주 없었나',lost:'그래서 몇 건을 놓쳤나',unrec:'없어진 뒤 얼마나 빨리 채웠나',noalt:'없을 때 근처에 대안이 있었나'};
    const kc=(id,label,keyM,cur,prev,base,fmtv,isPct)=>{
      const target=base*(1-TARGET[keyM]),ok=cur<=target;
      return `<div class="c-kpi ${ok?'ok':'no'}"><div class="c-kpi-label"><span class="c-kid">${id}</span>${tipText(esc(label),M[keyM].tip)}<span class="c-kq">${KQ[keyM]}</span></div>
        <div class="c-kpi-val">${tipText(fmtv(cur),label,'현재 '+fmtv(cur)+' · 목표 '+fmtv(target)+' ('+baseLbl+' '+fmtv(base)+' 대비 −'+TARGET[keyM]*100+'%). '+(ok?'목표를 달성 중이에요.':'목표까지 '+(isPct?((cur-target)*100).toFixed(1)+'%p':fmt(cur-target))+' 남았어요.'))}</div>
        ${progress(cur,target,base,{baseName:baseLbl+' 기준'})}
        <div class="c-kpi-goal">목표 <b>${fmtv(target)}</b> · 기준선 ${fmtv(base)} <i>(−${TARGET[keyM]*100}%)</i></div>
        <div class="c-kpi-sub"><span class="c-badge ${ok?'ok':'no'}">${ok?'목표 달성':'목표 미달'}</span></div></div>`;
    };
    const kpis=`<div class="c-kpis c-kpis4">
      ${kc('K1','피크 무재고율','peakzero',k.peakzero,kp?.peakzero,kb.peakzero,v=>pct(v),true)}
      ${kc('K2','손실 대여 / 일','lost',lostDay(k),kp?lostDay(kp):null,lostDay(kb),v=>fmt(v)+'건',false)}
      ${kc('K3','1시간 내 미회복률','unrec',k.unrec,kp?.unrec,kb.unrec,v=>pct(v),true)}
      ${kc('K4','500m 대체 불가율','noalt',k.noalt,kp?.noalt,kb.noalt,v=>pct(v),true)}</div>
      <h3 class="c-sec">${tipText('참고 지표 · KPI 해석용','참고 지표|목표가 걸린 KPI가 아니라, 위 KPI 숫자를 읽을 때 함께 보는 배경 지표예요. 대여·반납은 이용 규모(이용이 늘거나 줄어서 KPI가 바뀐 건지), 일평균 대여는 연간 평균 대비 계절 영향, 0대율(전 시간)은 하루 24시간 기준이라 평일 출퇴근만 보는 K1과 비교해 문제가 피크에만 있는지 보여줘요.')}<small>이용 규모 · 계절 영향 · 전 시간 0대율 · 목표 없음</small></h3>
      <div class="c-kpis c-mini">
      ${card('대여',compact(k.rent),{delta:kp?delta(k.rent,kp.rent):''})}
      ${card('반납',compact(k.ret),{delta:kp?delta(k.ret,kp.ret):''})}
      ${card('일평균 대여',fmt(k.rent/k.days),{tip:'일평균 대여|선택 기간 대여 ÷ 일수예요.',delta:delta(k.rent/k.days,kbY.rent/365)+' 연간'})}
      ${card('0대율 (전 시간)',pct(k.zero),{tip:M.zero.tip,delta:kp?delta(k.zero,kp.zero,{goodDown:true,isPct:true}):''})}</div>`;
    const src=await srcOf(key);
    // 사업 성과 지표: 원가(트럭·인력)와 매출(기업 통근권)을 물량·규모로 본다. 목표는 팀 합의 전이라 두지 않는다
    const cur=agg(src,d0,d1),base=agg(src,0,LAST),prv=pv?agg(src,pv.from,pv.to):null,pvLen=pv?pv.to-pv.from+1:0;
    const perDay=(a,i,n)=>a[i]/n,mv=perDay(cur,6,JKP.len),mvB=perDay(base,6,LAST+1),nz=perDay(cur,14,JKP.len),nzB=perDay(base,14,LAST+1);
    const corp=S.scope==='hub'?await corpCalc(S.hub):null;
    if(!alive())return;
    const bizKpis=`<h3 class="c-sec">${tipText('사업 성과 지표 · 원가·매출','사업 성과 지표|서비스 목표(운영 적자 축소 + 신규 수익)를 재는 지표예요. 금액이 아니라 물량·규모이고 모두 추정치예요. 목표는 팀 합의 후 정해요.')}<small>물량·규모 · 추정치 · 목표 미설정</small></h3>
      <div class="c-kpis">
      ${card('트럭 재배치 물량',fmt(mv)+'대/일',{sub:'2025 연간 '+fmt(mvB)+'대/일 · 원가(트럭)',delta:prv?delta(mv,perDay(prv,6,pvLen),{goodDown:true})+' 직전':'',tip:'트럭 재배치 물량|위치 변경 유입 후보(같은 자전거의 직전 반납 위치와 다음 대여 위치가 다른 경우)의 일평균이에요. 실제 차량 기록이 아닌 추정치예요. 반납 포인트 효과도 이 물량이 줄었는지로 확인해요.'})}
      ${card('재배치 작업량',fmt(nz)+'회/일',{sub:'2025 연간 '+fmt(nzB)+'회/일 · 원가(인력)',delta:prv?delta(nz,perDay(prv,14,pvLen),{goodDown:true})+' 직전':'',tip:'재배치 작업량 (신규 0대 발생)|직전 정시엔 자전거가 있었는데 이번 정시에 0대가 된 횟수의 일평균이에요. 날씨·계절별 인력 배치의 권장 인원 기준이에요.'})}
      ${card('기업 통근권 적정 발급',corp?fmt(corp.issue)+'명':'역권 선택',{sub:corp?scopeName()+' · 신규 매출':'범위를 역권으로 바꾸면 계산돼요',tip:'기업 통근권 적정 발급 규모|역권 대여소의 평일 08시 출근 반납 여유와 18시 퇴근 대여 여유 중 작은 값이에요. 실제 계약 실적이 아니라 감당 가능한 참고 인원이에요.'})}</div>`;
    let trend;
    if(JKP.len===1){
      const hrs=aggBy(src,d0,d1,t=>t%24,24),bh=aggBy(src,0,LAST,t=>t%24,24);
      trend=panel('시간별 0대율',colChart(Array.from({length:24},(_,h)=>String(h)),hrs.map(a=>ratio(a[1],a[0])),{fmtv:v=>pct(v,0),compare:bh.map(a=>ratio(a[1],a[0])),compareName:'2025 연간',name:hDates[d0],color:COL.bad,hiTop:0}),{tip:M.zero.tip});
    }else{
      const days=aggBy(src,d0,d1,t=>(t/24|0)-d0,JKP.len,PEAK),target=kb.peakzero*(1-TARGET.peakzero);
      trend=panel('K1 피크 무재고율 추이',lineChart(JKP.days().map(shortDate),[
        {name:'피크 무재고율 (평일)',values:days.map(a=>ratio(a[1],a[0])),color:COL.bad,connect:true},
        {name:'목표',values:JKP.days().map(()=>target),color:COL.good,dash:true,width:1.6}],{fmtv:v=>pct(v,0),tipLabel:i=>hDates[d0+i]+' ('+DOW[dowOf(d0+i)]+')'}),{tip:M.peakzero.tip});
    }
    const hrs=aggBy(src,d0,d1,t=>t%24,24);
    const hourPanel=panel('시간대별 무재고 · 순반납',colChart(Array.from({length:24},(_,h)=>String(h)),hrs.map(a=>a[5]-a[4]),{fmtv:v=>compact(v),name:'순반납 (반납−대여)',color:COL.a})+
      colChart(Array.from({length:24},(_,h)=>String(h)),hrs.map(a=>ratio(a[1],a[0])),{fmtv:v=>pct(v,0),name:'0대율',color:COL.bad,hiTop:3,height:150}),
      {tip:'시간대별|위: 순반납이 +인 시간엔 자전거가 쌓이고, −인 시간엔 빠져나가요. 아래: 0대율 상위 3개 시간대가 빨간색이에요.'});
    if(!alive())return;
    // 조치 필요 목록
    let act;
    if(S.scope==='seoul'){
      const [gus,hubs]=await Promise.all([peerValues('gu','peakzero',d0,d1),peerValues('hub','peakzero',d0,d1)]);
      const top=(arr,kind)=>rankBars([...arr].sort((a,b)=>(b.value??-1)-(a.value??-1)).map(x=>({label:x.name,value:x.value,href:hashFor({page:'ops-rebal',scope:kind,[kind]:x.i,tab:null})})),{fmtv:v=>pct(v),limit:7,color:COL.bad});
      act=`<div class="c-grid2">${panel('조치 필요 자치구 · K1',top(gus,'gu'),{tip:'조치 필요 자치구|피크 무재고율이 높은 순이에요. 누르면 해당 구의 트럭 재배치 화면으로 이동해요.'})}${panel('조치 필요 역권 · K1',top(hubs,'hub'),{tip:'조치 필요 역권|누르면 해당 역권의 트럭 재배치 화면으로 이동해요.'})}</div>`;
    }else{
      const st=await stationValues('peakzero',d0,d1);
      const rows=[...st].filter(s=>s.a[0]>=5).sort((a,b)=>(b.a[1]-a.a[1])||(b.value-a.value)).slice(0,10);
      act=panel('조치 필요 대여소 · 피크 0대 시간',rankBars(rows.map(s=>({label:s.label,sub:s.sub||'',value:s.a[1],href:hashFor({page:'ops-control',tab:null,station:s.id})})),{fmtv:v=>fmt(v)+'시간',limit:10,color:COL.bad}),
        {tip:'조치 필요 대여소|평일 출퇴근 피크(07~09·17~19시)에 0대였던 정시 수가 많은 순이에요. 누르면 그 대여소의 트럭 재배치 화면(지도·공급 후보)으로 이동해요.'});
    }
    if(!alive())return;
    const miss=k=>fin(k.cur)&&fin(k.base)&&k.cur>k.base*(1-TARGET[k.key]);
    const K=[{key:'peakzero',cur:k.peakzero,base:kb.peakzero},{key:'unrec',cur:k.unrec,base:kb.unrec},{key:'noalt',cur:k.noalt,base:kb.noalt}];
    const topHour=hrs.map((a,h)=>({h,v:ratio(a[1],a[0])})).filter(x=>fin(x.v)).sort((a,b)=>b.v-a.v)[0];
    const items=[
      {type:'focus',t:`목표 미달 KPI ${K.filter(miss).length+(lostDay(k)>lostDay(kb)*(1-TARGET.lost)?1:0)}개`,d:'카드 위 빨간 선이 미달, 초록 선이 달성이에요. 막대의 검은 눈금이 목표예요.'},
      topHour&&{type:'focus',t:`0대율 최고 ${topHour.h}시 (${pct(topHour.v)})`,d:'이 시간 1~2시간 전에 트럭 보충을 끝내야 해요.'},
      miss(K[0])&&{type:'action',t:'피크 전 사전 보충',d:'K1 미달 → 왼쪽 목록 상위 지역부터 06시·16시 보충 배차.',href:hashFor({page:'ops-rebal',tab:null}),link:'트럭 재배치'},
      miss(K[1])&&{type:'action',t:'0대 후 1시간 내 대응',d:'K3 미달 → 0대 알림 후 가까운 공급 후보에서 옮기는 동선으로.',href:hashFor({page:'ops-control',tab:null}),link:'공급 후보 지도'},
      miss(K[2])&&{type:'action',t:'대체 대여소 확보',d:'K4 미달 → 반납 유도로 인근 대여소 재고를 채워 걸어갈 대안을 만들어요.',href:hashFor({page:'ops-return',tab:null}),link:'반납 포인트'},
      !K.some(miss)&&{type:'action',t:'인력 감축 검토',d:'KPI가 목표 안이면 재배치 인원을 줄일 여지가 있어요.',href:hashFor({page:'ops-crew',tab:null}),link:'날씨·계절별 인력 배치'}];
    // 기대 효과 3 시나리오 (중간 피드백: 비즈니스 가치 정량화)
    const fare=OPS_FARE.v,K2y=kbY.lost;
    const scen=[['보수',.1],['기본',.2],['낙관',.3]].map(([n,r])=>[n,(r*100)+'%',fmt(K2y*r)+'건',fmt1(K2y*r/365)+'건',compact(K2y*r*fare)+'원',pct(kbY.peakzero)+' → '+pct(kbY.peakzero*(1-r))]);
    const scenPanel=withAction(panel('목표 달성 시 기대 효과 · 3 시나리오 ('+scopeName()+', 연간)',
      `<div class="c-chips">${tipText('건당 요금','건당 요금 가정|1시간 이용권 1회 1,000원 기준이에요. 정기권 이용자는 추가 매출이 없을 수 있어 수익 목표가 아니라 규모 환산이에요.')}${[1000,1500,2000].map(f=>`<button data-fare="${f}" class="${fare===f?'on':''}">${fmt(f)}원</button>`).join('')}</div>`+
      dataTable(['시나리오','손실 대여 감소','되찾는 대여 (연)','하루 평균','금액 환산 (연)','피크 무재고율'],scen,{numeric:[0,1,1,1,1,1]}),
      {tip:'산식|되찾는 대여 = 2025 연간 손실 대여(K2) × 감소율. 금액 = 되찾는 대여 × 건당 요금. 트럭 운행비 절감은 차량 기록이 없어 금액에 넣지 않았어요(재배치 인건비·차량비 절감 연 19억은 금액 산정 기준 참고).'}),[
      {type:'focus',t:'기본 시나리오 = K2 목표(−20%)',d:`연 ${fmt(K2y*.2)}건을 되찾는 규모예요.`},
      {type:'action',t:'트럭 절감과 함께 보고',d:'되찾는 대여(이용자 가치) + 재배치 원가 절감(운영비)을 한 장에 묶어 팀장 보고에 써요.',href:hashFor({page:'home'}),link:'서비스 개요'}]);
    body.innerHTML=`<h3 class="c-sec">${tipText('서비스 KPI · 서비스 품질','서비스 KPI|필요할 때 자전거를 빌릴 수 있었는지를 재는 지표예요. 원가를 줄이는 동안 서비스 품질이 떨어지지 않는지 함께 봐요.')}<small>K1~K4 · ${baseLbl} 대비 목표(제안값)</small></h3>`+baseChips+kpis+bizKpis+`<div class="c-grid2">${trend}${hourPanel}</div>`+withAction(act,items)+scenPanel;
    body.querySelectorAll('[data-fare]').forEach(b=>b.onclick=()=>{OPS_FARE.v=+b.dataset.fare;render()});
    body.querySelectorAll('[data-base]').forEach(b=>b.onclick=()=>{OPS_BASE.v=b.dataset.base;render()});
  }});

/* ---------- AX 개선판 화면 (이하림 님) ---------- */
const axCard=card;
/*__AX_MODULE__*/

function syncRadiusHint(){
 const filter=document.getElementById('cFilterNote');
 if(S.page!=='ops-hubdx'||S.scope!=='hub'||!filter)return;
 const id=S.tab==='hub'?'axRadius':'axMapRadius';
 filter.textContent='역 중심 반경 '+$(id).value+'m';
}
function axShow(pane,body){
  document.getElementById(pane).hidden=false;
  syncRadiusHint();

  if(S.tab!=='hourly'&&JKP.len<30&&!body.querySelector('[data-p30]')){body.innerHTML=`<div class="c-note">${tipText('선택 기간 '+JKP.len+'일 · 표본이 적으면 점수 미산정','개입 점수|대여소 점수는 유효 관측 30회·재고 있는 관측 10회 이상일 때만 계산돼요. 7일·평일·특정 시간대로 좁히면 점수가 비는 대여소가 많아요. 30일 이상을 권장해요.')} <a href="${hashFor({from:Math.max(0,JKP.to-29),to:Math.max(29,JKP.to)})}" data-p30>30일로 확장 →</a></div>`;
    body.querySelector('[data-p30]').onclick=e=>{e.preventDefault();const end=Math.max(29,JKP.to);setPeriod(end-29,end,'custom');go({station:PulseOps.station})}}
}







/* '대체 불가 역권 보충'은 트럭 재배치 화면 ① 단계로 합침. 예전 링크는 트럭 재배치로 보낸다 */
register('ops-priority',{group:'OPERATION',title:'트럭 재배치',icon:'⌖',scopes:['hub'],
  async render(){location.replace(hashFor({page:'ops-rebal',tab:null}))}});
register('ops-rebal',{group:'OPERATION',title:'트럭 재배치',icon:'⌖',scopes:['gu','hub'],biz:[BIZ.bal],
  basis:[['재고 회복','an-recover','where']],
  desc:'선택 범위의 트럭 재배치 물량·피크 무재고·우선 보충 대여소를 요약하고 제언을 보여 줘요. 어느 역권부터 채울지는 「운영 데이터 분석」, 대여소·시각별 보충 계획과 실행 관리는 「운영 관제」에서 이어 봐요.',
  async render(body,alive){
    const go2=`<div class="c-jump">
      <a href="${hashFor({page:'ops-hubdx',tab:null})}"><b>① 운영 데이터 분석 →</b><span>15개 역권을 수요·500m 대체 불가율로 비교해 먼저 채울 역권을 골라요.</span></a>
      <a href="${hashFor({page:'ops-control',tab:null})}"><b>② 운영 관제 →</b><span>정시 재고 현황 · 공급 후보 지도 · 재배치 실행 관리 · AX 사전 예측</span></a></div>`;
    body.innerHTML=go2+'<div class="c-loading">요약을 계산하는 중…</div>';
    const html=await rebalSummary(alive);if(alive())body.innerHTML=go2+html;
  }});
// 같은 화면을 다시 그릴 때(관제 시각 진행·시각 변경 등) 보던 스크롤 위치를 유지한다.
// 다시 그리는 동안 본문 높이가 '불러오는 중'으로 줄면 브라우저가 맨 위로 올라가므로, 높이를 잠시 고정했다가 위치를 되돌린다.
// 위쪽 표의 줄 수가 시각마다 달라지므로, 스크롤 숫자 대신 '보고 있던 패널'(예: 재배치 공급지 탐색)을 기준으로 같은 화면 위치에 되돌린다.
const refreshConsole=async()=>{
  const b=$('cBody'),y=scrollY,line=150;
  // 기준 패널: id가 있는 영역 또는 .c-panel(운영 종합 현황의 자치구 비교·우선 대응 등, id가 없으면 순번으로 찾음)
  const pick=()=>[...b.querySelectorAll('[id], .c-panel')];
  const keyOf=(el,list)=>el.id||'#'+list.filter(x=>!x.id).indexOf(el);
  let anchor=null,off=0,best=1e9;const before=pick();
  before.forEach(el=>{
    if(el.offsetHeight<120||getComputedStyle(el).position==='sticky')return;
    const r=el.getBoundingClientRect();
    if(r.bottom<=line||r.top>=innerHeight)return;
    const d=Math.abs(r.top-line);if(d<best){best=d;anchor=keyOf(el,before);off=r.top}
  });
  b.style.minHeight=b.offsetHeight+'px';
  try{await render()}finally{
    b.style.minHeight='';
    const after=pick(),el=!anchor?null:anchor[0]==='#'?after.filter(x=>!x.id)[+anchor.slice(1)]:document.getElementById(anchor);
    if(el)scrollBy(0,el.getBoundingClientRect().top-off);else if(Math.abs(scrollY-y)>1)scrollTo(0,y);
  }
};
// 운영 종합 현황의 일별 블록과 결정트리 파라미터를 한 번만 읽는다.
const PulseOps=(()=>{
 let D, day, hour=7, horizon=1, chosen, mapMode='stock', points=[], picked, state, observer;
 // 별도 검증된 결정트리와 구분되는 현장 점검용 휴리스틱이다.
 let predLimit=8, predHorizon=1;
 function forecastPanel(){
  return `<section class="c-panel" id="axPrediction">
    <div class="c-panel-head"><h2>AX 기반 사전 예측</h2><span class="ax-model-tag">휴리스틱 예측 모델</span></div>
    <p class="op-note">현재 재고, 같은 요일·시간의 과거 부족 패턴, 직전 1시간의 순유출 압력을 결합해 1~2시간 후 부족 위험을 추정합니다.</p>
    <div class="op-tools ax-pred-controls">
      <label>예측 시차<select id="axPredHorizon"><option value="1">1시간 후</option><option value="2">2시간 후</option></select></label>
      <label>표시 개수<select id="axPredTop"><option value="8">상위 8곳</option><option value="12">상위 12곳</option></select></label>
    </div>
    <div id="axPredKpi" class="c-kpis"></div>
    <div id="axPredInsight" role="status"></div>
    <div id="axPredTable"></div>
    <details class="ax-criteria"><summary>위험도 산식 및 보충 기준</summary>
      <p>같은 요일·시간 0대율 45% + 재고 부족도 35% + 순유출 비율 20%입니다. 같은 조건 0대율은 2025년 중 기준 시각 이전의 같은 요일, 예측 대상 시간에서 장기 0대와 미관측을 제외해 계산합니다.</p>
      <p>재고 부족도는 5대에서 현재 재고를 뺀 뒤 5로 나눕니다. 순유출 압력은 직전 1시간의 대여 수에서 반납 수를 뺀 값입니다. 산식에는 이를 대여·반납 합계로 나눈 비율을 씁니다. 음수와 거래가 없는 경우는 0으로 둡니다.</p>
      <p>75% 이상은 사전 보충, 55% 이상 75% 미만은 예방 모니터링입니다. 보충량은 목표 5대까지 부족량에 양의 순유출량 절반을 더하고 올림하여 1~4대로 제한합니다. 중위험은 1대를 제안합니다.</p>
      <p>이 점수는 점검 순서를 위한 가정입니다. 상단의 결정트리 경보와는 기준이 다릅니다. 실제 모의 작업은 공급지의 여유 재고를 확인하고 건당 최대 3대로 제한합니다.</p>
    </details>
  </section>`;
 }
 function forecastScore(histZero,stockNow,rentNow,returnNow){
  const scarcity=Math.max(0,(5-stockNow)/5);
  const flow=Math.max(0,rentNow-returnNow)/Math.max(1,rentNow+returnNow);
  return .45*histZero+.35*scarcity+.20*flow;
 }
 function showForecast(data){
  const k=$('axPredKpi'),summary=$('axPredInsight'),out=$('axPredTable');
  const t=state.d*24+state.h, future=t+predHorizon;
  const rows=data?.[predHorizon]||[];
  k.innerHTML='';out.innerHTML='';
  if(future>=8760||!rows.length){
   summary.textContent=future>=8760?'예측 시각이 2025년 관측 범위를 벗어납니다. 기준 시각을 앞당겨 주세요.':
    '현재 관측과 같은 요일·시간의 과거 기록을 모두 갖춘 대여소가 없습니다. 장기 0대와 미관측은 제외합니다.';
   return;
  }
  const best=rows.slice(0,predLimit),lead=best[0];
  const critical=best.filter(r=>r.pred>=.75).length;
  const watch=best.filter(r=>r.pred>=.55&&r.pred<.75).length;
  const qty=best.reduce((n,r)=>n+r.suggest,0);
  const targetTime=(Math.floor(future/24)===state.d?'':hDates[Math.floor(future/24)]+' ')+pad(future%24)+':00';
  k.innerHTML=[
   card('+'+predHorizon+'시간 위험 상위',esc(name(lead.i)),{sub:pct(lead.pred)+' · 현재 '+stock(lead)}),
   card('사전 보충 필요',critical+'곳',{sub:targetTime+' 예상 고위험'}),
   card('예방 모니터링',watch+'곳',{sub:'중위험 구간'}),
   card('권장 선제 보충',qty+'대',{sub:'표시한 '+best.length+'곳 합계'})
  ].join('');
  summary.innerHTML=`<strong>AX 예측 해석</strong>
    <p>${time()} 기준, ${predHorizon}시간 후(${targetTime}) 부족 위험이 가장 높은 곳은 <b>${esc(name(lead.i))}</b>이며 위험도는 <b>${pct(lead.pred)}</b>입니다.</p>
    <p>${esc(scopeName())}에서 예측 가능한 ${fmt(rows.length)}곳 중 상위 ${best.length}곳을 표시합니다. 같은 요일·시간의 과거 0대율과 현재 재고, 직전 순유출을 반영한 점검용 점수입니다.</p>`;
  out.innerHTML=table(['대여소','현재 재고',predHorizon+'시간 후 위험도','같은 조건 0대율','순유출 압력','권장 조치'],best.map(r=>[
    station(r.i),stock(r),'<b>'+pct(r.pred)+'</b>',`<span title="단기 0대 ${r.z}회 / 유효 관측 ${r.n}회">${pct(r.z/r.n)}</span>`,fmt(r.diff),
    r.pred>=.75?'사전 보충 필요 · '+r.suggest+'대':r.pred>=.55?'예방 모니터링 · 1대':'정상 관찰'
  ]));
 }
 async function startForecast(){
  const host=$('axPrediction'),snapshot=state;
  const h=$('axPredHorizon'),n=$('axPredTop'),summary=$('axPredInsight');
  h.value=predHorizon;n.value=predLimit;
  const data=[[],[],[]],t=snapshot.d*24+snapshot.h;
  let ready=false;
  h.onchange=n.onchange=()=>{
   predHorizon=Number(h.value);predLimit=Number(n.value);
   if(ready)showForecast(data);
  };
  const rows=snapshot.rows.filter(r=>r.v!=null&&!r.long);
  try{
   for(let j=0;t>0&&t<8759&&j<rows.length;j+=48){
    if(!host.isConnected)return;
    summary.textContent='같은 요일·시간의 과거 관측 계산 중 · '+fmt(j)+' / '+fmt(rows.length)+'곳';
    const batch=rows.slice(j,j+48);
    const series=await Promise.all(batch.map(r=>AX.stationHistory(D.stations[r.i][0])));
    if(!host.isConnected)return;
    batch.forEach((r,index)=>{
     const s=series[index];if(!s)return;
     // 선택 정시에 끝난 거래만 사용한다. 선택 정시 이후 거래는 참조하지 않는다.
     const rent=s.series[8760+t-1],ret=s.series[17520+t-1];
     if(rent===65535||ret===65535)return;
     for(const lag of [1,2]){
      if(t+lag>=8760)continue;
      let z=0,count=0;
      for(let u=t+lag-168;u>=0;u-=168){
       const v=s.series[u];if(v===65535||(v===0&&(s.flags[u]&1)))continue;
       count++;if(v===0)z++;
      }
      if(!count)continue;
      const diff=rent-ret,pred=forecastScore(z/count,r.v,rent,ret);
      const suggest=pred>=.75?Math.max(1,Math.min(4,Math.ceil(5-r.v+Math.max(0,diff)/2))):pred>=.55?1:0;
      data[lag].push({i:r.i,v:r.v,z,n:count,pred,diff,suggest});
     }
    });
   }
   for(const lag of [1,2])data[lag].sort((a,b)=>b.pred-a.pred||a.v-b.v||a.i-b.i);
   ready=true;if(host.isConnected)showForecast(data);
  }catch(e){if(host.isConnected)summary.textContent='예측 이력을 불러오지 못했습니다. '+e.message}
 }

 const cache=new Map(),pad=x=>String(x).padStart(2,'0'),name=i=>D.stations[i][1]+' · '+D.stations[i][0];
 function db(){
  if(!D){
   const text=$('ctHtml').textContent;
   const marker='id="city-data" type="application/json">';
   const start=text.indexOf(marker)+marker.length;
   D=JSON.parse(text.slice(start,text.indexOf('<',start)));
  }
  return D;
 }
 const key='sbp-control-tower-tasks-v1';
 let tasks=[],persistent=true;
 function read(){
  try{let list=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(list))tasks=list}catch{persistent=false}
 }
 async function load(d){if(d<0||d>=365)return null;if(cache.has(d))return cache.get(d);const job=(async()=>{const raw=Uint8Array.from(atob(D.blocks[d]),c=>c.charCodeAt(0));const a=new Uint16Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());if(a.length!==D.stations.length*24)throw Error('재고 블록 오류');for(let i=0;i<D.stations.length;i++)for(let h=1;h<24;h++)a[i*24+h]=(a[i*24+h]+a[i*24+h-1])&65535;return a})();cache.set(d,job);if(cache.size>10)cache.delete(cache.keys().next().value);try{return await job}catch(e){cache.delete(d);throw e}}
 function decode(a){return a===65535||a==null?{v:null,long:false}:{v:a&32767,long:!!(a&32768)}}function rawAt(a,i,h){return a?.[i*24+h]??65535}function model(i,h,d,a,prev,horizon){const x=decode(rawAt(a,i,h));if(d<D.split||d*24+h+horizon>=8760||x.v==null||x.long)return null;const p=decode(h?rawAt(a,i,h-1):rawAt(prev,i,23)).v,features=[Math.min(x.v,100),p==null?0:Math.max(-30,Math.min(30,x.v-p)),p==null?0:1,h,(d+2)%7>=5?1:0,D.rates[i]],nodes=D.models[horizon].nodes;let n=nodes[0];while(n.length>1)n=nodes[features[n[0]]<=n[1]?n[2]:n[3]];return n[0]}
 function stat(rows){let s={total:rows.length,known:0,long:0,zero:0,low:0,available:0,missing:0,eligible:0,high:0,expected:0};for(const r of rows){if(r.v==null){s.missing++;continue}s.known++;if(r.long){s.long++;continue}if(r.v===0)s.zero++;else{s.available++;if(r.v<5)s.low++}if(r.p!=null){s.eligible++;s.high+=r.p>=.5;s.expected+=r.p}}s.rate=s.known>s.long?s.zero/(s.known-s.long):null;return s}
 function dist(i,j){const a=D.stations[i],b=D.stations[j];if(!Number.isFinite(a[3])||!Number.isFinite(b[3])||!Number.isFinite(a[4])||!Number.isFinite(b[4]))return Infinity;const k=Math.PI/180,dp=(b[3]-a[3])*k,dl=(b[4]-a[4])*k;return 12742000*Math.asin(Math.sqrt(Math.sin(dp/2)**2+Math.cos(a[3]*k)*Math.cos(b[3]*k)*Math.sin(dl/2)**2))}
  function drawMap(){
  const c=$('opMap');if(!c||!state)return;
  const w=c.clientWidth,h=c.clientHeight,ratio=Math.min(2,devicePixelRatio||1);
  if(!w||!h)return;
  c.width=w*ratio;c.height=h*ratio;
  const ctx=c.getContext('2d');ctx.scale(ratio,ratio);
  ctx.fillStyle='#f7f9fc';ctx.fillRect(0,0,w,h);
  const valid=state.rows.filter(r=>D.stations[r.i].slice(3,5).every(Number.isFinite));
  points=[];
  if(!valid.length){ctx.fillStyle='#64768b';ctx.fillText('좌표가 연결된 대여소 없음',15,25);return}
  const center=HUBS[S.hub],polys=geoInit().polys.filter(p=>S.scope==='seoul'||S.scope==='gu'&&p.name===GU[S.gu]);
  const coords=valid.map(r=>[D.stations[r.i][4],D.stations[r.i][3]]);
  if(S.scope==='hub')coords.push([center.lon-.006,center.lat-.0048],[center.lon+.006,center.lat+.0048]);
  for(const poly of polys)for(const ring of poly.rings)coords.push(...ring);
  const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]);
  const project=projector(w,h,16,{minX:Math.min(...xs),maxX:Math.max(...xs),minY:Math.min(...ys),maxY:Math.max(...ys)});
  ctx.lineWidth=1;ctx.strokeStyle='#bfd0e3';ctx.fillStyle='#eaf1fa';
  for(const poly of polys)for(const ring of poly.rings){
   ctx.beginPath();for(const pt of ring)ctx.lineTo(...project(pt));ctx.closePath();ctx.fill();ctx.stroke();
  }
  if(S.scope==='hub'){
   const [x,y]=project([center.lon,center.lat]),rad=y-project([center.lon,center.lat+.5/111.195])[1];
   ctx.beginPath();ctx.arc(x,y,rad,0,Math.PI*2);ctx.fill();ctx.setLineDash([5,4]);ctx.stroke();ctx.setLineDash([]);
   ctx.fillStyle='#60748d';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText('500m',x,y-rad-5);ctx.textAlign='left';
   ctx.fillStyle='#1f6feb';ctx.fillRect(x-4,y-4,8,8);
   ctx.fillStyle='#203957';ctx.font='bold 12px sans-serif';ctx.fillText('■ '+center.name,12,20);
  }
  const colors=['#d1453b','#dc9216','#1a8f5c','#78769e','#a4b3c7'];
  const tone=r=>r.v==null?4:r.long?3:mapMode==='risk'?(r.p==null?4:r.p>=.5?0:r.p>=.25?1:2):(r.v===0?0:r.v<5?1:2);
  for(const r of valid.sort((a,b)=>Number(a.i===picked)-Number(b.i===picked)||tone(b)-tone(a))){
   const s=D.stations[r.i],[x,y]=project([s[4],s[3]]),active=r.i===picked;
   const radius=active?7:S.scope==='seoul'?(tone(r)===0?2.6:1.65):S.scope==='hub'?6:3.6;
   ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fillStyle=colors[tone(r)];ctx.fill();
   if(active||S.scope!=='seoul'){ctx.strokeStyle=active?'#102640':'white';ctx.lineWidth=active?2:1;ctx.stroke()}
   points.push({i:r.i,x,y});
  }
  ctx.font='12px sans-serif';ctx.fillStyle='#47627e';
  const labels=(mapMode==='stock'?['단기 0대','1~4대','5대 이상']:['50% 이상','25~50% 미만','25% 미만']).concat(['장기 0대','미관측·미예측']);
  $('opLegend').innerHTML=labels.map((t,i)=>`<span><i style="background:${colors[i]}"></i>${t}</span>`).join('');
  const focus=points.find(p=>p.i===picked);
 if(focus){
  const text=D.stations[picked][0]+' · '+stock(state.all[picked]),width=ctx.measureText(text).width+16;
  const x=Math.max(2,Math.min(w-width-2,focus.x-width/2)),y=focus.y<38?focus.y+12:focus.y-35;
  ctx.fillStyle='#183657';ctx.fillRect(x,y,width,22);ctx.fillStyle='#fff';ctx.fillText(text,x+8,y+15);ctx.fillStyle='#47627e';
 }
 ctx.fillText('북 ↑' ,w-38,18);
 }

 const dayStr=d=>hDates[d];
 function trend(){const {rows,a,h,d,horizon,stats}=state,W=540,H=270,L=42,R=22,T=20,B=35,v=Array.from({length:h+1},(_,j)=>(()=>{const z=stat(rows.map(r=>decode(rawAt(a,r.i,j))));return z.known>z.long?z.zero:null})());const exp=stats.eligible?stats.expected:null,max=Math.max(1,...v.filter(n=>n!=null),exp??0)*1.15,x=j=>L+j*(W-L-R)/23,y=z=>H-B-z/max*(H-T-B);let svg='';for(let j=0;j<=4;j++){const n=max*j/4;svg+=`<line x1="${L}" x2="${W-R}" y1="${y(n)}" y2="${y(n)}" stroke="#dfe7ee"/><text x="${L-5}" y="${y(n)+4}" text-anchor="end" font-size="11" fill="#60758b">${Math.round(n)}</text>`}for(let j=0;j<24;j+=3)svg+=`<text x="${x(j)}" y="${H-10}" text-anchor="middle" font-size="11" fill="#60758b">${pad(j)}시</text>`;svg+=`<path d="${v.map((n,j)=>n==null?'':`${j===0||v[j-1]==null?'M':'L'}${x(j)} ${y(n)}`).join(' ')}" fill="none" stroke="#326b9d" stroke-width="2.5"/>${v.map((n,j)=>n==null?'':`<circle cx="${x(j)}" cy="${y(n)}" r="2.6" fill="#326b9d"><title>${j}시 ${n}곳</title></circle>`).join('')}<line x1="${x(h)}" x2="${x(h)}" y1="${T}" y2="${H-B}" stroke="#8193a5" stroke-dasharray="4 3"/>`;if(exp!=null&&h+horizon<=23)svg+=`<circle cx="${x(h+horizon)}" cy="${y(exp)}" r="6" fill="#b9584f"/><text x="${Math.min(W-45,x(h+horizon))}" y="${Math.max(13,y(exp)-10)}" text-anchor="middle" font-size="11" fill="#a85249">예상 ${Math.round(exp)}</text>`;$('trend').innerHTML=svg;$('trendNote').textContent='파란 선: 당일 단기 0대 관측 수. 붉은 점: 현재 예측 대상의 0대 확률 합계(기대 건수), 고위험 대여소 수와는 다름.';$('forecastNote').innerHTML=stats.eligible?`<b>선제 대응</b> · ${dayStr(d+Math.floor((h+horizon)/24))} ${pad((h+horizon)%24)}:00 예상 0대 ${fmt(Math.round(stats.expected))}곳 (확률 합계), 경보 기준 50% 이상 ${fmt(stats.high)}곳. 미래 관측은 노출하지 않습니다.`:'<b>예측 미표시</b> · 9~12월 검증 구간 및 미래 목표 시각이 연내에 존재하는 경우에만 예측합니다.'}
 function supplyMap(r,alt,donors){
  const center=D.stations[r.i];
  if(!Number.isFinite(center[3])||!Number.isFinite(center[4])||(!alt&&!donors.length))return '';
  const points=donors.slice(0,5).map((s,i)=>[s,String(i+1),'#235c9b']);
  if(alt&&!points.some(([s])=>s.i===alt.i))points.push([alt,'A','#278273']);
  return `<div class="op-near"><svg viewBox="-124 -124 248 248" role="img" aria-label="선택 대여소 중심 500m 및 1km 공급 후보">
   <circle r="108" fill="#f4f8fc" stroke="#c8d8e7"/><circle r="54" fill="#e6f0fb" stroke="#a4bad0" stroke-dasharray="3 3"/>
   <text x="88" y="-90" font-size="10" fill="#536881">북 ↑</text>
   ${points.map(([s,n,c])=>{
    const t=D.stations[s.i],x=(t[4]-center[4])*12009*Math.cos(center[3]*Math.PI/180),y=(center[3]-t[3])*12009;
    return `<g><title>${esc(name(s.i))}</title><path d="M0 0L${x} ${y}" stroke="${c}" opacity=".45"/><circle cx="${x}" cy="${y}" r="8" fill="${c}"/><text x="${x}" y="${y+3}" text-anchor="middle" font-size="9" fill="white">${n}</text></g>`
   }).join('')}<circle r="5" fill="#bf5044"/></svg><div><b>공급 후보 위치 · 반경 500m / 1km</b>
   ${points.map(([s,n,c])=>`<p><b style="color:${c}">${n}</b>　${esc(name(s.i))} · ${Math.round(s.d)}m ${alt?.i===s.i?' · 최단 대체':''}</p>`).join('')}</div></div>`;
 }
 const note=t=>`<div class="op-note">${t}</div>`;
 const grid=items=>`<div class="c-kpis">${items.map(([k,v,sub])=>card(k,v,{sub})).join('')}</div>`;
 const table=(headers,rows)=>rows.length?`<div class="op-table"><table><thead><tr>${headers.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(cells=>'<tr>'+cells.map((c,i)=>`<td data-label="${headers[i]}">${c}</td>`).join('')+'</tr>').join('')}</tbody></table></div>`:note('선택 조건에 해당하는 항목이 없습니다.');
 const btn=(attr,label)=>`<button type="button" ${attr}>${esc(label)}</button>`;
 const station=i=>btn('data-pick='+i,name(i));
 const stock=r=>r.v==null?'미관측':r.long?'장기 0대':r.v+'대';
 const risk=p=>p==null?'—':`<b class="${p>=.5?'op-hot':''}">${pct(p)}</b>`;
 const time=()=>hDates[day]+' '+pad(hour)+':00';
 function models(){
  const data=db();
  const metrics=[1,2].flatMap(h=>{
   const m=data.models[h];
   return [[h+'시간 · 결정트리',fmt(m.test),pct(m.model.precision),pct(m.model.recall),m.model.f1.toFixed(3),m.pr_auc.toFixed(3)],
    [h+'시간 · 3대 이하 규칙',fmt(m.test),pct(m.base.precision),pct(m.base.recall),m.base.f1.toFixed(3),'—']];
  });
  return withAction(panel('AX 예측 모델 성능 검증',
    note('서울 전체 · 2025년 1~8월 학습, 9~12월 검증 · 지역 및 기간 필터와 무관한 고정 검증 표본입니다.')+
    table(['시차 / 방식','검증 표본','정밀도','재현율','F1','PR-AUC'],metrics)+
    note('정밀도는 경보 중 실제 0대 비율, 재현율은 실제 0대 중 탐지 비율입니다. F1은 두 지표의 조화평균입니다. PR-AUC는 임계값에 따른 정밀도·재현율 곡선 아래 면적입니다.')),
    [{type:'focus',t:'1시간 예측 정밀도 '+metrics[0][2],d:'3대 이하 규칙의 정밀도는 '+metrics[1][2]+'입니다. 결정트리를 쓰면 불필요한 출동 후보를 줄일 수 있습니다.'},
    {t:'누락 위험 점검',d:'2시간 예측 재현율은 '+metrics[2][3]+'입니다. 경보가 없어도 현재 재고를 함께 확인하세요.',href:hashFor({page:'ops-control',station:chosen}),link:'운영 관제'}])+
    panel('지표 정의 및 운영 한계',`<div class="c-grid2">
    <div><p><b>무엇을 예측하나요?</b><br>1·2시간 뒤 정시 재고가 0대일 위험입니다. 현재 재고(최대 100대), 직전 대비 증감(±30대), 직전 관측 여부, 시각, 주말 여부, 1~8월 대여소별 0대율을 사용합니다. 미래 재고는 입력에서 제외합니다.</p>
    <p><b>예측 범위</b><br>현재 미관측과 장기 0대는 제외합니다. 목표 시각이 연내인 9~12월만 표시하며, 검증 표본에는 목표 시각의 관측도 필요합니다. 위험 점수는 결정트리 잎의 학습 표본 비율이고 별도 확률 보정은 하지 않았습니다. 50% 이상을 고위험으로 분류합니다.</p>
    <p><b>재고 확보율과 단기 0대율</b><br>관측 대여소에서 장기 0대를 제외한 수가 공통 분모입니다. 재고 확보율은 1대 이상, 단기 0대율은 0대인 대여소의 비율입니다.</p></div>
    <div><p><b>관제와 사후 분석의 차이</b><br>관제에서는 선택 정시까지 연속 24회 이상 0대인 경우만 장기 점검으로 구분합니다. 미관측 시 연속 기록이 끊깁니다. 사후 분석에서는 24회 이상 연속된 구간 전체를 제외합니다.</p>
    <p><b>공급지 선정과 이동 가정</b><br>1km 안에서 재고 10대 이상, 예측 가능 시 위험 20% 미만인 곳을 찾습니다. 같은 시각에 배정한 수량을 빼고 8대 이상 남겨야 합니다. 목표 5대, 한 건 최대 3대는 시범 운영 가정입니다. 시각별 모의 작업은 다른 시각의 관측 재고를 바꾸지 않습니다.</p>
    <p><b>실제 운영에 필요한 자료</b><br>실시간 재고, 대여소 운영 상태·거치 용량, 차량 경로와 비용, 작업 서버와 권한, 현장 처리 기록이 필요합니다. 예측 성능만으로 대여 실패나 재배치 효과를 측정할 수 없습니다.</p></div>
    </div>`+note('자료 · 2025년 서울 따릉이 정시 재고, 대여·반납 및 기상 자료와 운영 종합 현황의 검증 결과'));
 }
 function nearby(r){
  return state.all.filter(s=>s.i!==r.i&&s.v>=5&&!s.long).map(s=>({...s,d:dist(r.i,s.i)})).filter(s=>s.d<=1000).sort((a,b)=>a.d-b.d);
 }
 // 한 시점에 등록한 작업과 함께 제안하는 작업의 공급 여유를 모두 차감한다.
 function propose(){
  const allocated=tasks.filter(t=>t.time===time());
  const assigned=new Set(allocated.map(t=>t.i)), used=new Map();
  for(const t of allocated)used.set(t.donor,(used.get(t.donor)||0)+t.qty);
  const targets=state.ordered.filter(r=>!assigned.has(r.i)&&!r.long&&r.v!=null&&(r.v===0||(r.v<5&&r.p>=.5)));
  const plans=targets.slice(0,20).map(r=>{
   const near=nearby(r), alt=near.find(s=>s.d<=500);
   const src=near.find(s=>s.v>=10&&(s.p==null||s.p<.2)&&s.v-(used.get(s.i)||0)>8);
   if(!src)return {r,alt,qty:0};
   const qty=Math.min(3,5-r.v,src.v-8-(used.get(src.i)||0));
   used.set(src.i,(used.get(src.i)||0)+qty);
   return {r,alt,src,qty,left:src.v-used.get(src.i)};
  });
  return {plans,total:targets.length};
 }
 function batch(){
  const {plans,total}=propose(),match=plans.filter(p=>p.qty>0);
  const summary=total?'미등록 대상 '+total+'곳 중 '+plans.length+'곳 검토 · 공급 가능 '+match.length+'곳 · 총 '+match.reduce((a,p)=>a+p.qty,0)+'대 이동 제안':'선택 구역에 추가로 자동 추천할 작업이 없습니다.';
  const decision=p=>p.src?'보충':p.alt?'대체 안내':'외부 공급 확인';
  $('opBatch').innerHTML=panel('재배치 작업 후보',note(summary)+
   (total?table(['보충 대상','재고','공급지 / 대체지','직선거리','제안','배정 후 잔여','모의 작업'],plans.map(p=>{
    const site=p.src||p.alt;
    return [station(p.r.i),stock(p.r),site?esc(name(site.i))+(p.src&&p.src.p==null?' · 예측 미확인':''):'—',site?Math.round(site.d)+'m':'—',p.qty?p.qty+'대':decision(p),p.qty?p.left+'대':'—',p.qty?btn('data-plan='+p.r.i,'등록'):'—'];
   })): '')+note('단기 0대 또는 고위험 저재고 대여소 중 상위 20곳입니다. 같은 시각의 등록 작업과 위 목록의 앞선 추천 수량을 모두 차감합니다.'),{right:btn('id="opPlanCsv" '+(total?'':'disabled'),'후보 CSV')});
  $('opPlanCsv').onclick=()=>download('plans',['기준 시각','대상','재고','0대 확률','판정','공급지 또는 대체지','거리(m)','권장 수량','예상 잔여'],plans.map(p=>[time(),name(p.r.i),p.r.v,p.r.p,decision(p),p.src||p.alt?name((p.src||p.alt).i):'',p.src||p.alt?Math.round((p.src||p.alt).d):'',p.qty,p.left]));
  $('opBatch').querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>{
   const proposal=plans.find(p=>p.r.i===+b.dataset.plan);
   registerMove(proposal.r.i,proposal.src.i,proposal.qty);
  });
 }
 function registerMove(i,src,qty){
  if(persistent)read();
  const r=state.all[i],{donors,done}=plan(r),s=donors.find(v=>v.i===src);
  if(done||!s||r.v==null||r.long||r.v>=5||qty>s.qty){jobs();batch();select(picked);return}
  picked=i;
  const t={key:time()+':'+i,time:time(),i,donor:src,qty:qty??s.qty,status:stages[0],owner:'',created:new Date().toISOString()};
  tasks.push(t);save(t);$('opJobs').scrollIntoView({block:'start'});
 }
 function download(type,headers,rows){
  const q=v=>'"'+String(v??'').replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"';
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff',[headers,...rows].map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  a.download='ops-'+type+'-'+hDates[day]+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 }
 function region(districts){
  const field=$('opSort').value;
  const sorted=districts.slice().sort((a,b)=>(b[field]??-1)-(a[field]??-1)||b.zero-a.zero);
  $('opDistricts').innerHTML=table(['자치구','관측','단기 0대','0대율','저재고','고위험','장기 0대','미관측'],sorted.map(g=>[
   btn('data-gu='+g.i,g.g+(S.scope==='gu'&&S.gu===g.i?' ✓':'')),fmt(g.known),g.zero,
   pct(g.rate)+'<div class="c-prog"><i style="width:'+Math.min(100,(g.rate||0)*100)+'%"></i></div>',g.low,g.eligible?g.high:'—',g.long,g.missing
  ]));
 }
 function advise(){
  const {stats:s,ordered}=state;
  const lead=ordered.find(r=>r.v!=null&&!r.long&&(r.v<5||r.p>=.5));
  const n=visible().filter(t=>t.status!=='완료').length;
  const advice=[
   {type:'focus',t:esc(scopeName())+' · '+(s.zero?'단기 0대 '+s.zero+'곳':s.known>s.long?'단기 0대 없음':'유효 관측 없음'),d:'저재고 '+s.low+'곳 · '+(s.eligible?horizon+'시간 후 고위험 '+s.high+'곳':'예측 불가')},
   lead?{t:esc(name(lead.i)),d:stock(lead)+' · '+(lead.v===0?'즉시 보충 검토':lead.p>=.5?'사전 보충 검토':'주변 대체 대여소 확인'),link:'대여소 확인',href:'#'}:{t:'재고 상태 점검',d:'단기 부족이나 예측 경보가 없습니다. 장기 0대와 미관측을 확인하세요.'},
   {t:'기간 내 미완료 '+n+'건',d:'등록부터 완료까지 모의 작업으로 관리합니다.'}
  ];
  $('opAdvice').innerHTML=withAction('',advice);
  const link=$('opAdvice').querySelector('a');
  if(link)link.onclick=e=>{e.preventDefault();select(lead.i);$('opDetail').scrollIntoView({block:'center'})};
 }
 function jump(id){$(id)?.scrollIntoView({block:'start'})}
 function plan(r){
  const near=nearby(r), alternatives=near.filter(s=>s.d<=500),alt=alternatives[0];
  const allocated=tasks.filter(t=>t.time===time());
  const donors=near.filter(s=>s.v>=10&&(s.p==null||s.p<.2)).map(s=>{
   const left=s.v-allocated.filter(t=>t.donor===s.i).reduce((a,t)=>a+t.qty,0);
   return {...s,left,qty:Math.min(3,5-r.v,left-8)};
  }).filter(s=>s.qty>0);
  return {alt,alternatives,donors,done:allocated.some(t=>t.i===r.i)};
 }
 function select(i){
  const lead=state.ordered[0],isFirst=i===lead?.i;
  const urgent=isFirst&&lead.v!=null&&!lead.long&&(lead.v<5||lead.p>=.5);
  $('opPickTitle').textContent=urgent?'우선 점검 대여소':isFirst?'대여소 현황':'선택한 대여소';
  $('opPickWhy').innerHTML=isFirst?(urgent?'단기 0대 → 고위험 → 저재고 순으로 점검합니다. 같은 단계는 결정트리 위험도가 높은 순, 동점은 재고가 적은 순입니다.':'현재 단기 0대·고위험·저재고 대상이 없습니다.'):'지정한 대여소의 상세 정보입니다. '+btn('data-pick='+lead.i,'우선순위 1위 보기');
  picked=i;chosen=D.stations[i][0];drawMap();
  const nav=document.querySelector('#cSide [data-page="ops-hubdx"]');
  if(nav)nav.href=hashFor({page:'ops-hubdx',station:chosen,tab:'station'});
  const r=state.all[i],{alt,alternatives,donors,done}=plan(r), eligible=!r.long&&r.v!=null&&r.v<5;
  const prev=decode(hour?rawAt(state.a,i,hour-1):rawAt(state.prev,i,23));
  document.querySelectorAll('#opQueue [data-pick]').forEach(b=>b.closest('tr').classList.toggle('is-selected',+b.dataset.pick===i));
  const detail=`<h3>${esc(name(i))}</h3><p>직전 ${stock(prev)} → 선택 시각 <b>${stock(r)}</b></p><p>0대 위험 · 1시간 후 ${risk(r.p1)} / 2시간 후 ${risk(r.p2)}</p>`;
  $('opDetail').innerHTML=detail+`<a href="${hashFor({page:'ops-hubdx',tab:'station',station:chosen})}">과거 위험 분석 →</a>　<a href="#" id="opJump">공급지 탐색 ↓</a>`;
  $('opJump').onclick=e=>{e.preventDefault();$('opSupply').scrollIntoView({block:'start'})};
  $('opSupply').innerHTML=panel('재배치 공급지 탐색',`<b>${esc(name(i))} · ${stock(r)}</b>`+
   note('500m 이내 대체 안내 · '+(alt?esc(name(alt.i))+' ('+Math.round(alt.d)+'m, '+alt.v+'대)':'5대 이상 후보 없음'))+
   (alternatives.length?'<details><summary>시민 안내용 대체 대여소 '+alternatives.length+'곳</summary>'+table(['대여소','직선거리','재고','예측 위험'],alternatives.map(v=>[esc(name(v.i)),Math.round(v.d)+'m',stock(v),risk(v.p)]))+'</details>':'')+
   supplyMap(r,alt,eligible&&!done?donors:[])+(!eligible?note('단기 0~4대일 때만 재배치를 제안합니다.'):done?note('이 시각에 이미 등록한 작업입니다.'):donors.length?
   table(['공급 대여소','직선거리','관측','예측 위험','기배정','권장 이동','이동 후','모의 작업'],donors.map(s=>[esc(name(s.i)),Math.round(s.d)+'m',s.v+'대',s.p==null?'미확인':risk(s.p),(s.v-s.left)+'대',s.qty+'대',(s.left-s.qty)+'대',btn('data-add='+s.i,'등록')])):
   note('조건을 만족하는 공급지가 없습니다. 외부 공급을 확인하세요.'))+
   note('1km 이내 10대 이상 · 예측 가능 시 위험 20% 미만 · 동일 정시 배정량 차감 후 8대 유지 · 목표 5대까지 최대 3대 이동. 도로 거리와 거치 여유는 별도 확인이 필요합니다.'));
 }
 const stages=['승인 대기','승인 완료','배정 완료','진행 중','완료'];
 function visible(){return tasks.filter(t=>state.ids.has(t.i)&&t.time.slice(0,10)>=hDates[JKP.from]&&t.time.slice(0,10)<=hDates[JKP.to])}
 function jobs(){
  const list=visible(),finished=list.filter(t=>t.status==='완료'),dur=finished.filter(t=>t.updated&&t.created);
  $('opJobs').innerHTML=panel('재배치 실행 관리',note('모의 작업 · 선택 지역 및 기간 · '+(persistent?'이 브라우저에 저장':'세션에서만 유지'))+
   table(['대상 / 기준 시각','공급지','수량','상태 / 이력','담당자','다음 단계'],list.slice().reverse().map(t=>{
    const n=stages.indexOf(t.status);
    return [esc(name(t.i))+'<br>'+esc(t.time),esc(name(t.donor)),t.qty+'대',`<details><summary>${esc(t.status)}</summary>${(t.log||[[t.status,t.updated||t.created]]).map(([s,d])=>esc(s)+' '+new Date(d).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})).join('<br>')}</details>`,esc(t.owner||'미배정'),n===4?'완료':btn('data-stage='+n+' data-next="'+esc(t.key)+'"',['승인','담당자 배정','진행 시작','완료 처리'][n])];
   })),{right:btn('data-export','작업 CSV')})+
   '<h3>운영 성과 모니터링</h3>'+grid([['작업 완료율',pct(list.length?finished.length/list.length:null),finished.length+' / '+list.length+'건'],['평균 처리 시간',dur.length?fmt1(dur.reduce((a,t)=>a+(Date.parse(t.updated)-Date.parse(t.created)),0)/60000/dur.length)+'분':'—','등록부터 모의 완료까지'],['완료 이동량',finished.reduce((a,t)=>a+t.qty,0)+'대','모의 작업 합계'],['실제 재고 회복','—','현장 실행 기록 미연동']]);
  kpiCols($('opJobs'));advise();
  const today=list.filter(t=>t.time.startsWith(hDates[day])),done=today.filter(t=>t.status==='완료');
  $('opJobs').insertAdjacentHTML('beforeend',note('관측일 '+hDates[day]+' · 모의 완료 '+done.length+' / '+today.length+'건 · 이동 '+done.reduce((v,t)=>v+t.qty,0)+'대 · 실제 회복 및 공급지 재고 유지 여부는 현장 기록이 필요합니다.'));

 }
 function save(t){
  t.updated=new Date().toISOString();(t.log??=[]).push([t.status,t.updated]);
  try{localStorage.setItem(key,JSON.stringify(tasks))}catch{persistent=false}
  jobs();batch();select(picked);
 }
 function action(e){
  const b=e.target.closest('button');if(!b)return;
  const x=b.dataset;
  if(x.pick!=null){select(+x.pick);$('opDetail').scrollIntoView({block:'center'})}
  if(x.gu)go({scope:'gu',gu:+x.gu});
  if(x.jump)jump(x.jump);
  if(x.add!=null)registerMove(picked,+x.add);
  if(x.step){
   const t=day*24+hour+Number(x.step);
   if(!JKP.has(Math.floor(t/24)))return;
   day=Math.floor(t/24);hour=t%24;
   history.replaceState(null,'',hashFor({station:picked===state.ordered[0]?.i?null:chosen}));refreshConsole();
  }
  if(x.next){
   if(persistent)read();
   const t=tasks.find(t=>t.key===x.next);if(!t){jobs();return}
   const n=stages.indexOf(t.status);
   if(n!==+x.stage){jobs();return}
   if(n===1){const owner=prompt('모의 담당자 이름 또는 ID')?.trim();if(!owner)return;t.owner=owner}
   t.log??=[[t.status,t.updated||t.created]];t.status=stages[n+1];save(t);
  }
  if(x.export!=null)download('simulation',['기준 시각','대상','공급지','수량','상태','담당자','변경 시각','이력'],visible().map(t=>[t.time,name(t.i),name(t.donor),t.qty,t.status,t.owner,t.updated||t.created,(t.log||[]).map(l=>l.join(' ')).join(' / ')]));
 }
 // 실제 관측 사이에는 값을 보간하지 않고, 한 번에 정시 한 칸만 이동한다.
 const intervalSeconds=15;
 let nextFrame=null;
 function monitor(root,opts,current){
  const toggle=$('opRun'),status=$('opStatus'),count=$('opCountdown');
  const last=day===JKP.to&&hour===23;
  const pinned=['date','hour','station','focus'].some(k=>opts.has(k));
  let timer,remaining;
  function advance(t){
   clearTimeout(timer);
   day=Math.floor(t/24);hour=t%24;
   nextFrame=hashFor({station:picked===state.ordered[0]?.i?null:chosen});
   history.replaceState(null,'',nextFrame);
   refreshConsole();
  }
  function tick(){
   if(!current()||!root.isConnected)return;
   if(document.hidden||!$('cPeriodPop').hidden){   // 아래로 스크롤해 다른 표를 보고 있어도 자동 진행은 계속한다
    setRunning(false);return;
   }
   if(remaining===0){advance(day*24+hour+1);return}
   count.textContent=remaining+'초 후 '+pad((hour+1)%24)+':00 반영';
   timer=setTimeout(()=>{remaining--;tick()},1000);
  }
  function setRunning(on){
   clearTimeout(timer);timer=null;
   status.textContent=last?'관제 종료':on?'관제 중':'시각 고정';
   status.classList.toggle('running',on);
   toggle.textContent=last?'처음부터 시작':on?'일시정지':'자동 진행';
   count.textContent=last?'선택 기간 마지막 시각':'15초마다 1시간 진행';
   if(on){remaining=intervalSeconds;tick()}
  }
  const resume=nextFrame===location.hash;
  nextFrame=null;
  setRunning(!last&&(resume||(!pinned&&!matchMedia('(prefers-reduced-motion: reduce)').matches)));
  toggle.onclick=()=>last?advance(JKP.from*24):setRunning(timer===null);
  // 점검, 검색, 모의 작업 중에는 기준 시각과 대상 대여소를 고정한다.
  const pause=e=>{if(timer!==null&&e.target!==toggle)setRunning(false)};
  for(const event of ['pointerdown','focusin','input','change','click'])root.addEventListener(event,pause,true);
 }
 function hourlyChange(){
  const {rows,stats:s,a,prev,h}=state;
  const prior=stat(rows.map(r=>decode(h?rawAt(a,r.i,h-1):rawAt(prev,r.i,23))));
  const comparison=prior.known>prior.long&&s.known>s.long;
  return k=>!comparison?'직전 비교 불가':prior[k]===s[k]?'직전과 동일':'1시간 전보다 '+fmt(Math.abs(s[k]-prior[k]))+'곳 '+(s[k]>prior[k]?'증가':'감소');
 }
 let overviewMetric='zero';
 function overview(body,districts,options){
  const {rows,stats:s,d,h,ordered}=state;
  const change=hourlyChange();
  const allocated=visible(),waiting=allocated.filter(t=>t.status!=='완료');
  const active=ordered.filter(r=>r.v!=null&&!r.long&&(r.v<5||r.p>=.5));
  const {plans,total}=propose(),matched=plans.filter(p=>p.qty>0);
  const link=(station=null)=>hashFor({page:'ops-control',station});
  const detail=hashFor({page:'ops-hubdx',tab:'hourly'});
  const focus=active[0],dk=scopeName();
  const msg=focus?esc(name(focus.i))+' · '+stock(focus):'긴급 점검 대상 없음';
  const action=focus?.v===0?'가까운 공급지와 대체 대여소를 확인하세요.':focus?'재고와 예상 위험을 확인하세요.':'장기 0대와 미관측 대여소를 별도로 확인하세요.';
  const steps=[
   {type:'focus',t:msg,d:action,href:link(focus?D.stations[focus.i][0]:null),link:'운영 관제'},
   {t:'보충 후보 '+matched.length+'곳 · '+matched.reduce((s,p)=>s+p.qty,0)+'대',d:'미등록 대상 '+total+'곳 중 우선순위 상위 '+plans.length+'곳을 검토한 결과입니다.',href:link()+'&focus=batch',link:'공급지 및 작업 후보'},
   {t:'기간 내 미완료 '+waiting.length+'건',d:'선택 지역의 모의 작업 '+allocated.length+'건 중 완료 '+(allocated.length-waiting.length)+'건입니다.',href:link()+'&focus=jobs',link:'작업 관리'}
  ];
  const tools=`<div class="op-tools c-panel"><b>2025년 이력 재생</b>${btn('data-step="-1" aria-label="이전 시각" '+(d===JKP.from&&!h?'disabled':''),'‹')}<input aria-label="관측일" type="date" id="opDate" min="${hDates[JKP.from]}" max="${hDates[JKP.to]}" value="${hDates[d]}"><select aria-label="기준 시각" id="opHour">${options}</select>${btn('data-step="1" aria-label="다음 시각" '+(d===JKP.to&&h===23?'disabled':''),'›')}<select aria-label="결정트리 예측 시차" id="opHorizon"><option value="1">결정트리 1시간 후</option><option value="2">결정트리 2시간 후</option></select><span>${esc(scopeName())} · ${fmt(rows.length)}곳</span><div class="op-jumps"><a href="${link()}">운영 관제 →</a><a href="${detail}">시간대별 분석 →</a></div></div>`;
  const indicators=grid([
   ['재고 확보율',pct(s.known>s.long?s.available/(s.known-s.long):null),fmt(s.available)+' / '+fmt(s.known-s.long)+'곳'],
   ['단기 0대',fmt(s.zero)+'곳',change('zero')],['저재고 · 1~4대',fmt(s.low)+'곳',change('low')],
   [horizon+'시간 후 고위험',s.eligible?fmt(s.high)+'곳':'—',s.eligible?'결정트리 · '+fmt(s.eligible)+'곳 판정':'예측 범위 밖'],
   ['장기 0대',fmt(s.long)+'곳','연속 24회 이상'],['미관측',fmt(s.missing)+'곳','수록 '+fmt(s.total)+'곳 중']
  ]);
  const metrics={zero:'단기 0대 수',rate:'단기 0대율',high:'예측 고위험 수',low:'저재고 수'};
  const selector='<select id="twSort" aria-label="지역 비교 지표">'+Object.entries(metrics).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')+'</select>';
  const map=panel('서울 25개 자치구 비교','<div id="twLead"></div><div class="tw-split"><div id="twGeo"></div><div><h3 id="twTitle"></h3><div id="twRanks"></div><p id="twNote" class="op-note"></p></div></div>',{right:selector});
  const alerts=panel(esc(dk)+' 우선 점검 대여소',table(['대여소','자치구','정시 재고',horizon+'시간 후 위험','점검 기준'],active.slice(0,5).map(r=>[
    `<a href="${link(D.stations[r.i][0])}">${esc(name(r.i))}</a>`,esc(r.gu),stock(r),risk(r.p),r.v===0?'단기 0대':r.p>=.5?'고위험':'저재고'
  ])),{right:`<a href="${link()}&focus=queue">전체 목록 →</a>`});
  const chart=panel('당일 단기 0대 추이','<div class="tw-split"><svg class="c-chart" id="trend" viewBox="0 0 540 270"></svg><div><div id="forecastNote"></div><div class="op-note" id="trendNote"></div>'+note('예측 고위험은 결정트리의 0대 위험이 50% 이상인 대여소입니다. 재고 확보율은 미관측과 장기 0대를 제외합니다.')+`<a href="${hashFor({page:'ops-hubdx',tab:'models'})}">모델 성능 및 기준 →</a></div></div>`);
  body.innerHTML=`<div id="tw" class="op-root">${tools}${indicators}${withAction(map,steps,'우선 대응 · '+esc(dk))}${alerts}${chart}</div>`;
  function compare(){
   const key=overviewMetric,fmtv=v=>key==='rate'?pct(v):fmt(v)+'곳';
   const value=g=>g.known<=g.long||key==='high'&&!g.eligible?null:g[key];
   const list=districts.map(g=>({...g,v:value(g)})).filter(g=>g.v!=null).sort((a,b)=>b.v-a.v);
   const anchor=g=>hashFor({scope:'gu',gu:GU.indexOf(g),page:'ops-tower'});
   $('twGeo').innerHTML=list.length?choropleth(new Map(list.map(g=>[g.g,g.v])),{fmtv,label:metrics[key],selected:S.scope==='gu'?dk:null,hrefFor:anchor}):empty('선택한 시각에 비교 가능한 지표가 없습니다.');
   $('twTitle').textContent=metrics[key]+' · 상위 5개 구';
   $('twRanks').innerHTML=rankBars(list.map(g=>({label:g.g,value:g.v,href:anchor(g.g),on:g.g===dk})),{limit:5,color:COL.bad,fmtv});
   const eligible=districts.filter(g=>g.rate!=null);
   const peak=k=>eligible.slice().sort((a,b)=>b[k]-a[k])[0];
   const volume=peak('zero'),rate=peak('rate'),top=list[0];
   const target=S.scope==='gu'?eligible.find(g=>g.g===dk):null;
   const tag=(g,s)=>'<a href="'+anchor(g.g)+'">'+esc(g.g)+' '+s+'</a>';
   $('twLead').innerHTML=!top?'선택한 시각에는 비교할 데이터가 없습니다.':target?
    esc(target.g)+' · 유효 관측 '+fmt(target.known-target.long)+'곳 중 단기 0대 <b>'+fmt(target.zero)+'곳 ('+pct(target.rate)+')</b>　<a href="'+hashFor({scope:'seoul'})+'">서울 전체 보기 →</a>':
    key==='high'||key==='low'?metrics[key]+' 최다　'+tag(top,fmtv(top.v))+'　·　'+(key==='high'?horizon+'시간 후 0대 위험 50% 이상':'관측 시점에 재고 1~4대'):
    volume.zero?'단기 0대 최다　'+tag(volume,fmt(volume.zero)+'곳')+'　·　비율 최고　'+tag(rate,pct(rate.rate)):'서울 전체에서 단기 0대가 관측되지 않았습니다.';
   $('twNote').textContent=!top?'9~12월 중 예측 대상 시각이 2025년 안에 있는지 확인하세요.':'지도나 순위에서 자치구를 눌러 점검 대상을 확인하세요.'+(S.scope==='gu'&&list.some(g=>g.g===dk)?' '+dk+' '+metrics[key]+' '+fmtv(list.find(g=>g.g===dk).v)+'.':'');
  }
  $('twSort').value=overviewMetric;compare();trend();syncNav();
  $('trendNote').textContent='파란 선은 선택 시각까지 관측한 단기 0대 수입니다.'+(s.eligible?(h+horizon<=23?' 붉은 점은 대여소별 0대 확률을 합산한 예상 수입니다.':' 다음 날 예측값은 그래프에서 제외합니다.'):'');
  $('tw').querySelector('.op-table').insertAdjacentHTML('afterend','<p class="op-note">단기 0대, 예측 고위험, 저재고 순으로 최대 5곳을 표시합니다. 같은 단계에서는 0대 위험이 높은 곳을 먼저 보여줍니다.</p>');
  $('twSort').onchange=e=>{overviewMetric=e.target.value;compare()};
  $('opHorizon').value=horizon;
  const reload=()=>{history.replaceState(null,'',hashFor({}));refreshConsole()};
  $('tw').onclick=e=>{
   const b=e.target.closest('[data-step]');if(!b)return;
   const t=day*24+hour+Number(b.dataset.step);
   if(JKP.has(Math.floor(t/24))){day=Math.floor(t/24);hour=t%24;reload()}
  };
  for(const id of ['opHour','opHorizon','opDate'])$(id).onchange=()=>{
    const d=dateNum($('opDate').value);
    if(d==null||!JKP.has(d)){$('opDate').value=hDates[day];return}
    day=d;hour=+$('opHour').value;horizon=+$('opHorizon').value;reload();
  };
 }
 async function render(body,current){
  db();if(persistent)read();observer?.disconnect();
  const opts=new URLSearchParams(location.hash.slice(1));
  if(['1','2'].includes(opts.get('ahead')))horizon=Number(opts.get('ahead'));
  const d0=dateNum(opts.get('date'));
  if(d0!=null&&JKP.has(d0))day=d0;
  if(opts.has('hour')&&/^(?:[0-9]|1[0-9]|2[0-3])$/.test(opts.get('hour')))hour=Number(opts.get('hour'));
  if(day==null||!JKP.has(day))day=JKP.to;
  const d=day,h=hour,daysBack=await Promise.all(Array.from({length:8},(_,k)=>load(d-k)));
  const [a,prev]=daysBack;
  if(!current())return;
  const all=D.stations.map((s,i)=>{
   const p1=model(i,h,d,a,prev,1),p2=model(i,h,d,a,prev,2);
   let zero=0,observed=0;
   for(let offset=1;offset<=168;offset++){
    const back=Math.ceil((offset-h)/24);
    const past=decode(rawAt(daysBack[back],i,h-offset+back*24));
    if(past.v!=null&&!past.long){observed++;if(!past.v)zero++}
   }
   return {i,historyRate:observed?zero/observed:null,...decode(rawAt(a,i,h)),p1,p2,p:horizon===1?p1:p2,gu:s[2]};
  });
  const members=new Set(hubMembers(S.hub).map(([id])=>String(id)));
  const rows=all.filter(r=>S.scope==='seoul'||(S.scope==='gu'?r.gu===GU[S.gu]:members.has(String(D.stations[r.i][0]))));
  const s=stat(rows);
  state={d,h,horizon,stats:s,a,prev,all,rows,ids:new Set(rows.map(r=>r.i)),area:S.scope==='seoul'?'all':scopeName()};
  const priority=r=>r.v==null?5:r.long?4:r.v===0?0:r.p>=.5?1:r.v<5?2:3;
  const ordered=rows.slice().sort((a,b)=>priority(a)-priority(b)||Number(a.long||a.v==null)-Number(b.long||b.v==null)||Number(b.v===0)-Number(a.v===0)||(b.p??-1)-(a.p??-1)||(a.v??999)-(b.v??999));
  state.ordered=ordered;
  const districts=GU.slice(1).map((g,i)=>({g,i:i+1,...stat(all.filter(r=>r.gu===g))})).sort((a,b)=>b.zero-a.zero||b.high-a.high);
  const options=Array.from({length:24},(_,i)=>`<option value="${i}" ${h===i?'selected':''}>${pad(i)}:00</option>`).join('');
  if(S.page==='ops-tower')return overview(body,districts,options);
  const change=hourlyChange();
  body.innerHTML=`<div class="op-root" id="opRoot">
   <section id="opMonitor" class="c-panel" aria-label="관제 시각 설정">
    <div class="op-strip">
     <div class="op-signal"><span id="opStatus"></span><strong>${esc(scopeName())}</strong><span>대여소 ${fmt(rows.length)}곳</span></div>
     <span class="op-origin">2025년 실측 데이터 기반 시뮬레이션</span>
     <div class="op-runner"><span id="opCountdown"></span><button type="button" id="opRun" title="15초마다 다음 정시의 관측값을 표시합니다"></button></div>
    </div>
    <div class="op-tools"><div class="op-clock">${btn('data-step="-1" aria-label="이전 시각" '+(d===JKP.from&&!h?'disabled':''),'‹')}<input aria-label="관측일" type="date" id="opDate" min="${hDates[JKP.from]}" max="${hDates[JKP.to]}" value="${hDates[d]}"><select aria-label="기준 시각" id="opHour">${options}</select>${btn('data-step="1" aria-label="다음 시각" '+(d===JKP.to&&h===23?'disabled':''),'›')}</div><select aria-label="결정트리 예측 시차" id="opHorizon"><option value="1">결정트리 1시간 후</option><option value="2">결정트리 2시간 후</option></select><div class="op-jumps">${btn('data-jump="axPrediction"','AX 예측')}${btn('data-jump="opQueuePanel"','대응 목록')}${btn('data-jump="opBatch"','재배치 후보')}${btn('data-jump="opJobs"','작업 관리')}</div></div>
   </section>
   ${grid([['재고 확보율',pct(s.known>s.long?s.available/(s.known-s.long):null),'장기 0대·미관측 제외'],['단기 0대',s.zero+'곳',change('zero')],['저재고 · 1~4대',s.low+'곳',change('low')],['장기 0대',s.long+'곳','현장 점검'],['미관측',s.missing+'곳','데이터 확인'],['결정트리 고위험',s.eligible?s.high+'곳':'—',horizon+'시간 후 · '+fmt(s.eligible)+'곳 판정']])}
   <div class="op-split">
   ${panel('재고·위험 지도','<canvas id="opMap" aria-label="대여소별 좌표 분포"></canvas><div id="opLegend"></div>',{right:'<select aria-label="지도 표시" id="opMode"><option value="stock">관측 재고</option><option value="risk">예측 위험</option></select>'})}
   <div class="op-aside"><div id="opAdvice"></div>${panel('우선 점검 대여소','<div id="opDetail"></div><div id="opPickWhy"></div>')}</div>
   </div>
   ${forecastPanel()}
   <details class="c-panel"><summary>결정트리 예측과 단기 0대 추이</summary><div class="op-forecast"><svg id="trend" viewBox="0 0 540 270" class="c-chart" aria-label="단기 0대 관측 추이와 예상 대여소 수"></svg><div><div id="forecastNote"></div><div class="op-note" id="trendNote"></div>${note('결정트리가 정시 재고, 직전 대비 변화, 시간, 주말 여부, 학습 기간 부족률을 반영합니다. 검증 기간은 2025년 9~12월입니다.')}<a href="${hashFor({page:'ops-hubdx',tab:'models'})}">예측 성능 검증 →</a></div></div></details>
   ${panel('지역별 대응 우선순위',note('서울 25개 자치구 · 자치구를 누르면 해당 지역의 관제 화면으로 이동합니다.')+'<div id="opDistricts"></div>',{right:'<select id="opSort" aria-label="자치구 정렬"><option value="zero">단기 0대 순</option><option value="rate">0대율 순</option><option value="low">저재고 순</option><option value="high">고위험 순</option></select>'})}
   <div id="opQueuePanel">${panel('우선 대응 대여소','<div id="opQueue"></div><div id="opPages" class="op-tools"></div>'+note('과거 0대율은 기준 시각 직전 7일간 단기 0대 관측 비율입니다. 장기 0대와 미관측은 제외합니다.'),{right:'<div class="op-tools"><select id="opType" aria-label="대응 유형"><option value="all">전체</option><option value="active">보충·경보</option><option value="long">장기 0대</option><option value="missing">미관측</option></select><input id="opFind" type="search" placeholder="대여소명 또는 번호" aria-label="대여소 검색"><button id="opAlertCsv">목록 CSV</button></div>'})}</div>
   <div id="opBatch"></div><div id="opSupply"></div><div id="opJobs"></div></div>`;
  const root=$('opRoot');$('opDetail').closest('section').querySelector('h2').id='opPickTitle';trend();region(districts);$('opSort').onchange=()=>region(districts);batch();
  $('opHorizon').value=horizon;$('opMode').value=mapMode;
  root.onclick=action;
  root.onchange=e=>{
   if(e.target.id==='opMode'){mapMode=e.target.value;drawMap();return}
   if(!['opHour','opDate','opHorizon'].includes(e.target.id))return;
   const n=dateNum($('opDate').value);
   if(n==null||!JKP.has(n)){$('opDate').value=hDates[day];return}
   day=n;hour=+$('opHour').value;horizon=+$('opHorizon').value;
   history.replaceState(null,'',hashFor({station:picked===state.ordered[0]?.i?null:chosen}));refreshConsole();
  };
  function queue(page=0){
   const q=$('opFind').value.trim().toLowerCase();
   const type=$('opType').value;
   const matches=ordered.filter(r=>(type==='all'||(type==='long'?r.long:type==='missing'?r.v==null:!r.long&&r.v!=null&&(r.v<5||r.p>=.5)))&&name(r.i).toLowerCase().includes(q));
   $('opAlertCsv').onclick=()=>download('stations',['관측일시','대여소','자치구','재고','1시간 후 0대 확률','2시간 후 0대 확률','과거 0대율'],matches.map(r=>[time(),name(r.i),r.gu,stock(r),r.p1,r.p2,r.historyRate]));
   const pages=Math.max(1,Math.ceil(matches.length/15));
   $('opPages').innerHTML=pages===1?'':btn('id=opPrev','이전')+(page+1)+' / '+pages+btn('id=opNext','다음');
   if(pages>1){
    $('opPrev').disabled=!page;$('opNext').disabled=page===pages-1;
    $('opPrev').onclick=()=>queue(page-1);$('opNext').onclick=()=>queue(page+1);
   }
   $('opQueue').innerHTML=table(['대여소','재고','1시간 후 0대','2시간 후 0대','과거 0대율','권장 조치'],matches.slice(page*15,page*15+15).map(r=>[station(r.i),stock(r),risk(r.p1),risk(r.p2),pct(r.historyRate),r.long?'장기 점검':r.v==null?'관측 확인':r.v===0?'즉시 보충':r.p>=.5?'사전 보충 검토':r.v<5?'대체 확인':'관찰']));
  }
  queue();$('opFind').oninput=()=>queue();$('opType').onchange=()=>queue();
  const c=$('opMap');
  c.onclick=e=>{const b=c.getBoundingClientRect(),p=points.reduce((p,r)=>{const d=Math.hypot(e.clientX-b.left-r.x,e.clientY-b.top-r.y);return d<p.d?{d,i:r.i}:p},{d:13});if(p.i!=null)select(p.i)};
  observer=new ResizeObserver(()=>{if(c.isConnected)drawMap()});observer.observe(c);
  const initial=rows.find(r=>D.stations[r.i][0]===S.station)||ordered[0];
  if(initial)select(initial.i);else $('opDetail').textContent='이 지역에 대여소가 없습니다.';jobs();
  monitor(root,opts,current);
  startForecast();
  if(opts.get('focus')==='ax')requestAnimationFrame(()=>{if(root.isConnected)jump('axPrediction')});
  const focus={jobs:'opJobs',batch:'opBatch',queue:'opQueuePanel'}[opts.get('focus')];
  if(focus)requestAnimationFrame(()=>{if(root.isConnected)jump(focus)});
 }
 return {render,models,get horizon(){return horizon},get station(){return chosen},set station(v){chosen=v},get date(){return day},get hour(){return hour},setFrame(d,h){day=d;hour=h}};
})();

register('ops-control',{group:'OPERATION',title:'운영 관제',icon:'▦',scopes:['seoul','gu','hub'],biz:[BIZ.bal],
 basis:[['재고·무재고','an-stock','when']],desc:'2025년 정시 관측을 15초마다 한 시간씩 진행합니다. 대여소를 선택하거나 검색하면 시각이 고정됩니다. 실제 재고 API와 연결되지 않은 시뮬레이션입니다.',render:PulseOps.render});
register('ops-hubdx',{group:'OPERATION',title:'운영 데이터 분석',icon:'◎',scopes:['seoul','gu','hub'],biz:[BIZ.bal],
 basis:[['대체 접근성','an-access','where']],desc:'역권의 공급 부족을 비교하고 대여소별 재고 이력과 예측 성능을 검증합니다.',
 tabs:[['hub','역권 비교'],['station','대여소 이력'],['hourly','시간대별 공급 부족 및 거래 흐름'],['models','AX 성능 검증']],
 async render(body){
  body.innerHTML='';
  if(S.tab==='models'){body.innerHTML='<div class="op-check">'+PulseOps.models()+'</div>';return}
  if(S.tab==='hub'){
   axShow('axHubPane',body);
   const initialized=AX.ready.hub;
   AX.open('axhub',new URLSearchParams());AX.hubSelect(S.hub);
   if(initialized)AX.hubRefresh();
   return;
  }
  $('axMapPane').dataset.hourly=S.tab==='hourly'?'yes':'no';
  axShow('axMapPane',body);
  const ci=cityMeta.hubs.findIndex(h=>h[0]===hubData.hubs[S.hub][0]);
  const area=S.scope==='hub'?'h'+ci:S.scope==='gu'?'d'+GU[S.gu]:'all';
  const p=new URLSearchParams({area});
  if(S.station||PulseOps.station)p.set('station',S.station||PulseOps.station);
  const query=new URLSearchParams(location.hash.slice(1)),d=dateNum(query.get('date')),h=Number(query.get('hour'));
  if(d!==null&&Number.isInteger(h)&&h>=0&&h<24)PulseOps.setFrame(d,h);
  if(S.station&&ci>=0&&S.scope==='hub'){
   const member=cityMeta.hubs[ci][6].find(([i])=>cityMeta.stations[i][0]===S.station);
   if(member&&member[1]>300)p.set('radius','500');
  }
  if(S.station)$('axMapSearch').value='';
  AX.open('axmap',p);syncRadiusHint();
 }});



























/* 트럭 재배치 요약: 물량(위치 변경 유입 추정) · 피크 0대 · 우선 보충 대여소 + 제언 */
async function rebalSummary(alive){
  const key=scopeKey(),src=await srcOf(key),{from:d0,to:d1}=JKP,pv=JKP.prev;
  const a=agg(src,d0,d1),p=pv?agg(src,pv.from,pv.to):null,pk=agg(src,d0,d1,PEAK);
  const st=await stationValues('peakzero',d0,d1);if(!alive())return '';
  const top=[...st].filter(s=>s.a[0]>=3&&s.a[1]>0).sort((x,y)=>y.a[1]-x.a[1]).slice(0,5);
  const hrs=aggBy(src,d0,d1,t=>t%24,24),peakH=hrs.map((v,h)=>({h,v:ratio(v[1],v[0])})).filter(x=>fin(x.v)).sort((x,y)=>y.v-x.v)[0];
  const moveDay=a[6]/JKP.len,prevDay=p?p[6]/(pv.to-pv.from+1):null;
  const cards=`<div class="c-kpis">
    ${card('트럭 재배치 물량',fmt(moveDay)+'대/일',{tip:'트럭 재배치 물량|위치 변경 유입 후보(자전거 ID로 추적한 재배치 추정)의 일평균이에요. 줄일수록 트럭 운행·인건비가 줄어요.',delta:prevDay!=null?delta(moveDay,prevDay,{goodDown:true})+' 직전':''})}
    ${card('피크 무재고율',pct(ratio(pk[1],pk[0])),{tip:M.peakzero.tip})}
    ${card('1시간 내 미회복률',pct(M.unrec.val(a)),{tip:M.unrec.tip})}
    ${card('우선 보충 대여소',top.length+'곳',{sub:'피크 0대 상위',tip:'우선 보충 대여소|평일 출퇴근 피크에 0대였던 시간이 가장 많은 대여소예요.'})}</div>`;
  const list=rankBars(top.map(s=>({label:s.label,value:s.a[1],href:hashFor({page:'ops-control',tab:null,station:s.id})})),{fmtv:v=>fmt(v)+'시간',limit:5,color:COL.bad});
  const items=[
    {type:'focus',t:'트럭 재배치가 원가 절감 1순위',d:'재배치 절감 가능 비용 연 19억(인건비 12.7억 + 차량비 6.3억, 트럭 이동 약 32만 번 감소, 최종 발표 기준). 인력 재배치 6.5억까지 합친 비용 절감은 연 23.4억이에요.'},
    top[0]&&{type:'action',t:`${esc(top[0].label)} 먼저 보충`,d:`피크 0대 ${fmt(top[0].a[1])}시간. 이름을 누르면 운영 관제 지도에서 주변 공급 후보를 볼 수 있어요.`},
    peakH&&{type:'action',t:`${Math.max(0,peakH.h-2)}시까지 배차 완료`,d:`0대율이 가장 높은 시간은 ${peakH.h}시(${pct(peakH.v)})예요. 그 2시간 전에 보충을 끝내요.`},
    {type:'action',t:'트럭 대신 시민 반납으로',d:'쏠림 대여소의 반납을 인근 부족 대여소로 돌리면 트럭 물량이 줄어요.',href:hashFor({page:'ops-return',tab:null}),link:'반납 포인트'}];
  return cards+withAction(panel('우선 보충 대여소 · 피크 0대 시간',list,{tip:'우선 보충|누르면 운영 관제 화면이 그 대여소로 열려요.'}),items);
}

/* ---------- 반납 포인트 ---------- */
const RET={win:'am',rate:.35};
const RET_WIN={am:[7,9,'출근 07~09시'],pm:[17,19,'퇴근 17~19시'],both:[7,19,'출퇴근 전체']};
const inWin=(h,w)=>w==='both'?(h>=7&&h<=9)||(h>=17&&h<=19):h>=RET_WIN[w][0]&&h<=RET_WIN[w][1];
function geoDist(a,b){const r=Math.PI/180,dl=(b[4]-a[4])*r,dp=(b[3]-a[3])*r,x=Math.sin(dp/2)**2+Math.cos(a[3]*r)*Math.cos(b[3]*r)*Math.sin(dl/2)**2;return 6371000*2*Math.asin(Math.sqrt(x))}
function scopeCityIdx(){
  if(S.scope==='hub'){const h=cityMeta.hubs.find(x=>x[0]===hubData.hubs[S.hub][0]);return h?h[6].filter(([,d])=>d<=HUB_RADIUS).map(([i])=>i):[]}
  return cityMeta.stations.flatMap((s,i)=>s[2]===GU[S.gu]?[i]:[]);
}
function winStats(s,w){
  let surplus=0,ret=0,rent=0,obs=0,zero=0,hi=0,n=0;
  for(let d=JKP.from;d<=JKP.to;d++){if(!isWeekday(d))continue;
    for(let h=0;h<24;h++){if(!inWin(h,w))continue;const t=d*24+h,r=s.series[HB+t],b=s.series[2*HB+t];
      ret+=b;rent+=r;surplus+=Math.max(0,b-r);const v=cityStock(s,t);if(v!==null&&!(v===0&&(s.flags[t]&1))){obs++;if(v===0)zero++;hi+=v;n++}}}
  return {surplus,ret,rent,obs,zero,zr:ratio(zero,obs),avg:n?hi/n:null};
}
register('ops-return',{group:'OPERATION',title:'반납 포인트',icon:'⇣',scopes:['gu','hub'],biz:[BIZ.ret,BIZ.bal],
  basis:[['대여·반납','an-rides','where'],['대체 접근성','an-access','where']],
  desc:'반납이 몰리는 대여소(쏠림)와 700m 안에서 자전거가 자주 바닥나는 대여소(추천 반납지)를 짝지어, 반납을 옮겼을 때의 유도 건수와 포인트 비용을 계산해요.',
  async render(body,alive){
    const idx=scopeCityIdx();
    const list=await mapLimit(idx,12,i=>cityStation(i));
    if(!alive())return;
    const st=idx.map((i,j)=>({i,s:list[j],m:cityMeta.stations[i],w:winStats(list[j],RET.win)}));
    const sources=[...st].filter(x=>x.w.surplus>0).sort((a,b)=>b.w.surplus-a.w.surplus).slice(0,10);
    // 700m 안 이웃(범위 밖 포함)에서 같은 시간 0대율이 가장 높은 곳을 추천
    const pairs=[];
    for(const src of sources){
      const near=cityMeta.stations.map((m,i)=>({i,m,d:geoDist(src.m,m)})).filter(x=>x.i!==src.i&&x.d<=700).sort((a,b)=>a.d-b.d).slice(0,5);
      const ns=await mapLimit(near,5,x=>cityStation(x.i));
      const cand=near.map((x,j)=>({...x,w:winStats(ns[j],RET.win)})).filter(x=>x.w.obs>0).sort((a,b)=>(b.w.zr-a.w.zr)||(a.w.avg-b.w.avg));
      pairs.push({src,dst:cand[0]||null});
    }
    if(!alive())return;
    const wd=JKP.days().filter(isWeekday).length;
    const moved=pairs.reduce((s,p)=>s+(p.dst?p.src.w.surplus*RET.rate*.986:0),0);
    const cost=moved*150,zh=pairs.reduce((s,p)=>s+(p.dst?.w.zero||0),0);
    const controls=`<div class="c-chips">${Object.entries(RET_WIN).map(([k,v])=>`<button data-win="${k}" class="${RET.win===k?'on':''}">${v[2]}</button>`).join('')}</div>
      <div class="c-chips">${tipText('반응률','반응률|추천을 받고 실제로 옆 대여소에 반납하는 비율 가정이에요. 반납 유도 보고서 기준 35%(서울시 시범 약 18%, 뉴욕 약 30% 참고), 보수 20%·낙관 50%.')}${[.2,.35,.5].map(r=>`<button data-rate="${r}" class="${RET.rate===r?'on':''}">${r*100}%</button>`).join('')}</div>`;
    const kpis=`<div class="c-kpis">
      ${card('쏠림 대여소',fmt(sources.length)+'곳',{sub:'상위 10곳',tip:'반납 쏠림 대여소|평일 '+RET_WIN[RET.win][2]+'에 반납이 대여보다 많았던 양(시간별 초과 반납 합)이 큰 대여소예요.'})}
      ${card('유도 가능 반납',fmt(moved)+'건',{sub:'평일 '+wd+'일 · 반응률 '+RET.rate*100+'%',tip:'유도 가능 반납|쏠림 대여소의 초과 반납 × 반응률 × 이웃 자리 확보율(98.6%)이에요. 추정치예요.'})}
      ${card('포인트 비용',fmt(cost)+'원',{sub:'건당 150원',tip:'포인트 비용|유도 반납 1건당 150원(서울시 기존 100원 + 50원) 가정이에요. 탄소중립포인트 예산 활용을 전제로 해요.'})}
      ${card('추천지 0대 시간',fmt(zh)+'시간',{sub:'해소 후보 상한',tip:'추천지 0대 시간|추천 반납지가 같은 시간대에 0대였던 정시 수 합계예요. 반납이 옮겨 가면 줄어들 수 있는 최대치예요.'})}</div>`;
    const okPairs=pairs.filter(p=>p.dst),best=okPairs[0],top3=okPairs.slice(0,3).reduce((a,p)=>a+p.src.w.surplus*RET.rate*.986,0);
    const rows=pairs.map(p=>[esc(p.src.m[1]),fmt(p.src.w.surplus),p.dst?esc(p.dst.m[1]):'<span class="c-muted">700m 안 후보 없음</span>',p.dst?fmt(p.dst.d)+'m':'—',p.dst?pct(p.dst.w.zr):'—',p.dst?fmt(p.src.w.surplus*RET.rate*.986):'—',p.dst?fmt(p.src.w.surplus*RET.rate*.986*150)+'원':'—']);
    const bars=rankBars(sources.map(x=>({label:x.m[1],value:x.w.surplus})),{fmtv:v=>fmt(v)+'건',limit:10,color:COL.a});
    // 범위 전체 시간대 순반납
    const prof=Array(24).fill(0);for(const x of st)for(let d=JKP.from;d<=JKP.to;d++){if(!isWeekday(d))continue;for(let h=0;h<24;h++){const t=d*24+h;prof[h]+=x.s.series[2*HB+t]-x.s.series[HB+t]}}
    body.innerHTML=controls+kpis+`<div class="c-grid2">${panel('반납 쏠림 대여소 · 초과 반납',bars,{tip:'초과 반납|평일 해당 시간대에 시간마다 (반납 − 대여)가 +인 만큼을 더했어요.'})}
      ${panel('평일 시간대별 순반납 · '+scopeName(),colChart(Array.from({length:24},(_,h)=>String(h)),prof.map(v=>wd?v/wd:null),{fmtv:v=>fmt1(v),name:'순반납 (일평균)',color:COL.a}),{tip:'시간대별 순반납|+는 자전거가 쌓이는 시간, −는 빠져나가는 시간이에요.'})}</div>`+
      withAction(panel('반납 유도 추천표',dataTable(['쏠림 대여소','초과 반납','추천 반납지','거리','추천지 0대율','유도 반납','포인트'],rows,{numeric:[0,1,0,1,1,1,1]}),
        {tip:'추천표|추천 반납지 = 쏠림 대여소 700m 안 가까운 5곳 중 같은 시간대 0대율이 가장 높은 곳(앱 추천 로직과 같은 기준).'}),[
        best&&{type:'focus',t:`1순위 짝: ${esc(best.src.m[1])} → ${esc(best.dst.m[1])}`,d:`${fmt(best.dst.d)}m 거리, 추천지 같은 시간 0대율 ${pct(best.dst.w.zr)}.`},
        {type:'action',t:'상위 3쌍부터 앱 추천 시범',d:`${RET_WIN[RET.win][2]} 평일에만 알림 → 알림 피로 없이 효과 집중. 상위 3쌍 유도 ${fmt(top3)}건.`},
        {type:'action',t:'포인트 예산 확보',d:`이 범위·기간 ${fmt(cost)}원(건당 150원). 탄소중립포인트 예산으로 충당.`},
        {type:'action',t:'트럭 물량 차감 확인',d:'시범 후 트럭 재배치 화면의 재배치 물량이 줄었는지 비교해요.',href:hashFor({page:'ops-rebal',tab:null}),link:'트럭 재배치'}]);
    body.querySelectorAll('[data-win]').forEach(b=>b.onclick=()=>{RET.win=b.dataset.win;render()});
    body.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>{RET.rate=+b.dataset.rate;render()});
  }});

/* ---------- 날씨·계절별 인력 배치 ---------- */
const CREW={base:10};
const dayClass=d=>{const w=dayWeather(d),we=!isWeekday(d);const wx=w.rainH>=3?'비·눈':fin(w.temp)&&w.temp<=0?'한파':fin(w.temp)&&w.temp>=27?'폭염':'평상';return [we?'주말':'평일',wx]};
register('ops-crew',{group:'OPERATION',title:'날씨·계절별 인력 배치',icon:'⚑',scopes:['seoul','gu','hub'],biz:[BIZ.bal],
  basis:[['기상','an-weather',null],['재고·무재고','an-stock','weather']],
  desc:'요일·날씨 유형별로 재배치 작업량(신규 0대 발생)이 얼마나 달라지는지 2025 실적으로 계산해, 기준 인원 대비 권장 인원을 정해요.',
  async render(body,alive){
    const src=await srcOf(),days=aggBy(src,0,LAST,t=>t/24|0,365);
    const cls=new Map();
    for(let d=0;d<=LAST;d++){const k=dayClass(d).join(' · '),a=days[d];if(!a[0])continue;const c=cls.get(k)||{n:0,work:0,rent:0};c.n++;c.work+=a[14];c.rent+=a[4];cls.set(k,c)}
    const baseC=cls.get('평일 · 평상'),baseW=baseC?baseC.work/baseC.n:1;
    const idxOf=k=>{const c=cls.get(k);return c&&c.n>=3?(c.work/c.n)/baseW:null};
    const crewOf=k=>{const i=idxOf(k);return fin(i)?Math.max(1,Math.round(CREW.base*i)):null};
    const order=['평일 · 평상','평일 · 비·눈','평일 · 한파','평일 · 폭염','주말 · 평상','주말 · 비·눈','주말 · 한파','주말 · 폭염'];
    const classRows=order.filter(k=>cls.has(k)).map(k=>{const c=cls.get(k),i=idxOf(k);return [esc(k),fmt(c.n)+'일',fmt(c.rent/c.n),fmt(c.work/c.n),fin(i)?i.toFixed(2):'—',fin(i)?`<b>${crewOf(k)}명</b>`:'표본 부족']});
    const pd=JKP.days(),plan=pd.map(d=>({d,k:dayClass(d).join(' · '),a:days[d]}));
    const need=plan.reduce((s,p)=>s+(crewOf(p.k)||CREW.base),0),flat=CREW.base*pd.length;
    const actIdx=plan.map(p=>p.a[14]/baseW);
    const lbl=pd.map(shortDate);
    const mon=Array.from({length:12},(_,m)=>{let w=0,n=0;for(let d=0;d<=LAST;d++)if(hMonths[d]===m+1&&days[d][0]){w+=days[d][14];n++}return n?(w/n)/baseW:null});
    const monCrew=mon.map(i=>fin(i)?Math.max(1,Math.round(CREW.base*i)):null);
    const low=[...mon.keys()].filter(m=>fin(mon[m])&&mon[m]<.8);
    const saveDays=low.reduce((a,m)=>a+(CREW.base-monCrew[m])*hMonths.filter(x=>x===m+1).length,0);
    if(!alive())return;
    body.innerHTML=`<div class="c-chips"><label class="c-inline">${tipText('기준 인원','기준 인원|평일·평상 날씨 하루에 투입하는 재배치 인원이에요. 바꾸면 모든 권장 인원이 비율대로 다시 계산돼요.')}
        <input type="number" id="crewBase" min="1" max="500" value="${CREW.base}"> 명/일</label></div>
      <div class="c-kpis">
      ${card('권장 투입 (인·일)',fmt(need),{sub:pd.length+'일 · '+scopeName(),tip:'권장 투입|기간의 날마다 요일·날씨 유형별 권장 인원을 더한 값이에요.'})}
      ${card('고정 배치 대비',(need-flat>=0?'+':'')+fmt(need-flat)+' 인·일',{delta:delta(need,flat,{goodDown:true}),tip:'고정 배치 대비|매일 기준 인원을 똑같이 넣을 때와의 차이예요. −면 그만큼 인력을 줄일 수 있어요.'})}
      ${card('비·눈 평일 작업량',fin(idxOf('평일 · 비·눈'))?(idxOf('평일 · 비·눈')*100).toFixed(0)+'%':'—',{sub:'평일·평상 = 100%',tip:'비·눈 평일 작업량|비·눈이 3시간 이상 온 평일의 신규 0대 발생을 평일·평상 날씨와 비교했어요.'})}
      ${card('주말 평상 작업량',fin(idxOf('주말 · 평상'))?(idxOf('주말 · 평상')*100).toFixed(0)+'%':'—',{sub:'평일·평상 = 100%'})}</div>
      <div class="c-grid2">${panel('기간 일별 권장 인원',colChart(lbl,plan.map(p=>crewOf(p.k)),{fmtv:v=>fmt(v)+'명',name:'권장 인원',color:COL.c,compare:pd.map(()=>CREW.base),compareName:'기준 인원'}),{tip:'일별 권장 인원|그날의 요일·날씨 유형 권장 인원이에요. 실제 운영에선 기상 예보로 전날 확정해요.'})}
      ${panel('실제 작업량 지수',lineChart(lbl,[{name:'실제 지수',values:actIdx,color:COL.bad,area:true},{name:'평일·평상 = 1',values:pd.map(()=>1),color:COL.b,dash:true}],{fmtv:v=>v.toFixed(2),tipLabel:i=>hDates[pd[i]]+' '+plan[i].k}),{tip:'실제 작업량 지수|그날 신규 0대 발생 ÷ 평일·평상 하루 평균이에요. 1보다 크면 평소보다 재배치가 많이 필요했던 날이에요.'})}</div>
      ${withAction(panel('월별 작업량 · 권장 인원 (2025 실적)',colChart(Array.from({length:12},(_,m)=>(m+1)+'월'),monCrew,{fmtv:v=>fmt(v)+'명',name:'월 권장 인원',color:COL.c,compare:monCrew.map(()=>CREW.base),compareName:'기준 인원'}),{tip:'월별 권장 인원|그 달 하루 평균 신규 0대 발생 ÷ 평일·평상 기준 × 기준 인원이에요.'}),[
        {type:'focus',t:'수요 적은 달: '+(low.length?low.map(m=>(m+1)+'월').join('·'):'없음'),d:'작업량이 평일·평상의 80% 미만인 달이에요.'},
        low.length&&{type:'action',t:`이 기간 인원 감축 → 연 ${fmt(saveDays)} 인·일 절감`,d:'겨울·한산기엔 트럭 재배치 인원을 줄여요.'},
        {type:'action',t:'감축분은 시민 반납 경로로 보완',d:'앱에서 도착지 근처 부족 대여소로 반납 경로를 안내하고 포인트를 줘요(큰 컨셉).',href:hashFor({page:'ops-return',tab:null}),link:'반납 포인트'},
        {type:'action',t:'비·눈 예보 전날 인원 확정',d:'아래 기준표의 날씨 유형 인원으로 전날 오후에 배치를 확정해요.'}])}
      ${panel('요일 · 날씨 유형별 기준표 (2025 실적)',dataTable(['유형','일수','일평균 대여','일평균 신규 0대','작업량 지수','권장 인원'],classRows,{numeric:[0,1,1,1,1,1]}),{tip:'기준표|2025년 1년 실적으로 유형별 평균을 냈어요. 비·눈 = 강수 3시간 이상, 한파 = 일평균 0℃ 이하, 폭염 = 일평균 27℃ 이상.'})}`;
    $('crewBase').onchange=e=>{CREW.base=Math.max(1,+e.target.value||10);render()};
  }});

/* ---------- 기업 통근권 ---------- */
register('ops-tower',{group:'OPERATION',title:'운영 종합 현황',icon:'◉',scopes:['seoul','gu'],biz:[BIZ.bal],
 basis:[['재고·무재고','an-stock','when']],desc:'2025년 이력 재생 · 직전 정시 대비 변화와 25개 자치구 순위를 보고 관제 화면으로 이동합니다.',render:PulseOps.render});


























/* 기업 통근권: 역권 대여소의 출근 반납 여유·퇴근 대여 여유 → 적정 발급 규모 */
async function corpCalc(hub){
    const mem=hubMembers(hub),list=await mapLimit(mem,8,([id])=>loadHubStation(id));
    const wds=JKP.days().filter(isWeekday);
    const q=(arr,p)=>{const a=arr.filter(fin).sort((x,y)=>x-y);return a.length?a[Math.floor((a.length-1)*p)]:null};
    const rows=mem.map(([id,dist],j)=>{
      const s=list[j],all=[];for(let t=0;t<HB;t++){const v=hs(s,t);if(v!==null)all.push(v)}
      const cap=Math.max(q(all,.95)||0,1);
      const am=wds.map(d=>hs(s,d*24+8)),pm=wds.map(d=>hs(s,d*24+18));
      const room=am.filter(fin).map(v=>Math.max(0,cap-v)),full=am.filter(fin).filter(v=>v>=cap-1).length/(am.filter(fin).length||1);
      const pm3=pm.filter(fin).filter(v=>v>=3).length/(pm.filter(fin).length||1);
      let ret=0,rent=0;for(const d of wds){for(let h=7;h<=9;h++)ret+=hv(s,2,d*24+h);for(let h=17;h<=19;h++)rent+=hv(s,1,d*24+h)}
      const grade=full<.2?'A':full<.45?'B':'C';
      return {id,name:hubData.stations[id][0],dist,cap,amRoom:q(room,.1),pmStock:q(pm.filter(fin),.1),full,pm3,ret,rent,grade,lat:+hubData.stations[id][2],lon:+hubData.stations[id][3],n:am.filter(fin).length};
    });
    const sum=k=>rows.reduce((s,r)=>s+(r[k]||0),0);
    const amRoom=sum('amRoom'),pmStock=sum('pmStock'),issue=Math.min(amRoom,pmStock);
    return {list,wds,rows,sum,amRoom,pmStock,issue};
}
register('ops-corp',{group:'OPERATION',title:'기업 통근권',icon:'▣',scopes:['hub'],biz:[BIZ.corp],
  basis:[['대여·반납','an-rides','when']],
  desc:'기업 사옥·셔틀 정류장 주변 역권의 출근 반납 여유와 퇴근 대여 여유를 계산해 대여소 등급과 적정 발급 규모를 정해요. 기업권 PoC(LG전자 마곡)는 마곡나루역권으로 보면 돼요.',
  async render(body,alive){
    const {list,wds,rows,sum,amRoom,pmStock,issue}=await corpCalc(S.hub);
    if(!alive())return;
    const g=k=>rows.filter(r=>r.grade===k).length;
    const pm3=rows.reduce((s,r)=>s+r.pm3*r.n,0)/(rows.reduce((s,r)=>s+r.n,0)||1);
    // 평일 시간대 평균 재고 vs 추정 용량
    const prof=Array.from({length:24},(_,h)=>{let v=0,n=0;for(const d of wds)for(const s of list){const x=hs(s,d*24+h);if(x!==null){v+=x;n++}}return n?v/n*rows.length:null});
    const capSum=sum('cap');
    const gradeTip='대여소 등급|A 반납 여유: 출근 08시에 거의 만차(추정 용량 −1대 이상)였던 날이 20% 미만 / B 보통: 20~45% / C 혼잡: 45% 이상. 추정 용량 = 2025년 관측 재고의 상위 5% 값이에요(실제 거치대 수가 아니에요).';
    body.innerHTML=(wds.length<3?`<div class="c-note">${tipText('평일 '+wds.length+'일','표본 주의|선택 기간의 평일이 적어 값이 흔들릴 수 있어요. 캘린더에서 최근 30일 이상을 권장해요.')}</div>`:'')+
      `<div class="c-kpis">
      ${card('출근 반납 여유',fmt(amRoom)+'대',{sub:'평일 08시 · 하위 10%',tip:'출근 반납 여유|대여소마다 평일 08시의 (추정 용량 − 재고) 하위 10% 값을 더했어요. 출근길 반납을 받아 줄 수 있는 보수적 자리 수예요.'})}
      ${card('퇴근 대여 여유',fmt(pmStock)+'대',{sub:'평일 18시 · 하위 10%',tip:'퇴근 대여 여유|대여소마다 평일 18시 재고의 하위 10% 값을 더했어요. 퇴근길에 확보 가능한 보수적 자전거 수예요.'})}
      ${card('적정 발급 규모',fmt(issue)+'명',{sub:'두 여유 중 작은 값',tip:'적정 발급 규모|출근 반납 여유와 퇴근 대여 여유 중 작은 값이에요. 동시에 몰려도 감당 가능한 참고 인원이며, 시민 수요와 중복될 수 있어 파일럿으로 확정해요.'})}
      ${card('18시 3대 이상',pct(pm3,0),{sub:'대여소·평일 비율',tip:'18시 3대 이상|평일 18시에 대여소에 자전거가 3대 이상 있던 비율이에요(기업권 제안서의 퇴근 지표와 같은 기준).'})}</div>
      <div class="c-kpis c-mini">${card('A 반납 여유',g('A')+'곳',{status:'ok',tip:gradeTip})}${card('B 보통',g('B')+'곳',{tip:gradeTip})}${card('C 혼잡',g('C')+'곳',{status:'no',tip:gradeTip})}${card('대여소',rows.length+'곳',{sub:'역 중심 500m'})}</div>
      <div class="c-grid2">${panel('평일 시간대별 재고 · '+scopeName(),lineChart(Array.from({length:24},(_,h)=>h+'시'),[{name:'평균 재고 합계',values:prof,color:COL.a,area:true},{name:'추정 용량 합계',values:prof.map(()=>capSum),color:COL.bad,dash:true}],{fmtv:v=>fmt(v)+'대'}),{tip:'평일 재고|역권 대여소 재고 합계의 평일 시간대 평균이에요. 출근 시간에 용량선에 가까울수록 반납이 어려워요.'})}
      ${panel('대여소 지도 · 출근 만차 근접',hubMap(rows.map(r=>({lat:r.lat,lon:r.lon,value:r.full,grade:r.grade,label:r.name+' ('+r.grade+')'})),{center:[+hubData.hubs[S.hub][2],+hubData.hubs[S.hub][3]],name:hubData.hubs[S.hub][0]+'역',radius:HUB_RADIUS,fmtv:v=>pct(v,0),label:'출근 만차 근접 비율'}),{tip:gradeTip})}</div>
      ${withAction(panel('대여소별 통근 여건',dataTable(['대여소','등급','거리','추정 용량','출근 만차 근접','출근 반납 여유','퇴근 18시 재고','출근 반납','퇴근 대여'],
        [...rows].sort((a,b)=>a.grade.localeCompare(b.grade)||a.dist-b.dist).map(r=>[esc(r.name),`<span class="c-grade g${r.grade}">${r.grade}</span>`,fmt(r.dist)+'m',fmt(r.cap),pct(r.full,0),fmt(r.amRoom),fmt(r.pmStock),fmt(r.ret),fmt(r.rent)]),{numeric:[0,0,1,1,1,1,1,1,1]}),{tip:gradeTip}),[
        {type:'focus',t:`A 등급 ${g('A')}곳 · C 등급 ${g('C')}곳`,d:'A는 출근 반납이 여유로운 곳, C는 출근 시간 만차가 잦은 곳이에요.'},
        g('A')&&{type:'action',t:'A 등급부터 1차 파일럿',d:'A 등급 대여소를 반납 1순위로 안내해 기업 임직원 이용을 시작해요.'},
        g('C')&&{type:'action',t:'C 등급은 분산 반납 · 거치대 협의',d:'인근 A·B 대여소로 분산 안내하고, 거치대 증설은 서울시와 협의해요.'},
        {type:'action',t:`발급 ${fmt(issue)}명 이내로 계약`,d:'적정 발급 규모 이내로 시작해 이용률을 보고 늘려요.'}])}`;
  }});
