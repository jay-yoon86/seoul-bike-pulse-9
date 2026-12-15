/* ============================================================
 * 9조 운영 콘솔 — ANALYSIS (속성별 원천 데이터)
 * 모든 속성 화면은 같은 틀: 범위 필터(서울/자치구/역권) + 기간(캘린더) + 탭(언제 · 어디서 · 날씨)
 * ============================================================ */

/* 한 번 훑으며 그룹별 17필드 벡터를 만든다 */
function aggBy(src,d0,d1,keyFn,n,hf){
  const out=Array.from({length:n},()=>new Float64Array(OF+1)),H=src.hours;
  for(let t=d0*24;t<(d1+1)*24;t++){
    if(hf&&!hf(t))continue;
    const k=keyFn(t);if(k==null||k<0)continue;
    const a=out[k],o=t*OF;for(let j=0;j<OF;j++)a[j]+=H[o+j];
    const obs=H[o],z=H[o+1],r=H[o+4];if(obs>z&&z)a[OF]+=z*r/(obs-z)*(1-LONG_SHARE);
  }
  return out;
}
/* 지표 값: 건수형은 per(일·시간) 평균, 비율형은 비율. peakzero는 피크 시간 벡터의 0대율 */
function gv(key,a,per=1){
  if(key==='peakzero')return ratio(a[1],a[0]);
  const v=M[key].val(a);return M[key].count&&fin(v)?v/per:v;
}
// 표의 고정 열 중 고른 지표와 같은 값은 한 번만 보이게 뺀다 (예: 대여 지표 + 대여 열)
const SAME_COL={rent:'대여',ret:'반납',zero:'0대율',noalt:'500m 대체 불가'};
const extraCols=(key,cols)=>cols.filter(([h])=>h!==SAME_COL[key]);
const hfOf=key=>key==='peakzero'?PEAK:null;
const WGROUP=[['평상시',[1]],['비',[6,7,8]],['눈·기타 강수',[3,4]],['강수 후 2시간',[5]],['저온 0℃ 이하',[0]],['고온 32℃ 이상',[9]]];
const wgroupOf=t=>{const w=overviewData.weather[t][0];return WGROUP.findIndex(g=>g[1].includes(w))};
const dayWeather=d=>{let tmp=0,n=0,mm=0,rainH=0;for(let h=0;h<24;h++){const w=overviewData.weather[d*24+h];if(fin(w[1])){tmp+=w[1];n++}if(fin(w[2])){mm+=w[2]}if([3,4,6,7,8].includes(w[0]))rainH++}return {temp:n?tmp/n:null,mm,rainH}};

const ATTR={
  'an-rides':{title:'대여·반납',icon:'⇄',metrics:['rent','ret','net'],desc:'대여와 반납 건수예요. 시간·장소·날씨별로 언제 얼마나 타고 어디에 쌓이는지 봐요. 반납 유도·기업권 사업의 근거 데이터예요.'},
  'an-stock':{title:'재고·무재고',icon:'▤',metrics:['zero','peakzero','newzero','lost'],desc:'정시 재고가 0대였던 비율과 그로 인한 손실 대여 추정이에요. 재배치·밸런스 사업의 핵심 근거예요.'},
  'an-recover':{title:'재고 회복',icon:'↺',metrics:['unrec','rec'],desc:'0대가 된 대여소가 다음 정시에 다시 채워졌는지예요. 재배치 속도를 나타내요.'},
  'an-access':{title:'대체 접근성',icon:'◎',metrics:['noalt'],desc:'0대일 때 걸어서 갈 수 있는 500m 안에 대신 빌릴 곳이 있었는지예요. 반납 유도 시 추천 대여소 설계의 근거예요.'},
  'an-moves':{title:'자전거 이동',icon:'➜',metrics:['inflow','outflow','netmove'],desc:'자전거 ID로 추적한 위치 변경(재배치 추정) 유입·유출이에요. 자치구·역권 단위만 제공돼요.'},
};
const amState={};   // 페이지별 선택 지표

for(const [id,def] of Object.entries(ATTR)){
  register(id,{group:'ANALYSIS',title:def.title,icon:def.icon,desc:def.desc,scopes:['seoul','gu','hub'],
    tabs:[['when','언제'],['where','어디서'],['weather','날씨']],
    async render(body,alive){
      const key=amState[id]&&def.metrics.includes(amState[id])?amState[id]:def.metrics[0];
      const chips=def.metrics.length>1?`<div class="c-chips" role="radiogroup" aria-label="지표">${def.metrics.map(k=>`<button data-metric="${k}" class="${k===key?'on':''}" role="radio" aria-checked="${k===key}">${esc(M[k].label)}</button>`).join('')}</div>`:'';
      const inner=S.tab==='where'?await attrWhere(key,alive):S.tab==='weather'?await attrWeather(key,alive):await attrWhen(key,alive);
      if(!alive())return;
      body.innerHTML=chips+inner;
      body.querySelectorAll('[data-metric]').forEach(b=>b.onclick=()=>{amState[id]=b.dataset.metric;render()});
    }});
}

/* ----- 언제 ----- */
async function attrWhen(key){
  const m=M[key],src=await srcOf(),{from:d0,to:d1}=JKP,pv=JKP.prev,hf=hfOf(key);
  const cur=agg(src,d0,d1,hf),prev=pv?agg(src,pv.from,pv.to,hf):null,base=agg(src,0,LAST,hf);
  const per=m.count?JKP.len:1,unitTxt=m.count?'/일':'';
  const vCur=gv(key,cur,per),vPrev=prev?gv(key,prev,pv.to-pv.from+1):null,vBase=gv(key,base,m.count?365:1);
  const f=v=>m.isPct?pct(v):(m.signed&&v>0?'+':'')+fmt1(v);
  const strip=`<div class="c-kpis">
    ${card(m.label+(m.count?' 합계':''),m.count?fmt(gv(key,cur,1)):pct(vCur),{tip:m.tip,sub:scopeName()})}
    ${m.count?card('일평균',f(vCur)+'',{tip:'일평균|측정 기간 합계 ÷ 일수예요.',sub:periodLabel()}):card('측정 기간',JKP.len+'일',{sub:periodLabel(),tip:'측정 기간|캘린더에서 고른 기간이에요. 왼쪽 값이 이 기간 전체로 계산한 값이에요.'})}
    ${card('2025 연간 '+(m.count?'일평균':'값'),f(vBase),{delta:delta(vCur,vBase,{goodDown:m.goodDown,isPct:m.isPct})+' 연간 대비',tip:'2025 연간 기준|1년 전체 값이에요. 계절 영향이 있어 겨울·여름 비교 시 주의하세요.'})}
  </div>`;
  let trend;
  if(JKP.len===1){
    const hrs=aggBy(src,d0,d1,t=>t%24,24,hf),ph=pv?aggBy(src,pv.from,pv.to,t=>t%24,24,hf):null;
    trend=panel('시간별 추이 · '+hDates[d0],lineChart(Array.from({length:24},(_,h)=>h+'시'),[
      {name:hDates[d0],values:hrs.map(a=>gv(key,a)),color:COL.a,area:true},
      ...(ph?[{name:'전날',values:ph.map(a=>gv(key,a)),color:COL.b,dash:true}]:[])],{fmtv:m.isPct?v=>pct(v,0):compact}),{tip:m.tip});
  }else{
    const days=aggBy(src,d0,d1,t=>(t/24|0)-d0,JKP.len,hf),pdays=pv?aggBy(src,pv.from,pv.to,t=>(t/24|0)-pv.from,JKP.len,hf):null;
    trend=panel('일별 추이',lineChart(JKP.days().map(shortDate),[
      {name:'선택 기간',values:days.map(a=>gv(key,a)),color:COL.a,area:true},
      ...(pdays?[{name:'직전 기간',values:pdays.map(a=>gv(key,a)),color:COL.b,dash:true}]:[])],
      {fmtv:m.isPct?v=>pct(v,0):compact,tipLabel:i=>hDates[d0+i]+' ('+DOW[dowOf(d0+i)]+')'}),{tip:m.tip});
  }
  const hrs=aggBy(src,d0,d1,t=>t%24,24,hf),bh=aggBy(src,0,LAST,t=>t%24,24,hf);
  const hourly=panel('시간대별 분포',colChart(Array.from({length:24},(_,h)=>String(h)),hrs.map(a=>gv(key,a,JKP.len)),
    {fmtv:m.isPct?v=>pct(v,0):compact,compare:bh.map(a=>gv(key,a,365)),compareName:'2025 연간',name:'선택 기간'+(m.count?' (일평균)':''),hiTop:3}),
    {tip:'시간대별 분포|0~23시 정시 기준이에요. 건수 지표는 하루 평균, 비율 지표는 해당 시간의 비율이에요. 빨간 막대는 상위 3개 시간대예요.'});
  let heat='';
  if(JKP.len>=7){
    const cells=aggBy(src,d0,d1,t=>dowOf(t/24|0)*24+t%24,168,hf);
    const cnt=Array(7).fill(0);JKP.days().forEach(d=>cnt[dowOf(d)]++);
    const grid=Array.from({length:7},(_,d)=>Array.from({length:24},(_,h)=>gv(key,cells[d*24+h],cnt[d]||1)));
    heat=panel('요일 × 시간',heatGrid(grid,{fmtv:m.isPct?v=>pct(v,0):v=>fmt1(v),label:m.label}),{tip:'요일 × 시간|진할수록 값이 커요. 칸에 마우스를 올리면 값이 보여요.'});
  }
  const dCols=extraCols(key,[['대여',x=>fmt(x[4])],['반납',x=>fmt(x[5])],['0대율',x=>pct(ratio(x[1],x[0]))]]);
  const rows=JKP.days().slice(-62).reverse().map(d=>{
    const a=agg(src,d,d,hf),w=dayWeather(d),all=hf?agg(src,d,d):a;
    return [`${hDates[d]} <small>${DOW[dowOf(d)]}</small>`,f(gv(key,a)),...dCols.map(([,fn])=>fn(all)),fin(w.temp)?w.temp.toFixed(1)+'℃':'—',w.mm?w.mm.toFixed(1)+'mm':'—'];
  });
  const table=panel('일자별 값'+(JKP.len>62?' (최근 62일)':''),dataTable(['날짜',esc(m.label),...dCols.map(([h])=>h),'평균 기온','강수량'],rows,{numeric:[false,...Array(dCols.length+3).fill(true)]}));
  return strip+`<div class="c-grid2">${trend}${hourly}</div>`+(heat?`<div class="c-grid2">${heat}${table}</div>`:table);
}

/* ----- 어디서 ----- */
async function peerValues(kind,key,d0,d1){
  const hf=hfOf(key),m=M[key],per=m.count?d1-d0+1:1;
  if(kind==='gu'){const list=await Promise.all(GU.slice(1).map((_,i)=>loadOverviewArea(i+1)));return list.map((src,i)=>({i:i+1,name:GU[i+1],value:gv(key,agg(src,d0,d1,hf),per)}))}
  const list=await Promise.all(HUBS.map(h=>hubSource(h.i)));return list.map((src,i)=>({i,name:HUBS[i].name,value:gv(key,agg(src,d0,d1,hf),per)}));
}
async function stationValues(key,d0,d1){
  const hf=hfOf(key),m=M[key];
  if(S.scope==='hub'){
    const mem=hubMembers(S.hub);
    const list=await mapLimit(mem,8,([id])=>loadHubStation(id));
    return mem.map(([id,dist],j)=>{const st=hubData.stations[id],a=stationVec(list[j],d0,d1,hf,'hub');
      return {id,label:st[0],sub:Math.round(dist)+'m',lat:+st[2],lon:+st[3],value:gv(key,a,m.count?1:1),a}});
  }
  const name=GU[S.gu],idx=cityMeta.stations.flatMap((s,i)=>s[2]===name?[i]:[]);
  const list=await mapLimit(idx,12,i=>cityStation(i));
  return idx.map((i,j)=>{const s=cityMeta.stations[i],a=stationVec(list[j],d0,d1,hf,'city');return {id:s[0],ci:i,label:s[1],lat:s[3],lon:s[4],value:gv(key,a),a}});
}
async function attrWhere(key){
  const m=M[key],{from:d0,to:d1}=JKP,fv=m.isPct?v=>pct(v):v=>(m.signed&&v>0?'+':'')+fmt(v);
  const desc=!m.goodDown&&!m.signed?true:true;
  if(S.scope==='seoul'){
    const [gus,hubs]=await Promise.all([peerValues('gu',key,d0,d1),peerValues('hub',key,d0,d1)]);
    const sorted=[...gus].sort((a,b)=>(b.value??-1e18)-(a.value??-1e18));
    const map=choropleth(new Map(gus.map(g=>[g.name,g.value])),{fmtv:fv,label:m.label,hrefFor:n=>hashFor({scope:'gu',gu:GU.indexOf(n)}),goodDown:!!m.goodDown});
    return `<div class="c-grid2">${panel('자치구 지도 · '+m.label,map,{tip:'자치구 지도|색이 진할수록 값이 커요. 구를 누르면 그 구의 대여소 단위로 들어가요.'})}
      ${panel('자치구 순위',rankBars(sorted.map(g=>({label:g.name,value:g.value,href:hashFor({scope:'gu',gu:g.i})})),{fmtv:fv,limit:25,signed:m.signed,color:m.goodDown?COL.bad:COL.a}))}</div>
      ${panel('역권 순위 (역 중심 500m)',rankBars([...hubs].sort((a,b)=>(b.value??-1e18)-(a.value??-1e18)).map(h=>({label:h.name,sub:HUBS[h.i].line,value:h.value,href:hashFor({scope:'hub',hub:h.i})})),{fmtv:fv,limit:15,signed:m.signed,color:m.goodDown?COL.bad:COL.a}),{tip:'역권 순위|15개 주요 역 반경 500m 대여소 합계예요. 누르면 해당 역권으로 들어가요.'})}`;
  }
  const kind=S.scope;
  const peers=await peerValues(kind,key,d0,d1);
  const me=kind==='gu'?S.gu:S.hub;
  const peerPanel=panel((kind==='gu'?'자치구':'역권')+' 비교',rankBars([...peers].sort((a,b)=>(b.value??-1e18)-(a.value??-1e18)).map(p=>({label:p.name,value:p.value,on:p.i===me,href:hashFor(kind==='gu'?{gu:p.i}:{hub:p.i})})),{fmtv:fv,limit:25,signed:m.signed,color:COL.b}),{tip:'같은 단위 비교|현재 선택한 곳이 강조돼요.'});
  if(key==='inflow'||key==='outflow'||key==='netmove'){
    if(kind==='gu')return `<div class="c-note">대여소 단위 위치 변경 데이터는 역권에서만 제공돼요.</div>`+peerPanel;
  }
  const st=await stationValues(key,d0,d1);
  const sorted=[...st].sort((a,b)=>(b.value??-1e18)-(a.value??-1e18));
  const map=dotMap(st.map(s=>({lat:s.lat,lon:s.lon,value:s.value,label:s.label})),{fmtv:fv,label:m.label,outline:kind==='gu'?GU[S.gu]:null,goodDown:!!m.goodDown});
  const sCols=extraCols(key,[['대여',x=>fmt(x[4])],['반납',x=>fmt(x[5])],['0대율',x=>pct(ratio(x[1],x[0]))],['500m 대체 불가',x=>pct(M.noalt.val(x))]]);
  const rows=sorted.slice(0,40).map(s=>[esc(s.label)+(s.sub?` <small>${s.sub}</small>`:''),fv(s.value),...sCols.map(([,fn])=>fn(s.a))]);
  return `<div class="c-kpis">${card('대여소 수',fmt(st.length)+'곳',{sub:scopeName()})}${card(m.label+' 최고',fv(sorted[0]?.value),{sub:sorted[0]?.label||''})}${card('중앙값',fv(median(st.map(s=>s.value))),{tip:'중앙값|대여소를 값 순으로 세웠을 때 가운데 값이에요.'})}</div>
    <div class="c-grid2">${panel('대여소 지도',map,{tip:'대여소 지도|점 하나가 대여소 하나예요. 색이 진하고 클수록 값이 커요. 마우스를 올리면 이름과 값이 보여요.'})}
    ${panel('대여소 순위 TOP 15',rankBars(sorted.map(s=>({label:s.label,sub:s.sub,value:s.value})),{fmtv:fv,signed:m.signed,color:m.goodDown?COL.bad:COL.a}))}</div>
    <div class="c-grid2">${panel('대여소 상세 (상위 40곳)',dataTable(['대여소',esc(m.label),...sCols.map(([h])=>h)],rows,{numeric:[false,1,...sCols.map(()=>1)]}))}${peerPanel}</div>`;
}
const median=arr=>{const a=arr.filter(fin).sort((x,y)=>x-y);return a.length?(a[(a.length-1)>>1]+a[a.length>>1])/2:null};

/* 날씨 그룹별 값 + 평상시 같은 시간대 기대값 대비 변화(시간대 구성 차이 보정) */
function weatherEffect(key,src,d0,d1){
  const m=M[key],hf=hfOf(key),G=WGROUP.length;
  const groups=aggBy(src,d0,d1,wgroupOf,G,hf),hours=Array(G).fill(0);
  const nh=aggBy(src,d0,d1,t=>wgroupOf(t)===0?t%24:-1,24,hf),nc=Array(24).fill(0);
  const exp=Array.from({length:G},()=>[0,0,0]);  // [기대 분자, 기대 분모, 실제 분자(보정 가능 시간만)]
  for(let t=d0*24;t<(d1+1)*24;t++){if(hf&&!hf(t))continue;const g=wgroupOf(t);if(g<0)continue;hours[g]++;if(g===0)nc[t%24]++}
  for(let t=d0*24;t<(d1+1)*24;t++){
    if(hf&&!hf(t))continue;const g=wgroupOf(t),h=t%24;if(g<0||!nc[h])continue;
    const a=nh[h],o=t*OF,H=src.hours;
    if(m.count){exp[g][0]+=M[key].val(a)/nc[h];const v=new Float64Array(OF+1);for(let k=0;k<OF;k++)v[k]=H[o+k];if(v[0]>v[1]&&v[1])v[OF]=v[1]*v[4]/(v[0]-v[1])*(1-LONG_SHARE);exp[g][2]+=M[key].val(v)}
  }
  const val=(a,h)=>m.count?(h?M[key].val(a)/h:null):gv(key,a);
  const vals=groups.map((a,i)=>val(a,hours[i]));
  const adj=groups.map((a,i)=>m.count?(exp[i][0]?exp[i][2]/exp[i][0]-1:null):(fin(vals[i])&&fin(vals[0])?vals[i]-vals[0]:null));
  return {vals,hours,adj};
}
/* ----- 날씨 ----- */
async function attrWeather(key){
  const m=M[key],src=await srcOf(),{from:d0,to:d1}=JKP,hf=hfOf(key);
  const {vals,hours,adj}=weatherEffect(key,src,d0,d1);
  const val=(a,h)=>m.count?(h?M[key].val(a)/h:null):gv(key,a);
  const normal=vals[0];
  const adjTxt=i=>{const v=adj[i];if(!fin(v)||!i)return '';const good=m.goodDown?v<0:v>0;return `<span class="c-delta ${good?'good':'bad'}">${v>0?'▲':'▼'} ${Math.abs(v*100).toFixed(1)}${m.count?'%':'%p'}</span> ${tipText('평상시 대비','평상시 대비 (시간대 보정)|같은 기간 평상시 날씨의 같은 시각 평균과 비교했어요. 비는 밤·새벽에 오는 경우가 많아 단순 평균 비교는 과장되기 때문이에요.')}`};
  const fv=m.isPct?v=>pct(v):v=>fmt1(v);
  const unit=m.count?' (시간당)':'';
  const items=WGROUP.map((g,i)=>({label:g[0],sub:hours[i]+'시간',value:hours[i]?vals[i]:null}));
  const cards=WGROUP.slice(0,4).map((g,i)=>card(g[0]+unit,hours[i]?fv(vals[i]):'—',{sub:hours[i]+'시간',delta:hours[i]?adjTxt(i):''})).join('');
  // 기온 구간
  const bands=[-15,-10,-5,0,5,10,15,20,25,30,35],bi=t=>{const v=overviewData.weather[t][1];if(!fin(v))return -1;return Math.max(0,Math.min(bands.length-1,Math.floor((v+15)/5)))};
  const bg=aggBy(src,d0,d1,bi,bands.length,hf),bh=Array(bands.length).fill(0);
  for(let t=d0*24;t<(d1+1)*24;t++){if(hf&&!hf(t))continue;const b=bi(t);if(b>=0)bh[b]++}
  const bandChart=colChart(bands.map(b=>b+'℃'),bg.map((a,i)=>bh[i]>=3?val(a,bh[i]):null),{fmtv:m.isPct?v=>pct(v,0):v=>fmt1(v),name:m.label+unit});
  const rainy=hours[1]+hours[2];
  return `${rainy<6?`<div class="c-note">${tipText('선택 기간 강수 '+rainy+'시간','표본 주의|비·눈이 온 시간이 적으면 날씨별 차이가 우연일 수 있어요. 캘린더에서 기간을 넓혀(예: 최근 90일) 보세요.')}</div>`:''}
    <div class="c-kpis">${cards}</div>
    <div class="c-grid2">${panel('기상 유형별 '+m.label+unit,rankBars(items,{fmtv:fv,limit:6,color:COL.c}),{tip:'기상 유형|기상청 시간별 관측으로 각 정시를 분류했어요. 건수 지표는 해당 유형 1시간당 평균이에요. 시간대 구성이 달라 단순 비교에 주의하세요.'})}
    ${panel('기온 구간별 '+m.label+unit,bandChart,{tip:'기온 구간|5℃ 단위 구간이에요. 3시간 미만 관측 구간은 표시하지 않아요.'})}</div>`;
}

/* ----- 기상 (원천) ----- */
register('an-weather',{group:'ANALYSIS',title:'기상',icon:'☂',scopes:[],desc:'기상청 서울 관측소 시간별 기온·강수와, 그 시간을 기상 유형으로 나눈 결과예요. 모든 속성 화면의 날씨 탭이 이 분류를 써요.',
  async render(body){
    const days=JKP.days(),w=days.map(dayWeather);
    const tmin=days.map(d=>Math.min(...Array.from({length:24},(_,h)=>overviewData.weather[d*24+h][1]).filter(fin)));
    const tmax=days.map(d=>Math.max(...Array.from({length:24},(_,h)=>overviewData.weather[d*24+h][1]).filter(fin)));
    const cnt=Array(overviewData.wtypes.length).fill(0);for(let t=JKP.from*24;t<(JKP.to+1)*24;t++)cnt[overviewData.weather[t][0]]++;
    const seoul=await loadOverviewArea(0);
    const lbl=JKP.len===1?Array.from({length:24},(_,h)=>h+'시'):days.map(shortDate);
    const tempSeries=JKP.len===1?[{name:'기온',values:Array.from({length:24},(_,h)=>overviewData.weather[JKP.from*24+h][1]),color:COL.warn}]
      :[{name:'평균',values:w.map(x=>x.temp),color:COL.warn},{name:'최고',values:tmax,color:COL.bad,dash:true},{name:'최저',values:tmin,color:COL.a,dash:true}];
    const rainVals=JKP.len===1?Array.from({length:24},(_,h)=>overviewData.weather[JKP.from*24+h][2]||0):w.map(x=>x.mm);
    const rows=days.slice(-62).reverse().map((d,i)=>{const x=dayWeather(d),a=agg(seoul,d,d);return [`${hDates[d]} <small>${DOW[dowOf(d)]}</small>`,fin(x.temp)?x.temp.toFixed(1)+'℃':'—',x.mm?x.mm.toFixed(1):'0',x.rainH+'시간',fmt(a[4]),pct(ratio(a[1],a[0]))]});
    body.innerHTML=`<div class="c-kpis">
      ${card('평균 기온',fmt1(w.reduce((s,x)=>s+(x.temp||0),0)/w.length)+'℃',{sub:'일평균의 평균'})}
      ${card('누적 강수',fmt1(w.reduce((s,x)=>s+x.mm,0))+'mm',{sub:w.filter(x=>x.mm>0).length+'일 강수'})}
      ${card('강수 시간',fmt(w.reduce((s,x)=>s+x.rainH,0))+'시간',{tip:'강수 시간|비·눈·기타 강수 신호가 있던 정시 수예요.'})}
      ${card('최저 / 최고',fmt1(Math.min(...tmin))+' / '+fmt1(Math.max(...tmax))+'℃')}</div>
      <div class="c-grid2">${panel('기온',lineChart(lbl,tempSeries,{fmtv:v=>fmt1(v)+'℃'}))}${panel('강수량 (mm)',colChart(lbl,rainVals,{fmtv:v=>fmt1(v),color:COL.a,name:'강수량'}))}</div>
      <div class="c-grid2">${panel('기상 유형별 시간',rankBars(overviewData.wtypes.map((n,i)=>({label:n,value:cnt[i]})).sort((a,b)=>b.value-a.value),{fmtv:v=>fmt(v)+'h',limit:10,color:COL.c}),{tip:'기상 유형|원본 대시보드와 같은 10개 분류예요. 판정 보류는 관측 공백 등으로 분류하지 못한 시간이에요.'})}
      ${panel('일자별 기상과 서울 대여',dataTable(['날짜','평균 기온','강수(mm)','강수 시간','서울 대여','서울 0대율'],rows,{numeric:[false,1,1,1,1,1]}))}</div>`;
  }});

/* ----- 데이터 사전 (KPI 정의 · 데이터·품질 · 운영·리스크) -----
 * 중간 피드백 보완 내용(KPI 트리·중간→최종 매핑·품질 점검·갱신 절차·개인정보)을 ver2에서 옮겨 왔다. */
const KDEF=[
  ['K1','피크 무재고율','결과','peakzero',.2,'평일 07~09·17~19시 정시 관측 중 0대 관측 수 ÷ 같은 시간 정시 관측 수','D04 정시 재고','문제정의(필요할 때 쓸 수 있는가)를 가장 직접 측정. 재배치·보충으로 운영자가 움직일 수 있음'],
  ['K2','무재고 손실 대여 (추정)','결과','lost',.2,'Σ(0대 대여소·정시 수 × 같은 정시 재고 있던 대여소 평균 대여) × (1 − 24시간 이상 연속 0대 비중 25%)','D04 + D09 시간당 대여','중간보고 우선순위 기준(BST × 피크 대여)을 놓친 대여 건수로 바꾼 지표. 기대 효과 산정의 기준'],
  ['K3','1시간 내 미회복률','동인','unrec',.1,'새로 0대가 된 관측 중 다음 정시에도 0대인 관측 수 ÷ 다음 정시 관측이 있는 신규 0대 수','D04 정시 재고','재배치·보충 속도를 보여 주는 동인'],
  ['K4','500m 대체 불가율','동인','noalt',.1,'0대 관측 중 직선 500m 안에 5대 이상 대여소가 없던 관측 수 ÷ 주변 판정 가능한 0대 관측 수','D04 + D03 좌표','안내로 풀리는 부족과 공급 자체가 없는 부족을 구분']];
register('an-dict',{group:'ANALYSIS',title:'데이터 사전',icon:'≡',scopes:[],tabs:[['kpi','KPI 정의'],['data','데이터·품질'],['ops','운영·리스크']],
  desc:'KPI 정의·목표·체계, 데이터 출처와 품질 점검, 갱신 절차와 개인정보 원칙을 모았어요. 질의응답 때 이 화면으로 답해요.',
  async render(body){
    const ul=a=>`<ul class="c-list">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
    if(S.tab==='data'){
      body.innerHTML=panel('데이터 출처',dataTable(['ID','자료','단위','규모','콘솔에서 쓰는 곳'],[
          ['D01','대여이력','대여 1건','37,372,654건','대여·반납, 위치 변경(재배치 추정)'],
          ['D03','대여소 정보','대여소 × 반기 스냅숏','5,579행','좌표 · 500m 대체(K4)'],
          ['D04','정시 재고','대여소 × 정시','24,188,026회','K1·K3·K4·K2, 재배치·반납 유도·기업권'],
          ['D05','기상 (서울 ASOS 108)','정시','8,760시간','날씨 탭 · 인력 배치 계획'],
          ['D09','대여소별 시간당 대여·반납','대여소 × 정시','15,528,443행','K2 손실 추정 · 쏠림'],
          ['AX','서울 대여소 2,849곳 시계열','대여소 × 정시','2,849곳','어디서 탭 · 트럭 재배치 · 반납 유도 (이하림 님 AX 개선판)'],
          ['D06~D08','지하철 승하차·좌표·거리','역 × 시간','—','역권(반경 500m) 구성']],{numeric:[0,0,0,1,0]}))+
        `<div class="c-grid2">${panel('품질 점검 결과',ul([
          '<b>대여 건수 대조</b>: 대여이력 37,372,654건 = 대여소별 시간 집계 합계. 이듬해 반납 <b>387건</b>은 반납 집계에서 제외',
          '<b>재고 관측 누락</b>: 서울 전체가 비어 있는 정시 <b>54시간</b>(1월 9·10일 등). 0대로 채우지 않고 분모에서 제외',
          '<b>0대와 누락 구분</b>: 관측값 0대만 무재고로 세고, 관측 없는 대여소·시각은 계산에서 뺌',
          '<b>기상 공란</b>: 강수량 공란 7,609시간은 0mm로 바꾸지 않음',
          '<b>위치 정보</b>: 좌표를 확인 못 한 위치 변경 후보 4,660건은 거리 조건 집계에서 제외']))}
        ${panel('해석할 때 주의할 점',ul([
          '정시 0대는 <b>그 시각 빌릴 수 없었다</b>는 뜻이며 실제 포기한 사람 수는 아니에요. K2는 추정치예요.',
          '기상은 서울 관측소 한 곳 기준이에요. 날씨 탭의 평상시 대비는 같은 시각 평균과 비교해요.',
          '역권과 자치구의 500m 대체는 계산 기준이 달라 직접 비교하지 않아요.',
          '위치 변경 후보는 시민 대여기록에서 만든 값으로 실제 재배치 차량 기록이 아니에요.',
          '사업 효과 금액(23.4억·17억·5.4억)은 팀 시뮬레이션·가정 기반 추정이에요.'])) }</div>`;
      return;
    }
    if(S.tab==='ops'){
      body.innerHTML=`<div class="c-grid2">${panel('월 1회 갱신 절차 (담당 1명)',`<ol class="c-list">${[
          '서울 열린데이터광장에서 새 달 대여이력·정시 재고 파일을 내려받아요.',
          '적재 스크립트로 DuckDB에 추가하고 행 수·결측률·대여 합계 대조를 확인해요.',
          '콘솔 빌드: <code>python3 jinkeun/console/build_console.py</code> → 원본 대조(SHA-256) 자동 확인',
          '성과 관리에서 목표 미달 KPI를 운영팀에 공유해요.'].map(x=>`<li>${x}</li>`).join('')}</ol>`)}
        ${panel('개인정보 원칙 · 확장성',ul([
          '<b>개인 이동은 추적·노출하지 않아요.</b> 대여소·시간 단위 집계만 보여 주고, 생년·성별·이용자 종류는 분석 DB에 넣지 않았어요.',
          '<b>어시스턴트</b>: 기본 응답은 파일 안 데이터로만 동작해요. Claude 연결은 사용자가 직접 넣은 키로만 쓰고, 화면 집계값과 팀 자료 발췌만 보내요.',
          '<b>확장성</b>: 같은 틀(정시 재고 + 시간당 대여)은 대전·세종·창원 공공자전거와 공유 킥보드 거치 구역에도 쓸 수 있어요.']))}</div>`+
        panel('분석 범위',dataTable(['범위','구성','쓰임'],[
          ['서울 전체','자치구 25개 합계','전체 현황·목표 관리'],
          ['자치구','구 안 모든 대여소','행정 협의·예산 단위'],
          ['역권','역 중심 반경 500m 대여소 (15개 역)','출퇴근·기업권·현장 운영 단위']],{numeric:[0,0,0]}));
      return;
    }
    const k=await kpiSet('gu:0',0,LAST),v={peakzero:k.peakzero,lost:k.lost,unrec:k.unrec,noalt:k.noalt};
    const fv=(key,x)=>key==='lost'?fmt(x)+'건/년':pct(x);
    const box=r=>`<div class="c-kt-box ${r[2]==='결과'?'out':'drv'}"><span>${r[0]} · ${r[2]}</span><b>${esc(r[1])}</b><em>${fv(r[3],v[r[3]])} → 목표 ${fv(r[3],v[r[3]]*(1-r[4]))}</em></div>`;
    const tree=`<div class="c-kt"><div class="c-kt-root"><span>목표</span><b>필요할 때 빌릴 수 있고, 재배치 원가는 줄인다</b><em>이용자 가치 + 운영비(트럭 재배치 효율)</em></div>
      <div class="c-kt-row">${box(KDEF[0])}${box(KDEF[1])}</div><div class="c-kt-link">↑ 결과를 움직이는 동인</div>
      <div class="c-kt-row">${box(KDEF[2])}${box(KDEF[3])}</div><div class="c-kt-link">↑ 운영자가 바꿀 수 없는 상황 (목표 없음 · 해석용)</div>
      <div class="c-kt-row ctx"><div class="c-kt-box"><b>날씨 · 계절 수요</b></div><div class="c-kt-box"><b>출근 반납 ÷ 대여</b></div><div class="c-kt-box"><b>위치 변경(재배치 추정)</b></div></div></div>`;
    body.innerHTML=panel('핵심 KPI 4개 (2025 서울 기준선 · 목표는 팀 제안안)',dataTable(['KPI','구분','산식','원천','2025 기준선','목표','선정 근거'],
        KDEF.map(r=>[`<b>${r[0]}</b> ${esc(r[1])}`,r[2],esc(r[5]),esc(r[6]),fv(r[3],v[r[3]]),fv(r[3],v[r[3]]*(1-r[4]))+` (−${r[4]*100}%)`,esc(r[7])]),{numeric:[0,0,0,0,1,1,0],cls:'wrap'}))+
      `<div class="c-grid2">${panel('KPI 트리',tree)}${panel('중간보고 성과지표 → 최종 KPI',dataTable(['중간보고 지표','최종 처리','이유'],[
          ['무재고 시간(BST)','K1 + K2','시간 수 대신 비율과 놓친 대여 건수로'],
          ['피크타임 평균 거치율','K1로 대체','거치대 수가 반기 스냅숏뿐이라 분모가 흔들림'],
          ['우선 공급 대여소 수','트럭 재배치의 우선 보충 목록','KPI가 아니라 KPI로 고른 실행 대상'],
          ['강수 수요 보정계수','상황 지표 (날씨 탭)','운영자가 바꿀 수 없는 계수'],
          ['환승형 대여소 수','분류 기준 (출근 반납 ÷ 대여)','관찰값이라 목표를 세우기 어려움'],
          ['(신규)','K3 · K4','결과를 움직이는 동인: 보충 속도·근처 대체']],{numeric:[0,0,0],cls:'wrap'}))}</div>`+
      `<div class="c-grid2">${panel('다른 후보와 비교 (채택하지 않은 지표)',dataTable(['후보','채택하지 않은 이유','처리'],[
          ['대여량(건수)','“필요할 때 없었다”를 측정하지 못함','참고 지표'],
          ['회전율(대여 ÷ 자전거)','자전거 대수 정시 자료가 없음','제외'],
          ['피크 거치율','거치대 수가 반기 스냅숏뿐','K1로 대체'],
          ['강수 수요 보정계수','운영자가 움직일 수 없음','상황 지표'],
          ['환승형 대여소 수','관찰값','분류 기준']],{numeric:[0,0,0],cls:'wrap'}))}
        ${panel('지표 정의 (콘솔 전체)',dataTable(['지표','정의','유형'],Object.entries(M).map(([,m])=>[esc(m.label),esc(m.tip.split('|')[1]),m.isPct?'비율':'건수']),{numeric:[0,0,0],cls:'wrap'}))}</div>`;
  }});
