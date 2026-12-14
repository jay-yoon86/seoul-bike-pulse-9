/* ============================================================
 * 9조 따릉이 운영 콘솔 — core
 * 데이터 로더 · 기간(캘린더) · 범위 필터 · 라우터 · 툴팁 · 공통 포맷
 * 데이터 계산 방식은 이하림 님 통합 대시보드/AX 개선판과 같다(시간 단위 17개 필드).
 *   필드: 0 유효 관측 1 0대 4 대여 5 반납 6 유입 후보 7 유출 후보
 *         12 500m 대체 있음 13 대체 판정 14 신규 0대 15 회복 판정 16 다음 정시 회복
 * ============================================================ */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const OF=17,HB=8760,N=8760,HYEAR=Date.UTC(2025,0,1),HDAY=86400000,LAST=364;
const hDates=Array.from({length:365},(_,i)=>new Date(HYEAR+HDAY*i).toISOString().slice(0,10));
const hMonths=hDates.map(d=>+d.slice(5,7));
const DOW=['월','화','수','목','금','토','일'];
const dowOf=d=>(d+2)%7;                       // 0=월 (2025-01-01은 수요일)
const isWeekday=d=>dowOf(d)<5;
function dateNum(v){const d=Math.round((Date.parse(v+'T00:00:00Z')-HYEAR)/HDAY);return d>=0&&d<365?d:null}

/* ---------- 데이터 ---------- */
const overviewData=JSON.parse($('overviewData').textContent);$('overviewData').remove();
const hubData=JSON.parse($('hubData').textContent);$('hubData').remove();
const cityMeta=JSON.parse($('cityMeta').textContent);$('cityMeta').remove();
let cityBlocks=null;
const cityBlocksGet=()=>{if(!cityBlocks){cityBlocks=JSON.parse($('cityBlocks').textContent);$('cityBlocks').remove()}return cityBlocks};
const JKCityAll=()=>({...cityMeta,get blocks(){return cityBlocksGet()}});
const GU=overviewData.areas.map(a=>a[0]);   // 0 = 서울 전체, 1..25 = 자치구
const HUBS=hubData.hubs.map((h,i)=>({i,name:h[0]+'역',line:h[1],lat:+h[2],lon:+h[3]}));
const cityIdx=new Map(cityMeta.stations.map((s,i)=>[s[0],i]));

const gunzip=async b64=>{
  const raw=Uint8Array.from(atob(b64),x=>x.charCodeAt(0));
  return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
};
const hv=(s,k,t)=>s.series[k*HB+t];
const hs=(s,t)=>t<0||t>=HB||hv(s,0,t)===65535?null:hv(s,0,t);
const areaCache=new Map(),hubStCache=new Map(),hubSrcCache=new Map(),cityCache=new Map();
function loadOverviewArea(key){
  if(areaCache.has(key))return areaCache.get(key);
  const p=(async()=>{
    const bytes=await gunzip(overviewData.areas[key][1]);
    if(bytes.byteLength!==HB*OF*4)throw new Error('Invalid area data');
    return {name:GU[key],hours:new Uint32Array(bytes)};
  })();
  areaCache.set(key,p);p.catch(()=>areaCache.delete(key));return p;
}
function loadHubStation(id){
  if(hubStCache.has(id))return hubStCache.get(id);
  const p=(async()=>{
    const b=await gunzip(hubData.stations[id][4]);
    if(![19*HB,20*HB].includes(b.byteLength))throw new Error('Invalid station series '+id);
    return {series:new Uint16Array(b,0,9*HB),flags:new Uint8Array(b,18*HB,HB),access:b.byteLength===20*HB?new Uint8Array(b,19*HB,HB):null};
  })();
  hubStCache.set(id,p);p.catch(()=>hubStCache.delete(id));return p;
}
const HUB_RADIUS=500;
const hubMembers=i=>hubData.hubs[i][5].filter(([,d])=>d<=HUB_RADIUS);
function hubGu(i){const c=new Map();hubMembers(i).forEach(([id])=>{const g=hubData.stations[id][1];c.set(g,(c.get(g)||0)+1)});return [...c].sort((a,b)=>b[1]-a[1])[0]?.[0]}
/* 역권 시간 벡터: 반경 500m 대여소를 더해 자치구와 같은 17개 필드로 만든다 */
function hubSource(i){
  if(hubSrcCache.has(i))return hubSrcCache.get(i);
  const p=(async()=>{
    const list=await Promise.all(hubMembers(i).map(([id])=>loadHubStation(id)));
    const hours=new Uint32Array(HB*OF);
    for(const s of list)for(let t=0;t<HB;t++){
      const o=t*OF,v=hs(s,t),f=s.flags[t];
      if(v!==null){hours[o]++;if(v===0)hours[o+1]++}
      hours[o+4]+=hv(s,1,t);hours[o+5]+=hv(s,2,t);hours[o+6]+=hv(s,3,t);hours[o+7]+=hv(s,4,t);
      hours[o+12]+=(f>>>1)&1;hours[o+13]+=(f>>>2)&1;hours[o+14]+=(f>>>3)&1;hours[o+15]+=(f>>>4)&1;hours[o+16]+=(f>>>5)&1;
    }
    return {name:HUBS[i].name,hours};
  })();
  hubSrcCache.set(i,p);return p;
}
/* 서울 전체 대여소(2,849곳): 정시 재고·대여·반납 + 플래그(0 장기 0대, 1 500m 대체 있음, 2 대체 판정) */
function cityStation(i){
  if(cityCache.has(i))return cityCache.get(i);
  const p=(async()=>{
    const b=await gunzip(cityBlocksGet()[i]);
    if(b.byteLength!==7*HB)throw new Error('Invalid compact data');
    return {series:new Uint16Array(b,0,3*HB),flags:new Uint8Array(b,6*HB,HB)};
  })();
  cityCache.set(i,p);p.catch(()=>cityCache.delete(i));return p;
}
const cityStock=(s,t)=>t<0||t>=HB||s.series[t]===65535?null:s.series[t];
async function mapLimit(arr,n,fn){const out=new Array(arr.length);let k=0;
  await Promise.all(Array.from({length:Math.min(n,arr.length)},async()=>{while(k<arr.length){const j=k++;out[j]=await fn(arr[j],j)}}));return out}

/* 대여소 한 곳을 기간 안에서 17개 필드 벡터로 집계 (대여소 단위에는 유입·유출 후보가 없다) */
function stationVec(s,d0,d1,hf,kind){
  const a=new Float64Array(OF+1);
  for(let t=d0*24;t<(d1+1)*24;t++){
    if(hf&&!hf(t))continue;
    if(kind==='hub'){
      const v=hs(s,t),f=s.flags[t];
      if(v!==null){a[0]++;if(v===0)a[1]++}
      a[4]+=hv(s,1,t);a[5]+=hv(s,2,t);a[6]+=hv(s,3,t);a[7]+=hv(s,4,t);
      a[12]+=(f>>>1)&1;a[13]+=(f>>>2)&1;a[14]+=(f>>>3)&1;a[15]+=(f>>>4)&1;a[16]+=(f>>>5)&1;
    }else{
      const v=cityStock(s,t),f=s.flags[t];
      a[4]+=s.series[HB+t];a[5]+=s.series[2*HB+t];
      if(v===null||(v===0&&(f&1)))continue;          // 미관측·장기 0대 제외
      a[0]++;
      if(v===0){
        a[1]++;
        const p=cityStock(s,t-1);if(p!==null&&p>0)a[14]++;
        if(f&4){a[13]++;if(f&2)a[12]++}
        const n=cityStock(s,t+1);if(n!==null){a[15]++;if(n>0)a[16]++}
      }
    }
  }
  return a;
}

/* AX 개선판 코드가 쓰는 원본 함수 (원본과 같은 판정) */
function hubFilter(t,q,month=true){
  const d=t/24|0,h=t%24,isWeek=(d+2)%7<5;
  if((month&&q.month&&hMonths[d]!==q.month)||h<q.lo||h>q.hi||(q.week!==null&&isWeek!==q.week))return false;
  if(q.weather==='all')return true;
  const x=hubData.wtypes[hubData.weather[t]];
  if(q.weather==='normal')return x==='평상시';
  if(q.weather==='after')return x.startsWith('강수 신호 후');
  return x.startsWith('비 ')||x.startsWith('눈')||x==='기타 강수 신호';
}
function hWeather(t){return hubData.wtypes[hubData.weather[t]]}
function showExplorer(){}

/* ---------- 기간 (캘린더) ---------- */
const JKP={from:LAST-6,to:LAST,preset:'7d',
  has(d){return d>=this.from&&d<=this.to},
  get len(){return this.to-this.from+1},
  get prev(){return null},   // 비교 기간(직전 같은 길이)은 혼선이 있어 쓰지 않음
  days(){return Array.from({length:this.len},(_,i)=>this.from+i)}};
const PRESETS=[['1d','어제',1],['7d','최근 7일',7],['14d','최근 14일',14],['30d','최근 30일',30],['90d','최근 90일',90],['year','2025년 전체',365]];
const shortDate=d=>hDates[d].slice(5).replace('-','.');
function periodLabel(){
  const p=PRESETS.find(x=>x[0]===JKP.preset);
  const range=JKP.from===JKP.to?hDates[JKP.from]:hDates[JKP.from]+' ~ '+shortDate(JKP.to);
  return (p?p[1]+' · ':JKP.preset.startsWith('m')?(+JKP.preset.slice(1))+'월 · ':'')+range;
}
function setPeriod(from,to,preset){
  JKP.from=Math.max(0,Math.min(from,to));JKP.to=Math.min(LAST,Math.max(from,to));JKP.preset=preset||'custom';
}

/* ---------- 상태 · 라우터 ---------- */
const S={page:'home',scope:'seoul',gu:15,hub:0,tab:null};
const PAGES={};                 // id -> {group,title,desc,scopes,tabs,biz,links,render}
const MENU=[];                  // [{group,label,items:[id],subs?:[{label,items}]}]
function register(id,def){PAGES[id]=def}
const defaultHub=()=>Math.max(0,HUBS.findIndex(h=>h.name.startsWith('여의도')));
function scopeKey(){return S.scope==='seoul'?'gu:0':S.scope==='gu'?'gu:'+S.gu:'hub:'+S.hub}
function scopeName(){return S.scope==='seoul'?'서울 전체':S.scope==='gu'?GU[S.gu]:HUBS[S.hub].name+'권'}
function srcOf(key=scopeKey()){const [k,i]=key.split(':');return k==='hub'?hubSource(+i):loadOverviewArea(+i)}
function hashFor(o={}){
  const q=new URLSearchParams();
  const st={...S,...o},page=o.page||S.page;
  q.set('page',page);
  const def=PAGES[page];
  if(def?.scopes?.length){q.set('scope',st.scope);if(st.scope==='gu')q.set('id',st.gu);if(st.scope==='hub')q.set('id',st.hub)}
  const tab=o.tab!==undefined?o.tab:(o.page&&o.page!==S.page?null:S.tab);
  if(tab)q.set('tab',tab);
  q.set('from',hDates[o.from??JKP.from]);q.set('to',hDates[o.to??JKP.to]);
  if(JKP.preset&&o.from==null)q.set('p',JKP.preset);
  if(o.station!=null)q.set('station',o.station);
  if((page==='ops-tower'||page==='ops-control'||page==='ops-hubdx')&&['ops-tower','ops-control','ops-hubdx'].includes(S.page)&&PulseOps.date!=null){
    q.set('date',hDates[PulseOps.date]);q.set('hour',PulseOps.hour);q.set('ahead',PulseOps.horizon);
  }
  return '#'+q.toString();
}
function go(o){location.hash=hashFor(o)}
function readHash(){
  const q=new URLSearchParams(location.hash.slice(1));
  const page=q.get('page');
  S.page=PAGES[page]?page:'home';
  const sc=q.get('scope'),id=+q.get('id');
  if(sc==='gu'&&id>=1&&id<GU.length){S.scope='gu';S.gu=id}
  else if(sc==='hub'&&id>=0&&id<HUBS.length&&q.get('id')!==null){S.scope='hub';S.hub=id}
  else if(sc==='seoul')S.scope='seoul';
  const f=dateNum(q.get('from')||''),t=dateNum(q.get('to')||'');
  if(f!=null&&t!=null)setPeriod(f,t,q.get('p')||'custom');
  if(S.page==='ops-tower'&&S.scope==='hub')S.scope='seoul';
  const def=PAGES[S.page];
  // 페이지가 지원하지 않는 범위면 가까운 범위로 바꾼다
  if(def.scopes?.length&&!def.scopes.includes(S.scope)){
    if(def.scopes.includes('hub')&&S.scope!=='gu')S.scope='hub';
    else if(def.scopes.includes('gu'))S.scope='gu';
    else S.scope=def.scopes[0];
  }
  const tabs=def.tabs||[];
  S.tab=tabs.some(t=>t[0]===q.get('tab'))?q.get('tab'):(tabs[0]?.[0]??null);
  if(S.page==='ops-hubdx'&&S.station&&!q.has('tab'))S.tab='station';
  if(S.page==='ops-hubdx'&&S.tab==='hub'&&S.scope!=='hub')S.tab='station';
  S.station=q.get('station');
}

/* ---------- 메뉴 아이콘: 하나의 선 아이콘 세트 (24×24, 선 1.8, 둥근 끝) ---------- */
const ICON_PATHS={
  'home':'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
  'ops-hubdx':'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3"/>',   // 역권(조준)
  'ops-control':'<rect x="3.5" y="4" width="17" height="13" rx="1.5"/><path d="M8 20.5h8M12 17v3.5M7 13l3-3 2.5 2 4.5-4.5"/>',   // 관제 모니터
  'ops-rebal':'<path d="M2.5 6.5h11v9h-11z"/><path d="M13.5 9.5h4l3.5 3.5v2.5h-7.5"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  'ops-priority':'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  'ops-tower':'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l5.5-5.5"/><circle cx="12" cy="12" r="1"/>',   // 관제(레이더)
  'ops-return':'<circle cx="12" cy="12" r="8.5"/><path d="M10 16.5v-9h3a2.5 2.5 0 0 1 0 5h-3"/>',   // 포인트(코인 P)
  'ops-crew':'<circle cx="18.5" cy="5" r="2"/><path d="M18.5 1.4v.8M18.5 7.8v.8M14.9 5h.8M21.3 5h.8M16 2.5l.5.5M20.5 7l.5.5M21 2.5l-.5.5M16.5 7l-.5.5"/><path d="M2 11a5.5 5.5 0 0 1 11 0z"/><path d="M7.5 11v7.3a1.5 1.5 0 0 1-3 0"/><circle cx="18" cy="13.8" r="1.7"/><circle cx="18" cy="18.9" r="2.6"/>',   // 우산·해·눈사람
  'ops-corp':'<path d="M4.5 20.5V5.5l8-2v17"/><path d="M12.5 8.5h7v12"/><path d="M3 20.5h18"/><path d="M8 8.5h1.5M8 12h1.5M8 15.5h1.5M15.5 12h1.5M15.5 15.5h1.5"/>',
  'ops-status':'<path d="M4 18a8 8 0 1 1 16 0"/><path d="m12 18 4-5.5"/><path d="M4 18h16"/>',
  'an-rides':'<path d="M4 8h14"/><path d="m14.5 4.5 3.5 3.5-3.5 3.5"/><path d="M20 16H6"/><path d="M9.5 12.5 6 16l3.5 3.5"/>',
  'an-stock':'<path d="m12 3.5 8.5 4.5-8.5 4.5L3.5 8z"/><path d="m3.5 12 8.5 4.5 8.5-4.5"/><path d="m3.5 16 8.5 4.5 8.5-4.5"/>',
  'an-recover':'<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4v4.5h4.5"/><path d="M12 8.5V12l2.5 2"/>',
  'an-access':'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  'an-moves':'<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8"/>',
  'an-weather':'<path d="M7 15.5a4 4 0 0 1-.3-8 5.5 5.5 0 0 1 10.6 1.5 3.3 3.3 0 0 1-.3 6.5z"/><path d="M8.5 18.5 7.5 21M12.5 18.5l-1 2.5M16.5 18.5l-1 2.5"/>',
  'an-dict':'<path d="M5 4.5h10.5a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z"/><path d="M5 16.5a3 3 0 0 1 3-3h10.5"/><path d="M9 8.5h6"/>'};
const icon=id=>`<svg class="c-ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[id]||'<circle cx="12" cy="12" r="3"/>'}</svg>`;

/* ---------- 내비게이션 ---------- */
function renderNav(){
  const item=id=>{const p=PAGES[id];return `<a href="${hashFor({page:id,tab:null})}" data-page="${id}" class="c-nav-item"><span class="c-nav-ico">${icon(id)}</span><span>${esc(p.title)}</span></a>`};
  $('cSide').innerHTML=`<a href="${hashFor({page:'home'})}" data-page="home" class="c-nav-item c-nav-home"><span class="c-nav-ico">${icon('home')}</span><span>서비스 개요</span></a>`+
    MENU.map(g=>`<div class="c-nav-group"><div class="c-nav-label"><b>${g.group}</b><span>${esc(g.label)}</span></div>${g.subs?g.subs.map(x=>`<div class="c-nav-sublabel">${esc(x.label)}</div>${x.items.map(item).join('')}`).join(''):g.items.map(item).join('')}</div>`).join('');
}
function syncNav(){
  document.querySelectorAll('.c-nav-item').forEach(a=>{
    const on=a.dataset.page===S.page;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    a.href=hashFor({page:a.dataset.page,tab:null});
  });
}
const hereFile=()=>{try{return decodeURIComponent(location.pathname.split('/').pop())||'9조_대시보드.html'}catch(e){return '9조_대시보드.html'}};

/* ---------- 필터 바 ---------- */
function renderFilter(){
  const def=PAGES[S.page],scopes=def.scopes||[];
  $('cFilter').hidden=!scopes.length;
  if(!scopes.length)return;
  document.querySelectorAll('#cScopeSeg button').forEach(b=>{
    const ok=scopes.includes(b.dataset.scope);b.hidden=!ok;b.classList.toggle('on',b.dataset.scope===S.scope);b.setAttribute('aria-selected',b.dataset.scope===S.scope);
  });
  const sel=$('cTarget');
  if(S.scope==='seoul'){sel.hidden=true}
  else{
    sel.hidden=false;
    const opts=S.scope==='gu'?GU.slice(1).map((g,i)=>[i+1,g]):HUBS.map(h=>[h.i,h.name+'권 · '+h.line]);
    sel.innerHTML=opts.map(([v,n])=>`<option value="${v}">${esc(n)}</option>`).join('');
    sel.value=S.scope==='gu'?S.gu:S.hub;
  }
  $('cFilterNote').innerHTML=S.scope==='hub'?tipText('역 중심 반경 500m','역권|지하철역 중심 반경 500m 안 대여소를 묶은 단위예요. 출퇴근처럼 역을 오가는 수요를 보기 좋고, 자치구 경계를 넘는 대여소도 포함돼요. 15개 주요 역권만 제공돼요.'):
    S.scope==='gu'?tipText('행정구역 기준','자치구|구청·서울시 같은 행정기관과 협의할 때 쓰는 단위예요. 구 안의 모든 대여소를 합쳐요.'):'';
  const pv=JKP.prev;
  $('cCmpText').innerHTML='';
}
document.addEventListener('click',e=>{
  const b=e.target.closest('#cScopeSeg button');if(!b)return;
  const sc=b.dataset.scope;
  if(sc==='hub'&&S.scope==='gu'){const h=HUBS.findIndex((_,i)=>hubGu(i)===GU[S.gu]);go({scope:'hub',hub:h>=0?h:S.hub,station:null});return}
  if(sc==='gu'&&S.scope==='hub'){const g=GU.indexOf(hubGu(S.hub));go({scope:'gu',gu:g>0?g:S.gu,station:null});return}
  go({scope:sc,station:null});
});
$('cTarget').addEventListener('change',e=>{const v=+e.target.value;go(S.scope==='gu'?{gu:v,station:null}:{hub:v,station:null})});

/* ---------- 캘린더 ---------- */
function renderPeriod(){
  $('cPeriodText').textContent=periodLabel();
  $('cPresets').innerHTML=PRESETS.map(([k,l])=>`<button data-preset="${k}" class="${JKP.preset===k?'on':''}">${l}</button>`).join('');
  $('cMonths').innerHTML='<span>월 선택</span>'+Array.from({length:12},(_,i)=>`<button data-month="${i+1}" class="${JKP.preset==='m'+(i+1)?'on':''}">${i+1}월</button>`).join('');
  $('cFrom').value=hDates[JKP.from];$('cTo').value=hDates[JKP.to];
  $('cPopNote').textContent=JKP.len+'일 선택됨';
}
function closePop(){$('cPeriodPop').hidden=true;$('cPeriodBtn').setAttribute('aria-expanded','false')}
$('cPeriodBtn').addEventListener('click',e=>{e.stopPropagation();const o=$('cPeriodPop').hidden;$('cPeriodPop').hidden=!o;$('cPeriodBtn').setAttribute('aria-expanded',String(o));if(o)renderPeriod()});
$('cPeriodPop').addEventListener('click',e=>{
  e.stopPropagation();
  const p=e.target.closest('[data-preset]'),m=e.target.closest('[data-month]');
  if(p){const n=PRESETS.find(x=>x[0]===p.dataset.preset)[2];setPeriod(LAST-n+1,LAST,p.dataset.preset);closePop();go({})}
  if(m){const k=+m.dataset.month,f=hMonths.indexOf(k),t=hMonths.lastIndexOf(k);setPeriod(f,t,'m'+k);closePop();go({})}
});
['cFrom','cTo'].forEach(id=>$(id).addEventListener('input',()=>{const f=dateNum($('cFrom').value),t=dateNum($('cTo').value);$('cPopNote').textContent=f!=null&&t!=null?(Math.abs(t-f)+1)+'일 선택됨':'날짜를 확인해 주세요'}));
$('cApply').addEventListener('click',()=>{const f=dateNum($('cFrom').value),t=dateNum($('cTo').value);if(f==null||t==null)return;setPeriod(f,t,'custom');closePop();go({})});
document.addEventListener('click',e=>{if(!e.target.closest('.c-period'))closePop()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closePop();hideTip()}});

/* ---------- 툴팁 (숫자·라벨을 누르면 설명) ---------- */
function tipAttr(title,body){return `data-tip="${esc(title+'|'+body)}" tabindex="0" role="button"`}
function tipText(text,title,body){if(body===undefined){const [t,...b]=String(title).split('|');title=t;body=b.join('|')}return `<span class="c-tipable" ${tipAttr(title,body)}>${text}</span>`}
let tipFor=null;
function showTip(el){
  const [title,...rest]=el.dataset.tip.split('|');
  const tip=$('cTip');
  tip.innerHTML=`<b>${esc(title)}</b><p>${esc(rest.join('|'))}</p>`;
  tip.hidden=false;tipFor=el;
  const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
  let x=Math.min(Math.max(8,r.left+r.width/2-w/2),innerWidth-w-8),y=r.bottom+8;
  if(y+h>innerHeight-8)y=Math.max(8,r.top-h-8);
  tip.style.left=x+'px';tip.style.top=y+'px';
}
function hideTip(){$('cTip').hidden=true;tipFor=null}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-tip]');
  if(el&&!e.target.closest('a[href]:not([data-tip])')){e.preventDefault();if(tipFor===el)hideTip();else showTip(el);return}
  if(!e.target.closest('#cTip'))hideTip();
});
document.addEventListener('keydown',e=>{const el=e.target.closest?.('[data-tip]');if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();showTip(el)}});
addEventListener('scroll',hideTip,{passive:true});

/* ---------- 포맷 ---------- */
const fin=x=>x!=null&&Number.isFinite(x);
const fmt=x=>fin(x)?Math.round(x).toLocaleString('ko-KR'):'—';
const fmt1=x=>fin(x)?(Math.round(x*10)/10).toLocaleString('ko-KR'):'—';
const pct=(x,n=1)=>fin(x)?(x*100).toFixed(n)+'%':'—';
const ratio=(a,b)=>b?a/b:null;
const compact=x=>!fin(x)?'—':Math.abs(x)>=1e8?(x/1e8).toFixed(1)+'억':Math.abs(x)>=1e4?(x/1e4).toFixed(Math.abs(x)>=1e5?0:1)+'만':fmt(x);
function delta(cur,prev,{goodDown=false,isPct=false}={}){
  if(!fin(cur)||!fin(prev))return '';
  const d=isPct?(cur-prev)*100:prev?(cur/prev-1)*100:null;
  if(!fin(d))return '<span class="c-delta">—</span>';
  const up=d>0.05,down=d<-0.05,good=goodDown?down:up,bad=goodDown?up:down;
  const txt=(up?'▲':down?'▼':'–')+' '+Math.abs(d).toFixed(1)+(isPct?'%p':'%');
  return `<span class="c-delta ${good?'good':bad?'bad':''}">${txt}</span>`;
}
const josa=(w,a,b)=>{const c=String(w).charCodeAt(String(w).length-1);return w+((c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?a:b)};

/* ---------- 집계 ---------- */
const PEAK=t=>{const d=t/24|0,h=t%24;return isWeekday(d)&&((h>=7&&h<=9)||(h>=17&&h<=19))};
const LONG_SHARE=646393/2585440;               // 장기 0대(24시간 이상) 비중 — 손실 추정에서 제외
/* 기간 집계: [0..16] 필드 합 + [17] 무재고 손실 대여 추정 */
function agg(src,d0,d1,hf){
  const a=new Float64Array(OF+1),H=src.hours;
  for(let t=d0*24;t<(d1+1)*24;t++){
    if(hf&&!hf(t))continue;
    const o=t*OF;for(let k=0;k<OF;k++)a[k]+=H[o+k];
    const obs=H[o],z=H[o+1],r=H[o+4];if(obs>z&&z)a[OF]+=z*r/(obs-z)*(1-LONG_SHARE);
  }
  return a;
}
const M={
  rent:{label:'대여',unit:'건',val:a=>a[4],count:true,tip:'대여|선택 기간·범위에서 빌려 간 건수 합계예요.'},
  ret:{label:'반납',unit:'건',val:a=>a[5],count:true,tip:'반납|선택 기간·범위에서 돌려놓은 건수 합계예요.'},
  net:{label:'순반납 (반납−대여)',unit:'건',val:a=>a[5]-a[4],count:true,signed:true,tip:'순반납|반납에서 대여를 뺀 값이에요. +면 자전거가 쌓이는 곳(반납 쏠림), −면 빠져나가는 곳이에요.'},
  zero:{label:'0대율',isPct:true,goodDown:true,val:a=>ratio(a[1],a[0]),tip:'0대율|정시(매시 정각)에 자전거가 한 대도 없던 비율이에요. 유효 관측 중 0대 관측 수 ÷ 유효 관측 수. 24시간 넘게 이어진 장기 0대도 포함돼요.'},
  peakzero:{label:'피크 무재고율',isPct:true,goodDown:true,val:null,tip:'피크 무재고율 (K1)|평일 출근 07~09시·퇴근 17~19시의 0대율이에요. 시민이 가장 많이 불편을 느끼는 시간이라 핵심 KPI로 써요.'},
  newzero:{label:'신규 0대 발생',unit:'회',goodDown:true,count:true,val:a=>a[14],tip:'신규 0대 발생|직전 정시에는 자전거가 있었는데 이번 정시에 0대가 된 횟수예요. 재고가 바닥나는 순간을 세요.'},
  lost:{label:'무재고 손실 대여 (추정)',unit:'건',goodDown:true,count:true,val:a=>a[OF],tip:'무재고 손실 대여 추정 (K2)|0대였던 대여소에 자전거가 있었다면 일어났을 대여를, 같은 시간 재고가 있던 대여소의 평균 대여로 추정해요. 24시간 넘게 이어진 장기 0대 비중(약 25%)은 빼요. 실제 대여 실패 건수가 아닌 추정치예요.'},
  unrec:{label:'1시간 내 미회복률',isPct:true,goodDown:true,val:a=>a[15]?1-a[16]/a[15]:null,tip:'1시간 내 미회복률 (K3)|0대가 된 대여소가 다음 정시에도 여전히 0대인 비율이에요. 높을수록 재배치가 늦다는 뜻이에요.'},
  rec:{label:'다음 정시 회복률',isPct:true,val:a=>a[15]?a[16]/a[15]:null,tip:'다음 정시 회복률|0대가 된 대여소가 다음 정시에 1대 이상으로 돌아온 비율이에요.'},
  noalt:{label:'500m 대체 불가율',isPct:true,goodDown:true,val:a=>a[13]?(a[13]-a[12])/a[13]:null,tip:'500m 대체 불가율 (K4)|0대인 순간, 반경 500m 안에 자전거 5대 이상 있는 다른 대여소가 없던 비율이에요. 시민이 걸어서 대신 빌릴 곳이 없다는 뜻이에요.'},
  inflow:{label:'위치 변경 유입',unit:'대',count:true,val:a=>a[6],tip:'위치 변경 유입 후보|자전거 ID로 직전 반납 위치와 다음 대여 위치를 이었을 때 위치가 바뀌어 들어온 자전거예요. 대부분 트럭 재배치로 보지만 확정은 아니에요.'},
  outflow:{label:'위치 변경 유출',unit:'대',count:true,val:a=>a[7],tip:'위치 변경 유출 후보|직전 반납 위치에서 사라져 다른 곳에서 대여된 자전거예요. 재배치로 빠져나간 것으로 추정해요.'},
  netmove:{label:'위치 변경 순유입',unit:'대',count:true,signed:true,val:a=>a[6]-a[7],tip:'위치 변경 순유입|유입 후보 − 유출 후보. +면 재배치로 자전거가 들어온 곳, −면 빠져나간 곳이에요.'},
};
function mval(key,a,src,d0,d1){
  if(key==='peakzero'){const p=agg(src,d0,d1,PEAK);return ratio(p[1],p[0])}
  return M[key].val(a);
}
function mfmt(key,v){const m=M[key];if(m.isPct)return pct(v);if(!fin(v))return '—';return (m.signed&&v>0?'+':'')+fmt(v)}
async function kpiSet(key,d0,d1){
  const src=await srcOf(key),a=agg(src,d0,d1),p=agg(src,d0,d1,PEAK);
  return {a,rent:a[4],ret:a[5],zero:ratio(a[1],a[0]),peakzero:ratio(p[1],p[0]),lost:a[OF],unrec:M.unrec.val(a),noalt:M.noalt.val(a),days:d1-d0+1};
}
const TARGET={peakzero:.2,lost:.2,unrec:.1,noalt:.1};

/* ---------- 페이지 렌더 ---------- */
let renderSeq=0;
async function render(){
  readHash();
  const def=PAGES[S.page],seq=++renderSeq;
  document.body.dataset.page=S.page;
  const grp=MENU.find(g=>g.items.includes(S.page));
  $('cEyebrow').textContent=grp?grp.group+' · '+grp.label:'Overview';
  $('cTitle').textContent=def.title;
  $('cCrumb').innerHTML=(grp?`<span>${grp.group}</span><i>›</i>`:'')+`<b>${esc(def.title)}</b>`;
  document.title=def.title+' · 따릉이 운영 콘솔';
  $('cTags').innerHTML=(def.biz||[]).map(b=>`<span class="c-tag biz">${esc(b)}</span>`).join('')+
    (def.basis||[]).map(([l,p,t])=>`<a class="c-tag link" href="${hashFor({page:p,tab:t??null})}">근거 · ${esc(l)}</a>`).join('');
  $('cHeadLinks').innerHTML=def.desc?tipText('ⓘ 화면 설명',def.title,def.desc):'';
  const pp=(S.page!=='home'&&typeof PURPOSE!=='undefined'&&PURPOSE[S.page])||null;  // 서비스 개요는 본문 상단 히어로로 크게 보여 줌
  $('cPurpose').hidden=!pp;
  if(pp)$('cPurpose').innerHTML=`<div><span>추진 배경</span><p>${esc(pp[0])}</p></div><div><span>목표</span><p>${esc(pp[1])}</p></div>`;
  renderFilter();renderPeriod();syncNav();
  const tabs=def.tabs||[];
  $('cTabs').hidden=!tabs.length;
  $('cTabs').innerHTML=tabs.map(([k,l])=>`<a role="tab" aria-selected="${k===S.tab}" class="${k===S.tab?'on':''}" href="${hashFor(S.page==='ops-hubdx'&&k==='hub'?{tab:k,scope:'hub'}:{tab:k})}">${esc(l)}</a>`).join('');
  document.querySelectorAll('#cAxHost .ax-page').forEach(p=>p.hidden=true);
  const body=$('cBody');
  body.innerHTML='<div class="c-loading">데이터를 불러오는 중…</div>';
  try{await def.render(body,()=>seq===renderSeq);kpiCols(body)}
  catch(err){console.error(err);if(seq===renderSeq)body.innerHTML=`<div class="c-empty">화면을 그리지 못했어요: ${esc(err.message)}</div>`}
}
addEventListener('hashchange',()=>{hideTip();render();$('cMain').scrollTo?.(0,0);scrollTo(0,0)});
/* 모바일 메뉴 */
$('cMenu').addEventListener('click',()=>{const o=document.body.classList.toggle('c-nav-open');$('cMenu').setAttribute('aria-expanded',String(o))});
$('cSide').addEventListener('click',e=>{if(e.target.closest('a'))document.body.classList.remove('c-nav-open')});

function kpiCols(root){root.querySelectorAll('.c-kpis').forEach(k=>{const n=k.children.length;k.style.setProperty('--n',n);k.classList.toggle('n3',n===3)})}
/* 표·그래프 오른쪽 '주목할 점 · 제언' (교수님 피드백: 표를 보고 어떤 액션을 할지 바로 보이게)
 * items: [{type:'focus'|'action', t:제목, d:설명, href, link}] */
function withAction(main,items,title='주목할 점 · 제언'){
  const li=items.filter(Boolean).map(x=>`<li class="${x.type||'action'}"><span class="c-act-tag">${x.type==='focus'?'포인트':'액션'}</span><div><b>${x.t}</b>${x.d?`<p>${x.d}</p>`:''}${x.href?`<a href="${x.href}">${esc(x.link||'바로가기')} →</a>`:''}</div></li>`).join('');
  return `<div class="c-withact">${main}<aside class="c-act" aria-label="${esc(title)}"><h3>${esc(title)}</h3><ol>${li}</ol></aside></div>`;
}
/* 공통 블록 */
const card=(label,value,{sub='',tip='',delta:dl='',status='',big=false}={})=>
  `<div class="c-kpi ${status} ${big?'big':''}"><div class="c-kpi-label">${tip?tipText(esc(label),tip):esc(label)}</div><div class="c-kpi-val">${tip?tipText(value,tip):value}</div><div class="c-kpi-sub">${dl}${sub?` <span>${sub}</span>`:''}</div></div>`;
const panel=(title,inner,{tip='',right='',cls=''}={})=>`<section class="c-panel ${cls}"><div class="c-panel-head"><h2>${tip?tipText(esc(title),tip):esc(title)}</h2>${right}</div>${inner}</section>`;
const empty=t=>`<div class="c-empty">${esc(t)}</div>`;
