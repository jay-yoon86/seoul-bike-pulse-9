/* ============================================================
 * 9조 운영 콘솔 — 차트 (SVG/HTML, 외부 라이브러리 없음)
 * ============================================================ */
const COL={a:'#1f6feb',b:'#9aa8ba',good:'#1a8f5c',bad:'#d1453b',warn:'#d98a1c',c:'#7a4fd6'};

/* 선 그래프: series=[{name,values,color,dash,area}] */
function lineChart(labels,series,{fmtv=fmt,height=220,unitLabel='',onPick=null,picked=null,tipLabel=null}={}){
  const W=760,H=height,L=52,R=14,T=14,B=28,n=labels.length;
  const vals=series.flatMap(s=>s.values).filter(fin);
  if(!vals.length)return empty('표시할 값이 없어요');
  let lo=Math.min(0,...vals),hi=Math.max(...vals);if(hi===lo)hi=lo+1;hi*=1.08;
  const x=i=>n<=1?L+(W-L-R)/2:L+i*(W-L-R)/(n-1),y=v=>T+(hi-v)/(hi-lo)*(H-T-B);
  const ticks=[0,.25,.5,.75,1].map(f=>lo+(hi-lo)*f);
  const step=Math.max(1,Math.ceil(n/12));
  let s=`<svg class="c-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(series.map(x=>x.name).join(', '))}">`;
  s+=ticks.map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" class="ax">${esc(fmtv(v))}</text>`).join('');
  s+=labels.map((l,i)=>i%step===0||i===n-1?`<text x="${x(i)}" y="${H-8}" text-anchor="middle" class="ax">${esc(l)}</text>`:'').join('');
  if(picked!=null&&picked>=0)s+=`<line x1="${x(picked)}" x2="${x(picked)}" y1="${T}" y2="${H-B}" class="pick"/>`;
  for(const se of series){
    const pts=se.values.map((v,i)=>fin(v)?[x(i),y(v)]:null);
    let d='',open=false;pts.forEach(p=>{if(!p){if(!se.connect)open=false;return}d+=(open?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1);open=true});
    if(se.area&&pts.every(Boolean))s+=`<path d="${d}L${x(n-1)} ${y(Math.max(lo,0))}L${x(0)} ${y(Math.max(lo,0))}Z" fill="${se.color}" opacity=".08"/>`;
    s+=`<path d="${d}" fill="none" stroke="${se.color}" stroke-width="${se.width||2.2}" ${se.dash?'stroke-dasharray="5 4"':''} stroke-linejoin="round"/>`;
    if(n<=40)pts.forEach((p,i)=>{if(p)s+=`<circle cx="${p[0]}" cy="${p[1]}" r="${se.dash?2:3}" fill="${se.color}"><title>${esc((tipLabel?tipLabel(i):labels[i])+' · '+se.name+' '+fmtv(se.values[i]))}</title></circle>`});
  }
  // 투명 히트 영역(클릭·툴팁)
  s+=labels.map((l,i)=>{const w=(W-L-R)/Math.max(1,n-1);return `<rect x="${x(i)-w/2}" y="${T}" width="${w}" height="${H-T-B}" fill="transparent" ${onPick?`data-pick="${i}" style="cursor:pointer"`:''}><title>${esc((tipLabel?tipLabel(i):l)+'\n'+series.map(se=>se.name+': '+fmtv(se.values[i])).join('\n'))}</title></rect>`}).join('');
  s+='</svg>';
  const legend=series.length>1?`<div class="c-legend">${series.map(se=>`<span><i style="background:${se.color};${se.dash?'opacity:.6':''}"></i>${esc(se.name)}</span>`).join('')}</div>`:'';
  const id='lc'+Math.random().toString(36).slice(2,8);
  if(onPick)setTimeout(()=>{const el=document.getElementById(id);el?.addEventListener('click',e=>{const r=e.target.closest('[data-pick]');if(r)onPick(+r.dataset.pick)})});
  return `<div class="c-chartwrap" id="${id}">${legend}${s}</div>`;
}

/* 세로 막대 (시간대 0~23 등): values, compare(선택) */
function colChart(labels,values,{fmtv=fmt,compare=null,compareName='비교',name='현재',height=200,color=COL.a,hiTop=0}={}){
  const W=760,H=height,L=52,R=10,T=12,B=26,n=labels.length;
  const vals=[...values,...(compare||[])].filter(fin);
  if(!vals.length)return empty('표시할 값이 없어요');
  const lo=Math.min(0,...vals);let hi=Math.max(...vals);if(hi<=lo)hi=lo+1;hi*=1.08;
  const bw=(W-L-R)/n,y=v=>T+(hi-v)/(hi-lo)*(H-T-B),y0=y(Math.max(0,lo));
  const top=hiTop?[...values.keys()].filter(i=>fin(values[i])).sort((a,b)=>values[b]-values[a]).slice(0,hiTop):[];
  let s=`<svg class="c-chart" viewBox="0 0 ${W} ${H}" role="img">`;
  s+=[0,.5,1].map(f=>lo+(hi-lo)*f).map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" class="ax">${esc(fmtv(v))}</text>`).join('');
  values.forEach((v,i)=>{
    if(fin(v)){const yy=y(v),h=Math.abs(y0-yy);s+=`<rect x="${L+i*bw+bw*.14}" y="${Math.min(yy,y0)}" width="${bw*.72}" height="${Math.max(1,h)}" rx="2" fill="${top.includes(i)?COL.bad:color}"><title>${esc(labels[i]+' · '+name+' '+fmtv(v)+(compare?'\n'+compareName+' '+fmtv(compare[i]):''))}</title></rect>`}
    if(compare&&fin(compare[i]))s+=`<line x1="${L+i*bw+bw*.08}" x2="${L+i*bw+bw*.92}" y1="${y(compare[i])}" y2="${y(compare[i])}" stroke="#1d2733" stroke-width="2" opacity=".55"/>`;
    if(n<=24||i%2===0)s+=`<text x="${L+i*bw+bw/2}" y="${H-8}" text-anchor="middle" class="ax">${esc(labels[i])}</text>`;
  });
  s+='</svg>';
  const legend=`<div class="c-legend"><span><i style="background:${color}"></i>${esc(name)}</span>${hiTop?`<span><i style="background:${COL.bad}"></i>상위 ${hiTop}개</span>`:''}${compare?`<span><i class="line"></i>${esc(compareName)}</span>`:''}</div>`;
  return `<div class="c-chartwrap">${legend}${s}</div>`;
}

/* 가로 순위 막대 (HTML) */
function rankBars(items,{fmtv=fmt,color=COL.a,max=null,limit=15,signed=false}={}){
  const list=items.filter(x=>fin(x.value)).slice(0,limit);
  if(!list.length)return empty('표시할 값이 없어요');
  const m=max??Math.max(...list.map(x=>Math.abs(x.value)),1e-9);
  return `<ol class="c-rank">${list.map((x,i)=>{
    const w=Math.max(1.5,Math.abs(x.value)/m*100),neg=signed&&x.value<0;
    const tag=x.href?'a':'div';
    return `<li class="${x.on?'on':''}"><${tag} ${x.href?`href="${x.href}"`:''} class="c-rank-row" title="${esc(x.label+' · '+fmtv(x.value))}">
      <span class="c-rank-no">${i+1}</span><span class="c-rank-label">${esc(x.label)}${x.sub?`<small>${esc(x.sub)}</small>`:''}</span>
      <span class="c-rank-bar"><i style="width:${w}%;background:${neg?COL.good:(x.color||color)}"></i></span>
      <span class="c-rank-val">${esc(fmtv(x.value))}</span></${tag}></li>`}).join('')}</ol>`;
}

/* 요일×시간 히트맵 */
function heatGrid(grid,{fmtv=v=>pct(v),label='값'}={}){
  const vals=grid.flat().filter(fin);
  if(!vals.length)return empty('표시할 값이 없어요');
  const lo=Math.min(...vals),hi=Math.max(...vals),span=hi-lo||1;
  let s='<div class="c-heat" role="table"><div class="c-heat-row head"><span></span>'+Array.from({length:24},(_,h)=>`<span>${h%3===0?h:''}</span>`).join('')+'</div>';
  grid.forEach((row,d)=>{
    s+=`<div class="c-heat-row"><span class="c-heat-day">${DOW[d]}</span>`+row.map((v,h)=>{
      const f=fin(v)?(v-lo)/span:null;
      return `<span class="c-heat-cell" style="background:${f==null?'var(--c-muted-bg)':`rgba(31,111,235,${.06+.9*f})`}" title="${esc(DOW[d]+'요일 '+h+'시 · '+label+' '+(fin(v)?fmtv(v):'관측 없음'))}"></span>`}).join('')+'</div>';
  });
  s+=`<div class="c-heat-scale"><span>${esc(fmtv(lo))}</span><i></i><span>${esc(fmtv(hi))}</span></div></div>`;
  return s;
}

/* 서울 자치구 단계구분도 */
let GEO=null;
function geoInit(){
  if(GEO)return GEO;
  const polys=[];let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;
  for(const [name,type,coords] of cityMeta.bounds){
    const rings=type==='MultiPolygon'?coords.map(p=>p[0]):[coords[0]];
    rings.forEach(r=>r.forEach(([x,y])=>{minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}));
    polys.push({name,rings});
  }
  GEO={polys,minX,maxX,minY,maxY};return GEO;
}
function projector(W,H,pad=10,box){
  const g=box||geoInit(),k=Math.cos(37.55*Math.PI/180);
  const sx=(W-2*pad)/((g.maxX-g.minX)*k),sy=(H-2*pad)/(g.maxY-g.minY),sc=Math.min(sx,sy);
  const ox=pad+((W-2*pad)-(g.maxX-g.minX)*k*sc)/2,oy=pad+((H-2*pad)-(g.maxY-g.minY)*sc)/2;
  return ([x,y])=>[ox+(x-g.minX)*k*sc,oy+(g.maxY-y)*sc];
}
function choropleth(values,{fmtv=fmt,hrefFor=null,selected=null,label='값',goodDown=true}={}){
  const W=560,H=440,p=projector(W,H),g=geoInit();
  const vals=[...values.values()].filter(fin),lo=Math.min(...vals),hi=Math.max(...vals),span=hi-lo||1;
  const col=v=>{if(!fin(v))return 'var(--c-muted-bg)';const f=(v-lo)/span;return goodDown?`rgba(209,69,59,${.08+.85*f})`:`rgba(31,111,235,${.08+.85*f})`};
  let s=`<svg class="c-chart c-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="자치구별 ${esc(label)} 지도">`;
  for(const poly of g.polys){
    const d=poly.rings.map(r=>'M'+r.map(pt=>p(pt).map(v=>v.toFixed(1)).join(' ')).join('L')+'Z').join('');
    const v=values.get(poly.name),href=hrefFor?.(poly.name);
    const shape=`<path d="${d}" fill="${col(v)}" class="${poly.name===selected?'sel':''}"><title>${esc(poly.name+' · '+label+' '+(fin(v)?fmtv(v):'—'))}</title></path>`;
    s+=href?`<a href="${href}">${shape}</a>`:shape;
  }
  for(const poly of g.polys){const r=poly.rings[0];let cx=0,cy=0;r.forEach(pt=>{const q=p(pt);cx+=q[0];cy+=q[1]});s+=`<text x="${cx/r.length}" y="${cy/r.length}" text-anchor="middle" class="maplabel">${esc(poly.name.replace(/구$/,''))}</text>`}
  s+='</svg>';
  return `<div class="c-chartwrap">${s}<div class="c-heat-scale ${goodDown?'red':''}"><span>${esc(fmtv(lo))}</span><i></i><span>${esc(fmtv(hi))}</span></div></div>`;
}
/* 대여소 점 지도: pts=[{lat,lon,value,label,size}] */
function dotMap(pts,{fmtv=fmt,label='값',outline=null,goodDown=true}={}){
  const ok=pts.filter(q=>q.lat&&q.lon);
  if(!ok.length)return empty('좌표가 있는 대여소가 없어요');
  let box={minX:Math.min(...ok.map(q=>q.lon)),maxX:Math.max(...ok.map(q=>q.lon)),minY:Math.min(...ok.map(q=>q.lat)),maxY:Math.max(...ok.map(q=>q.lat))};
  const padD=.004;box={minX:box.minX-padD,maxX:box.maxX+padD,minY:box.minY-padD,maxY:box.maxY+padD};
  const W=560,H=420,p=projector(W,H,14,box);
  const vals=ok.map(q=>q.value).filter(fin),lo=Math.min(...vals),hi=Math.max(...vals),span=hi-lo||1;
  let s=`<svg class="c-chart c-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="대여소별 ${esc(label)}">`;
  if(outline){const g=geoInit().polys.find(x=>x.name===outline);if(g)s+=g.rings.map(r=>`<path d="M${r.map(pt=>p(pt).map(v=>v.toFixed(1)).join(' ')).join('L')}Z" class="outline"/>`).join('')}
  const order=[...ok].sort((a,b)=>(a.value??-1)-(b.value??-1));
  for(const q of order){
    const [x,y]=p([q.lon,q.lat]),f=fin(q.value)?(q.value-lo)/span:null;
    const c=f==null?'#b9c3cc':goodDown?`rgba(209,69,59,${.25+.75*f})`:`rgba(31,111,235,${.25+.75*f})`;
    s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${q.size||(4+5*(f??0))}" fill="${c}" stroke="#fff" stroke-width="1"><title>${esc(q.label+' · '+label+' '+(fin(q.value)?fmtv(q.value):'—'))}</title></circle>`;
  }
  s+='</svg>';
  return `<div class="c-chartwrap">${s}<div class="c-heat-scale ${goodDown?'red':''}"><span>${esc(fmtv(lo))}</span><i></i><span>${esc(fmtv(hi))}</span></div></div>`;
}
/* 역권 지도: 배경 타일 없이(오프라인 단일 파일) 자치구 경계 · 주변 대여소 · 250/500m 반경 · 축척을 그려 위치 맥락을 준다 */
const GRADE_COL={A:'#2e8b57',B:'#e0a020',C:'#d1453b'};
function hubMap(pts,{center,name='역',radius=500,fmtv=fmt,label='값'}={}){
  const ok=pts.filter(q=>q.lat&&q.lon);
  if(!ok.length||!center)return empty('좌표가 있는 대여소가 없어요');
  const [clat,clon]=center,k=Math.cos(clat*Math.PI/180),R=radius*1.3,dLat=R/111320,dLon=R/(111320*k);
  const box={minX:clon-dLon,maxX:clon+dLon,minY:clat-dLat,maxY:clat+dLat};
  const W=560,H=420,p=projector(W,H,8,box),[cx,cy]=p([clon,clat]);
  const px=m=>cy-p([clon,clat+m/111320])[1];
  let s=`<svg class="c-chart c-map c-hubmap" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(name)} 반경 ${radius}m 대여소 지도"><defs><clipPath id="hmClip"><rect width="${W}" height="${H}" rx="8"/></clipPath></defs><g clip-path="url(#hmClip)"><rect width="${W}" height="${H}" class="hm-bg"/>`;
  // 자치구 경계(전체를 그리고 viewBox로 잘라 냄)
  for(const g of geoInit().polys){
    s+=g.rings.map(r=>`<path d="M${r.map(pt=>p(pt).map(v=>v.toFixed(1)).join(' ')).join('L')}Z" class="hm-gu"/>`).join('');
  }
  // 반경 밖·안 다른 대여소(회색): 역권에 들지 않은 주변 대여소
  const mine=new Set(ok.map(q=>q.lat.toFixed(5)+','+q.lon.toFixed(5)));
  for(const m of cityMeta.stations){const la=+m[3],lo=+m[4];if(la<box.minY||la>box.maxY||lo<box.minX||lo>box.maxX||mine.has(la.toFixed(5)+','+lo.toFixed(5)))continue;
    const [x,y]=p([lo,la]);s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" class="hm-other"><title>${esc(m[1])} · 역권 밖</title></circle>`}
  // 반경 링
  s+=`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${px(radius).toFixed(1)}" class="hm-ring"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${px(radius/2).toFixed(1)}" class="hm-ring sub"/>
    <text x="${(cx+px(radius)*.71+4).toFixed(1)}" y="${(cy-px(radius)*.71-4).toFixed(1)}" class="hm-rlabel">${radius}m</text><text x="${(cx+px(radius/2)*.71+4).toFixed(1)}" y="${(cy-px(radius/2)*.71-4).toFixed(1)}" class="hm-rlabel">${radius/2}m</text>`;
  // 역권 대여소: 색 = 등급, 크기 = 값
  const vals=ok.map(q=>q.value).filter(fin),hi=Math.max(...vals,0)||1;
  for(const q of [...ok].sort((a,b)=>(a.value??0)-(b.value??0))){
    const [x,y]=p([q.lon,q.lat]),r=5+6*((q.value??0)/hi);
    s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${GRADE_COL[q.grade]||'#7a8794'}" class="hm-st"><title>${esc(q.label+' · '+label+' '+(fin(q.value)?fmtv(q.value):'—'))}</title></circle>`;
  }
  // 역 중심
  s+=`<rect x="${(cx-7).toFixed(1)}" y="${(cy-7).toFixed(1)}" width="14" height="14" rx="3" class="hm-center"/><text x="${cx.toFixed(1)}" y="${(cy-12).toFixed(1)}" class="hm-name">${esc(name)}</text>`;
  // 축척 100m
  const sb=px(100);s+=`<g class="hm-scale"><rect x="12" y="${H-30}" width="${(sb+16).toFixed(1)}" height="20" rx="4"/><path d="M20 ${H-16}h${sb.toFixed(1)}"/><text x="${(20+sb/2).toFixed(1)}" y="${H-19}">100m</text></g></g></svg>`;
  const lg=`<div class="hm-legend">${Object.entries(GRADE_COL).map(([g,c])=>`<span><i style="background:${c}"></i>${g} ${{A:'반납 여유',B:'보통',C:'혼잡'}[g]}</span>`).join('')}<span><i class="o"></i>역권 밖 대여소</span><span><i class="sq"></i>역 중심</span><span class="c-muted">원 크기 = ${esc(label)}</span></div>`;
  return `<div class="c-chartwrap">${s}${lg}</div>`;
}
/* 간단 표 */
function dataTable(head,rows,{numeric=null,cls=''}={}){
  if(!rows.length)return empty('해당 조건의 데이터가 없어요');
  const num=numeric||head.map((_,i)=>i>0);
  return `<div class="c-table ${cls}"><table><thead><tr>${head.map((h,i)=>`<th class="${num[i]?'n':''}">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td class="${num[i]?'n':''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
/* 진행 막대 (목표 대비) */
function progress(cur,target,base,{goodDown=true,baseName='2025 연간 기준'}={}){
  if(!fin(cur)||!fin(target)||!fin(base))return '';
  const max=Math.max(cur,base,target)*1.1||1,pc=v=>(v/max*100).toFixed(1)+'%';
  const ok=goodDown?cur<=target:cur>=target;
  return `<div class="c-prog ${ok?'ok':'no'}"><i style="width:${pc(cur)}"></i><b style="left:${pc(target)}" title="목표"></b><s style="left:${pc(base)}" title="${baseName}"></s></div>`;
}
