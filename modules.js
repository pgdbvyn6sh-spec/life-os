// =========================================================================
// LIFE OS v6 · MODULAR FEATURE ENGINE (A1-A21 + B1-B24)
// =========================================================================
(function(root){
'use strict';

function playChime(){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const ctx=new AC(),now=ctx.currentTime;
  [523.25,659.25,783.99].forEach((f,i)=>{
   const o=ctx.createOscillator(),g=ctx.createGain();
   o.type='sine';o.frequency.value=f;
   g.gain.setValueAtTime(0.001,now+i*0.14);
   g.gain.exponentialRampToValueAtTime(0.14,now+i*0.14+0.03);
   g.gain.exponentialRampToValueAtTime(0.001,now+i*0.14+0.45);
   o.connect(g);g.connect(ctx.destination);
   o.start(now+i*0.14);o.stop(now+i*0.14+0.5);
  });
 }catch(e){}
}

function hashPin(pin){
 let h=2166136261>>>0;
 const s='LifeOSv6::'+String(pin||'');
 for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}
 return 'p'+h.toString(36);
}

function _bufToB64(buf){let s='';const b=new Uint8Array(buf);for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s);}
function _b64ToBuf(str){const s=atob(str),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b;}

async function hashPinSecure(pin){
 const raw=String(pin||'');
 if(!root.crypto||!crypto.subtle)return hashPin(raw);
 const salt=crypto.getRandomValues(new Uint8Array(16));
 const iters=120000;
 const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(raw),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:iters,hash:'SHA-256'},base,256);
 return 'pbkdf2:'+iters+':'+_bufToB64(salt)+':'+_bufToB64(bits);
}

async function verifyPin(pin,stored){
 if(!stored)return{ok:false,needsUpgrade:false};
 const raw=String(pin||'');
 if(String(stored).startsWith('pbkdf2:')){
  if(!root.crypto||!crypto.subtle)return{ok:false,needsUpgrade:false,noCrypto:true};
  const parts=String(stored).split(':');
  if(parts.length!==4)return{ok:false,needsUpgrade:false};
  const iters=parseInt(parts[1],10)||120000;
  const salt=_b64ToBuf(parts[2]),expected=_b64ToBuf(parts[3]);
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(raw),'PBKDF2',false,['deriveBits']);
  const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:iters,hash:'SHA-256'},base,256));
  if(bits.length!==expected.length)return{ok:false,needsUpgrade:false};
  let diff=0;for(let i=0;i<bits.length;i++)diff|=bits[i]^expected[i];
  return{ok:diff===0,needsUpgrade:false};
 }
 const ok=hashPin(raw)===stored;
 return{ok,needsUpgrade:ok&&!!(root.crypto&&crypto.subtle)};
}

// A1: Conditional Row / Card Colors
function evalCondColor(r,v,C,LF){
 if(!r)return'';
 const rules=(v&&Array.isArray(v.condColors)&&v.condColors.length)?v.condColors:null;
 if(rules){
  for(const ru of rules){
   if(!ru||!ru.prop||!ru.bg)continue;
   const raw=C.get(r,ru.prop),s=LF.fmt(raw).toLowerCase(),val=String(ru.val||'').toLowerCase();
   const op=ru.op||'eq';
   let ok=false;
   if(op=='eq')ok=s===val;
   else if(op=='neq')ok=s!==val;
   else if(op=='contains')ok=s.includes(val);
   else if(op=='gt')ok=Number(raw)>Number(ru.val);
   else if(op=='lt')ok=Number(raw)<Number(ru.val);
   else if(op=='empty')ok=LF.isE(raw);
   if(ok)return' cc-'+ru.bg;
  }
  return'';
 }
 if(v&&(v.autoColor===false||v.autoColor==='false'))return'';
 if(r.b===1){
  const st=r.v['Статус'];
  if(st==='Завершено')return' cc-green';
  if(st!=='Отменено'){
   const ks=String(C.get(r,'Контроль срока')||'');
   if(ks.includes('🔴'))return' cc-red';
   if(r.v['Приоритет / Фокус']==='🔥 Главный фокус дня (MIT)')return' cc-amber';
  }
 }
 return'';
}

// A3: Multi-Sort (2-3 levels)
function multiSort(rows,sorts,C,LF){
 if(!Array.isArray(sorts)||!sorts.length)return rows;
 const arr=rows.slice();
 arr.sort((a,b)=>{
  for(const s of sorts){
   if(!s||!s.col)continue;
   const dir=(s.dir=='desc'||s.dir<0)?-1:1;
   const av=C.get(a,s.col),bv=C.get(b,s.col);
   let cmp=0;
   if(av instanceof Date&&bv instanceof Date)cmp=(+av)-(+bv);
   else if(typeof av=='number'&&typeof bv=='number')cmp=av-bv;
   else if(av==null&&bv!=null)cmp=1;
   else if(bv==null&&av!=null)cmp=-1;
   else cmp=LF.fmt(av).localeCompare(LF.fmt(bv),'ru',{numeric:true});
   if(cmp!==0)return cmp*dir;
  }
  return 0;
 });
 return arr;
}

// A6: Dependencies Auto-Shift on Timeline
function addDaysStr(iso,days,skipWeekends){
 if(!iso)return iso;
 const p=String(iso).slice(0,10).split('-').map(Number);
 if(p.length<3||isNaN(p[0]))return iso;
 const d=new Date(p[0],p[1]-1,p[2]);
 let rem=Math.abs(days),step=days>=0?1:-1;
 if(!skipWeekends){d.setDate(d.getDate()+days);}
 else{
  while(rem>0){d.setDate(d.getDate()+step);const w=d.getDay();if(w!==0&&w!==6)rem--;}
 }
 const pad=n=>String(n).padStart(2,'0');
 const res=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 return iso.length>10?res+iso.slice(10):res;
}

function shiftDependentDates(baseNum,dateProp,endProp,C,skipWeekends){
 const recs=C.list(baseNum);
 const map={};recs.forEach(r=>map[r.id]=r);
 let shifted=0;
 for(let pass=0;pass<6;pass++){
  let ch=false;
  recs.forEach(r=>{
   const deps=Array.isArray(r.v._dependsOn)?r.v._dependsOn:[];
   if(!deps.length)return;
   let maxEnd=null;
   deps.forEach(did=>{
    const pr=map[did];if(!pr)return;
    const ed=(endProp&&C.get(pr,endProp))||(C.get(pr,dateProp)&&C.get(pr,dateProp).end)||C.get(pr,dateProp);
    if(ed instanceof Date&&(!maxEnd||ed>maxEnd))maxEnd=ed;
   });
   if(!maxEnd)return;
   const curS=C.get(r,dateProp);
   const pad=n=>String(n).padStart(2,'0');
   const nextIso=addDaysStr(maxEnd.getFullYear()+'-'+pad(maxEnd.getMonth()+1)+'-'+pad(maxEnd.getDate()),1,skipWeekends);
   const curIso=curS instanceof Date?(curS.getFullYear()+'-'+pad(curS.getMonth()+1)+'-'+pad(curS.getDate())):'';
   if(!curIso||curIso<nextIso){
    const raw=r.v[dateProp]||{};
    let durDays=0;
    if(curS instanceof Date&&curS.end instanceof Date)durDays=Math.max(0,Math.round((curS.end-curS)/864e5));
    const newS=raw.s&&raw.s.length>10?(nextIso+raw.s.slice(10)):nextIso;
    const newE=durDays>0?addDaysStr(nextIso,durDays,skipWeekends):(raw.e?addDaysStr(nextIso,1,skipWeekends):null);
    C.setv(r,dateProp,{s:newS,e:newE},{noSnap:true});
    if(endProp&&r.v[endProp]&&r.v[endProp].s){
     const eD=C.get(r,endProp);
     const dSpan=(curS instanceof Date&&eD instanceof Date)?Math.max(1,Math.round((eD-curS)/864e5)):7;
     C.setv(r,endProp,{s:addDaysStr(nextIso,dSpan,skipWeekends),e:null},{noSnap:true});
    }
    shifted++;ch=true;
   }
  });
  if(!ch)break;
 }
 return shifted;
}

// A7: Feed View
function renderFeedView(v,R,H){
 const{esc,title,show,C,getCardImg,useP,condCls}=H;
 if(!R.length)return`<div class="empty-box">${esc(v.empty||'Лента пока пуста')}</div>`;
 return`<div class="feed">${R.map(r=>{
  const img=getCardImg(r);
  const dProp=C.pdef(r.b,'Дата')||C.pdef(r.b,'Создано');
  const dTxt=dProp?show(r,dProp,false):'';
  const meta=useP.filter(p=>p.type!='title'&&p.name!='Дата').map(p=>{
   const sv=show(r,p,true);return sv?`<span class="cnt">${esc(p.name)}:</span> ${sv}`:'';
  }).filter(Boolean).join(' · ');
  const bodyHtml=r.v._body?renderRichBodyV6(r.v._body,H):`<div class="cnt" style="font-style:italic">Нет текста заметки — нажми, чтобы написать…</div>`;
  const cmts=(r.v._comments||[]).length;
  return`<div class="feed-card${condCls(r)}" data-r="${r.id}">
   <div class="feed-top"><div class="feed-tit">${esc(title(r))}</div><span class="cnt">${dTxt}${cmts?' · 💬 '+cmts:''}</span></div>
   ${meta?`<div class="feed-meta">${meta}</div>`:''}
   ${img?`<img class="feed-img" src="${esc(img)}" alt="">`:''}
   <div class="feed-body">${bodyHtml}</div>
  </div>`;
 }).join('')}</div>`;
}

// A8: Interactive Map View (OpenStreetMap + Nominatim)
const MAP_STATE={};
function parseCoords(r){
 if(r.v&&r.v._geo&&typeof r.v._geo.lat=='number'&&typeof r.v._geo.lng=='number')return r.v._geo;
 const txt=String((r.v&&(r.v['Адрес / Ссылка на карту']||r.v['Адрес']||r.v['Город / Страна']))||'');
 const m=/(-?\d{1,2}\.\d{3,})[,\s/]+(-?\d{1,3}\.\d{3,})/.exec(txt);
 if(m)return{lat:+m[1],lng:+m[2]};
 return null;
}
function latLngToTileXY(lat,lng,z){
 const n=Math.pow(2,z),x=(lng+180)/360*n;
 const rad=lat*Math.PI/180;
 const y=(1-Math.log(Math.tan(rad)+1/Math.cos(rad))/Math.PI)/2*n;
 return{x,y};
}
function renderMapView(v,R,key,H){
 const{esc,title}=H;
 const pins=R.map(r=>({r,c:parseCoords(r)})).filter(x=>x.c);
 const ms=MAP_STATE[key]||(MAP_STATE[key]={
  lat:pins.length?pins[0].c.lat:55.7558,
  lng:pins.length?pins[0].c.lng:37.6173,
  z:pins.length?11:10
 });
 const W=720,Hpx=360,ts=256;
 const ctr=latLngToTileXY(ms.lat,ms.lng,ms.z);
 const cx=ctr.x*ts,cy=ctr.y*ts;
 const minTx=Math.floor((cx-W/2)/ts),maxTx=Math.floor((cx+W/2)/ts);
 const minTy=Math.floor((cy-Hpx/2)/ts),maxTy=Math.floor((cy+Hpx/2)/ts);
 const maxT=Math.pow(2,ms.z);
 let tilesHtml='';
 for(let tx=minTx;tx<=maxTx;tx++){
  for(let ty=minTy;ty<=maxTy;ty++){
   if(ty<0||ty>=maxT)continue;
   const wx=((tx%maxT)+maxT)%maxT;
   const lx=Math.round(tx*ts-cx+W/2),ly=Math.round(ty*ts-cy+Hpx/2);
   tilesHtml+=`<img src="https://tile.openstreetmap.org/${ms.z}/${wx}/${ty}.png" alt="" style="position:absolute;left:${lx}px;top:${ly}px;width:256px;height:256px;opacity:.92" onerror="this.style.display='none'">`;
  }
 }
 let pinsHtml='';
 pins.forEach(({r,c})=>{
  const pt=latLngToTileXY(c.lat,c.lng,ms.z);
  const px=Math.round(pt.x*ts-cx+W/2),py=Math.round(pt.y*ts-cy+Hpx/2);
  if(px>-80&&px<W+80&&py>-40&&py<Hpx+40){
   pinsHtml+=`<div class="map-pin" data-r="${r.id}" style="left:${px}px;top:${py}px" title="${esc(title(r))}">📍 ${esc(title(r).slice(0,26))}</div>`;
  }
 });
 const noGeo=R.length-pins.length;
 return`<div class="map-wrap">
  <div class="map-bar">
   <b>🗺 Карта (${pins.length} из ${R.length} точек)</b>
   <button class="sm sec" data-map-z="${esc(key)}|1">+</button>
   <button class="sm sec" data-map-z="${esc(key)}|-1">−</button>
   <button class="sm sec" data-map-fit="${esc(key)}|${v.b}">🎯 К точкам</button>
   <button class="sm" data-map-geo="${v.b}|${esc(key)}">🌍 Геокодировать (${noGeo})</button>
   <span class="cnt">Тяни карту мышкой · клик по пину открывает карточку</span>
  </div>
  <div class="map-stage" data-map-stage="${esc(key)}">
   <div class="map-tiles">${tilesHtml}</div>
   ${pinsHtml||`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--muted);background:rgba(255,253,249,.78);padding:16px;text-align:center">Нажми «🌍 Геокодировать» или впиши координаты (например 55.7558, 37.6173) в поле адреса</div>`}
  </div>
 </div>`;
}
async function geocodeBase(baseNum,C,toast){
 const recs=C.list(baseNum).filter(r=>!parseCoords(r));
 let found=0;
 toast('🌍 Ищу координаты в OpenStreetMap ('+Math.min(10,recs.length)+' шт.)…');
 for(const r of recs.slice(0,10)){
  const q=[r.v['Адрес / Ссылка на карту'],r.v['Город / Страна'],r.v['Название']].filter(Boolean).join(', ');
  if(!q.trim())continue;
  try{
   const res=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(q));
   const j=await res.json();
   if(Array.isArray(j)&&j[0]){
    r.v._geo={lat:+j[0].lat,lng:+j[0].lon};r.e=Date.now();C.DB.dirty[r.id]=1;if(C.touchRev)C.touchRev(r.id);found++;
   }
  }catch(e){}
  await new Promise(ok=>setTimeout(ok,450));
 }
 return found;
}

// A12: Multi-file field parser
function parseFiles(val){
 if(!val)return[];
 if(Array.isArray(val))return val.map(x=>typeof x=='string'?{url:x,name:x.split('/').pop().slice(0,28)||'Файл'}:x).filter(x=>x&&x.url);
 const s=String(val).trim();if(!s)return[];
 if(s.startsWith('[')){try{const a=JSON.parse(s);if(Array.isArray(a))return parseFiles(a)}catch(e){}}
 return s.split(/\n+/).map(u=>u.trim()).filter(Boolean).map(u=>({url:u,name:u.split('/').pop().split('?')[0].slice(0,28)||'Файл'}));
}

// A16: Extended Rich Body Renderer (Tables, TOC, Code+Copy, Audio/Video/PDF, Math, Mermaid SVG)
function renderMathSafe(tex,display,esc){if(root.LIFEOS_EDITOR&&root.LIFEOS_EDITOR.renderMathML)return root.LIFEOS_EDITOR.renderMathML(tex,display,esc);return display?`<div class="rb-math">${esc(tex)}</div>`:`<span class="rb-math-inl">${esc(tex)}</span>`;}
function renderOfflineMermaid(src,esc){if(root.LIFEOS_EDITOR&&root.LIFEOS_EDITOR.renderMermaid)return root.LIFEOS_EDITOR.renderMermaid(src,esc);
 const edges=[],nodes=new Map();
 String(src||'').split('\n').forEach(line=>{
  const ln=line.trim();
  if(!ln||/^(graph|flowchart|sequenceDiagram|%%)/i.test(ln))return;
  const m=/([A-Za-zА-Яа-я0-9_]+)(?:\[([^\]]+)\]|\(([^)]+)\))?\s*(?:-->|->|---)\s*(?:\|([^|]+)\|)?\s*([A-Za-zА-Яа-я0-9_]+)(?:\[([^\]]+)\]|\(([^)]+)\))?/.exec(ln);
  if(m){
   const a=m[1],al=m[2]||m[3]||a,b=m[5],bl=m[6]||m[7]||b,lbl=m[4]||'';
   if(!nodes.has(a)||m[2]||m[3])nodes.set(a,al);
   if(!nodes.has(b)||m[6]||m[7])nodes.set(b,bl);
   edges.push({a,b,lbl});
  }
 });
 const keys=[...nodes.keys()];
 if(!keys.length)return`<pre style="text-align:left;font-size:11.5px;margin:0">${esc(src)}</pre>`;
 const nw=126,nh=34,gapX=36,gapY=54,cols=Math.min(4,Math.max(1,Math.ceil(Math.sqrt(keys.length))));
 const pos={};
 keys.forEach((k,i)=>{pos[k]={x:20+(i%cols)*(nw+gapX),y:20+Math.floor(i/cols)*(nh+gapY)};});
 const W=20+cols*(nw+gapX),H=20+(Math.floor((keys.length-1)/cols)+1)*(nh+gapY);
 let svg=`<svg viewBox="0 0 ${W} ${H}" width="${Math.min(640,W)}" style="max-width:100%;height:auto"><defs><marker id="marr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L10 5 L0 9 z" fill="#8b6b4e"/></marker></defs>`;
 edges.forEach(e=>{
  const p1=pos[e.a],p2=pos[e.b];if(!p1||!p2)return;
  const x1=p1.x+nw/2,y1=p1.y+nh/2,x2=p2.x+nw/2,y2=p2.y+nh/2;
  svg+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8b6b4e" stroke-width="1.6" marker-end="url(#marr)"/>`;
  if(e.lbl)svg+=`<text x="${(x1+x2)/2}" y="${(y1+y2)/2-4}" font-size="10" fill="#7d6c5d" text-anchor="middle">${esc(e.lbl)}</text>`;
 });
 keys.forEach(k=>{
  const p=pos[k];
  svg+=`<rect x="${p.x}" y="${p.y}" width="${nw}" height="${nh}" rx="8" fill="#fffdf9" stroke="#8b6b4e" stroke-width="1.4"/>`;
  svg+=`<text x="${p.x+nw/2}" y="${p.y+21}" font-size="11.5" fill="#3b2f2a" text-anchor="middle">${esc(String(nodes.get(k)).slice(0,18))}</text>`;
 });
 return svg+'</svg>';
}

function inlineFmtV6(s,H){
 const{esc,C,title}=H,raw=String(s||'').replace(/\x01/g,''),tr=raw.trim();
 const am=/^\[!audio\]\((https?:\/\/[^)]+)\)$/i.exec(tr);if(am)return`<audio class="rb-media" controls src="${esc(am[1])}"></audio>`;
 const vm=/^\[!video\]\((https?:\/\/[^)]+)\)$/i.exec(tr);if(vm)return`<video class="rb-media" controls src="${esc(vm[1])}"></video>`;
 const pm=/^\[!pdf\]\((https?:\/\/[^)]+)\)$/i.exec(tr);if(pm)return`<iframe class="rb-pdf" src="${esc(pm[1])}"></iframe>`;
 const ph=[],stash=h=>{const k=ph.length;ph.push(h);return'\x01PH'+k+'\x01';};
 let w=raw.replace(/`([^`]+)`/g,(_,c)=>stash(`<code class="rb-code">${esc(c)}</code>`))
  .replace(/\$\$([^$]+)\$\$/g,(_,tex)=>stash(`<div class="rb-math">${renderMathSafe(tex,true,esc)}</div>`))
  .replace(/\$([^\s$\n](?:[^$\n]*[^\s$\n])?)\$/g,(full,tex,off,str)=>/\d/.test(str[off+full.length]||'')?full:stash(`<span class="rb-math-inl">${renderMathSafe(tex,false,esc)}</span>`))
  .replace(/!\[([^\]]*)\]\(([^)]+)\)/g,(_,a,u)=>{const uu=u.trim();if(uu.startsWith('media://'))return stash(`<img class="rb-img" data-media-id="${esc(uu.slice(8))}" data-media-var="full" src="" alt="${esc(a)}">`);const su=V4MOD.imgUrl(uu)||(/^https?:\/\/|^data:image\//i.test(uu)?uu:'');return su?stash(`<img class="rb-img" src="${esc(su)}" alt="${esc(a)}">`):stash(esc(a));})
  .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,(_,t,u)=>{const eu=esc(u),et=esc(t);if(/\.(mp3|m4a|wav|ogg)(\?|$)/i.test(u))return stash(`<audio class="rb-media" controls src="${eu}"></audio>`);if(/\.(mp4|webm|mov)(\?|$)/i.test(u))return stash(`<video class="rb-media" controls src="${eu}"></video>`);if(/\.pdf(\?|$)/i.test(u))return stash(`<a href="${eu}" target="_blank" rel="noopener noreferrer">📄 ${et}</a><iframe class="rb-pdf" src="${eu}"></iframe>`);return stash(`<a href="${eu}" target="_blank" rel="noopener noreferrer">${et}</a>`);})
  .replace(/@\[([^\]]+)\]\(rec:([A-Za-z0-9_-]+)\)/g,(_,t,id)=>{const r=C.DB.rec[id];return stash(r?`<span class="chip rel" data-open="${esc(id)}">↗ ${esc(title(r))}</span>`:`<span class="chip">@${esc(t)}</span>`);})
  .replace(/\[\[rec:([A-Za-z0-9_-]+)\]\]/g,(_,id)=>{const r=C.DB.rec[id];return stash(r?`<span class="chip rel" data-open="${esc(id)}">↗ ${esc(title(r))}</span>`:'');})
  .replace(/\[\[page:([A-Za-z0-9_.-]+)\]\]/g,(_,pid)=>{const pg=(window.PAGES||[]).find(x=>x.id==pid);return stash(pg?`<span class="chip rel" data-page="${esc(pid)}">${esc(pg.icon||'📄')} ${esc(pg.title)}</span>`:`<span class="chip">📄 ${esc(pid)}</span>`);}).replace(/==([^=]+)==\{cmt:([A-Za-z0-9_-]+)\}/g,(_,txt,cid)=>stash(`<mark class="rb-cmt-mark" data-cmt-jump="${esc(cid)}" title="Комментарий к фрагменту">${esc(txt)}</mark>`));
 let o=esc(w).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\*([^*]+)\*/g,'<i>$1</i>').replace(/~~([^~]+)~~/g,'<s>$1</s>');
 return o.replace(/\x01PH(\d+)\x01/g,(_,i)=>ph[+i]||'');
}

function renderRichBodyV6(text,H){
 if(!text||!text.trim())return`<div class="hint" style="padding:8px 0">Пока пусто. Нажми «✏️ Редактор» — заголовки, чек-листы, таблицы, код, аудио/видео/PDF, формулы LaTeX, диаграммы Mermaid, <code>/</code> и <code>@ссылки</code>.</div>`;
 const{esc}=H;
 const lines=String(text).split('\n');
 const headings=[];
 lines.forEach((ln,idx)=>{
  const h2=/^##\s+(.*)$/.exec(ln),h3=/^###\s+(.*)$/.exec(ln);
  if(h2)headings.push({lv:2,txt:h2[1],id:'rbh_'+idx});
  else if(h3)headings.push({lv:3,txt:h3[1],id:'rbh_'+idx});
 });
 let out='',inToggle=false;
 for(let i=0;i<lines.length;i++){
  const raw=lines[i];
  if(inToggle&&!/^\s{2,}/.test(raw)&&raw.trim()!=''){out+=`</div></details>`;inToggle=false}
  const fm=/^```([a-zA-Z0-9_-]*)\s*$/.exec(raw.trim());
  if(fm){
   const lang=(fm[1]||'').toLowerCase();
   const buf=[];i++;
   while(i<lines.length&&!/^```\s*$/.test(lines[i].trim())){buf.push(lines[i]);i++;}
   const codeTxt=buf.join('\n');
   if(lang=='mermaid')out+=`<div class="rb-mermaid-wrap"><div class="rb-codehdr rb-mmd-hdr"><span>📐 mermaid</span><button type="button" class="mini-btn" data-copy-code="1">📋 Копировать код</button></div><pre hidden>${esc(codeTxt)}</pre><div class="rb-mermaid">${renderOfflineMermaid(codeTxt,esc)}</div></div>`;
   else out+=`<div class="rb-codebox"><div class="rb-codehdr"><span>${esc(lang||'code')}</span><button type="button" class="mini-btn" data-copy-code="1">📋 Копировать</button></div><pre>${esc(codeTxt)}</pre></div>`;
   continue;
  }
  if(/^:::cols\b/i.test(raw.trim())){const cols=[[]];let ci=0;i++;while(i<lines.length&&!/^:::$/.test(lines[i].trim())){if(/^---col---$/.test(lines[i].trim())){cols.push([]);ci++;i++;continue;}cols[ci].push(lines[i]);i++;}out+=`<div class="${cols.length>=3?'row3':'row2'} rb-cols">${cols.map(c=>`<div class="callout">${renderRichBodyV6(c.join('\n'),H)}</div>`).join('')}</div>`;continue;}if(raw.trim()==='$$'){
   const buf=[];i++;
   while(i<lines.length&&lines[i].trim()!=='$$'){buf.push(lines[i]);i++;}
   out+=`<div class="rb-math">${renderMathSafe(buf.join(' '),true,esc)}</div>`;
   continue;
  }
  if(/^\[TOC\]$/i.test(raw.trim())){
   out+=headings.length?`<div class="rb-toc"><b>📑 Оглавление</b>${headings.map(h=>`<a class="toc-h${h.lv}" data-jump="${h.id}">${esc(h.txt)}</a>`).join('')}</div>`:`<div class="rb-toc">📑 Оглавление (добавь заголовки ## или ###)</div>`;
   continue;
  }
  if(raw.trim().startsWith('|')&&raw.trim().endsWith('|')&&i+1<lines.length&&/^\|[\s:|-]+\|$/.test(lines[i+1].trim())){
   const parseRow=s=>s.trim().slice(1,-1).split('|').map(x=>x.trim());
   const hdr=parseRow(raw);i+=2;
   const rows=[];
   while(i<lines.length&&lines[i].trim().startsWith('|')&&lines[i].trim().endsWith('|')){rows.push(parseRow(lines[i]));i++;}
   i--;
   out+=`<table class="rb-tbl"><thead><tr>${hdr.map(c=>`<th>${inlineFmtV6(c,H)}</th>`).join('')}</tr></thead><tbody>${rows.map(rw=>`<tr>${hdr.map((_,ci)=>`<td>${inlineFmtV6(rw[ci]||'',H)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
   continue;
  }
  if(/^---+$/.test(raw.trim())){out+='<hr class="rb-hr">';continue}
  const tm=/^>\s*\[!toggle\]\s*(.*)$/i.exec(raw);
  if(tm){out+=`<details class="tg rb-tg"><summary>${inlineFmtV6(tm[1]||'Раздел',H)}</summary><div class="tgb">`;inToggle=true;continue}
  const cm=/^>\s*\[!callout\]\s*(.*)$/i.exec(raw);
  if(cm){out+=`<div class="callout brown rb-cal">${inlineFmtV6(cm[1],H)}</div>`;continue}
  const h2=/^##\s+(.*)$/.exec(raw);if(h2){out+=`<div class="rb-h2" id="rbh_${i}">${inlineFmtV6(h2[1],H)}</div>`;continue}
  const h3=/^###\s+(.*)$/.exec(raw);if(h3){out+=`<div class="rb-h3" id="rbh_${i}">${inlineFmtV6(h3[1],H)}</div>`;continue}
  const cb=/^\s*-\s*\[( |x|X)\]\s*(.*)$/.exec(raw);
  if(cb){const chk=cb[1].toLowerCase()=='x';out+=`<label class="rb-todo ${chk?'done':''}"><input type="checkbox" class="icb" data-btodo="${i}" ${chk?'checked':''}><span>${inlineFmtV6(cb[2],H)}</span></label>`;continue}
  const li=/^\s*[-*•]\s+(.*)$/.exec(raw);if(li){out+=`<div class="rb-li">• ${inlineFmtV6(li[1],H)}</div>`;continue}
  const bq=/^>\s?(.*)$/.exec(raw);if(bq){out+=`<blockquote class="ayat rb-q">${inlineFmtV6(bq[1],H)}</blockquote>`;continue}
  if(!raw.trim()){out+='<div class="rb-sp"></div>';continue}
  out+=`<div class="rb-p">${inlineFmtV6(raw.trim(),H)}</div>`;
 }
 if(inToggle)out+='</div></details>';
 return`<div class="rb-view">${out}</div>`;
}

// B4: Yearly Habit Heatmap (365 days)
function renderHeatmap(srcKind,C){
 const map={};
 const pad=n=>String(n).padStart(2,'0');
 const isoOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 if(srcKind=='ibadat'){
  C.list(4).forEach(r=>{const d=C.get(r,'Дата');if(d instanceof Date)map[isoOf(d)]=Number(C.get(r,'Духовный индекс, %'))||0;});
 }else if(srcKind=='workouts'){
  C.list(32).forEach(r=>{const d=C.get(r,'Дата');if(d instanceof Date&&(r.v['Статус']=='Завершено'||r.v['Статус']=='Выполнено частично'))map[isoOf(d)]=100;});
 }else{
  C.list(3).forEach(r=>{const d=C.get(r,'Дата');if(d instanceof Date)map[isoOf(d)]=Number(C.get(r,'Тонус дня, %'))||0;});
 }
 const today=new Date();today.setHours(0,0,0,0);
 const start=new Date(today);start.setDate(start.getDate()-364);
 const dow=(start.getDay()||7)-1;start.setDate(start.getDate()-dow);
 let cells='',activeDays=0,curStreak=0,bestStreak=0,run=0;
 for(let d=new Date(start);d<=today;d.setDate(d.getDate()+1)){
  const k=isoOf(d),val=map[k]||0;
  const lv=val>=80?'l4':val>=55?'l3':val>=30?'l2':val>0?'l1':'';
  if(val>0){activeDays++;run++;if(run>bestStreak)bestStreak=run;}else run=0;
  cells+=`<div class="hm-cell ${lv}" title="${k}: ${val}%"></div>`;
 }
 curStreak=run;
 return`<div class="wid-box">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
   <b>🟩 Тепловая карта года (365 дней)</b>
   <select data-hm-src="1" style="padding:3px 7px;border:1px solid var(--line-d);border-radius:6px;background:var(--input-bg);color:var(--ink);font-size:12px">
    <option value="tonus" ${srcKind!='ibadat'&&srcKind!='workouts'?'selected':''}>🌿 Тонус (№3)</option>
    <option value="ibadat" ${srcKind=='ibadat'?'selected':''}>🌙 Ибадат (№4)</option>
    <option value="workouts" ${srcKind=='workouts'?'selected':''}>🏋️ Тренировки (№32)</option>
   </select>
  </div>
  <div class="hm-stats"><span>Активных дней: <b>${activeDays}</b></span><span>Текущая серия: <b>${curStreak} дн.</b></span><span>Рекорд серии: <b>${bestStreak} дн.</b></span></div>
  <div class="hm-wrap"><div class="hm-grid">${cells}</div></div>
 </div>`;
}

// B5: Live Prayer Times + Hijri Date
const PRAYER_CITIES={
 'Краснодар':[45.0355,38.9753,3],'Москва':[55.7558,37.6173,3],'Санкт-Петербург':[59.9343,30.3351,3],
 'Казань':[55.7961,49.1064,3],'Сочи':[43.5855,39.7231,3],'Ростов-на-Дону':[47.2357,39.7015,3],
 'Грозный':[43.3189,45.6981,3],'Махачкала':[42.9849,47.5047,3],'Уфа':[54.7388,55.9721,5],
 'Екатеринбург':[56.8389,60.6057,5],'Новосибирск':[55.0084,82.9357,7],'Алматы':[43.2220,76.8512,5],
 'Ташкент':[41.2995,69.2401,5],'Баку':[40.4093,49.8671,4],'Стамбул':[41.0082,28.9784,3],
 'Амстердам':[52.3676,4.9041,1],'Дубай':[25.2048,55.2708,4]
};
function calcPrayerTimes(date,lat,lng,tz){
 const D2R=Math.PI/180,R2D=180/Math.PI;
 const y=date.getFullYear(),m=date.getMonth()+1,day=date.getDate();
 let Y=y,M=m;if(M<=2){Y--;M+=12;}
 const A=Math.floor(Y/100),B=2-A+Math.floor(A/4);
 const JD=Math.floor(365.25*(Y+4716))+Math.floor(30.6001*(M+1))+day+B-1524.5-lng/360;
 const d=JD-2451545.0;
 const g=(357.529+0.98560028*d)%360,q=(280.459+0.98564736*d)%360;
 const L=(q+1.915*Math.sin(g*D2R)+0.020*Math.sin(2*g*D2R))%360;
 const e=23.439-0.00000036*d;
 const RA=Math.atan2(Math.cos(e*D2R)*Math.sin(L*D2R),Math.cos(L*D2R))*R2D/15;
 const decl=Math.asin(Math.sin(e*D2R)*Math.sin(L*D2R))*R2D;
 const fixH=h=>((h%24)+24)%24;
 const EqT=q/15-fixH(RA);
 const dhuhr=fixH(12+tz-lng/15-EqT);
 function hourAngle(angle){
  const c=(Math.sin(angle*D2R)-Math.sin(lat*D2R)*Math.sin(decl*D2R))/(Math.cos(lat*D2R)*Math.cos(decl*D2R));
  if(c<-1)return 11.5;if(c>1)return 0.5;
  return Math.acos(c)*R2D/15;
 }
 const sunrise=dhuhr-hourAngle(-0.833),maghrib=dhuhr+hourAngle(-0.833);
 const fajr=dhuhr-hourAngle(-15),isha=dhuhr+hourAngle(-15);
 const asrAlt=Math.atan(1/(1+Math.tan(Math.abs(lat-decl)*D2R)))*R2D;
 const asr=dhuhr+hourAngle(asrAlt);
 const fmt=h=>{const fh=fixH(h),hh=Math.floor(fh),mm=Math.floor((fh-hh)*60);return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');};
 return{
  times:[
   {name:'Фаджр',h:fixH(fajr),t:fmt(fajr)},{name:'Зухр',h:fixH(dhuhr),t:fmt(dhuhr)},
   {name:'Аср',h:fixH(asr),t:fmt(asr)},{name:'Магриб',h:fixH(maghrib),t:fmt(maghrib)},
   {name:'Иша',h:fixH(isha),t:fmt(isha)}
  ],sunrise:fmt(sunrise)
 };
}
function getHijriDate(date){
 try{return new Intl.DateTimeFormat('ru-RU-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(date);}
 catch(e){return'';}
}
function renderPrayerWidget(APP_CFG,C,H){
 const{esc}=H;
 const customGeo=APP_CFG.prayerCity=='__geo__'&&APP_CFG.prayerGeo&&typeof APP_CFG.prayerGeo.lat=='number';
 const city=customGeo?(APP_CFG.prayerGeo.name||'Моё место'):((APP_CFG.prayerCity&&PRAYER_CITIES[APP_CFG.prayerCity])?APP_CFG.prayerCity:'Москва');
 const[lat,lng,tz]=customGeo?[APP_CFG.prayerGeo.lat,APP_CFG.prayerGeo.lng,APP_CFG.prayerGeo.tz]:PRAYER_CITIES[city];
 const now=new Date(),nowH=now.getHours()+now.getMinutes()/60;
 const res=calcPrayerTimes(now,lat,lng,tz),hijri=getHijriDate(now);
 const pad=n=>String(n).padStart(2,'0');
 const tISO=now.getFullYear()+'-'+pad(now.getMonth()+1)+'-'+pad(now.getDate());
 const rec4=C.list(4).find(r=>r.v['Дата']&&String(r.v['Дата'].s||'').slice(0,10)==tISO);
 const nextIdx=res.times.findIndex(x=>x.h>nowH);
 const nextObj=nextIdx>=0?res.times[nextIdx]:res.times[0];
 const diffMin=Math.round(((nextIdx>=0?nextObj.h:(nextObj.h+24))-nowH)*60);
 const cdTxt=Math.floor(diffMin/60)+'ч '+(diffMin%60)+'м';
 return`<div class="wid-box">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
   <div><b>🕌 Время намазов · ${esc(city)}</b> <span class="cnt">${hijri?('· '+esc(hijri)):''}</span></div>
   <div style="display:flex;gap:6px;align-items:center">
    <span class="cnt">След. <b>${nextObj.name}</b> через ${cdTxt} · Восход ${res.sunrise}</span>
    <button type="button" class="mini-btn" id="pray_geo_btn" title="Определить время намазов по геолокации">📍</button>
    <select data-pray-city="1" style="padding:2px 6px;border:1px solid var(--line-d);border-radius:6px;background:var(--input-bg);color:var(--ink);font-size:11.5px">${customGeo?`<option value="__geo__" selected>📍 ${esc(city)}</option>`:''}${Object.keys(PRAYER_CITIES).map(c=>`<option value="${esc(c)}" ${!customGeo&&c==city?'selected':''}>${esc(c)}</option>`).join('')}</select>
   </div>
  </div>
  <div class="pray-grid">${res.times.map((p,i)=>{
   const done=!!(rec4&&rec4.v[p.name]);
   return`<div class="pray-card ${done?'done':(i===nextIdx?'next':'')}" data-pray-tog="${p.name}" title="Нажми, чтобы отметить в дневнике Ибадат (№4)">
    <small>${done?'✅ ':''}${p.name}</small><b>${p.t}</b>
   </div>`;
  }).join('')}</div>
 </div>`;
}

// B19: Renovation Budget Dashboard by Room
function renderRenoDashboard(C,H){
 const{esc}=H;
 const rooms=C.list(23),stages=C.list(60).filter(r=>r.v['Статус']!='Отменено'),buys=C.list(18);
 let totPlan=0,totFact=0,totToBuy=0;
 const cards=rooms.map(rm=>{
  const rmStages=stages.filter(s=>(s.v['Комната']||[]).includes(rm.id));
  const rmBuys=buys.filter(b=>(b.v['Комната']||[]).includes(rm.id));
  const plan=rmStages.reduce((s,x)=>s+(Number(x.v['Смета (план), ₽'])||0),0);
  const fact=rmStages.reduce((s,x)=>s+(Number(C.get(x,'Факт затрат, ₽'))||0),0);
  const toBuy=rmBuys.filter(b=>b.v['Статус']!='Куплено'&&b.v['Статус']!='Отложено').reduce((s,x)=>s+(Number(x.v['Плановая цена'])||0),0);
  const diff=plan>0?(fact-plan):0;
  totPlan+=plan;totFact+=fact;totToBuy+=toBuy;
  const pct=plan>0?Math.min(100,Math.round(fact/plan*100)):0;
  return`<div class="reno-card" data-r="${rm.id}" style="cursor:pointer">
   <h4><span>🛋 ${esc(rm.v['Название']||'Комната')}</span><small class="cnt">${rmStages.length} эт.</small></h4>
   <div class="gr"><span class="gk">Смета план:</span><b>${plan.toLocaleString('ru-RU')} ₽</b></div>
   <div class="gr"><span class="gk">Факт затрат:</span><b>${Math.round(fact).toLocaleString('ru-RU')} ₽</b></div>
   <div class="gr"><span class="gk">Осталось докупить:</span><span>${Math.round(toBuy).toLocaleString('ru-RU')} ₽</span></div>
   <div class="gr"><span class="gk">Отклонение:</span><span style="color:${diff>0?'#9a4335':'#345638'}">${diff>0?'+':''}${Math.round(diff).toLocaleString('ru-RU')} ₽</span></div>
   <div class="pbar-w" style="width:100%;margin-top:6px"><span class="pbar"><i style="width:${pct}%"></i></span><span>${pct}%</span></div>
  </div>`;
 }).join('');
 return`<div class="wid-box">
  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
   <b>🏡 Сводка сметы ремонта по комнатам</b>
   <span class="cnt">План: <b>${Math.round(totPlan).toLocaleString('ru-RU')} ₽</b> · Факт: <b>${Math.round(totFact).toLocaleString('ru-RU')} ₽</b> · К закупке: <b>${Math.round(totToBuy).toLocaleString('ru-RU')} ₽</b></span>
  </div>
  ${rooms.length?`<div class="reno-grid">${cards}</div>`:`<div class="cnt">Добавь комнаты в базу №23 «Комнаты» и свяжи этапы ремонта (№60) и покупки (№18).</div>`}
 </div>`;
}

// B20: Pinterest Masonry Grid
function renderMasonryView(v,R,H){
 const{esc,title,show,getCardImg,useP,condCls}=H;
 if(!R.length)return`<div class="empty-box">${esc(v.empty||'Пока пусто — добавь фото в записи')}</div>`;
 return`<div class="masonry">${R.map(r=>{
  const img=getCardImg(r);
  const meta=useP.filter(p=>p.type!='title'&&p.type!='file'&&p.type!='files').map(p=>show(r,p,true)).filter(Boolean).join(' ');
  return`<div class="m-card${condCls(r)}" data-r="${r.id}">${img?`<img src="${esc(img)}" alt="">`:''}<div class="m-info"><div class="ct" style="margin-bottom:3px">${esc(title(r))}</div>${meta?`<div style="display:flex;flex-wrap:wrap;gap:3px">${meta}</div>`:''}</div></div>`;
 }).join('')}</div>`;
}

root.V6PART1={playChime,hashPin,hashPinSecure,verifyPin,evalCondColor,multiSort,addDaysStr,shiftDependentDates,renderFeedView,MAP_STATE,parseCoords,renderMapView,geocodeBase,parseFiles,renderRichBodyV6,inlineFmtV6,renderHeatmap,PRAYER_CITIES,calcPrayerTimes,getHijriDate,renderPrayerWidget,renderRenoDashboard,renderMasonryView};
})(typeof window!='undefined'?window:globalThis);

// =========================================================================
// LIFE OS v6 · INTERACTIVE TOOLS, WIZARDS, CALCULATORS & MODES (PART 2)
// =========================================================================
(function(root){
'use strict';

const $=s=>document.querySelector(s);
const pad=n=>String(n).padStart(2,'0');
const todayISO=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const nowISO=()=>{const d=new Date();return todayISO()+'T'+pad(d.getHours())+':'+pad(d.getMinutes())};
const P1=()=>root.V6PART1;

let _v6Cleanup=null;
function _clearV6Handlers(box){
 if(!box)return;
 box.onclick=null;box.oninput=null;box.onchange=null;box.onkeydown=null;
}
function runV6Cleanup(){
 if(_v6Cleanup){const fn=_v6Cleanup;_v6Cleanup=null;try{fn();}catch(e){}}
}
function setV6Cleanup(fn){_v6Cleanup=fn;}
function openToolBox(html,maxW=720,opts){
 opts=opts||{};
 const m=$('#v6modal'),box=$('#v6modal_box');
 if(!m||!box)return;
 if(!opts.keepCleanup)runV6Cleanup();
 _clearV6Handlers(box);
 box.style.maxWidth=maxW+'px';
 box.innerHTML=html;
 m.className='modal on';
}
function closeToolBox(){
 runV6Cleanup();
 const m=$('#v6modal'),box=$('#v6modal_box');
 _clearV6Handlers(box);
 if(m)m.className='modal';
}

// A11: Universal Recurring Templates Runner (Client-side)
function runRecurringLocal(rules,C,saveRecur){
 if(!Array.isArray(rules)||!rules.length)return 0;
 const t=todayISO(),wd=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'][new Date().getDay()],dom=new Date().getDate();
 let cnt=0;
 rules.forEach(ru=>{
  if(!ru||!ru.active||!ru.b||ru.lastRun===t)return;
  let due=false;
  if(ru.freq=='daily')due=true;
  else if(ru.freq=='weekly')due=!(ru.days&&ru.days.length)||ru.days.includes(wd);
  else if(ru.freq=='monthly')due=Number(ru.dom||1)===dom;
  else if(ru.freq=='interval')due=!ru.lastRun||P1().addDaysStr(ru.lastRun,Number(ru.interval)||1,false)<=t;
  if(!due)return;
  const bObj=C.base(Number(ru.b));if(!bObj)return;
  const tp=C.props(Number(ru.b)).find(p=>p.type=='title');
  const vals={};
  Object.entries(ru.vals||{}).forEach(([k,v])=>{const pd=C.pdef(Number(ru.b),k);if(v==='TODAY'||v==='$TODAY')vals[k]={s:t,e:null};else if(pd&&pd.type=='checkbox')vals[k]=(v===true||v==='true'||v==='1');else if(pd&&pd.type=='number'&&v!=='')vals[k]=+v;else vals[k]=v;});
  if(tp)vals[tp.name]=String(ru.title||vals[tp.name]||'Повтор').replace(/\{date\}/g,t);
  C.create(Number(ru.b),vals,{noSnap:true});
  ru.lastRun=t;cnt++;
 });
 if(cnt&&saveRecur)saveRecur();
 return cnt;
}

// A19: Record Version History
function recordVersionSnap(r){
 if(!r||r.b<=0)return;
 const hist=Array.isArray(r.v._hist)?r.v._hist:[];
 const now=Date.now();
 const snapV={};
 Object.keys(r.v).forEach(k=>{if(k!=='_hist')snapV[k]=r.v[k]});
 if(hist.length&&(now-hist[0].ts)<60000){hist[0]={ts:now,v:JSON.parse(JSON.stringify(snapV))};}
 else{hist.unshift({ts:now,v:JSON.parse(JSON.stringify(snapV))});if(hist.length>15)hist.length=15;}
 r.v._hist=hist;
}
function openHistoryModal(r,API){
 const{esc,C,all,toast,save}=API;
 const hist=Array.isArray(r.v._hist)?r.v._hist:[];
 openToolBox(`<div class="bm-head"><h2>🕒 История версий · ${esc(API.title(r))}</h2><button class="sm sec" data-v6close="1">✕</button></div>
 <div class="bm-body">${hist.length?hist.map((h,i)=>{
  const dt=new Date(h.ts).toLocaleString('ru-RU');
  const preview=Object.entries(h.v).filter(([k])=>!k.startsWith('_')).slice(0,5).map(([k,v])=>`<b>${esc(k)}:</b> ${esc(typeof v=='object'?JSON.stringify(v):String(v)).slice(0,60)}`).join(' · ');
  const bodySnip=h.v._body?`<div class="cnt" style="margin-top:4px">Текст: ${esc(String(h.v._body).slice(0,110))}…</div>`:'';
  return`<div class="bsec"><h4><span>Версия #${hist.length-i} · ${dt}</span><button class="sm" data-hist-rest="${r.id}|${i}">↩ Восстановить</button></h4><div style="font-size:12px">${preview||'—'}</div>${bodySnip}</div>`;
 }).join(''):'<div class="empty-box">Снимков версий пока нет — они сохраняются автоматически при каждом редактировании записи.</div>'}</div>`,660);
 $('#v6modal_box').onclick=e=>{
  const x=e.target.closest('[data-hist-rest]');
  if(x){
   const[rid,idx]=x.dataset.histRest.split('|'),rec=C.DB.rec[rid];
   if(rec&&rec.v._hist&&rec.v._hist[+idx]){
    C.snap('Откат к версии');
    if(C.touchTx)C.touchTx(rec.id);
    const keptHist=rec.v._hist;
    rec.v=JSON.parse(JSON.stringify(rec.v._hist[+idx].v));
    rec.v._hist=keptHist;rec.e=Date.now();C.DB.dirty[rec.id]=1;if(C.touchRev)C.touchRev(rec.id);C.inval();
    closeToolBox();all();save();toast('↩ Версия восстановлена','ok');
   }
  }
  if(e.target.closest('[data-v6close]'))closeToolBox();
 };
}

// A20: Presentation Mode
let PRES={slides:[],idx:0,title:''};
function openPresentation(slides,titleTxt){
 if(!slides||!slides.length)return;
 PRES={slides,idx:0,title:titleTxt||'Презентация'};
 renderPresSlide();
 $('#pres-ov').className='on';
}
function renderPresSlide(){
 const ov=$('#pres-ov');if(!ov)return;
 const s=PRES.slides[PRES.idx]||'';
 ov.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
  <b>📽 ${PRES.title}</b><span class="cnt">Слайд ${PRES.idx+1} из ${PRES.slides.length}</span>
  <button class="sm sec" id="pres_close">✕ Закрыть (Esc)</button>
 </div>
 <div class="pres-stage">${s}</div>
 <div class="pres-nav">
  <button class="sec" id="pres_prev" ${PRES.idx<=0?'disabled':''}>← Назад</button>
  <span class="cnt">Стрелки ← / → для переключения</span>
  <button id="pres_next" ${PRES.idx>=PRES.slides.length-1?'disabled':''}>Далее →</button>
 </div>`;
 $('#pres_close').onclick=()=>{ov.className='';};
 $('#pres_prev').onclick=()=>{if(PRES.idx>0){PRES.idx--;renderPresSlide();}};
 $('#pres_next').onclick=()=>{if(PRES.idx<PRES.slides.length-1){PRES.idx++;renderPresSlide();}};
}

// B1: Focus Mode & Pomodoro Timer
let FOC={recId:null,mode:'pomo25',sec:1500,elapsed:0,running:false,iv:null};
function openFocusMode(recId,API){
 const{esc,C,title,all,toast,save}=API;
 const r=recId?C.DB.rec[recId]:C.list(1).find(x=>x.v['Статус']!='Завершено'&&x.v['Статус']!='Отменено'&&x.v['Приоритет / Фокус']=='🔥 Главный фокус дня (MIT)')||C.list(1).find(x=>x.v['Статус']!='Завершено'&&x.v['Статус']!='Отменено');
 FOC.recId=r?r.id:null;FOC.running=false;if(FOC.iv){clearInterval(FOC.iv);FOC.iv=null;}
 FOC.sec=FOC.mode=='pomo50'?3000:(FOC.mode=='sw'?0:1500);FOC.elapsed=0;
 const ov=$('#focus-ov');
 function draw(){
  const rec=FOC.recId?C.DB.rec[FOC.recId]:null;
  const openTasks=C.list(1).filter(x=>x.v['Статус']!='Завершено'&&x.v['Статус']!='Отменено');
  const mm=Math.floor(FOC.sec/60),ss=FOC.sec%60;
  ov.innerHTML=`<div class="focus-card">
   <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
    <span class="cnt">🍅 Режим фокуса · Только 1 шаг</span>
    <button class="sm sec" id="foc_exit">✕ Выйти</button>
   </div>
   <select id="foc_task" style="width:100%;padding:7px;border:1px solid var(--line-d);border-radius:8px;background:var(--input-bg);color:var(--ink);margin-bottom:10px;font:inherit">
    ${openTasks.length?openTasks.map(t=>`<option value="${t.id}" ${t.id==FOC.recId?'selected':''}>${esc(title(t))}</option>`).join(''):'<option value="">Нет открытых задач</option>'}
   </select>
   ${rec&&rec.v['Микро-шаг (30 сек)']?`<div class="callout brown" style="margin-bottom:8px;font-size:12.5px">👣 Микро-шаг: ${esc(rec.v['Микро-шаг (30 сек)'])}</div>`:''}
   <div style="display:flex;justify-content:center;gap:6px;margin-bottom:6px">
    <button class="sm ${FOC.mode=='pomo25'?'':'sec'}" data-fm="pomo25">25 мин</button>
    <button class="sm ${FOC.mode=='pomo50'?'':'sec'}" data-fm="pomo50">50 мин</button>
    <button class="sm ${FOC.mode=='pomo5'?'':'sec'}" data-fm="pomo5">5 мин (перерыв)</button>
    <button class="sm ${FOC.mode=='sw'?'':'sec'}" data-fm="sw">Секундомер</button>
   </div>
   <div class="focus-timer" id="foc_disp">${pad(mm)}:${pad(ss)}</div>
   <div class="cnt" style="margin-bottom:14px">Наработано в сессии: ${Math.floor(FOC.elapsed/60)} мин</div>
   <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap">
    <button id="foc_toggle">${FOC.running?'⏸ Пауза':'▶ Старт'}</button>
    <button class="sec" id="foc_log">💾 Записать минуты</button>
    ${rec?`<button class="sec" id="foc_done">✅ Готово + записать</button>`:''}
   </div>
  </div>`;
  ov.querySelector('#foc_exit').onclick=()=>{if(FOC.iv)clearInterval(FOC.iv);FOC.running=false;ov.className='';};
  ov.querySelector('#foc_task').onchange=e=>{FOC.recId=e.target.value;draw();};
  ov.querySelectorAll('[data-fm]').forEach(b=>b.onclick=()=>{
   if(FOC.iv)clearInterval(FOC.iv);FOC.running=false;FOC.mode=b.dataset.fm;
   FOC.sec=FOC.mode=='pomo50'?3000:FOC.mode=='pomo5'?300:FOC.mode=='sw'?0:1500;draw();
  });
  ov.querySelector('#foc_toggle').onclick=()=>{
   if(FOC.running){clearInterval(FOC.iv);FOC.iv=null;FOC.running=false;draw();}
   else{
    FOC.running=true;
    FOC.iv=setInterval(()=>{
     FOC.elapsed++;
     if(FOC.mode=='sw')FOC.sec++;
     else{
      FOC.sec--;
      if(FOC.sec<=0){clearInterval(FOC.iv);FOC.iv=null;FOC.running=false;P1().playChime();toast('🔔 Таймер завершён!','ok');}
     }
     const el=$('#foc_disp');if(el)el.textContent=pad(Math.floor(FOC.sec/60))+':'+pad(FOC.sec%60);
    },1000);
    draw();
   }
  };
  const logMins=(finish)=>{
   const rec=FOC.recId?C.DB.rec[FOC.recId]:null;
   const mins=Math.max(1,Math.round(FOC.elapsed/60));
   if(rec){
    if(FOC.elapsed>=30)C.setv(rec,'Факт, мин',(Number(rec.v['Факт, мин'])||0)+mins);
    if(finish){C.setv(rec,'Статус','Завершено');C.setv(rec,'Завершено',{s:nowISO(),e:null});}
    FOC.elapsed=0;all();save();
    toast(finish?('✅ Задача закрыта (+'+mins+' мин)'):('💾 Записано +'+mins+' мин в «Факт, мин»'),'ok');
    if(finish){if(FOC.iv)clearInterval(FOC.iv);FOC.running=false;ov.className='';}
   }
  };
  ov.querySelector('#foc_log').onclick=()=>logMins(false);
  if(ov.querySelector('#foc_done'))ov.querySelector('#foc_done').onclick=()=>logMins(true);
 }
 ov.className='on';draw();
}

// B2: Guided Morning & Evening Wizard
function openDayWizard(mode,API){
 const{esc,C,all,toast,save,ensureDay}=API;
 const t=todayISO();
 const{r3,r4}=ensureDay();
 if(mode=='morning'){
  const mit=C.list(1).find(r=>r.v['Статус']!='Завершено'&&r.v['Статус']!='Отменено'&&r.v['Приоритет / Фокус']=='🔥 Главный фокус дня (MIT)');
  openToolBox(`<div class="bm-head"><h2>☀️ Мастер утра · ${t}</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   <div class="bsec"><h4>1. Состояние и утренние галочки (№3 и №4)</h4>
    <div class="grid3">
     <div class="f"><label>Часы сна</label><input type="number" step="0.5" id="wz_sleep" value="${r3.v['Часы сна']??''}"></div>
     <div class="f"><label>Энергия</label><select id="wz_en"><option value="">—</option>${['🔋 Высокая','⚡ Норма','🪫 Низкая'].map(x=>`<option ${r3.v['Энергия']==x?'selected':''}>${x}</option>`).join('')}</select></div>
     <div class="f"><label>Состояние сердца</label><select id="wz_hr"><option value="">—</option>${['🌿 Спокойное','✨ Вдохновлённое','☁️ Рассеянное','🌧 Тяжёлое'].map(x=>`<option ${r4.v['Состояние сердца']==x?'selected':''}>${x}</option>`).join('')}</select></div>
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap">
     <label class="mc"><input type="checkbox" class="icb" id="wz_c1" ${r3.v['Сон (режим)']?'checked':''}>Сон (режим)</label>
     <label class="mc"><input type="checkbox" class="icb" id="wz_c2" ${r4.v['Фаджр']?'checked':''}>Фаджр</label>
     <label class="mc"><input type="checkbox" class="icb" id="wz_c3" ${r4.v['Утренний / Вечерний зикр']?'checked':''}>Утренний зикр</label>
     <label class="mc"><input type="checkbox" class="icb" id="wz_c4" ${r3.v['Вода (норма)']?'checked':''}>Вода</label>
    </div>
   </div>
   <div class="bsec"><h4>2. Главный шаг дня (MIT)</h4>
    ${mit?`<div class="callout brown" style="margin-bottom:6px">🔥 Текущий MIT: <b>${esc(mit.v['Название'])}</b></div>`:''}
    <div class="f"><label>${mit?'Или добавь ещё один главный фокус':'Назови 1 главное дело на сегодня'}</label><input id="wz_mit" placeholder="Например: Завершить ключевой этап…"></div>
   </div>
   <div class="bsec"><h4>3. Намерение дня (Ният)</h4>
    <input id="wz_niyat" value="${esc(r4.v['Благодарность дня']||'')}" placeholder="С каким намерением и настроением я вхожу в день?">
   </div>
  </div>
  <div class="bm-foot"><button class="sec" data-v6close="1">Отмена</button><button id="wz_save_m">☀️ Сохранить и начать день</button></div>`,640);
  $('#v6modal_box').onclick=e=>{
   if(e.target.closest('[data-v6close]'))closeToolBox();
   if(e.target.id=='wz_save_m'){
    const sl=$('#wz_sleep').value;if(sl!=='')C.setv(r3,'Часы сна',+sl,{noSnap:true});
    if($('#wz_en').value)C.setv(r3,'Энергия',$('#wz_en').value,{noSnap:true});
    if($('#wz_hr').value)C.setv(r4,'Состояние сердца',$('#wz_hr').value,{noSnap:true});
    C.setv(r3,'Сон (режим)',$('#wz_c1').checked,{noSnap:true});
    C.setv(r4,'Фаджр',$('#wz_c2').checked,{noSnap:true});
    C.setv(r4,'Утренний / Вечерний зикр',$('#wz_c3').checked,{noSnap:true});
    C.setv(r3,'Вода (норма)',$('#wz_c4').checked,{noSnap:true});
    if($('#wz_niyat').value.trim())C.setv(r4,'Благодарность дня',$('#wz_niyat').value.trim(),{noSnap:true});
    const mt=$('#wz_mit').value.trim();
    if(mt)C.create(1,{'Название':mt,'Тип':'Задача','Статус':'Не начато','Дата':{s:t,e:null},'Приоритет / Фокус':'🔥 Главный фокус дня (MIT)'});
    closeToolBox();all();save();toast('☀️ Утро настроено!','ok');
   }
  };
 }else{
  const inboxOpen=C.list(6).filter(r=>r.v['Статус']!='Разобрано');
  const openToday=C.list(1).filter(r=>r.v['Статус']!='Завершено'&&r.v['Статус']!='Отменено'&&r.v['Дата']&&String(r.v['Дата'].s||'').slice(0,10)<=t);
  openToolBox(`<div class="bm-head"><h2>🌙 Мастер закрытия дня · ${t}</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   <div class="bsec"><h4>1. Отметить ритуалы дня (Тонус и Ибадат)</h4>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:6px">
     ${['Сон (режим)','Вода (норма)','Питание (чистое)','Витамины','Активность / Зарядка','Уход'].map(k=>`<label class="mc"><input type="checkbox" class="icb" data-wz3="${k}" ${r3.v[k]?'checked':''}>${k}</label>`).join('')}
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
     ${['Фаджр','Зухр','Аср','Магриб','Иша','Чтение Корана','Утренний / Вечерний зикр','Садака / Доброе дело'].map(k=>`<label class="mc"><input type="checkbox" class="icb" data-wz4="${k}" ${r4.v[k]?'checked':''}>${k}</label>`).join('')}
    </div>
   </div>
   <div class="bsec"><h4>2. Три вопроса вечера (сохранится в №5 Журнал)</h4>
    <div class="f"><label>За что я сегодня благодарна?</label><input id="wz_q1" placeholder="1–3 светлых момента…"></div>
    <div class="f"><label>Что дало и что забрало силы?</label><input id="wz_q2"></div>
    <div class="f"><label>Главный вывод дня</label><input id="wz_q3"></div>
   </div>
   <div class="bsec"><h4>3. Хвосты дня: открыто задач (${openToday.length}) · входящих (${inboxOpen.length})</h4>
    <label class="mc"><input type="checkbox" class="icb" id="wz_move_tom" ${openToday.length?'checked':''}> Перенести незавершённые задачи на завтра без вины (${openToday.length} шт.)</label>
   </div>
  </div>
  <div class="bm-foot"><button class="sec" data-v6close="1">Отмена</button><button id="wz_save_e">🌙 Завершить день</button></div>`,680);
  $('#v6modal_box').onclick=e=>{
   if(e.target.closest('[data-v6close]'))closeToolBox();
   if(e.target.id=='wz_save_e'){
    $('#v6modal_box').querySelectorAll('[data-wz3]').forEach(el=>C.setv(r3,el.dataset.wz3,el.checked,{noSnap:true}));
    $('#v6modal_box').querySelectorAll('[data-wz4]').forEach(el=>C.setv(r4,el.dataset.wz4,el.checked,{noSnap:true}));
    const q1=$('#wz_q1').value.trim(),q2=$('#wz_q2').value.trim(),q3=$('#wz_q3').value.trim();
    if(q1||q2||q3){
     C.create(5,{'Название':'Итог дня · '+t,'Тип':'Вечерний итог','Дата':{s:t,e:null},'Благодарность':q1,'Силы (+/−)':q2,'Вывод дня':q3,'Краткий итог':q3||q1,'Трекер дня':[r3.id]});
    }
    if($('#wz_move_tom').checked&&openToday.length){
     const tom=P1().addDaysStr(t,1,false);
     openToday.forEach(tk=>{C.setv(tk,'Дата',{s:tom,e:null},{noSnap:true});C.setv(tk,'Переносилась',true,{noSnap:true});});
    }
    closeToolBox();all();save();toast('🌙 День бережно закрыт','ok');
   }
  };
 }
}

// B6: Spaced Repetition (SRS) for №47, №48, №40
const SR_DAYS=[1,3,7,14,30,60];
function openSpacedRepModal(API){
 const{esc,C,title,save}=API;
 const t=todayISO();
 let queue=[];
 [47,48,40].forEach(bn=>{
  C.list(bn).forEach(r=>{
   const sr=r.v._sr;
   const eligible=(bn==47&&['Заучиваю','Выучена','Читаю / Изучаю тафсир'].includes(r.v['Статус изучения']))
    ||(bn==48&&(r.v['Избранное']||r.v['Выучено']))
    ||(bn==40&&r.v['Избранное'])
    ||!!sr;
   if(!eligible)return;
   if(!sr||!sr.next||sr.next<=t)queue.push(r);
  });
 });
 let idx=0,revealed=false;
 function draw(){
  const r=queue[idx];
  if(!r){
   openToolBox(`<div class="bm-head"><h2>🧠 Интервальное повторение</h2><button class="sm sec" data-v6close="1">✕</button></div>
   <div class="bm-body"><div class="empty-box">✨ На сегодня все карточки повторены! Чтобы добавить карточки в повторение, отметь суру (№47), избранное дуа (№48) или избранный конспект (№40).</div></div>`,580);
   $('#v6modal_box').onclick=e=>{if(e.target.closest('[data-v6close]'))closeToolBox();};
   return;
  }
  const bName=C.base(r.b)?C.base(r.b).name:'';
  const backTxt=r.b==48?([r.v['Арабский текст'],r.v['Транскрипция'],r.v['Перевод смысла']].filter(Boolean).join('\n\n'))
   :(r.b==47?(r.v['Главная тема суры']||r.v._body||'Вспомни аяты и смысл суры')
   :(r.v._body||'Открой запись, чтобы освежить конспект'));
  const boxN=(r.v._sr&&r.v._sr.box)||0;
  openToolBox(`<div class="bm-head"><h2>🧠 Повторение (${idx+1} из ${queue.length})</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body" style="text-align:center">
   <div class="cnt" style="margin-bottom:6px">${esc(bName)} · Уровень ${boxN+1}/6</div>
   <div style="font-size:20px;font-weight:700;margin:10px 0 16px">${esc(title(r))}</div>
   ${revealed?`<div class="callout" style="text-align:left;white-space:pre-wrap">${esc(backTxt)}</div>
    <div style="display:flex;justify-content:center;gap:8px;margin-top:14px;flex-wrap:wrap">
     <button class="danger" data-sr-rate="0">Сложно (завтра)</button>
     <button class="sec" data-sr-rate="1">Нормально (+${SR_DAYS[Math.min(5,boxN)]} дн.)</button>
     <button data-sr-rate="2">Легко (+${SR_DAYS[Math.min(5,boxN+1)]} дн.)</button>
    </div>`:`<button id="sr_rev">👁 Показать ответ / текст</button>`}
  </div>`,600);
  $('#v6modal_box').onclick=e=>{
   if(e.target.closest('[data-v6close]'))closeToolBox();
   if(e.target.id=='sr_rev'){revealed=true;draw();}
   const rb=e.target.closest('[data-sr-rate]');
   if(rb){
    const rt=+rb.dataset.srRate,newBox=rt===0?0:Math.min(5,boxN+(rt===2?1:0)),days=rt===0?1:SR_DAYS[newBox];
    r.v._sr={box:newBox,reps:((r.v._sr&&r.v._sr.reps)||0)+1,next:P1().addDaysStr(t,days,false)};
    if(r.b==47)C.setv(r,'Дата последнего повторения',{s:t,e:null},{noSnap:true});
    r.e=Date.now();C.DB.dirty[r.id]=1;if(C.touchRev)C.touchRev(r.id);save();
    idx++;revealed=false;draw();
   }
  };
 }
 draw();
}

// B7: 1-Click Menu -> Shopping List
function openMenuToShopModal(API){
 const{esc,C,all,toast,save}=API;
 const days=C.list(29);
 const invMap={};C.list(28).forEach(x=>invMap[x.id]=x);
 const prodMap={};C.list(49).forEach(x=>prodMap[x.id]=x);
 const need=new Map();
 days.forEach(d=>{
  (d.v['Рецепты дня']||[]).forEach(rid=>{
   const rec=C.DB.rec[rid];if(!rec)return;
   (rec.v['Ингредиенты (Запасы кухни)']||[]).forEach(iid=>{
    const inv=invMap[iid];if(!inv||inv.v['Статус']==='В наличии')return;
    const prId=(inv.v['Продукт']||[])[0],pr=prId?prodMap[prId]:null;
    need.set(inv.id,{id:inv.id,name:inv.v['Название'],dept:(pr&&pr.v['Отдел'])||inv.v['Зона хранения']||'Продукты',price:Number((pr&&pr.v['Цена, ₽'])||0)});
   });
  });
 });
 const items=[...need.values()].sort((a,b)=>a.dept.localeCompare(b.dept,'ru'));
 openToolBox(`<div class="bm-head"><h2>🛒 Список покупок из меню недели</h2><button class="sm sec" data-v6close="1">✕</button></div>
 <div class="bm-body">
  <div class="cnt" style="margin-bottom:10px">Проверено дней меню (№29): ${days.length}. Найдено недостающих продуктов (№28): <b>${items.length}</b>.</div>
  ${items.length?items.map(it=>`<label class="shop-item"><input type="checkbox" checked data-ms-id="${it.id}"><span style="flex:1"><b>${esc(it.name)}</b> <small class="cnt">· ${esc(it.dept)}</small></span><span>${it.price?it.price+' ₽':''}</span></label>`).join('')
   :'<div class="empty-box">✅ Все ингредиенты из рецептов в плане питания уже есть в наличии (или к рецептам ещё не привязаны запасы №28).</div>'}
 </div>
 <div class="bm-foot"><button class="sec" data-v6close="1">Закрыть</button>${items.length?`<button id="ms_push">🛒 Отправить выбранное в Покупки (№18)</button>`:''}</div>`,640);
 $('#v6modal_box').onclick=e=>{
  if(e.target.closest('[data-v6close]'))closeToolBox();
  if(e.target.id=='ms_push'){
   let add=0;
   $('#v6modal_box').querySelectorAll('[data-ms-id]:checked').forEach(ch=>{
    const it=need.get(ch.dataset.msId);if(!it)return;
    C.create(18,{'Название':it.name,'Категория':'Продукты','Статус':'Нужно купить','Плановая цена':it.price||null,'Пополнение запасов кухни':[it.id]},{noSnap:true});
    add++;
   });
   closeToolBox();all();save();toast('🛒 Добавлено в покупки: '+add,'ok');
  }
 };
}

// B8: What can I cook from what's at home?
function openWhatToCookModal(API){
 const{esc,C,all,toast,save}=API;
 const scored=C.list(27).map(r=>{
  const objs=(r.v['Ингредиенты (Запасы кухни)']||[]).map(id=>C.DB.rec[id]).filter(Boolean);
  const have=objs.filter(x=>x.v['Статус']==='В наличии');
  const miss=objs.filter(x=>x.v['Статус']!=='В наличии').map(x=>x.v['Название']);
  return{r,pct:objs.length?Math.round(have.length/objs.length*100):0,total:objs.length,miss};
 }).sort((a,b)=>b.pct-a.pct||b.total-a.total);
 openToolBox(`<div class="bm-head"><h2>🍳 Что приготовить из запасов дома?</h2><button class="sm sec" data-v6close="1">✕</button></div>
 <div class="bm-body">${scored.length?scored.map(s=>`<div class="bsec">
  <h4><span>${esc(s.r.v['Название'])} <small class="cnt">(${s.r.v['Калории (ккал)']||'—'} ккал · ${s.r.v['Время готовки (мин)']||'—'} мин)</small></span>
  <span class="chip ${s.pct==100?'green':s.pct>=60?'yellow':'gray'}">${s.total?(s.pct+'% есть'):'нет списка ингр.'}</span></h4>
  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
   <span class="cnt">${s.miss.length?('Докупить: '+esc(s.miss.join(', '))):(s.total?'✅ Все ингредиенты дома!':'Добавь ингредиенты в карточке рецепта')}</span>
   <button class="sm" data-cook-add="${s.r.id}">➕ В план сегодня</button>
  </div>
 </div>`).join(''):'<div class="empty-box">В базе №27 пока нет рецептов.</div>'}</div>`,660);
 $('#v6modal_box').onclick=e=>{
  if(e.target.closest('[data-v6close]'))closeToolBox();
  const b=e.target.closest('[data-cook-add]');
  if(b){
   const r=C.DB.rec[b.dataset.cookAdd];if(!r)return;
   C.create(29,{'День / Приём пищи':r.v['Название'],'Дата':{s:todayISO(),e:null},'Рецепты дня':[r.id]});
   all();save();toast('🌾 Добавлено в план питания на сегодня','ok');
  }
 };
}

// B9: Shopping Mode ("В магазине")
function openShoppingModeModal(API){
 const{esc,C,all,toast,save}=API;
 const openBuys=C.list(18).filter(r=>r.v['Статус']=='Нужно купить');
 const accs=C.list(12).filter(r=>r.v['Активен']);
 const cats=C.list(14).filter(r=>r.v['Тип категории']=='Расход');
 const checked={},prices={};
 openBuys.forEach(r=>{prices[r.id]=Number(r.v['Плановая цена'])||0;});
 const byCat={};
 openBuys.forEach(r=>{const c=r.v['Категория']||'Прочее';(byCat[c]=byCat[c]||[]).push(r);});
 let isPaying=false;
 function draw(){
  const selIds=Object.keys(checked).filter(id=>checked[id]);
  const sum=selIds.reduce((s,id)=>s+(Number(prices[id])||0),0);
  openToolBox(`<div class="bm-head"><h2>🛍️ Режим «В магазине»</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   ${!openBuys.length?'<div class="empty-box">🛒 Список покупок пуст — всё куплено!</div>':
    Object.entries(byCat).map(([cat,arr])=>`<div class="grp" style="margin-top:8px">${esc(cat)} (${arr.length})</div>`+arr.map(r=>`<div class="shop-item ${checked[r.id]?'checked':''}">
     <input type="checkbox" data-sh-cb="${r.id}" ${checked[r.id]?'checked':''}>
     <span style="flex:1">${esc(r.v['Название'])}</span>
     <input type="number" data-sh-pr="${r.id}" value="${prices[r.id]||''}" placeholder="₽" style="width:76px;padding:4px 6px;border:1px solid var(--line-d);border-radius:6px;background:var(--input-bg);color:var(--ink);font:inherit;font-size:13px">
    </div>`).join('')).join('')}
   ${openBuys.length?`<div class="bsec" style="margin-top:12px"><div class="grid2">
    <div class="f"><label>Счёт оплаты (№12)</label><select id="sh_acc"><option value="">— выбрать счёт —</option>${accs.map(a=>`<option value="${a.id}">${esc(a.v['Название'])}</option>`).join('')}</select></div>
    <div class="f"><label>Категория расхода (№14)</label><select id="sh_cat"><option value="">— выбрать категорию —</option>${cats.map(c=>`<option value="${c.id}">${esc(c.v['Название'])}</option>`).join('')}</select></div>
   </div></div>`:''}
  </div>
  <div class="bm-foot"><b>В корзине: ${selIds.length} шт. · ${Math.round(sum).toLocaleString('ru-RU')} ₽</b>
   <button id="sh_pay" ${!selIds.length?'disabled':''}>💳 На кассе: отметить и списать</button>
  </div>`,600);
  const bx=$('#v6modal_box');
  bx.onchange=e=>{
   if(e.target.dataset.shCb){checked[e.target.dataset.shCb]=e.target.checked;draw();}
   if(e.target.dataset.shPr){prices[e.target.dataset.shPr]=+e.target.value||0;draw();}
  };
  bx.onclick=e=>{
   if(e.target.closest('[data-v6close]'))closeToolBox();
   if(e.target.id=='sh_pay'){
    if(isPaying)return;
    const ids=Object.keys(checked).filter(id=>checked[id]);
    if(!ids.length)return;
    isPaying=true;e.target.disabled=true;
    try{
     const tot=ids.reduce((s,id)=>s+(Number(prices[id])||0),0);
     C.snap('Оплата в магазине ('+ids.length+' поз.)');
     ids.forEach(id=>{const r=C.DB.rec[id];if(r)C.setv(r,'Статус','Куплено',{noSnap:true});});
     if(tot>0){
      const v={'Название':'Покупки ('+ids.length+' поз.)','Тип операции':'Расход','Статус':'Проведено','Сумма':tot,'Дата':{s:nowISO(),e:null},'Покупка':ids};
      if($('#sh_acc')&&$('#sh_acc').value)v['Счёт']=[$('#sh_acc').value];
      if($('#sh_cat')&&$('#sh_cat').value)v['Категория и бюджет']=[$('#sh_cat').value];
      C.create(11,v,{noSnap:true});
     }
     closeToolBox();all();save();toast('✅ Куплено '+ids.length+' поз. · Расход '+Math.round(tot)+' ₽','ok');
    }finally{isPaying=false;}
   }
  };
 }
 draw();
}

// B10: Daily KBJU Progress Bar & Recipe Portion Scaler
function renderTodayKBJUBar(APP_CFG,C){
 const t=todayISO();
 const lim=Object.assign({kcal:1250,p:90,f:45,c:120},APP_CFG.kbju||{});
 const todayMenu=C.list(29).filter(r=>r.v['Дата']&&String(r.v['Дата'].s||'').slice(0,10)==t);
 let k=0,p=0,f=0,c=0;
 todayMenu.forEach(d=>(d.v['Рецепты дня']||[]).forEach(rid=>{
  const r=C.DB.rec[rid];if(!r)return;
  k+=Number(r.v['Калории (ккал)'])||0;p+=Number(r.v['Белки (г)'])||0;f+=Number(r.v['Жиры (г)'])||0;c+=Number(r.v['Углеводы (г)'])||0;
 }));
 const box=(lbl,val,max,unit)=>{
  const pct=max>0?Math.min(100,Math.round(val/max*100)):0,over=max>0&&val>max;
  return`<div class="kbju-box"><span class="cnt">${lbl}</span><b style="${over?'color:#9a4335':''}">${Math.round(val)} / ${max} ${unit}</b><div class="pbar" style="margin-top:4px"><i style="width:${pct}%;${over?'background:#9a4335':''}"></i></div></div>`;
 };
 return`<div class="wid-box">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
   <b>🥗 Дневная норма КБЖУ (сегодня · ${todayMenu.length} приёмов)</b>
   <span class="cnt">Осталось: ${Math.max(0,Math.round(lim.kcal-k))} ккал</span>
  </div>
  <div class="kbju-bar">${box('Калории',k,lim.kcal,'ккал')}${box('Белки',p,lim.p,'г')}${box('Жиры',f,lim.f,'г')}${box('Углеводы',c,lim.c,'г')}</div>
 </div>`;
}
function renderPortionScaler(r,mult){
 mult=Number(mult)||1;
 const baseP=Number(r.v['Порций'])||1;
 const k=Math.round((Number(r.v['Калории (ккал)'])||0)*mult);
 const b=Math.round((Number(r.v['Белки (г)'])||0)*mult);
 const f=Math.round((Number(r.v['Жиры (г)'])||0)*mult);
 const u=Math.round((Number(r.v['Углеводы (г)'])||0)*mult);
 const pr=Math.round((Number(r.v['Цена порции, ₽'])||0)*baseP*mult);
 return`<div class="bsec" style="margin-top:8px"><h4><span>⚖️ Пересчёт порций (×${mult})</span><span>${[0.5,1,1.5,2,3].map(x=>`<button type="button" class="mini-btn ${x==mult?'pri':''}" data-pmult="${x}">×${x}</button>`).join(' ')}</span></h4>
  <div style="font-size:12.5px">Порций: <b>${+(baseP*mult).toFixed(1)}</b> · На порцию×${mult}: <b>${k} ккал</b> (Б ${b} / Ж ${f} / У ${u})${pr?` · Итого ~<b>${pr} ₽</b>`:''}</div>
 </div>`;
}

// B11: Bank CSV Import with Auto-Category Rules & Deduplication
function openBankImportModal(API){
 const{esc,C,M,APP_CFG,saveAppMeta,all,toast,save}=API;
 const accs=C.list(12).filter(r=>r.v['Активен']);
 const cats=C.list(14);
 const rules=Array.isArray(APP_CFG.bankRules)&&APP_CFG.bankRules.length?APP_CFG.bankRules:[
  {kw:'магнит|пятёрочка|пятерочка|чижик|перекресток|лента|вкусвилл',cat:'Продукты'},
  {kw:'азс|лукойл|газпромнефть|роснефть|мойка',cat:'Авто'},
  {kw:'аптека|клиника|инвитро|гемотест',cat:'Здоровье'},
  {kw:'wildberries|ozon|яндекс маркет|золотое яблоко',cat:'Покупки'}
 ];
 let parsed=[],isBankImporting=false;
 function matchCat(desc){
  const d=String(desc||'').toLowerCase();
  for(const ru of rules){
   const pats=String(ru.kw||'').toLowerCase().split('|').map(x=>x.trim()).filter(Boolean);
   if(pats.some(p=>d.includes(p))){
    const cRec=cats.find(c=>String(c.v['Название']||'').toLowerCase().includes(String(ru.cat||'').toLowerCase()));
    return{name:ru.cat,id:cRec?cRec.id:''};
   }
  }
  return{name:'',id:''};
 }
 const existing=new Set(C.list(11).map(r=>String((r.v['Дата']&&r.v['Дата'].s)||'').slice(0,10)+'|'+Math.round(Number(r.v['Сумма'])||0)+'|'+String(r.v['Название']||'').toLowerCase().slice(0,18)));

 function draw(){
  openToolBox(`<div class="bm-head"><h2>🏦 Импорт выписки банка (CSV)</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   <div class="grid2">
    <div class="f"><label>Файл выписки (.csv — Тинькофф, Сбер, Альфа и др.)</label><input type="file" id="bk_file" accept=".csv,.txt"></div>
    <div class="f"><label>Счёт зачисления/списания (№12)</label><select id="bk_acc"><option value="">— выбрать счёт —</option>${accs.map(a=>`<option value="${a.id}">${esc(a.v['Название'])}</option>`).join('')}</select></div>
   </div>
   <div class="bsec"><h4>Авто-правила категорий (ключевые слова через |)</h4>
    <div id="bk_rules">${rules.map((ru,i)=>`<div class="opt-row"><input data-bkr-kw="${i}" value="${esc(ru.kw)}"><input data-bkr-cat="${i}" value="${esc(ru.cat)}" style="max-width:150px" placeholder="Категория"></div>`).join('')}</div>
    <button class="sm sec" id="bk_addrule">+ Правило</button>
   </div>
   ${parsed.length?`<div class="bsec"><h4>Найдено операций: ${parsed.length} (дублей пропущено: ${parsed.filter(x=>x.dup).length})</h4>
    <div style="max-height:220px;overflow-y:auto"><table class="rb-tbl"><thead><tr><th>✓</th><th>Дата</th><th>Описание</th><th>Тип</th><th>Сумма</th><th>Категория</th></tr></thead><tbody>
    ${parsed.slice(0,60).map((r,i)=>`<tr style="${r.dup?'opacity:.45':''}"><td><input type="checkbox" class="icb" data-bk-sel="${i}" ${r.sel?'checked':''}></td><td>${esc(r.date)}</td><td>${esc(r.desc.slice(0,32))}${r.dup?' <small>(дубль)</small>':''}</td><td>${r.type}</td><td>${r.sum} ₽</td><td>${esc(r.catName||'—')}</td></tr>`).join('')}
    </tbody></table></div></div>`:''}
  </div>
  <div class="bm-foot"><button class="sec" data-v6close="1">Закрыть</button>${parsed.length?`<button id="bk_go">⬇ Импортировать выбранные (${parsed.filter(x=>x.sel).length})</button>`:''}</div>`,760);

  const bx=$('#v6modal_box');
  bx.onchange=async e=>{
   if(e.target.id=='bk_file'&&e.target.files[0]){
    const txt=await e.target.files[0].text();
    const rows=M.parseCSV(txt);if(rows.length<2){toast('Пустой CSV','err');return;}
    const hdr=rows[0].map(h=>h.toLowerCase());
    const iDate=hdr.findIndex(h=>/дат|date|время/.test(h));
    const iSum=hdr.findIndex(h=>/сумм|amount|итого/.test(h));
    const iDesc=hdr.findIndex(h=>/опис|назв|катег|коммент|desc|merchant/.test(h));
    parsed=[];
    rows.slice(1).forEach(rw=>{
     const rawD=String(rw[iDate>=0?iDate:0]||'').trim();
     const dm=/(\d{2})\.(\d{2})\.(\d{4})/.exec(rawD)||/(\d{4})-(\d{2})-(\d{2})/.exec(rawD);
     const iso=dm?(dm[1].length==4?dm[0]:(dm[3]+'-'+dm[2]+'-'+dm[1])):todayISO();
     const rawS=String(rw[iSum>=0?iSum:1]||'0').replace(/\s+/g,'').replace(',','.').replace(/[^\d.-]/g,'');
     const num=parseFloat(rawS);if(!num||isNaN(num))return;
     const desc=String(rw[iDesc>=0?iDesc:2]||'Операция из выписки').trim();
     const type=num<0?'Расход':'Доход',sum=Math.abs(num);
     const fp=iso+'|'+Math.round(sum)+'|'+desc.toLowerCase().slice(0,18);
     const dup=existing.has(fp),mc=matchCat(desc);
     parsed.push({date:iso,desc,type,sum,dup,sel:!dup,catId:mc.id,catName:mc.name});
    });
    draw();
   }
   if(e.target.dataset.bkSel!=null){parsed[+e.target.dataset.bkSel].sel=e.target.checked;draw();}
   if(e.target.dataset.bkrKw!=null){rules[+e.target.dataset.bkrKw].kw=e.target.value;APP_CFG.bankRules=rules;saveAppMeta();}
   if(e.target.dataset.bkrCat!=null){rules[+e.target.dataset.bkrCat].cat=e.target.value;APP_CFG.bankRules=rules;saveAppMeta();}
  };
  bx.onclick=e=>{
   if(e.target.closest('[data-v6close]'))closeToolBox();
   if(e.target.id=='bk_addrule'){rules.push({kw:'',cat:''});APP_CFG.bankRules=rules;saveAppMeta();draw();}
   if(e.target.id=='bk_go'){
    if(isBankImporting)return;
    const toImp=parsed.filter(x=>x.sel);
    if(!toImp.length){toast('Нет выбранных операций','err');return;}
    isBankImporting=true;e.target.disabled=true;
    try{
     const acc=$('#bk_acc')?$('#bk_acc').value:'';
     let cnt=0;
     C.snap('Импорт выписки банка ('+toImp.length+' опер.)');
     toImp.forEach(x=>{
      const v={'Название':x.desc,'Тип операции':x.type,'Статус':'Проведено','Сумма':x.sum,'Дата':{s:x.date,e:null}};
      if(acc)v['Счёт']=[acc];if(x.catId)v['Категория и бюджет']=[x.catId];
      C.create(11,v,{noSnap:true});cnt++;
     });
     closeToolBox();all();save();toast('🏦 Импортировано операций: '+cnt,'ok');
    }finally{isBankImporting=false;}
   }
  };
 }
 draw();
}

// B12: Cashflow Forecast (30/60 days)
function openCashflowForecastModal(API){
 const{esc,C}=API;
 let horizon=30;
 const addMonthsClamped=(iso,months)=>{
  const p=String(iso||'').slice(0,10).split('-').map(Number);
  if(p.length<3||isNaN(p[0]))return iso;
  const totalM=(p[0]*12+(p[1]-1))+months;
  const ty=Math.floor(totalM/12),tm=((totalM%12)+12)%12;
  const maxD=new Date(Date.UTC(ty,tm+1,0)).getUTCDate();
  return ty+'-'+pad(tm+1)+'-'+pad(Math.min(p[2],maxD));
 };
 function draw(){
  const rubAccIds=new Set(C.list(12).filter(a=>a.v['Активен']&&a.v['Валюта']=='RUB (₽)').map(a=>a.id));
  const startBal=C.list(12).filter(a=>rubAccIds.has(a.id)).reduce((s,a)=>s+(Number(C.get(a,'Текущий баланс'))||0),0);
  const eventsByDay={};
  const addEv=(iso,delta,label)=>{if(!iso||!delta)return;(eventsByDay[iso]=eventsByDay[iso]||[]).push({delta,label});};
  const isRubOrEmpty=arr=>{
   if(!Array.isArray(arr)||!arr.length)return true;
   return arr.some(id=>rubAccIds.has(id));
  };
  C.list(11).filter(r=>r.v['Статус']=='Запланировано'&&r.v['Дата']&&r.v['Дата'].s).forEach(r=>{
   const d=String(r.v['Дата'].s).slice(0,10),sm=C.LF.num(r.v['Сумма']);
   const tp=r.v['Тип операции'];
   const srcArr=r.v['Счёт'],dstArr=r.v['Счёт зачисления'];
   const srcRub=isRubOrEmpty(srcArr);
   if(tp=='Перевод'){
    const hasDst=Array.isArray(dstArr)&&dstArr.length>0;
    const dstRub=hasDst&&dstArr.some(id=>rubAccIds.has(id));
    if(srcRub&&!dstRub)addEv(d,-sm,'🔁 '+(r.v['Название']||'Перевод'));
    else if(!srcRub&&dstRub)addEv(d,sm,'🔁 '+(r.v['Название']||'Перевод'));
    return;
   }
   if(!srcRub)return;
   let delta=-sm;
   if(tp=='Доход'||tp=='Возврат')delta=sm;
   else if(tp=='Корректировка')delta=sm;
   else if(tp=='Погашение долга'){
    const debtId=(r.v['Долг']||[])[0],debt=debtId?C.DB.rec[debtId]:null;
    delta=(debt&&debt.v&&debt.v['Направление']=='Мне должны')?sm:-sm;
   }
   addEv(d,delta,'📋 '+(r.v['Название']||'План'));
  });
  C.list(58).filter(r=>r.v['Статус']!='Оплачен'&&r.v['Статус']!='Отменён'&&r.v['Срок оплаты']&&r.v['Срок оплаты'].s).forEach(r=>{
   addEv(String(r.v['Срок оплаты'].s).slice(0,10),C.LF.num(r.v['Сумма счёта, ₽']),'💼 '+(r.v['Название / Номер счёта']||'Счёт'));
  });
  const t0=todayISO(),endISO=P1().addDaysStr(t0,horizon,false);
  C.list(56).filter(r=>(r.v['Статус']||'Активна')=='Активна').forEach(r=>{
   if(!isRubOrEmpty(r.v['Счёт']))return;
   const nx=C.get(r,'Следующее списание');if(!(nx instanceof Date))return;
   let cur=nx.getFullYear()+'-'+pad(nx.getMonth()+1)+'-'+pad(nx.getDate());
   const per=r.v['Периодичность']||'Ежемесячно',sm=C.LF.num(r.v['Сумма платежа, ₽']);
   for(let k=0;k<20&&cur<=endISO;k++){
    if(cur>=t0)addEv(cur,-sm,'🔁 '+(r.v['Название']||'Подписка'));
    if(per=='Еженедельно')cur=P1().addDaysStr(cur,7,false);
    else if(per=='Ежемесячно')cur=addMonthsClamped(cur,1);
    else if(per=='Раз в 3 месяца')cur=addMonthsClamped(cur,3);
    else if(per=='Раз в полгода')cur=addMonthsClamped(cur,6);
    else if(per=='Ежегодно')cur=addMonthsClamped(cur,12);
    else break;
   }
  });
  const pts=[],upcoming=[];
  let bal=startBal,minBal=startBal,gapDay=null;
  for(let i=0;i<=horizon;i++){
   const iso=P1().addDaysStr(t0,i,false);
   (eventsByDay[iso]||[]).forEach(ev=>{bal+=ev.delta;upcoming.push({iso,delta:ev.delta,label:ev.label,bal});});
   if(bal<minBal)minBal=bal;
   if(bal<0&&!gapDay)gapDay=iso;
   pts.push({iso,bal});
  }
  const W=620,H=190,pl=64,pr=16,pt=16,pb=26;
  const maxV=Math.max(1000,...pts.map(p=>p.bal)),minV=Math.min(0,...pts.map(p=>p.bal)),rng=(maxV-minV)||1;
  const sx=i=>pl+(i/horizon)*(W-pl-pr),sy=v=>pt+(H-pt-pb)*(1-(v-minV)/rng);
  const poly=pts.map((p,i)=>sx(i).toFixed(1)+','+sy(p.bal).toFixed(1)).join(' ');
  const y0=sy(0);
  const svg=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">
   <line x1="${pl}" y1="${y0}" x2="${W-pr}" y2="${y0}" stroke="#c44a38" stroke-dasharray="4,3" opacity=".55"/>
   <polyline points="${poly}" fill="none" stroke="#8b6b4e" stroke-width="2.4"/>
   <text x="6" y="${pt+8}" font-size="10" fill="#7d6c5d">${Math.round(maxV).toLocaleString('ru-RU')}₽</text>
   <text x="6" y="${H-pb}" font-size="10" fill="#7d6c5d">${Math.round(minV).toLocaleString('ru-RU')}₽</text>
   <text x="${pl}" y="${H-6}" font-size="10" fill="#7d6c5d">${t0}</text>
   <text x="${W-pr}" y="${H-6}" font-size="10" fill="#7d6c5d" text-anchor="end">${endISO}</text>
  </svg>`;
  openToolBox(`<div class="bm-head"><h2>📈 Платёжный календарь и прогноз остатка</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:10px">
    <div>Сейчас: <b>${Math.round(startBal).toLocaleString('ru-RU')} ₽</b> · Через ${horizon} дн.: <b>${Math.round(bal).toLocaleString('ru-RU')} ₽</b> · Мин.: <b>${Math.round(minBal).toLocaleString('ru-RU')} ₽</b></div>
    <div style="display:flex;gap:4px">${[7,30,60,90].map(h=>`<button class="sm ${horizon==h?'':'sec'}" data-cfh="${h}">${h} дн.</button>`).join('')}</div>
   </div>
   ${gapDay?`<div class="sub-err" style="margin-bottom:8px">🚨 Возможный кассовый разрыв ${gapDay}!</div>`:'<div class="sub-ok" style="margin-bottom:8px">✅ Кассовых разрывов на горизонте не прогнозируется</div>'}
   <div class="chart-box" style="margin-bottom:10px">${svg}</div>
   <div class="bsec"><h4>Будущие события (${upcoming.length})</h4>
    ${upcoming.length?upcoming.slice(0,25).map(u=>`<div class="gr"><span>${u.iso} · ${esc(u.label)}</span><b style="color:${u.delta>=0?'#345638':'#9a4335'}">${u.delta>=0?'+':''}${Math.round(u.delta).toLocaleString('ru-RU')} ₽</b></div>`).join(''):'<div class="cnt">Нет плановых операций, подписок или счетов на этот период.</div>'}
   </div>
   ${(()=>{
    const expCats=C.list(14).filter(c=>c.v['Тип категории']=='Расход');
    const rows=expCats.map(c=>({name:c.v['Название'],lim:Number(C.get(c,'Лимит текущего месяца, ₽'))||0,fact:Number(C.get(c,'Факт за месяц'))||0})).filter(x=>x.lim>0||x.fact>0);
    if(!rows.length)return'';
    const tLim=rows.reduce((s,x)=>s+x.lim,0),tFact=rows.reduce((s,x)=>s+x.fact,0),tLeft=tLim-tFact;
    return`<div class="bsec"><h4>📊 Отчёт «План / Потрачено / Остаток» (текущий месяц)</h4>
     <table class="rb-tbl"><thead><tr><th>Категория</th><th>План, ₽</th><th>Факт, ₽</th><th>Остаток, ₽</th></tr></thead><tbody>
     ${rows.map(x=>{const lf=x.lim>0?(x.lim-x.fact):null;return`<tr><td>${esc(x.name)}</td><td>${x.lim?Math.round(x.lim).toLocaleString('ru-RU'):'—'}</td><td>${Math.round(x.fact).toLocaleString('ru-RU')}</td><td style="color:${lf!=null&&lf<0?'#9a4335':'#345638'}">${lf!=null?Math.round(lf).toLocaleString('ru-RU'):'—'}</td></tr>`;}).join('')}
     <tr style="font-weight:700"><td>Итого</td><td>${Math.round(tLim).toLocaleString('ru-RU')}</td><td>${Math.round(tFact).toLocaleString('ru-RU')}</td><td style="color:${tLeft<0?'#9a4335':'#345638'}">${Math.round(tLeft).toLocaleString('ru-RU')}</td></tr>
     </tbody></table></div>`;
   })()}
  </div>`,720);
  $('#v6modal_box').onclick=e=>{
   if(e.target.closest('[data-v6close]'))closeToolBox();
   const b=e.target.closest('[data-cfh]');if(b){horizon=+b.dataset.cfh;draw();}
  };
 }
 draw();
}

// B13: Split Transaction
function openSplitTxModal(recId,API){
 const{esc,C,all,toast,save}=API;
 const orig=recId?C.DB.rec[recId]:null;
 const accs=C.list(12).filter(r=>r.v['Активен']);
 const cats=C.list(14).filter(r=>r.v['Тип категории']=='Расход');
 let total=orig?(Number(orig.v['Сумма'])||0):0;
 let rows=[{title:orig?(orig.v['Название']+' (ч.1)'):'Продукты',sum:total?Math.round(total/2):'',cat:''},{title:orig?(orig.v['Название']+' (ч.2)'):'Быт',sum:total?(total-Math.round(total/2)):'',cat:''}];
 function draw(){
  const curSum=rows.reduce((s,x)=>s+(Number(x.sum)||0),0);
  openToolBox(`<div class="bm-head"><h2>✂️ Разделить чек на категории</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   <div class="grid2">
    <div class="f"><label>Общая сумма чека, ₽</label><input type="number" id="sp_tot" value="${total||''}"></div>
    <div class="f"><label>Счёт (№12)</label><select id="sp_acc"><option value="">— выбрать —</option>${accs.map(a=>`<option value="${a.id}" ${orig&&(orig.v['Счёт']||[]).includes(a.id)?'selected':''}>${esc(a.v['Название'])}</option>`).join('')}</select></div>
   </div>
   <div class="bsec"><h4 id="sp_hdr">Части чека (распределено ${Math.round(curSum*100)/100} ₽${total?(', остаток '+Math.round((total-curSum)*100)/100+' ₽'):''})</h4>
    ${rows.map((rw,i)=>`<div class="val-row"><input data-sp-t="${i}" value="${esc(rw.title)}" placeholder="Описание"><input type="number" data-sp-s="${i}" value="${rw.sum}" placeholder="₽" style="max-width:95px"><select data-sp-c="${i}"><option value="">— категория —</option>${cats.map(c=>`<option value="${c.id}" ${rw.cat==c.id?'selected':''}>${esc(c.v['Название'])}</option>`).join('')}</select></div>`).join('')}
    <button class="sm sec" id="sp_add">+ Добавить часть</button>
   </div>
  </div>
  <div class="bm-foot"><button class="sec" data-v6close="1">Отмена</button><button id="sp_save">✂️ Создать ${rows.length} операций</button></div>`,640);
  const bx=$('#v6modal_box');
  let isSplitting=false;
  const updHdr=()=>{
   const h=$('#sp_hdr');if(!h)return;
   const cs=rows.reduce((s,x)=>s+(Number(x.sum)||0),0);
   h.textContent='Части чека (распределено '+(Math.round(cs*100)/100)+' ₽'+(total?(', остаток '+(Math.round((total-cs)*100)/100)+' ₽'):'')+')';
  };
  bx.oninput=e=>{
   if(e.target.id=='sp_tot'){total=+e.target.value||0;updHdr();}
   if(e.target.dataset.spT!=null)rows[+e.target.dataset.spT].title=e.target.value;
   if(e.target.dataset.spS!=null){rows[+e.target.dataset.spS].sum=+e.target.value||0;updHdr();}
  };
  bx.onchange=e=>{if(e.target.dataset.spC!=null)rows[+e.target.dataset.spC].cat=e.target.value;};
  bx.onclick=async e=>{
   if(e.target.closest('[data-v6close]'))closeToolBox();
   if(e.target.id=='sp_add'){rows.push({title:'',sum:'',cat:''});draw();}
   if(e.target.id=='sp_save'){
    if(isSplitting)return;
    const validRows=rows.filter(x=>Number(x.sum)>0);
    if(!validRows.length){toast('Укажи сумму хотя бы для одной части','err');return;}
    const splitSum=validRows.reduce((s,x)=>s+Number(x.sum),0);
    let cancelOrig=!!orig;
    if(orig&&total>0&&Math.abs(splitSum-total)>=0.01){
     const diff=Math.round((total-splitSum)*100)/100;
     cancelOrig=await root.V64PRO.UIDialog.confirm(
      `Сумма частей (${Math.round(splitSum*100)/100} ₽) не совпадает с чеком (${Math.round(total*100)/100} ₽, разница ${diff} ₽).\n\nОтменить исходную операцию? Если нажмёшь «Оставить», она сохранится в базе.`,
      {title:'⚠️ Сумма не сходится',okText:'Отменить исходную',cancelText:'Оставить исходную'}
     );
    }
    isSplitting=true;e.target.disabled=true;
    try{
     const acc=$('#sp_acc')?$('#sp_acc').value:'';
     const dStr=orig&&orig.v['Дата']?orig.v['Дата']:{s:nowISO(),e:null};
     C.snap('Разделение чека');
     let cnt=0;
     validRows.forEach(x=>{
      const v={'Название':x.title||'Чек','Тип операции':'Расход','Статус':'Проведено','Сумма':Number(x.sum),'Дата':dStr};
      if(acc)v['Счёт']=[acc];if(x.cat)v['Категория и бюджет']=[x.cat];
      C.create(11,v,{noSnap:true});cnt++;
     });
     if(orig&&cancelOrig&&cnt>0)C.setv(orig,'Статус','Отменено',{noSnap:true});
     closeToolBox();all();save();toast('✂️ Создано операций: '+cnt+(orig&&!cancelOrig?' (исходная сохранена)':''),'ok');
    }finally{isSplitting=false;}
   }
  };
 }
 draw();
}

// B14: Debt Early Payoff Calculator
function openDebtCalcModal(recId,API){
 const{esc,C}=API;
 const r=recId?C.DB.rec[recId]:C.list(13).find(x=>x.v['Статус']!='Погашен');
 let bal=r?(Number(C.get(r,'Остаток долга'))||Number(r.v['Общая сумма долга'])||300000):300000;
 let rate=r?(Number(r.v['Процентная ставка (%)'])||18):18;
 let months=24,extraMonthly=5000,oneTime=0;
 function sim(P,rAnn,m,exM,ex1){
  const rm=rAnn/100/12;
  const pmt=rm>0?(P*rm/(1-Math.pow(1+rm,-m))):(P/m);
  let b=Math.max(0,P-ex1),totInt=0,mo=0;
  while(b>0.5&&mo<600){
   const interest=b*rm;totInt+=interest;
   const pay=Math.min(b+interest,pmt+exM);
   b-=(pay-interest);mo++;
  }
  return{pmt,mo,totInt};
 }
 function draw(){
  const base=sim(bal,rate,months,0,0),fast=sim(bal,rate,months,extraMonthly,oneTime);
  const savedInt=Math.max(0,Math.round(base.totInt-fast.totInt)),savedMo=Math.max(0,base.mo-fast.mo);
  openToolBox(`<div class="bm-head"><h2>🧮 Калькулятор досрочного погашения${r?' · '+esc(r.v['Название']):''}</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   <div class="grid3">
    <div class="f"><label>Остаток долга, ₽</label><input type="number" id="dc_bal" value="${Math.round(bal)}"></div>
    <div class="f"><label>Ставка, % годовых</label><input type="number" step="0.1" id="dc_rate" value="${rate}"></div>
    <div class="f"><label>Срок, мес.</label><input type="number" id="dc_mo" value="${months}"></div>
   </div>
   <div class="grid2">
    <div class="f"><label>Досрочно каждый месяц, ₽</label><input type="number" id="dc_exm" value="${extraMonthly}"></div>
    <div class="f"><label>Разовый взнос сейчас, ₽</label><input type="number" id="dc_ex1" value="${oneTime}"></div>
   </div>
   <div class="kpi-grid" style="margin-top:8px">
    <div class="kpi-card"><div class="kpi-v">${Math.round(base.pmt).toLocaleString('ru-RU')} ₽</div><div class="kpi-l">Базовый платёж/мес</div></div>
    <div class="kpi-card"><div class="kpi-v" style="color:#345638">${savedInt.toLocaleString('ru-RU')} ₽</div><div class="kpi-l">Экономия на процентах</div></div>
    <div class="kpi-card"><div class="kpi-v" style="color:#345638">−${savedMo} мес.</div><div class="kpi-l">Сокращение срока (${fast.mo} вместо ${base.mo})</div></div>
   </div>
  </div>
  <div class="bm-foot"><button id="dc_calc">🔄 Пересчитать</button><button class="sec" data-v6close="1">Закрыть</button></div>`,640);
  $('#v6modal_box').onclick=e=>{
   if(e.target.closest('[data-v6close]'))closeToolBox();
   if(e.target.id=='dc_calc'){
    bal=+$('#dc_bal').value||0;rate=+$('#dc_rate').value||0;months=Math.max(1,+$('#dc_mo').value||1);
    extraMonthly=+$('#dc_exm').value||0;oneTime=+$('#dc_ex1').value||0;draw();
   }
  };
 }
 draw();
}

// B15: Mobile Gym Mode ("В спортзале") + Rest Timer
let GYM_IV=null,GYM_REST=0;
function openGymModeModal(recId,API){
 const{esc,C,title,all,toast,save}=API;
 runV6Cleanup();
 let ses=recId?C.DB.rec[recId]:C.list(32).find(r=>r.v['Статус']=='В процессе'||r.v['Статус']=='Запланировано');
 if(!ses)ses=C.create(32,{'Название сессии':'Тренировка · '+todayISO(),'Дата':{s:todayISO(),e:null},'Статус':'В процессе','Тип сессии':'Силовая'});
 const exList=C.list(31),prevMap={};
 C.list(53).sort((a,b)=>b.c-a.c).forEach(l=>{
  const exId=(l.v['Упражнение']||[])[0];
  if(exId&&!prevMap[exId])prevMap[exId]=`${l.v['Рабочий вес (кг)']||0} кг × ${l.v['Повторения (факт)']||0} (${l.v['Подходы (факт)']||1} подх.)`;
 });
 function draw(){
  const logs=C.list(53).filter(l=>(l.v['Тренировка']||[]).includes(ses.id));
  const compId=(ses.v['Комплекс']||[])[0];
  const compRows=compId?C.list(54).filter(s=>(s.v['Комплекс']||[]).includes(compId)).sort((a,b)=>(a.v['Порядок']||0)-(b.v['Порядок']||0)):[];
  const showEx=compRows.length?compRows.map(s=>C.DB.rec[(s.v['Упражнение']||[])[0]]).filter(Boolean):exList.slice(0,12);
  openToolBox(`<div class="bm-head"><h2>🏋️ В спортзале · ${esc(title(ses))}</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   <div class="callout brown" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
    <div>⏱ Таймер отдыха: <b id="gym_rt" style="font-size:18px">${GYM_REST?pad(Math.floor(GYM_REST/60))+':'+pad(GYM_REST%60):'Готов'}</b></div>
    <div style="display:flex;gap:4px">${[60,90,120,180].map(s=>`<button class="sm sec" data-grst="${s}">${s}с</button>`).join('')}</div>
   </div>
   ${showEx.length?showEx.map(ex=>`<div class="gym-ex">
    <div class="gym-ex-hdr"><b>${esc(ex.v['Название'])}</b><span class="cnt">Прошлый: ${esc(prevMap[ex.id]||'—')}</span></div>
    <div class="gym-inputs">
     <input type="number" step="0.5" placeholder="Вес кг" id="gw_${ex.id}" value="${ex.v['Текущий рабочий вес (кг)']||''}">
     <input type="number" placeholder="Повт." id="gr_${ex.id}" value="10">
     <input type="number" placeholder="Подх." id="gs_${ex.id}" value="3">
     <button class="sm" data-glog="${ex.id}">+ Записать</button>
    </div>
   </div>`).join(''):'<div class="empty-box">Добавь упражнения в базу №31 «Упражнения».</div>'}
   ${logs.length?`<div class="bsec"><h4>Записано сегодня (${logs.length})</h4>${logs.map(l=>`<div class="gr"><span>${esc(l.v['Запись (Упражнение / Сет)'])}</span><b>${l.v['Рабочий вес (кг)']||0} кг × ${l.v['Повторения (факт)']||0} × ${l.v['Подходы (факт)']||0}</b></div>`).join('')}</div>`:''}
  </div>
  <div class="bm-foot"><button class="sec" data-v6close="1">Свернуть</button><button id="gym_finish">✅ Завершить тренировку</button></div>`,660,{keepCleanup:true});
  setV6Cleanup(()=>{if(GYM_IV){clearInterval(GYM_IV);GYM_IV=null;}});
  $('#v6modal_box').onclick=e=>{
   if(e.target.closest('[data-v6close]')){if(GYM_IV){clearInterval(GYM_IV);GYM_IV=null;}closeToolBox();}
   const rb=e.target.closest('[data-grst]');
   if(rb){
    if(GYM_IV)clearInterval(GYM_IV);GYM_REST=+rb.dataset.grst;
    const upd=()=>{const el=$('#gym_rt');if(el)el.textContent=GYM_REST>0?(pad(Math.floor(GYM_REST/60))+':'+pad(GYM_REST%60)):'Готов!';};
    upd();GYM_IV=setInterval(()=>{GYM_REST--;upd();if(GYM_REST<=0){clearInterval(GYM_IV);GYM_IV=null;P1().playChime();toast('🔔 Отдых окончен — к подходу!','ok');}},1000);
   }
   const lb=e.target.closest('[data-glog]');
   if(lb){
    const exId=lb.dataset.glog,ex=C.DB.rec[exId];if(!ex)return;
    const w=+$('#gw_'+exId).value||0,rep=+$('#gr_'+exId).value||10,sets=+$('#gs_'+exId).value||1;
    C.create(53,{'Запись (Упражнение / Сет)':ex.v['Название'],'Тренировка':[ses.id],'Упражнение':[exId],'Тип отягощения':w>0?'Внешний вес':'Собственный вес','Рабочий вес (кг)':w,'Повторения (факт)':rep,'Подходы (факт)':sets});
    if(w>0)C.setv(ex,'Текущий рабочий вес (кг)',w,{noSnap:true});
    save();toast('✅ Подход записан','ok');draw();
   }
   if(e.target.id=='gym_finish'){C.setv(ses,'Статус','Завершено');if(GYM_IV){clearInterval(GYM_IV);GYM_IV=null;}closeToolBox();all();save();toast('🏆 Тренировка завершена!','ok');}
  };
 }
 draw();
}

// B16: Interactive Skincare Routine Timer
let SK_IV=null,SK_SEC=0;
function openSkincareTimerModal(API){
 const{esc,C,all,toast,save,ensureDay}=API;
 runV6Cleanup();
 let slot='☀️ Утро',doneMap={};
 function draw(){
  const items=C.list(33).filter(r=>['Открыто (в работе)','Дома (в запасе)'].includes(r.v['Наличие и статус'])&&(r.v['Этап рутины']||[]).includes(slot))
   .sort((a,b)=>(Number(a.v['Порядок в рутине'])||99)-(Number(b.v['Порядок в рутине'])||99));
  openToolBox(`<div class="bm-head"><h2>🧴 Рутина ухода · Шаг за шагом</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   <div style="display:flex;gap:6px;margin-bottom:10px;align-items:center;flex-wrap:wrap">
    <button class="sm ${slot=='☀️ Утро'?'':'sec'}" data-skslot="☀️ Утро">☀️ Утро</button>
    <button class="sm ${slot=='🌙 Вечер'?'':'sec'}" data-skslot="🌙 Вечер">🌙 Вечер</button>
    <span class="cnt" style="margin-left:auto">⏱ Выдержка маски: <b id="sk_tm">${SK_SEC?pad(Math.floor(SK_SEC/60))+':'+pad(SK_SEC%60):'—'}</b></span>
    ${[1,5,10,15].map(m=>`<button class="mini-btn" data-skt="${m*60}">${m}м</button>`).join('')}
   </div>
   ${items.length?items.map((r,i)=>`<label class="shop-item ${doneMap[r.id]?'checked':''}">
    <input type="checkbox" data-skd="${r.id}" ${doneMap[r.id]?'checked':''}>
    <span style="flex:1"><b>${i+1}. ${esc(r.v['Название'])}</b> <small class="cnt">${esc((r.v['Зона']||[]).join(', '))}${r.v['Активные компоненты и заметки']?' · '+esc(r.v['Активные компоненты и заметки']):''}</small></span>
   </label>`).join(''):'<div class="empty-box">В №33 нет активных средств с этапом «'+esc(slot)+'».</div>'}
  </div>
  <div class="bm-foot"><button class="sec" data-v6close="1">Закрыть</button><button id="sk_fin">✨ Завершить и отметить «Уход» в №3</button></div>`,620,{keepCleanup:true});
  setV6Cleanup(()=>{if(SK_IV){clearInterval(SK_IV);SK_IV=null;}});
  const bx=$('#v6modal_box');
  bx.onchange=e=>{if(e.target.dataset.skd){doneMap[e.target.dataset.skd]=e.target.checked;draw();}};
  bx.onclick=e=>{
   if(e.target.closest('[data-v6close]')){if(SK_IV){clearInterval(SK_IV);SK_IV=null;}closeToolBox();}
   const sb=e.target.closest('[data-skslot]');if(sb){slot=sb.dataset.skslot;draw();}
   const tb=e.target.closest('[data-skt]');
   if(tb){
    if(SK_IV)clearInterval(SK_IV);SK_SEC=+tb.dataset.skt;
    const upd=()=>{const el=$('#sk_tm');if(el)el.textContent=SK_SEC>0?(pad(Math.floor(SK_SEC/60))+':'+pad(SK_SEC%60)):'Готово!';};
    upd();SK_IV=setInterval(()=>{SK_SEC--;upd();if(SK_SEC<=0){clearInterval(SK_IV);SK_IV=null;P1().playChime();toast('✨ Время выдержки вышло!','ok');}},1000);
   }
   if(e.target.id=='sk_fin'){const{r3}=ensureDay();C.setv(r3,'Уход',true);if(SK_IV){clearInterval(SK_IV);SK_IV=null;}closeToolBox();all();save();toast('🧴 Рутина выполнена — галочка «Уход» поставлена!','ok');}
  };
 }
 draw();
}

// B17: 3-Month Cycle Forecast + Phase Energy Analytics
function openCycleForecastModal(API){
 const{C}=API;
 const cycles=C.list(66).filter(r=>r.v['Начало цикла']&&r.v['Начало цикла'].s).sort((a,b)=>String(b.v['Начало цикла'].s).localeCompare(String(a.v['Начало цикла'].s)));
 const last=cycles[0],startIso=last?String(last.v['Начало цикла'].s).slice(0,10):todayISO(),len=last?(Number(last.v['Длина цикла (дн.)'])||28):28;
 const sp=startIso.split('-').map(Number),sUTC=Date.UTC(sp[0],sp[1]-1,sp[2]);
 function phaseFor(y,m,d){
  const dc=((Math.round((Date.UTC(y,m,d)-sUTC)/864e5)%len)+len)%len+1;
  if(dc<=5)return{cls:'ph-m',name:'Менструация',dc};
  if(dc<len-14)return{cls:'ph-f',name:'Фолликулярная',dc};
  if(dc<=len-13)return{cls:'ph-o',name:'Овуляция',dc};
  return{cls:'ph-l',name:'Лютеиновая',dc};
 }
 const now=new Date(),mNames=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
 let monthsHtml='';
 for(let mo=0;mo<3;mo++){
  const dt=new Date(now.getFullYear(),now.getMonth()+mo,1),y=dt.getFullYear(),m=dt.getMonth(),first=(dt.getDay()||7)-1,days=new Date(y,m+1,0).getDate();
  let cells='<div>Пн</div><div>Вт</div><div>Ср</div><div>Чт</div><div>Пт</div><div>Сб</div><div>Вс</div>';
  for(let i=0;i<first;i++)cells+='<div></div>';
  for(let d=1;d<=days;d++){const ph=phaseFor(y,m,d);cells+=`<div class="cyc-d ${ph.cls}" title="${ph.name} (день ${ph.dc})">${d}</div>`;}
  monthsHtml+=`<div class="cyc-m"><div style="font-weight:600;text-align:center;margin-bottom:5px">${mNames[m]} ${y}</div><div class="cyc-g">${cells}</div></div>`;
 }
 const stats={};['Менструация','Фолликулярная','Овуляция','Лютеиновая'].forEach(p=>stats[p]={n:0,ton:0,slp:0,hi:0});
 C.list(3).forEach(r=>{
  const ph=C.get(r,'Фаза цикла');if(!ph||!stats[ph])return;
  stats[ph].n++;stats[ph].ton+=Number(C.get(r,'Тонус дня, %'))||0;stats[ph].slp+=Number(r.v['Часы сна'])||0;
  if(r.v['Энергия']=='🔋 Высокая')stats[ph].hi++;
 });
 openToolBox(`<div class="bm-head"><h2>🌸 Прогноз цикла на 3 месяца и энергия по фазам</h2><button class="sm sec" data-v6close="1">✕</button></div>
 <div class="bm-body">
  <div class="cnt" style="margin-bottom:10px">База расчёта (№66): старт <b>${startIso}</b>, длина <b>${len} дн.</b>${last?'':' (добавь цикл в №66 для точного расчёта)'}</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;font-size:11.5px">
   <span class="cyc-d ph-m" style="padding:2px 8px">Менструация</span><span class="cyc-d ph-f" style="padding:2px 8px">Фолликулярная</span><span class="cyc-d ph-o" style="padding:2px 8px">Овуляция</span><span class="cyc-d ph-l" style="padding:2px 8px">Лютеиновая</span>
  </div>
  <div class="cyc-months">${monthsHtml}</div>
  <div class="bsec" style="margin-top:12px"><h4>📊 Средний тонус и сон по фазам (из №3)</h4>
   <table class="rb-tbl"><thead><tr><th>Фаза</th><th>Дней</th><th>Ср. тонус</th><th>Ср. сон</th><th>Дней с 🔋 энергией</th></tr></thead><tbody>
   ${Object.entries(stats).map(([ph,s])=>`<tr><td><b>${ph}</b></td><td>${s.n}</td><td>${s.n?Math.round(s.ton/s.n)+'%':'—'}</td><td>${s.n?(s.slp/s.n).toFixed(1)+' ч':'—'}</td><td>${s.hi}</td></tr>`).join('')}
   </tbody></table>
  </div>
 </div>`,780);
 $('#v6modal_box').onclick=e=>{if(e.target.closest('[data-v6close]'))closeToolBox();};
}

// B22: Interactive Knowledge Graph (Obsidian-style Force Canvas)
function openKnowledgeGraphModal(API){
 const{esc,C,title,openRec}=API;
 const targetBases=[9,8,7,39,37,40].filter(bn=>!root.V64PRO||root.V64PRO.ACCESS.canAccessBase(bn,API.APP_CFG,API.st)),colors={9:'#8b6b4e',8:'#b5893d',7:'#4a6c8c',39:'#5c7a5f',37:'#7b6079',40:'#99584a'};
 openToolBox(`<div class="bm-head"><h2>🕸 Граф связей Life OS (Сферы · Цели · Проекты · Второй мозг)</h2><button class="sm sec" data-v6close="1">✕</button></div>
 <div class="bm-body">
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;font-size:11.5px">
   ${targetBases.map(b=>`<span><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${colors[b]};margin-right:4px"></i>${esc(C.base(b)?C.base(b).name:b)}</span>`).join('')}
   <span class="cnt" style="margin-left:auto">Клик по узлу открывает запись</span>
  </div>
  <canvas id="graph-cv" width="760" height="440"></canvas>
 </div>`,820);
 const cv=$('#graph-cv'),ctx=cv.getContext('2d'),nodes=[],nMap={},edges=[];
 targetBases.forEach(bn=>{
  C.list(bn).forEach(r=>{
   const nd={id:r.id,b:bn,label:title(r).slice(0,22),x:80+Math.random()*600,y:60+Math.random()*320,vx:0,vy:0,col:colors[bn]||'#8b6b4e',rad:bn==9||bn==39?11:7.5};
   nodes.push(nd);nMap[r.id]=nd;
  });
 });
 nodes.forEach(nd=>{
  const r=C.DB.rec[nd.id];if(!r)return;
  C.props(r.b).filter(p=>p.type=='relation').forEach(p=>{(r.v[p.name]||[]).forEach(tid=>{if(nMap[tid]&&nd.id<tid)edges.push([nd,nMap[tid]]);});});
 });
 for(let step=0;step<90;step++){
  for(let i=0;i<nodes.length;i++){
   const a=nodes[i];a.vx+=(380-a.x)*0.002;a.vy+=(220-a.y)*0.002;
   for(let j=i+1;j<nodes.length;j++){const b=nodes[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy+25,f=260/d2;a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f;}
  }
  edges.forEach(([a,b])=>{const dx=b.x-a.x,dy=b.y-a.y;a.vx+=dx*0.025;a.vy+=dy*0.025;b.vx-=dx*0.025;b.vy-=dy*0.025;});
  nodes.forEach(n=>{n.x=Math.max(28,Math.min(732,n.x+n.vx*0.35));n.y=Math.max(24,Math.min(416,n.y+n.vy*0.35));n.vx*=0.6;n.vy*=0.6;});
 }
 function draw(hov){
  ctx.clearRect(0,0,760,440);
  if(!nodes.length){ctx.fillStyle='#7d6c5d';ctx.font='14px Georgia';ctx.fillText('Добавь записи в Сферы, Цели, Проекты или Заметки, чтобы увидеть граф.',140,220);return;}
  ctx.strokeStyle='rgba(139,107,78,0.28)';ctx.lineWidth=1.2;
  edges.forEach(([a,b])=>{ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();});
  nodes.forEach(n=>{
   ctx.beginPath();ctx.arc(n.x,n.y,n===hov?n.rad+3:n.rad,0,Math.PI*2);
   ctx.fillStyle=n.col;ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();
   ctx.fillStyle='#3b2f2a';ctx.font='11px Georgia';ctx.fillText(n.label,n.x+n.rad+4,n.y+4);
  });
 }
 draw(null);
 const hit=(ev)=>{const r=cv.getBoundingClientRect(),x=(ev.clientX-r.left)*(760/r.width),y=(ev.clientY-r.top)*(440/r.height);return nodes.find(n=>Math.hypot(n.x-x,n.y-y)<=n.rad+6);};
 cv.onmousemove=ev=>draw(hit(ev));
 cv.onclick=ev=>{const h=hit(ev);if(h){closeToolBox();openRec(h.id);}};
 $('#v6modal_box').onclick=e=>{if(e.target.closest('[data-v6close]'))closeToolBox();};
}

// B23: Voice Quick Input
function openVoiceInputModal(API){
 const{C,all,toast,save}=API;
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 let rec=null,listening=false;
 openToolBox(`<div class="bm-head"><h2>🎙 Голосовой быстрый ввод</h2><button class="sm sec" data-v6close="1">✕</button></div>
 <div class="bm-body">
  ${SR?`<div style="text-align:center;margin-bottom:10px"><button id="vc_btn" style="padding:10px 20px;font-size:15px">🎙 Нажать и говорить</button></div>`
   :`<div class="callout brown" style="margin-bottom:10px">В этом браузере Web Speech API недоступен — ты можешь надиктовать текст через микрофон клавиатуры iPhone/Mac прямо в поле ниже.</div>`}
  <div class="f"><label>Распознанный текст (для расхода скажи сумму, например «Кофе 350»)</label><textarea id="vc_txt" placeholder="Например: Купить фильтр для воды / Кофе 350…"></textarea></div>
  <div style="display:flex;gap:6px;flex-wrap:wrap">
   <button data-vc-save="task">✅ В задачи сегодня</button>
   <button class="sec" data-vc-save="inbox">📥 Во входящие</button>
   <button class="sec" data-vc-save="expense">💸 Как расход</button>
   <button class="sec" data-vc-save="note">📝 В журнал</button>
  </div>
 </div>`,560);
 setV6Cleanup(()=>{if(rec){try{rec.stop();}catch(x){}rec=null;}});
 const bx=$('#v6modal_box');
 bx.onclick=e=>{
  if(e.target.closest('[data-v6close]')){if(rec)try{rec.stop()}catch(x){}closeToolBox();}
  if(e.target.id=='vc_btn'&&SR){
   if(listening){rec.stop();return;}
   rec=new SR();rec.lang='ru-RU';rec.interimResults=true;
   rec.onstart=()=>{listening=true;e.target.classList.add('mic-on');e.target.textContent='⏹ Слушаю… (нажми, чтобы остановить)';};
   rec.onend=()=>{listening=false;if($('#vc_btn')){$('#vc_btn').classList.remove('mic-on');$('#vc_btn').textContent='🎙 Нажать и говорить';}};
   rec.onresult=ev=>{let t='';for(let i=0;i<ev.results.length;i++)t+=ev.results[i][0].transcript;if($('#vc_txt'))$('#vc_txt').value=t.trim();};
   rec.onerror=ev=>toast('Микрофон: '+ev.error,'err');
   rec.start();
  }
  const sb=e.target.closest('[data-vc-save]');
  if(sb){
   const txt=($('#vc_txt').value||'').trim();if(!txt){toast('Текст пуст','err');return;}
   const k=sb.dataset.vcSave;
   if(k=='task')C.create(1,{'Название':txt,'Тип':'Задача','Статус':'Не начато','Дата':{s:todayISO(),e:null}});
   else if(k=='inbox')C.create(6,{'Название':txt,'Статус':'Новое','Тип':'Задача'});
   else if(k=='note')C.create(5,{'Название':txt.slice(0,60),'Тип':'Заметка дня','Дата':{s:todayISO(),e:null},'Краткий итог':txt});
   else if(k=='expense'){
    const m=/(\d+(?:[.,]\d+)?)/.exec(txt);
    const sum=m?parseFloat(m[1].replace(',','.')):0;
    const nm=txt.replace(/(\d+(?:[.,]\d+)?)\s*(?:р|руб|₽)?/i,'').trim()||'Расход';
    C.create(11,{'Название':nm,'Тип операции':'Расход','Статус':'Проведено','Сумма':sum,'Дата':{s:nowISO(),e:null}});
   }
   closeToolBox();all();save();toast('✅ Сохранено голосом!','ok');
  }
 };
}

// A18: Archive Modal
function openArchiveModal(API){
 const{esc,C,PAGES,title,savePageMeta,all,toast,save}=API;
 const archRecs=Object.values(C.DB.rec).filter(r=>r&&r.b>0&&r.v&&r.v._archived&&!r.v._trashed);
 const archPages=PAGES.filter(p=>p.archived);
 openToolBox(`<div class="bm-head"><h2>📦 Архив (скрытые страницы и записи)</h2><button class="sm sec" data-v6close="1">✕</button></div>
 <div class="bm-body">
  <div class="bsec"><h4>Архивные страницы (${archPages.length})</h4>
   ${archPages.length?archPages.map(p=>`<div class="base-item"><span>${esc(p.icon||'')} ${esc(p.title)}</span><button class="sm sec" data-unarch-p="${esc(p.id)}">↩ Вернуть</button></div>`).join(''):'<div class="cnt">Нет архивных страниц.</div>'}
  </div>
  <div class="bsec"><h4>Архивные записи (${archRecs.length})</h4>
   ${archRecs.length?archRecs.map(r=>`<div class="base-item"><span>№${r.b} · ${esc(title(r))}</span><button class="sm sec" data-unarch-r="${r.id}">↩ Вернуть</button></div>`).join(''):'<div class="cnt">Нет архивных записей.</div>'}
  </div>
 </div>`,620);
 $('#v6modal_box').onclick=e=>{
  if(e.target.closest('[data-v6close]'))closeToolBox();
  const up=e.target.closest('[data-unarch-p]');
  if(up){const p=PAGES.find(x=>x.id==up.dataset.unarchP);if(p){delete p.archived;savePageMeta(p.id);all();save();openArchiveModal(API);toast('↩ Страница возвращена','ok');}}
  const ur=e.target.closest('[data-unarch-r]');
  if(ur){const r=C.DB.rec[ur.dataset.unarchR];if(r){if(C.touchTx)C.touchTx(r.id);delete r.v._archived;r.e=Date.now();C.DB.dirty[r.id]=1;if(C.touchRev)C.touchRev(r.id);C.inval();all();save();openArchiveModal(API);toast('↩ Запись возвращена','ok');}}
 };
}

// Unified Tools Hub
function openToolsHub(API){
 const tiles=[
  ['focus','🍅 Режим фокуса','Помодоро 25/50 + автозапись минут (B1)'],
  ['morning','☀️ Мастер утра','Создать день, сон, Фаджр, MIT (B2)'],
  ['evening','🌙 Мастер вечера','Ритуалы, 3 вопроса, перенос дел (B2)'],
  ['srs','🧠 Повторение (SRS)','Суры №47, Дуа №48, Конспекты №40 (B6)'],
  ['menu2shop','🛒 Меню → Покупки','Авто-сборка списка из плана (B7)'],
  ['cook','🍳 Что приготовить?','Подбор рецептов из запасов дома (B8)'],
  ['shopmode','🛍️ В магазине','Крупный чеклист + оплата на кассе (B9)'],
  ['bankcsv','🏦 Выписка банка CSV','Авто-категории и без дублей (B11)'],
  ['planner','🧭 Умный планировщик','Предложение расписания дня с учётом сроков и окон'],
  ['missed','🔁 Пропущенные повторы','Контроль пропущенных рутин, ухода и подписок'],
  ['media','🖼 Медиатека Google Drive','Приватное хранилище обложек, фото и документов'],
  ['notion','📥 Импорт из Notion','Безопасный перенос CSV и Markdown в 67 баз'],
  ['ai','✨ ИИ-ассистент Gemini','Чат с доступом к 67 базам и созданием записей'],
  ['drive_bkp','☁️ Бэкап на Google Диск','Сохранить полную копию JSON в Life OS / Backups'],
  ['notifs','🔔 Центр уведомлений','Все сроки, просрочки, конфликты и настройки'],
  ['conflicts','⚠️ Конфликты синхр.','Сравнение и безопасное слияние версий'],
  ['health','🛡 Диагностика системы','IndexedDB, квота, очередь синхр., PWA и Доктор'],
  ['appearance','🎨 Внешний вид','Студия тем, шрифтов, карточек и Mac/iPhone'],
  ['audit','📜 Журнал действий','История всех правок, удалений и откатов'],
  ['doctor','🩺 Доктор базы','Битые связи, дубли, размер ячеек и проверка'],
  ['reconcile','⚖️ Сверка баланса','Сравнить счета с банком и выровнять в 1 клик'],
  ['aes_backup','🔐 Зашифр. бэкап','Скачать копию с шифрованием AES-256'],
  ['cashflow','📈 Прогноз 7–90д','Календарь денег и отчёт План/Факт/Остаток'],
  ['split','✂️ Разделить чек','1 покупка → несколько категорий (B13)'],
  ['debtcalc','🧮 Досрочный долг','Экономия % и месяцев по №13 (B14)'],
  ['gym','🏋️ В спортзале','Прошлый вес + лог + таймер отдыха (B15)'],
  ['skincare','🧴 Таймер ухода','Шаги рутины №33 + таймер масок (B16)'],
  ['cycle','🌸 Прогноз цикла','3 месяца + энергия по фазам (B17)'],
  ['graph','🕸 Граф связей','Карта сфер, целей и заметок (B22)'],
  ['voice','🎙 Голосовой ввод','Диктовка задач, мыслей и трат (B23)'],
  ['archive','📦 Архив','Скрытые страницы и записи (A18)'],
  ['gcal','📅 Google Календарь','Синхронизация №1 ↔ Calendar (A21)'],
  ['backup','💾 Бэкап на Диск','Сохранить копию JSON на Диск (B24)']
 ];
 openToolBox(`<div class="bm-head"><h2>✨ Инструменты Life OS v6</h2><button class="sm sec" data-v6close="1">✕</button></div>
 <div class="bm-body"><div class="tools-grid">${tiles.map(([k,t,d])=>`<button class="tool-tile" data-thub="${k}"><b>${t}</b><small>${d}</small></button>`).join('')}</div></div>`,760);
 $('#v6modal_box').onclick=e=>{
  if(e.target.closest('[data-v6close]'))closeToolBox();
  const b=e.target.closest('[data-thub]');if(!b)return;
  const k=b.dataset.thub;
  if(k=='planner'){V64PRO.openSmartPlannerModal(API);}
  else if(k=='missed'){V64PRO.openMissedRecurModal(API);}
  else if(k=='media'){MEDIA_LIB.openMediaLibraryModal(API);}
  else if(k=='notion'){MEDIA_LIB.openNotionImportModal(API);}
  else if(k=='ai'){AI_ASSISTANT.openAIDrawer(API);}
  else if(k=='drive_bkp'){AI_ASSISTANT.backupToGoogleDrive(API);}
  else if(k=='notifs'){V64PRO.openNotifCenterModal(API);}
  else if(k=='conflicts'){V64PRO.openConflictModal(API);}
  else if(k=='health'){V64PRO.openSystemHealthModal(API);}
  else if(k=='appearance'){closeToolBox();V64MOD.openAppearanceStudio(API);}
  else if(k=='audit'){V64MOD.openAuditLogModal(API);}
  else if(k=='doctor'){V64MOD.openDbDoctorModal(API);}
  else if(k=='reconcile'){V64MOD.openReconcileModal(API);}
  else if(k=='aes_backup'){closeToolBox();V64MOD.exportEncryptedBackup(API);}
  else if(k=='focus')openFocusMode(null,API);
  else if(k=='morning')openDayWizard('morning',API);
  else if(k=='evening')openDayWizard('evening',API);
  else if(k=='srs')openSpacedRepModal(API);
  else if(k=='menu2shop')openMenuToShopModal(API);
  else if(k=='cook')openWhatToCookModal(API);
  else if(k=='shopmode')openShoppingModeModal(API);
  else if(k=='bankcsv')openBankImportModal(API);
  else if(k=='cashflow')openCashflowForecastModal(API);
  else if(k=='split')openSplitTxModal(null,API);
  else if(k=='debtcalc')openDebtCalcModal(null,API);
  else if(k=='gym')openGymModeModal(null,API);
  else if(k=='skincare')openSkincareTimerModal(API);
  else if(k=='cycle')openCycleForecastModal(API);
  else if(k=='graph')openKnowledgeGraphModal(API);
  else if(k=='voice')openVoiceInputModal(API);
  else if(k=='archive')openArchiveModal(API);
  else if(k=='gcal'){closeToolBox();API.runServerAction('sync_calendar','📅 Синхронизация с Google Календарём…');}
  else if(k=='backup'){closeToolBox();API.runServerAction('backup_drive','💾 Сохраняю бэкап на Google Диск…');}
 };
}


// v6.2: Global Quick Capture Modal (FAB '+' & Hotkey 'N')
function openQuickCaptureModal(API,initTab){
 const{esc,C,all,toast,save}=API;
 let tab=initTab||'inbox';
 function draw(){
  const t=todayISO();
  openToolBox(`<div class="bm-head"><h2>➕ Быстрый ввод</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   <div class="tabs" style="margin-bottom:10px">
    ${[['inbox','📥 Входящие'],['task','✅ Задача'],['expense','💸 Расход'],['note','📝 Заметка'],['voice','🎙 Голос']].map(([k,l])=>`<button class="tab ${tab==k?'on':''}" data-qc-tab="${k}">${l}</button>`).join('')}
   </div>
   <div class="f"><label>${tab=='expense'?'На что потрачено':'Текст / Название'}</label><input id="qc_title" placeholder="${tab=='expense'?'Например: Кофе / Продукты…':tab=='task'?'Например: Позвонить мастеру…':'Любая мысль, ссылка или идея…'}" autofocus></div>
   ${tab=='task'?`<div class="grid2"><div class="f"><label>Дата</label><input type="date" id="qc_date" value="${t}"></div><div class="f"><label>Время (необязательно)</label><input type="time" id="qc_time"></div></div><label class="mc"><input type="checkbox" class="icb" id="qc_mit"> 🔥 Главный фокус дня (MIT)</label>`:''}
   ${tab=='expense'?`<div class="grid2"><div class="f"><label>Сумма, ₽</label><input type="number" step="any" id="qc_sum" placeholder="500"></div><div class="f"><label>Счёт (№12)</label><select id="qc_acc"><option value="">— выбрать —</option>${C.list(12).filter(a=>a.v['Активен']).map(a=>`<option value="${a.id}">${esc(a.v['Название'])}</option>`).join('')}</select></div></div>`:''}
  </div>
  <div class="bm-foot"><span class="cnt">Enter — сохранить · Shift+Enter — сохранить и открыть</span><button id="qc_save">➕ Сохранить</button></div>`,540);
  const bx=$('#v6modal_box'),inp=$('#qc_title');
  if(inp)setTimeout(()=>inp.focus(),30);
  const submit=(openAfter)=>{
   const txt=(($('#qc_title')&&$('#qc_title').value)||'').trim();
   if(!txt){toast('Введи текст','err');return;}
   let rec=null;
   if(tab=='inbox')rec=C.create(6,{'Название':txt,'Статус':'Новое','Тип':'Задача'});
   else if(tab=='task'){
    const d=($('#qc_date')&&$('#qc_date').value)||t,tm=($('#qc_time')&&$('#qc_time').value)||'';
    const v={'Название':txt,'Тип':'Задача','Статус':'Не начато','Дата':{s:tm?(d+'T'+tm):d,e:null}};
    if(tm)v['Блок (время)']={s:d+'T'+tm,e:null};
    if($('#qc_mit')&&$('#qc_mit').checked)v['Приоритет / Фокус']='🔥 Главный фокус дня (MIT)';
    rec=C.create(1,v);
   }else if(tab=='expense'){
    const sum=+(($('#qc_sum')&&$('#qc_sum').value)||0);
    const v={'Название':txt,'Тип операции':'Расход','Статус':'Проведено','Сумма':sum,'Дата':{s:nowISO(),e:null}};
    if($('#qc_acc')&&$('#qc_acc').value)v['Счёт']=[$('#qc_acc').value];
    rec=C.create(11,v);
   }else if(tab=='note'){
    rec=C.create(5,{'Название':txt.slice(0,80),'Тип':'Заметка дня','Дата':{s:t,e:null},'Краткий итог':txt});
   }
   closeToolBox();all();save();toast('✅ Сохранено!','ok');
   if(openAfter&&rec)API.openRec(rec.id);
  };
  bx.onkeydown=e=>{if(e.key=='Enter'&&e.target.tagName!='TEXTAREA'){e.preventDefault();submit(e.shiftKey);}};
  bx.onclick=e=>{
   if(e.target.closest('[data-v6close]'))closeToolBox();
   const tb=e.target.closest('[data-qc-tab]');
   if(tb){
    if(tb.dataset.qcTab=='voice'){openVoiceInputModal(API);return;}
    tab=tb.dataset.qcTab;draw();
   }
   if(e.target.id=='qc_save')submit(false);
  };
 }
 draw();
}

root.V6PART2={openQuickCaptureModal,openToolBox,closeToolBox,runV6Cleanup,setV6Cleanup,runRecurringLocal,recordVersionSnap,openHistoryModal,openPresentation,renderPresSlide,openFocusMode,openDayWizard,openSpacedRepModal,openMenuToShopModal,openWhatToCookModal,openShoppingModeModal,renderTodayKBJUBar,renderPortionScaler,openBankImportModal,openCashflowForecastModal,openSplitTxModal,openDebtCalcModal,openGymModeModal,openSkincareTimerModal,openCycleForecastModal,openKnowledgeGraphModal,openVoiceInputModal,openArchiveModal,openToolsHub};
})(typeof window!='undefined'?window:globalThis);

// =========================================================================
// LIFE OS v6.4 · RELIABILITY, AUDIT LOG, DOCTOR, RECONCILE, AES, INSIGHTS & APPEARANCE STUDIO
// =========================================================================
(function(root){
'use strict';

const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const pad=n=>String(n).padStart(2,'0');
const todayISO=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const nowISO=()=>{const d=new Date();return todayISO()+'T'+pad(d.getHours())+':'+pad(d.getMinutes())};
const clone=o=>JSON.parse(JSON.stringify(o));
function _prepV6Box(box,opts){opts=opts||{};if(!opts.keepCleanup&&root.V6PART2&&root.V6PART2.runV6Cleanup)root.V6PART2.runV6Cleanup();if(!box)return;box.onclick=null;box.oninput=null;box.onchange=null;box.onkeydown=null;}

// -------------------------------------------------------------------------
// 1. GOOGLE SHEETS 50,000-CHAR SAFETY GUARD + FIXED PRE-EDIT _hist SNAPSHOT
// -------------------------------------------------------------------------
function sanitizeRecordV(v){
 if(!v||typeof v!='object')return{trimmed:false,len:2};
 let s=JSON.stringify(v);
 if(s.length<=44000)return{trimmed:false,len:s.length};
 let trimmed=false;
 if(Array.isArray(v._hist)){
  while(v._hist.length>0&&s.length>42000){v._hist.pop();trimmed=true;s=JSON.stringify(v);}
 }
 return{trimmed,len:s.length};
}

function recordPreEditSnap(r){
 if(!r||r.b<=0||!r.v)return;
 const hist=Array.isArray(r.v._hist)?r.v._hist:[];
 const now=Date.now();
 // Keep the original pre-edit checkpoint intact during a 60s burst!
 if(hist.length&&(now-hist[0].ts)<60000)return;
 const snapV={};
 Object.keys(r.v).forEach(k=>{if(k!=='_hist')snapV[k]=r.v[k]});
 hist.unshift({ts:now,v:clone(snapV)});
 if(hist.length>15)hist.length=15;
 r.v._hist=hist;
 sanitizeRecordV(r.v);
}

// -------------------------------------------------------------------------
// 2. UNIFIED AUDIT LOG (ЖУРНАЛ ИЗМЕНЕНИЙ И УДАЛЕНИЙ)
// -------------------------------------------------------------------------
let AUDIT_LOG=[];
let _auditPersistFn=null;

function setAuditPersister(fn){_auditPersistFn=fn;}
function loadAuditLog(arr){AUDIT_LOG=Array.isArray(arr)?arr.slice(0,250):[];}
function getAuditLog(){return AUDIT_LOG;}

function fmtShortVal(v){
 if(v==null||v==='')return'—';
 if(typeof v=='boolean')return v?'✓ Да':'✗ Нет';
 if(Array.isArray(v))return v.length?('['+v.length+'] '+v.slice(0,2).join(', ')):'—';
 if(typeof v=='object'){
  if(v.s)return v.s+(v.e?' → '+v.e:'');
  return JSON.stringify(v).slice(0,50);
 }
 const s=String(v);return s.length>60?(s.slice(0,58)+'…'):s;
}

function pushAudit(entry){
 if(!entry)return;
 const cleanSnap=entry.snapBefore?(()=>{
  const c=clone(entry.snapBefore);
  if(c&&c.v&&c.v._hist)delete c.v._hist;
  return c;
 })():null;
 AUDIT_LOG.unshift({
  id:'al_'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),
  ts:entry.ts||Date.now(),
  type:entry.type||'edit',
  b:entry.b||0,
  recId:entry.recId||'',
  recTitle:String(entry.recTitle||'Запись').slice(0,80),
  field:entry.field||'',
  before:entry.before!=null?fmtShortVal(entry.before):'',
  after:entry.after!=null?fmtShortVal(entry.after):'',
  snapBefore:cleanSnap
 });
 if(AUDIT_LOG.length>250)AUDIT_LOG.length=250;
 if(_auditPersistFn)_auditPersistFn(AUDIT_LOG);
}

function openAuditLogModal(API){
 const{esc,C,APP_CFG,st,all,toast,save}=API;
 let tab='all',q='';
 const lockedSet=new Set((APP_CFG.pinHash&&APP_CFG.lockedBases)||[]);
 const isLockedBase=bn=>lockedSet.has(Number(bn))&&!st.pinUnlocked['b_'+bn];

 function draw(){
  const items=AUDIT_LOG.filter(it=>{
   if(isLockedBase(it.b))return false;
   if(tab=='edit'&&it.type!='edit'&&it.type!='create')return false;
   if(tab=='del'&&it.type!='trash'&&it.type!='delete'&&it.type!='restore')return false;
   if(tab=='conflict'&&it.type!='conflict')return false;
   if(q){const ql=q.toLowerCase();return (it.recTitle+' '+it.field+' '+it.before+' '+it.after).toLowerCase().includes(ql);}
   return true;
  });
  const badges={create:'🟢 Создано',edit:'✏️ Изменено',trash:'🗑 В корзину',restore:'♻️ Восстановлено',delete:'⛔ Удалено навсегда',conflict:'⚠️ Конфликт синхр.',meta:'⚙️ Структура'};
  const m=$('#v6modal'),box=$('#v6modal_box');if(!m||!box)return;
  _prepV6Box(box);box.style.maxWidth='780px';
  box.innerHTML=`<div class="bm-head"><h2>📜 Журнал изменений и удалений (${AUDIT_LOG.length})</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:10px">
    <div class="tabs" style="margin:0">${[['all','Все'],['edit','Правки'],['del','Удаления'],['conflict','Конфликты']].map(([k,l])=>`<button class="tab ${tab==k?'on':''}" data-al-tab="${k}">${l}</button>`).join('')}</div>
    <input id="al_q" value="${esc(q)}" placeholder="Поиск по названию, полю или значению…" style="flex:1;min-width:170px;padding:5px 8px;border:1px solid var(--line-d);border-radius:7px;background:var(--input-bg);color:var(--ink);font:inherit;font-size:12.5px">
   </div>
   ${items.length?items.slice(0,120).map(it=>{
    const dt=new Date(it.ts).toLocaleString('ru-RU');
    const bName=it.b>0&&C.base(it.b)?('№'+it.b+' '+C.base(it.b).name):(it.b<0?'Настройки':'');
    const canRollback=!!it.snapBefore||(it.type=='trash'&&C.DB.rec[it.recId]);
    return`<div class="bsec" style="padding:8px 11px;margin-bottom:7px">
     <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
      <span><span class="chip ${it.type=='conflict'||it.type=='delete'?'brown':it.type=='create'||it.type=='restore'?'green':'blue'}">${badges[it.type]||it.type}</span> <b>${esc(it.recTitle)}</b> <small class="cnt">${esc(bName)}</small></span>
      <span style="display:flex;gap:5px;align-items:center"><small class="cnt">${dt}</small>
       ${it.recId&&C.DB.rec[it.recId]&&!(C.DB.rec[it.recId].v&&C.DB.rec[it.recId].v._trashed)?`<button class="mini-btn" data-al-open="${it.recId}">↗</button>`:''}
       ${canRollback?`<button class="mini-btn pri" data-al-rb="${it.id}" title="Вернуть запись в состояние до этого изменения">↩ Откатить</button>`:''}
      </span>
     </div>
     ${it.field?`<div style="font-size:12px;margin-top:4px;color:var(--muted)"><b>${esc(it.field)}:</b> <span style="text-decoration:line-through;opacity:.75">${esc(it.before||'—')}</span> → <b style="color:var(--ink)">${esc(it.after||'—')}</b></div>`:''}
    </div>`;
   }).join(''):'<div class="empty-box">В журнале пока нет записей по выбранному фильтру.</div>'}
  </div>
  <div class="bm-foot"><span class="cnt">Хранятся последние 250 событий (включая удаления и конфликты синхронизации)</span><button class="sm sec" data-v6close="1">Закрыть</button></div>`;
  m.className='modal on';
  const qi=$('#al_q');
  if(qi)qi.oninput=e=>{q=e.target.value;const pos=qi.selectionStart;draw();const nq=$('#al_q');if(nq){nq.focus();nq.setSelectionRange(pos,pos);}};
  box.onclick=e=>{
   if(e.target.closest('[data-v6close]')){m.className='modal';return;}
   const tb=e.target.closest('[data-al-tab]');if(tb){tab=tb.dataset.alTab;draw();return;}
   const op=e.target.closest('[data-al-open]');if(op){m.className='modal';API.openRec(op.dataset.alOpen);return;}
   const rb=e.target.closest('[data-al-rb]');
   if(rb){
    const it=AUDIT_LOG.find(x=>x.id==rb.dataset.alRb);if(!it)return;
    C.snap('Откат из журнала: '+it.recTitle);
    if(it.snapBefore&&it.snapBefore.id){
     if(C.touchTx)C.touchTx(it.snapBefore.id);
     const restored=clone(it.snapBefore);restored.e=Date.now();
     if(restored.v)delete restored.v._trashed;
     C.DB.rec[restored.id]=restored;delete C.DB.del[restored.id];C.DB.dirty[restored.id]=1;if(C.touchRev)C.touchRev(restored.id);
     C.inval();all();save();toast('↩ Запись «'+it.recTitle+'» возвращена к состоянию до правки','ok');draw();
    }else if(it.type=='trash'&&C.DB.rec[it.recId]){
     C.restore(it.recId);all();save();toast('♻️ Восстановлено из корзины','ok');draw();
    }
   }
  };
 }
 draw();
}

// -------------------------------------------------------------------------
// 3. ACCOUNT BALANCE RECONCILIATION (СВЕРКА БАЛАНСА СЧЕТОВ)
// -------------------------------------------------------------------------
function openReconcileModal(API){
 const{esc,C,all,toast,save}=API;
 const accs=C.list(12).filter(a=>a.v['Активен']);
 const realVals={};
 const statusHtmlFor=(a,rv)=>{
  const calc=Math.round((Number(C.get(a,'Текущий баланс'))||0)*100)/100;
  const hasVal=rv!=null&&rv!==''&&!isNaN(Number(rv));
  if(!hasVal)return'';
  const diff=Math.round((Number(rv)-calc)*100)/100;
  return diff===0?`<span class="chip green">✅ Совпадает</span>`:`<button class="sm" data-rec-fix="${a.id}">⚖️ Выровнять (${diff>0?'+':''}${diff})</button>`;
 };
 function draw(){
  const m=$('#v6modal'),box=$('#v6modal_box');if(!m||!box)return;
  _prepV6Box(box);
  box.style.maxWidth='720px';
  box.innerHTML=`<div class="bm-head"><h2>⚖️ Сверка баланса счетов с банком</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   <div class="callout brown" style="font-size:12.5px">Введи реальный остаток из банковского приложения. Если есть расхождение — нажми «Выровнять», и система создаст корректировочную операцию в №11.</div>
   ${accs.length?accs.map(a=>{
    const calc=Math.round((Number(C.get(a,'Текущий баланс'))||0)*100)/100;
    const cur=a.v['Валюта']||'RUB (₽)';
    const rv=realVals[a.id];
    const hasVal=rv!=null&&rv!=='';
    return`<div class="bsec" style="padding:9px 12px;margin-bottom:8px">
     <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
      <div><b>💳 ${esc(a.v['Название'])}</b> <small class="cnt">(${esc(cur)})</small><div class="cnt">В системе: <b>${calc.toLocaleString('ru-RU')}</b></div></div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
       <input type="number" step="any" data-rec-in="${a.id}" value="${hasVal?esc(rv):''}" placeholder="Факт в банке…" style="width:130px;padding:5px 8px;border:1px solid var(--line-d);border-radius:7px;background:var(--input-bg);color:var(--ink);font:inherit">
       <span data-rec-st="${a.id}">${statusHtmlFor(a,rv)}</span>
      </div>
     </div>
    </div>`;
   }).join(''):'<div class="empty-box">Нет активных счетов в базе №12.</div>'}
  </div>
  <div class="bm-foot"><span class="cnt">Операции корректировки не искажают доходы и расходы — они влияют только на баланс счёта.</span><button class="sm sec" data-v6close="1">Готово</button></div>`;
  m.className='modal on';
  box.oninput=e=>{
   if(e.target.dataset.recIn){
    const id=e.target.dataset.recIn;realVals[id]=e.target.value;
    const a=C.DB.rec[id];
    const stEl=box.querySelector(`[data-rec-st="${id}"]`);
    if(a&&stEl)stEl.innerHTML=statusHtmlFor(a,realVals[id]);
   }
  };
  box.onclick=e=>{
   if(e.target.closest('[data-v6close]')){m.className='modal';return;}
   const fb=e.target.closest('[data-rec-fix]');
   if(fb){
    const id=fb.dataset.recFix,a=C.DB.rec[id];if(!a)return;
    const calc=Number(C.get(a,'Текущий баланс'))||0,target=Number(realVals[id]);
    const diff=Math.round((target-calc)*100)/100;
    if(!diff)return;
    C.create(11,{'Название':'Сверка баланса · '+(a.v['Название']||''),'Тип операции':'Корректировка','Статус':'Проведено','Сумма':diff,'Счёт':[a.id],'Дата':{s:nowISO(),e:null}});
    delete realVals[id];all();save();toast('⚖️ Баланс счёта «'+a.v['Название']+'» выровнен ('+(diff>0?'+':'')+diff+')','ok');draw();
   }
  };
 }
 draw();
}

// -------------------------------------------------------------------------
// 4. DATABASE DOCTOR (ПРОВЕРКА ЦЕЛОСТНОСТИ, БИТЫХ СВЯЗЕЙ, ДУБЛЕЙ И РАЗМЕРА)
// -------------------------------------------------------------------------
function scanDatabaseHealth(C,titleFn){
 const broken=[],dups=[],badVals=[],oversized=[];
 const recs=Object.values(C.DB.rec).filter(r=>r&&r.b>0&&!(r.v&&r.v._trashed));
 const titleGroups={},finGroups={};

 recs.forEach(r=>{
  // 1. Broken relation links
  C.props(r.b).filter(p=>p.type=='relation').forEach(p=>{
   const arr=r.v[p.name];if(!Array.isArray(arr)||!arr.length)return;
   const dead=arr.filter(id=>!C.DB.rec[id]||(C.DB.rec[id].v&&C.DB.rec[id].v._trashed));
   if(dead.length)broken.push({rec:r,prop:p.name,dead});
  });
  // 2. Duplicates by base + normalized title
  const normT=titleFn(r).trim().toLowerCase().replace(/\s+/g,' ');
  if(normT&&normT!='без названия'){
   const key=r.b+'|'+normT;
   (titleGroups[key]=titleGroups[key]||[]).push(r);
  }
  if(r.b==11&&r.v['Статус']!='Отменено'){
   const dStr=String((r.v['Дата']&&r.v['Дата'].s)||'').slice(0,10);
   const sum=Math.round(Number(r.v['Сумма'])||0);
   if(dStr&&sum){const fk=dStr+'|'+sum+'|'+(r.v['Тип операции']||'');(finGroups[fk]=finGroups[fk]||[]).push(r);}
   if(!(Number(r.v['Сумма'])>0)&&r.v['Тип операции']!='Корректировка')badVals.push({rec:r,reason:'Пустая или нулевая сумма операции'});
  }
  // 3. Invalid dates
  C.props(r.b).filter(p=>p.type=='date').forEach(p=>{
   const dv=r.v[p.name];
   if(dv&&dv.s&&!/^\d{4}-\d{2}-\d{2}/.test(String(dv.s)))badVals.push({rec:r,reason:'Некорректная дата в «'+p.name+'»: '+dv.s});
  });
  // 4. Oversized JSON cells (>38,000 chars risk Google Sheets 50k limit)
  const sz=JSON.stringify(r.v||{}).length;
  if(sz>38000)oversized.push({rec:r,size:sz,histCount:(r.v._hist||[]).length});
 });

 Object.values(titleGroups).forEach(arr=>{if(arr.length>1)dups.push({kind:'Название',b:arr[0].b,label:titleFn(arr[0]),items:arr});});
 Object.values(finGroups).forEach(arr=>{if(arr.length>1)dups.push({kind:'Операция (дата+сумма)',b:11,label:titleFn(arr[0])+' ('+arr[0].v['Сумма']+' ₽)',items:arr});});

 return{total:recs.length,broken,dups,badVals,oversized};
}

function openDbDoctorModal(API){
 const{esc,C,title,all,toast,save,openRec}=API;
 function draw(){
  const rep=scanDatabaseHealth(C,title);
  const m=$('#v6modal'),box=$('#v6modal_box');if(!m||!box)return;
  _prepV6Box(box);box.style.maxWidth='760px';
  const okAll=!rep.broken.length&&!rep.dups.length&&!rep.badVals.length&&!rep.oversized.length;
  box.innerHTML=`<div class="bm-head"><h2>🩺 Доктор базы · Диагностика целостности</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   <div class="kpi-grid" style="margin-bottom:12px">
    <div class="kpi-card"><div class="kpi-v">${rep.total}</div><div class="kpi-l">Активных записей</div></div>
    <div class="kpi-card"><div class="kpi-v" style="color:${rep.broken.length?'#9a4335':'#345638'}">${rep.broken.length}</div><div class="kpi-l">Битых связей</div></div>
    <div class="kpi-card"><div class="kpi-v" style="color:${rep.dups.length?'#8a6a18':'#345638'}">${rep.dups.length}</div><div class="kpi-l">Групп дубликатов</div></div>
    <div class="kpi-card"><div class="kpi-v" style="color:${rep.oversized.length||rep.badVals.length?'#9a4335':'#345638'}">${rep.oversized.length+rep.badVals.length}</div><div class="kpi-l">Аномалии / размер</div></div>
   </div>
   ${okAll?'<div class="sub-ok" style="margin-bottom:10px">✅ База в идеальном состоянии: битых связей, дублей, ошибок дат и переполненных ячеек не найдено!</div>':''}
   ${rep.broken.length?`<div class="bsec"><h4><span>🔗 Битые связи (${rep.broken.length})</span><button class="sm" id="doc_fix_links">🧹 Очистить все битые связи</button></h4>
    ${rep.broken.slice(0,25).map(x=>`<div class="gr"><span>№${x.rec.b} · <b>${esc(title(x.rec))}</b> → поле «${esc(x.prop)}» (${x.dead.length} битых)</span><button class="mini-btn" data-doc-open="${x.rec.id}">↗</button></div>`).join('')}
   </div>`:''}
   ${rep.dups.length?`<div class="bsec"><h4><span>👯 Возможные дубликаты (${rep.dups.length} групп)</span></h4>
    ${rep.dups.slice(0,25).map(g=>`<div style="padding:5px 0;border-bottom:1px solid var(--line)"><div style="font-size:12.5px"><b>№${g.b} · ${esc(g.label)}</b> <small class="cnt">(${esc(g.kind)} · ${g.items.length} шт.)</small></div>
     <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px">${g.items.map((it,idx)=>`<span class="chip">${idx+1}. ${new Date(it.c).toLocaleDateString('ru-RU')} <b style="cursor:pointer;margin-left:3px" data-doc-open="${it.id}">↗</b> <b style="cursor:pointer;color:#9a4335;margin-left:3px" data-doc-trash="${it.id}" title="В корзину">🗑</b></span>`).join('')}</div>
    </div>`).join('')}
   </div>`:''}
   ${rep.oversized.length?`<div class="bsec"><h4><span>📦 Крупные карточки >38 КБ (риск лимита Google Таблицы 50 КБ)</span><button class="sm" id="doc_trim_hist">✂️ Сжать историю _hist</button></h4>
    ${rep.oversized.map(x=>`<div class="gr"><span>№${x.rec.b} · <b>${esc(title(x.rec))}</b> — ${(x.size/1000).toFixed(1)} КБ (${x.histCount} верс.)</span><button class="mini-btn" data-doc-open="${x.rec.id}">↗</button></div>`).join('')}
   </div>`:''}
   ${rep.badVals.length?`<div class="bsec"><h4>⚠️ Некорректные даты и нулевые суммы (${rep.badVals.length})</h4>
    ${rep.badVals.slice(0,25).map(x=>`<div class="gr"><span>№${x.rec.b} · <b>${esc(title(x.rec))}</b> — ${esc(x.reason)}</span><button class="mini-btn" data-doc-open="${x.rec.id}">↗</button></div>`).join('')}
   </div>`:''}
  </div>
  <div class="bm-foot"><span class="cnt">Рекомендуется запускать перед крупным импортом или раз в месяц</span><button class="sm sec" data-v6close="1">Закрыть</button></div>`;
  m.className='modal on';
  box.onclick=e=>{
   if(e.target.closest('[data-v6close]')){m.className='modal';return;}
   const op=e.target.closest('[data-doc-open]');if(op){m.className='modal';openRec(op.dataset.docOpen);return;}
   const tr=e.target.closest('[data-doc-trash]');if(tr){C.trash(tr.dataset.docTrash);all();save();draw();return;}
   if(e.target.id=='doc_fix_links'){
    C.snap('Очистка битых связей');
    let fixed=0;
    rep.broken.forEach(x=>{
     if(C.touchTx)C.touchTx(x.rec.id);
     const clean=(x.rec.v[x.prop]||[]).filter(id=>C.DB.rec[id]&&!(C.DB.rec[id].v&&C.DB.rec[id].v._trashed));
     x.rec.v[x.prop]=clean;x.rec.e=Date.now();C.DB.dirty[x.rec.id]=1;if(C.touchRev)C.touchRev(x.rec.id);fixed+=x.dead.length;
    });
    C.inval();all();save();toast('🧹 Очищено битых связей: '+fixed,'ok');draw();
   }
   if(e.target.id=='doc_trim_hist'){
    let cnt=0;
    rep.oversized.forEach(x=>{const r=sanitizeRecordV(x.rec.v);if(r.trimmed){x.rec.e=Date.now();C.DB.dirty[x.rec.id]=1;if(C.touchRev)C.touchRev(x.rec.id);cnt++;}});
    all();save();toast('✂️ Сжата история в карточках: '+cnt,'ok');draw();
   }
  };
 }
 draw();
}

// -------------------------------------------------------------------------
// 5. PRE-IMPORT VALIDATOR + AES-256-GCM ENCRYPTED BACKUP (WebCrypto)
// -------------------------------------------------------------------------
function b64e(buf){let s='';const b=new Uint8Array(buf);for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s);}
function b64d(str){const s=atob(str),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b;}

async function deriveAesKey(pass,salt){
 const enc=new TextEncoder();
 const baseKey=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:120000,hash:'SHA-256'},baseKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}

async function exportEncryptedBackup(API){
 const{C,toast}=API;
 if(!window.crypto||!crypto.subtle){toast('WebCrypto недоступен в этом контексте (нужен https/localhost или современный Safari/Chrome)','err');return;}
 const p1=await root.V64PRO.UIDialog.prompt('Придумай пароль для шифрования резервной копии (AES-256, минимум 4 символа):',{title:'🔐 Зашифрованный бэкап (AES-256)',secret:true,okText:'Далее'});
 if(!p1||p1.length<4){toast('Пароль должен быть не короче 4 символов','err');return;}
 const p2=await root.V64PRO.UIDialog.prompt('Повтори пароль для подтверждения:',{title:'🔐 Подтверждение пароля',secret:true,okText:'Зашифровать'});
 if(p1!==p2){toast('Пароли не совпадают','err');return;}
 let expRec=C.DB.rec;
 const lb=(API.APP_CFG&&API.APP_CFG.pinHash&&API.APP_CFG.lockedBases)||[];
 if(lb.length){
  const incLocked=await root.V64PRO.UIDialog.confirm('В базе есть закрытые ПИН-кодом разделы ('+lb.length+'). Включить их в зашифрованный бэкап?\n\nНажми «Исключить закрытые», чтобы не выгружать закрытые базы.',{title:'🔐 Закрытые базы при экспорте',okText:'Включить всё',cancelText:'Исключить закрытые'});
  if(!incLocked){
   expRec={};
   Object.entries(C.DB.rec).forEach(([id,r])=>{if(!r||r.b<=0||!lb.includes(r.b)||(API.st&&API.st.pinUnlocked&&API.st.pinUnlocked['b_'+r.b]))expRec[id]=r;});
  }
 }
 try{
  const mediaRegistry=(root.MEDIA_LIB&&root.MEDIA_LIB.exportRegistryCompact)?await root.MEDIA_LIB.exportRegistryCompact():[];
  const planPhotos=(API.exportPlanPhotos)?await API.exportPlanPhotos():{};
  const plain=JSON.stringify({version:'6.7.3',exportedAt:new Date().toISOString(),rec:expRec,del:C.DB.del,audit:AUDIT_LOG,mediaRegistry,planPhotos});
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const key=await deriveAesKey(p1,salt);
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(plain));
  const out=JSON.stringify({encrypted:true,alg:'AES-GCM-256',kdf:'PBKDF2-SHA256-120k',createdAt:new Date().toISOString(),salt:b64e(salt),iv:b64e(iv),data:b64e(cipher)},null,2);
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([out],{type:'application/json'}));
  a.download='LifeOS-encrypted-'+todayISO()+'.enc.json';a.click();
  toast('🔐 Зашифрованный бэкап (AES-256) скачан!','ok');
 }catch(err){toast('Ошибка шифрования: '+err.message,'err');}
}

async function decryptIfEncrypted(obj){
 if(!obj||!obj.encrypted)return obj;
 if(!window.crypto||!crypto.subtle)throw Error('WebCrypto недоступен для расшифровки');
 const pass=await root.V64PRO.UIDialog.prompt('Файл зашифрован алгоритмом AES-256-GCM. Введи пароль для расшифровки:',{title:'🔐 Расшифровка бэкапа',secret:true,okText:'Расшифровать'});
 if(!pass)throw Error('Отменено пользователем');
 try{
  const key=await deriveAesKey(pass,b64d(obj.salt));
  const plainBuf=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(obj.iv)},key,b64d(obj.data));
  return JSON.parse(new TextDecoder().decode(plainBuf));
 }catch(e){throw Error('Неверный пароль или повреждённый файл');}
}

function openImportPreviewModal(fileName,rawObj,API){
 const{esc,C,applyMeta,all,toast,save}=API;
 const impRec=rawObj.rec||{},impDel=rawObj.del||{};
 const entries=Object.entries(impRec);
 let userCnt=0,metaCnt=0,newCnt=0,updCnt=0,brokenInFile=0,chunkCnt=0;const verStr=String(rawObj.version||'не указана'),schVer=rawObj.schemaVersion||64;
 const basesSet=new Set();
 entries.forEach(([id,rec])=>{
  if(!rec||typeof rec!='object'||!rec.v){brokenInFile++;return;}
  if(Number(rec.b)===-9||String(id).startsWith('__chunk_')){chunkCnt++;return;}if(Number(rec.b)<0){metaCnt++;}
  else{userCnt++;basesSet.add(rec.b);}
  const cur=C.DB.rec[id];
  if(!cur)newCnt++;
  else if((rec.e||0)>(cur.e||0))updCnt++;
 });
 const m=$('#v6modal'),box=$('#v6modal_box');if(!m||!box)return;
 _prepV6Box(box);
 box.style.maxWidth='600px';
 box.innerHTML=`<div class="bm-head"><h2>🛡 Проверка резервной копии перед импортом</h2><button class="sm sec" data-v6close="1">✕</button></div>
 <div class="bm-body">
  <div class="bsec"><h4>Файл: ${esc(fileName)}</h4>
   <div class="${brokenInFile?'sub-err':'sub-ok'}">${brokenInFile?('⚠️ Найдено повреждённых объектов: '+brokenInFile):'✅ Структура файла целостная и корректная'}</div>
   <div style="font-size:13px;line-height:1.8;margin-top:8px">
    Версия файла: <b>${esc(verStr)}</b> · Схема: <b>v${esc(schVer)}</b>${chunkCnt?` · Чанков: <b>${chunkCnt}</b>`:''}<br>Записей в файле: <b>${userCnt}</b> (из ${basesSet.size} баз) · Настроек/оформления/схемы: <b>${metaCnt}</b><br>
    Новых записей: <b>+${newCnt}</b> · Обновлений: <b>${updCnt}</b> · Удалений: <b>${Object.keys(impDel).length}</b>${Array.isArray(rawObj.audit)?`<br>Записей журнала действий: <b>${rawObj.audit.length}</b>`:''}${Array.isArray(rawObj.mediaRegistry)&&rawObj.mediaRegistry.length?`<br>Записей реестра медиатеки: <b>${rawObj.mediaRegistry.length}</b>`:''}
   </div>
  </div>
  <div class="callout brown" style="font-size:12px">Перед импортом автоматически создастся точка отката — ты сможешь отменить импорт кнопкой <b>↩</b>.</div>
 </div>
 <div class="bm-foot">
  <button class="sm sec" data-v6close="1">Отмена</button>
  <div style="display:flex;gap:6px">
   <button class="sm danger" id="imp_replace">♻️ Заменить полностью</button>
   <button class="sm" id="imp_merge">🔀 Объединить (безопасно)</button>
  </div>
 </div>`;
 m.className='modal on';
 const runImport=async(replaceAll)=>{
  if(replaceAll&&!(await root.V64PRO.UIDialog.confirm('Точно заменить ВСЕ текущие данные файлом «'+fileName+'»?\nПеред заменой будет создана точка отката Undo.',{title:'♻️ Полная замена данных',okText:'Заменить',danger:true})))return;
  C.snap(replaceAll?'Полный импорт бэкапа':'Объединение с бэкапом',{full:replaceAll});
  const nowTs=Date.now();
  if(replaceAll){
   const prevIds=Object.keys(C.DB.rec||{});
   const prevDel={...(C.DB.del||{})};
   const impIds=new Set();
   entries.forEach(([id,rec])=>{if(rec&&typeof rec=='object'&&rec.v)impIds.add(id);});
   C.DB.rec={};C.DB.del=prevDel;
   if(C.clearRevs)C.clearRevs();
   prevIds.forEach(oldId=>{
    if(!impIds.has(oldId)){C.DB.del[oldId]=nowTs;C.DB.dirty[oldId]=1;if(C.touchRev)C.touchRev(oldId);}
   });
   if(API.resetLastSync)API.resetLastSync();
  }
  entries.forEach(([id,rec])=>{
   if(!rec||typeof rec!='object'||!rec.v)return;
   const cur=C.DB.rec[id];
   if(replaceAll){
    C.DB.rec[id]={...rec,e:Math.max(Number(rec.e)||0,nowTs)};
    delete C.DB.del[id];
    C.DB.dirty[id]=1;if(C.touchRev)C.touchRev(id);
   }else if(!cur||(rec.e||0)>=(cur.e||0)){
    if(C.touchTx)C.touchTx(id);
    C.DB.rec[id]=rec;delete C.DB.del[id];C.DB.dirty[id]=1;if(C.touchRev)C.touchRev(id);
   }
  });
  Object.entries(impDel).forEach(([id,ts])=>{
   const delTs=replaceAll?Math.max(Number(ts)||0,nowTs):ts;
   if(replaceAll||!C.DB.rec[id]||ts>(C.DB.rec[id].e||0)){if(!replaceAll&&C.touchTx)C.touchTx(id);delete C.DB.rec[id];C.DB.del[id]=delTs;C.DB.dirty[id]=1;if(C.touchRev)C.touchRev(id);}
  });
  if(Array.isArray(rawObj.audit)&&rawObj.audit.length){
   const seen=new Set(AUDIT_LOG.map(x=>x.id));
   rawObj.audit.forEach(a=>{if(a&&a.id&&!seen.has(a.id))AUDIT_LOG.push(a);});
   AUDIT_LOG.sort((a,b)=>b.ts-a.ts);if(AUDIT_LOG.length>250)AUDIT_LOG.length=250;
   if(_auditPersistFn)_auditPersistFn(AUDIT_LOG);
  }
  let mCnt=0;
  if(Array.isArray(rawObj.mediaRegistry)&&rawObj.mediaRegistry.length&&root.MEDIA_LIB&&root.MEDIA_LIB.importRegistryMerge){
   try{mCnt=await root.MEDIA_LIB.importRegistryMerge(rawObj.mediaRegistry);}catch(e){}
  }
  if(rawObj.planPhotos&&API.importPlanPhotos){try{await API.importPlanPhotos(rawObj.planPhotos);}catch(e){}}
  if(API.reconcileMediaMeta){try{await API.reconcileMediaMeta();}catch(e){}}
  m.className='modal';applyMeta();all();save();
  toast('✅ Импортировано записей: '+userCnt+' · настроек: '+metaCnt+(mCnt?' · медиареестр: '+mCnt:''),'ok');
 };
 box.onclick=e=>{
  if(e.target.closest('[data-v6close]')){m.className='modal';return;}
  if(e.target.id=='imp_merge')runImport(false);
  if(e.target.id=='imp_replace')runImport(true);
 };
}

// -------------------------------------------------------------------------
// 6. REVIEW AUTO-INSIGHTS (АВТО-ВЫВОДЫ: ПЛАН/ФАКТ, ПЕРЕНОСЫ, СРАВНЕНИЕ ПЕРИОДОВ)
// -------------------------------------------------------------------------
function calcReviewInsights(C,titleFn){
 const now=new Date();now.setHours(0,0,0,0);
 const msDay=864e5,t0=now.getTime();
 const inWin=(d,fromAgo,toAgo)=>{
  if(!(d instanceof Date))return false;
  const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();
  const diff=Math.round((t0-x)/msDay);
  return diff>=fromAgo&&diff<=toAgo;
 };
 const t1=C.list(1),t3=C.list(3),t4=C.list(4),t11=C.list(11);
 const doneCur=t1.filter(r=>r.v['Статус']=='Завершено'&&inWin(C.get(r,'Завершено')||C.get(r,'Дата'),0,6)).length;
 const donePrev=t1.filter(r=>r.v['Статус']=='Завершено'&&inWin(C.get(r,'Завершено')||C.get(r,'Дата'),7,13)).length;
 const avgOf=(arr,prop)=>{const vs=arr.map(r=>Number(C.get(r,prop))).filter(x=>!isNaN(x)&&x>0);return vs.length?Math.round(vs.reduce((a,b)=>a+b,0)/vs.length):0;};
 const tonCur=avgOf(t3.filter(r=>inWin(C.get(r,'Дата'),0,6)),'Тонус дня, %');
 const tonPrev=avgOf(t3.filter(r=>inWin(C.get(r,'Дата'),7,13)),'Тонус дня, %');
 const ibaCur=avgOf(t4.filter(r=>inWin(C.get(r,'Дата'),0,6)),'Духовный индекс, %');
 const ibaPrev=avgOf(t4.filter(r=>inWin(C.get(r,'Дата'),7,13)),'Духовный индекс, %');
 const expCur=Math.round(t11.filter(r=>inWin(C.get(r,'Дата'),0,6)).reduce((s,r)=>s+(Number(C.get(r,'Расход (число)'))||0),0));
 const expPrev=Math.round(t11.filter(r=>inWin(C.get(r,'Дата'),7,13)).reduce((s,r)=>s+(Number(C.get(r,'Расход (число)'))||0),0));

 // Plan vs Fact time estimation accuracy
 const timed=t1.filter(r=>r.v['Статус']=='Завершено'&&Number(r.v['Оценка (мин)'])>0&&Number(r.v['Факт, мин'])>0);
 let estPlan=0,estFact=0;
 timed.forEach(r=>{estPlan+=Number(r.v['Оценка (мин)']);estFact+=Number(r.v['Факт, мин']);});
 const estPct=estPlan>0?Math.round((estFact-estPlan)/estPlan*100):null;

 // Chronically postponed / stuck tasks
 const stuck=t1.filter(r=>{
  if(['Завершено','Отменено'].includes(r.v['Статус']))return false;
  const d=C.get(r,'Дата');
  const overdue=d instanceof Date&&Math.round((t0-new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime())/msDay)>=3;
  return !!r.v['Переносилась']||overdue;
 }).slice(0,8);

 const waiting=t1.filter(r=>r.v['Статус']=='Ожидание');

 // Auto-generated reflection questions
 const qs=[];
 if(expPrev>0&&expCur>expPrev*1.2)qs.push(`💸 Расходы выросли на ${Math.round((expCur-expPrev)/expPrev*100)}% к прошлой неделе — это разовая крупная трата или утечка бюджета?`);
 if(tonPrev>0&&tonCur>0&&tonCur<tonPrev-10)qs.push(`🌿 Средний тонус снизился (${tonCur}% против ${tonPrev}%) — что забрало ресурс: сон, нагрузка или пропуск ритуалов?`);
 if(stuck.length>=3)qs.push(`🔁 Накопилось ${stuck.length} переносимых/зависших задач — какие из них пора разбить на 5-минутный шаг или честно отменить?`);
 if(estPct!=null&&estPct>20)qs.push(`⏱ Задачи в среднем занимают на ${estPct}% больше времени, чем планируется — стоит закладывать запас в расписании.`);
 if(waiting.length>0)qs.push(`⏳ В статусе «Ожидание» сейчас ${waiting.length} задач — кому нужно мягко напомнить о себе?`);
 if(!qs.length)qs.push('✨ Показатели ровные! Что из этой недели стоит закрепить как постоянную привычку на следующий период?');

 return{doneCur,donePrev,tonCur,tonPrev,ibaCur,ibaPrev,expCur,expPrev,timedCount:timed.length,estPlan,estFact,estPct,stuck,waiting,qs};
}

function renderReviewInsights(C,H){
 const{esc,title}=H;
 const d=calcReviewInsights(C,title);
 const delta=(a,b,unit,inv)=>{
  if(!b)return`<small class="cnt">пред. нед.: ${b}${unit}</small>`;
  const df=a-b,good=inv?(df<=0):(df>=0);
  return`<small style="color:${df===0?'var(--soft)':good?'#345638':'#9a4335'}">${df>0?'+':''}${df}${unit} к пред. нед.</small>`;
 };
 return`<div class="wid-box">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
   <b>🧠 Авто-выводы периода (7 дней vs прошлые 7 дней)</b>
   <span class="cnt">План/факт времени · Зависшие задачи · Вопросы для пересмотра</span>
  </div>
  <div class="kpi-grid" style="margin-bottom:10px">
   <div class="kpi-card"><div class="kpi-v">${d.doneCur}</div><div class="kpi-l">Закрыто задач · ${delta(d.doneCur,d.donePrev,'',false)}</div></div>
   <div class="kpi-card"><div class="kpi-v">${d.tonCur}%</div><div class="kpi-l">Ср. тонус · ${delta(d.tonCur,d.tonPrev,'%',false)}</div></div>
   <div class="kpi-card"><div class="kpi-v">${d.ibaCur}%</div><div class="kpi-l">Ср. ибадат · ${delta(d.ibaCur,d.ibaPrev,'%',false)}</div></div>
   <div class="kpi-card"><div class="kpi-v">${d.expCur.toLocaleString('ru-RU')} ₽</div><div class="kpi-l">Расходы · ${delta(d.expCur,d.expPrev,'₽',true)}</div></div>
  </div>
  <div class="grid2" style="margin-bottom:8px">
   <div class="bsec" style="margin:0"><h4>⏱ Точность оценки времени (${d.timedCount} задач)</h4>
    ${d.timedCount?`<div style="font-size:12.5px">План: <b>${d.estPlan} мин</b> · Факт: <b>${d.estFact} мин</b><br>Отклонение: <b style="color:${d.estPct>20?'#9a4335':'#345638'}">${d.estPct>0?'+':''}${d.estPct}%</b> ${d.estPct>15?'(оценки занижены — умножай план на '+(d.estFact/d.estPlan).toFixed(2)+')':'(точная оценка!)'}</div>`
     :'<div class="cnt">Заполняй «Оценка (мин)» и «Факт, мин» (или используй Помодоро 🍅), чтобы видеть точность планирования.</div>'}
   </div>
   <div class="bsec" style="margin:0"><h4>🔁 Зависшие / переносимые (${d.stuck.length})</h4>
    ${d.stuck.length?d.stuck.slice(0,5).map(r=>`<div class="gr" style="cursor:pointer" data-r="${r.id}"><span>${esc(title(r))}</span><span class="chip yellow">${r.v['Переносилась']?'переносилась':'просроч.'}</span></div>`).join('')
     :'<div class="cnt">✅ Хронически переносимых задач нет!</div>'}
   </div>
  </div>
  <div class="callout brown" style="margin:0;font-size:12.5px"><b>💡 Вопросы к пересмотру:</b><ul style="margin:5px 0 0 18px;padding:0">${d.qs.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
 </div>`;
}

// -------------------------------------------------------------------------
// 7. MOBILE 1-TAP QUICK ACTION SHEET (СТАТУС / ДАТА / ГОТОВО БЕЗ DBLCLICK/DND)
// -------------------------------------------------------------------------
function openQuickActionSheet(recId,API){
 const{esc,C,title,all,toast,save,openRec}=API;
 const r=C.DB.rec[recId];if(!r)return;
 const b=C.base(r.b);if(!b)return;
 if(b.locked){toast('🔒 База заблокирована','err');return;}
 const stP=C.props(r.b).find(p=>p.type=='status'||p.name=='Статус');
 const stOpts=stP?(stP.type=='status'?Object.values((stP.opts&&stP.opts.status)||{}).flat().map(x=>x[0]):(stP.opts||[]).map(x=>x.name)):[];
 const dP=C.props(r.b).find(p=>p.type=='date');
 const t0=todayISO();
 const addD=(days)=>{const p=t0.split('-').map(Number),d=new Date(p[0],p[1]-1,p[2]+days);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());};
 const m=$('#v6modal'),box=$('#v6modal_box');if(!m||!box)return;
 _prepV6Box(box);box.style.maxWidth='460px';
 box.innerHTML=`<div class="bm-head"><h2>⚡ ${esc(title(r).slice(0,36))}</h2><button class="sm sec" data-v6close="1">✕</button></div>
 <div class="bm-body">
  ${stP?`<div class="bsec"><h4>Статус (${esc(stP.name)})</h4><div style="display:flex;gap:5px;flex-wrap:wrap">${stOpts.map(o=>`<button class="sm ${r.v[stP.name]==o?'':'sec'}" data-qa-st="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`:''}
  ${dP?`<div class="bsec"><h4>Дата (${esc(dP.name)})</h4>
   <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:7px">
    <button class="sm sec" data-qa-dt="${t0}">Сегодня</button>
    <button class="sm sec" data-qa-dt="${addD(1)}">Завтра</button>
    <button class="sm sec" data-qa-dt="${addD(7)}">+Неделя</button>
    <button class="sm sec" data-qa-dt="">Без даты</button>
   </div>
   <input type="date" id="qa_custom_dt" value="${esc((r.v[dP.name]&&r.v[dP.name].s||'').slice(0,10))}" style="padding:5px 8px;border:1px solid var(--line-d);border-radius:7px;background:var(--input-bg);color:var(--ink)">
  </div>`:''}
  ${r.b==1?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
   <button class="sm ${r.v['Приоритет / Фокус']=='🔥 Главный фокус дня (MIT)'?'':'sec'}" id="qa_mit">🔥 Главный фокус (MIT)</button>
   <button class="sm sec" id="qa_done">✅ Отметить готовой</button>
  </div>`:''}
 </div>
 <div class="bm-foot">
  <button class="sm danger" id="qa_trash">🗑 В корзину</button>
  <button class="sm" id="qa_open">📝 Открыть карточку</button>
 </div>`;
 m.className='modal on';
 const dtEl=$('#qa_custom_dt');
 if(dtEl&&dP)dtEl.onchange=()=>{C.setv(r,dP.name,dtEl.value?{s:dtEl.value,e:null}:null);m.className='modal';all();save();toast('📅 Дата обновлена','ok');};
 box.onclick=e=>{
  if(e.target.closest('[data-v6close]')){m.className='modal';return;}
  const sb=e.target.closest('[data-qa-st]');
  if(sb&&stP){C.setv(r,stP.name,sb.dataset.qaSt);if(sb.dataset.qaSt=='Завершено'&&C.pdef(r.b,'Завершено'))C.setv(r,'Завершено',{s:nowISO(),e:null},{noSnap:true});m.className='modal';all();save();toast('Статус: '+sb.dataset.qaSt,'ok');return;}
  const db=e.target.closest('[data-qa-dt]');
  if(db&&dP){const v=db.dataset.qaDt;C.setv(r,dP.name,v?{s:v,e:null}:null);if(r.b==1&&v&&v>t0)C.setv(r,'Переносилась',true,{noSnap:true});m.className='modal';all();save();toast(v?('📅 Перенесено на '+v):'Дата убрана','ok');return;}
  if(e.target.id=='qa_mit'){const isM=r.v['Приоритет / Фокус']=='🔥 Главный фокус дня (MIT)';C.setv(r,'Приоритет / Фокус',isM?'Обычный':'🔥 Главный фокус дня (MIT)');m.className='modal';all();save();return;}
  if(e.target.id=='qa_done'){C.setv(r,'Статус','Завершено');C.setv(r,'Завершено',{s:nowISO(),e:null},{noSnap:true});m.className='modal';all();save();toast('✅ Задача закрыта','ok');return;}
  if(e.target.id=='qa_trash'){C.trash(r.id);m.className='modal';all();save();toast('🗑 В корзине','ok');return;}
  if(e.target.id=='qa_open'){m.className='modal';openRec(r.id);return;}
 };
}

// -------------------------------------------------------------------------
// 8. 🎨 APPEARANCE STUDIO (ВНЕШНИЙ ВИД С ПРЕДПРОСМОТРОМ, ПРОФИЛЯМИ MAC/IPHONE И ПРЕСЕТАМИ)
// -------------------------------------------------------------------------
const DEFAULT_UI_STYLE={
 themeMode:'light', // light | dark | system
 density:'normal',  // compact | normal | relaxed
 radius:10,         // px (0..20)
 shadow:'soft',     // none | soft | elevated
 borderW:1,         // 0 | 1 | 2
 pageMaxW:'100%',   // 860px | 1120px | 1360px | 100%
 pagePad:'normal',  // compact | normal | wide
 sideW:266,         // 220..320
 iconStyle:'emoji', // emoji | minimal
 fontWeight:600,    // 400 | 600 | 700
 navShow:{favs:true,search:true,sync:true,tools:true},
 statusColors:{greenBg:'#dce8d7',greenT:'#345638',blueBg:'#d8e4ef',blueT:'#2d4a63',yellowBg:'#f2e7bd',yellowT:'#67511b'}
};

function isMobileDevice(){return window.innerWidth<=900;}
function getEffectiveUI(APP_CFG){
 const base=clone(DEFAULT_UI_STYLE);
 const shared=APP_CFG.ui||{};
 const devKey=isMobileDevice()?'mobile':'desktop';
 const dev=(APP_CFG.deviceUI&&APP_CFG.deviceUI[devKey])||{};
 return{
  ...base,...shared,...dev,
  navShow:{...base.navShow,...(shared.navShow||{}),...(dev.navShow||{})},
  statusColors:{...base.statusColors,...(shared.statusColors||{}),...(dev.statusColors||{})}
 };
}

function applyAppearance(APP_CFG,THEMES){
 const ui=getEffectiveUI(APP_CFG);
 const sysDark=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;
 const effDark=ui.themeMode=='dark'||(ui.themeMode=='system'&&sysDark)||(ui.themeMode!='light'&&APP_CFG.darkMode);
 const baseT=effDark?THEMES.dark:THEMES.oatmilk;
 const custT=effDark?(APP_CFG.darkTheme||{}):(APP_CFG.theme||{});
 const t={...baseT,...custT};
 const rs=document.documentElement.style;
 rs.setProperty('--bg',t.bg);rs.setProperty('--side',t.side);rs.setProperty('--card',t.card);
 rs.setProperty('--brown-bg',t.brownBg);rs.setProperty('--brown',t.brown);rs.setProperty('--brown-d',t.brownD||t.brown);
 rs.setProperty('--ink',t.ink);rs.setProperty('--muted',t.muted);
 rs.setProperty('--input-bg',t.inputBg||t.card);rs.setProperty('--hover-bg',t.hoverBg||t.side);
 rs.setProperty('--th-bg',t.thBg||t.side);rs.setProperty('--grp-bg',t.grpBg||t.brownBg);
 rs.setProperty('--line',t.line||'#e2d6c3');rs.setProperty('--line-d',t.lineD||'#d3c3ac');
 // Status colors
 const sc=ui.statusColors||DEFAULT_UI_STYLE.statusColors;
 rs.setProperty('--green-bg',sc.greenBg);rs.setProperty('--green-t',sc.greenT);
 rs.setProperty('--blue-bg',sc.blueBg);rs.setProperty('--blue-t',sc.blueT);
 rs.setProperty('--yellow-bg',sc.yellowBg);rs.setProperty('--yellow-t',sc.yellowT);
 // Typography, Radius, Shadow, Border, Layout
 rs.setProperty('--font',APP_CFG.font||'Georgia,"Times New Roman",serif');
 rs.setProperty('--fs',ui.fs||APP_CFG.fs||'14px');
 rs.setProperty('--hw',String(ui.fontWeight||600));
 rs.setProperty('--rad',(Number(ui.radius!=null?ui.radius:10))+'px');
 rs.setProperty('--bw',(Number(ui.borderW!=null?ui.borderW:1))+'px');
 rs.setProperty('--cshad',ui.shadow=='none'?'none':ui.shadow=='elevated'?'0 8px 26px rgba(38,28,20,.13)':'0 2px 10px rgba(38,28,20,.05)');
 rs.setProperty('--side-w',(Number(ui.sideW)||266)+'px');
 rs.setProperty('--page-maxw',ui.pageMaxW||'100%');
 rs.setProperty('--page-pad',ui.pagePad=='compact'?'12px 14px 60px':ui.pagePad=='wide'?'24px 40px 72px':'18px 26px 64px');
 document.body.classList.remove('dens-compact','dens-normal','dens-relaxed','ico-minimal');
 document.body.classList.add('dens-'+(ui.density||'normal'));
 if(ui.iconStyle=='minimal')document.body.classList.add('ico-minimal');
 document.body.classList.toggle('nav-hide-favs',ui.navShow&&ui.navShow.favs===false);
 document.body.classList.toggle('nav-hide-search',ui.navShow&&ui.navShow.search===false);
 document.body.classList.toggle('nav-hide-sync',ui.navShow&&ui.navShow.sync===false);
 document.body.classList.toggle('nav-hide-tools',ui.navShow&&ui.navShow.tools===false);
}

function openAppearanceStudio(API){
 const{esc,THEMES,APP_CFG,PAGES,saveAppMeta,savePageMeta,applyTheme,all,toast,save}=API;
 const beforeApp=clone(APP_CFG);
 const p0=PAGES.find(p=>p.id=='P0');
 const beforeP0Blocks=p0?clone(p0.blocks||[]):[];
 let scope='shared'; // shared | desktop | mobile
 let subtab='theme'; // theme | typo | layout | home | presets

 const getTarget=()=>{
  if(scope=='shared'){APP_CFG.ui=APP_CFG.ui||clone(DEFAULT_UI_STYLE);return APP_CFG.ui;}
  APP_CFG.deviceUI=APP_CFG.deviceUI||{};
  APP_CFG.deviceUI[scope]=APP_CFG.deviceUI[scope]||{};
  return APP_CFG.deviceUI[scope];
 };
 const readVal=(k)=>{
  const tgt=getTarget();
  if(k in tgt)return tgt[k];
  if(APP_CFG.ui&&k in APP_CFG.ui)return APP_CFG.ui[k];
  return DEFAULT_UI_STYLE[k];
 };
 const liveUpdate=()=>{applyTheme();API.side();API.refreshMain();};

 function draw(){
  const ov=$('#ap-studio');if(!ov)return;
  const eff=getEffectiveUI(APP_CFG);
  const tMode=readVal('themeMode')||'light';
  const curColors=tMode=='dark'?{...THEMES.dark,...(APP_CFG.darkTheme||{})}:{...THEMES.oatmilk,...(APP_CFG.theme||{})};
  const sc={...DEFAULT_UI_STYLE.statusColors,...((getTarget().statusColors)||eff.statusColors)};
  const ns={...DEFAULT_UI_STYLE.navShow,...((getTarget().navShow)||eff.navShow)};
  const presets=Array.isArray(APP_CFG.stylePresets)?APP_CFG.stylePresets:[];

  let body='';
  if(subtab=='theme'){
   const palList=Object.entries(THEMES).filter(([,tv])=>tMode=='dark'?!!tv.dark:(tMode=='light'?!tv.dark:true));
   body=`<div class="bsec"><h4>Режим темы</h4>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${[['light','☀️ Светлые (28)'],['dark','🌙 Тёмные (8)'],['system','🖥 Все (36)']].map(([k,l])=>`<button class="sm ${tMode==k?'':'sec'}" data-as-tmode="${k}">${l}</button>`).join('')}</div>
   </div>
   <div class="bsec"><h4>Готовые цветовые темы (${palList.length}) — просто нажми</h4>
    <div class="theme-grid" style="grid-template-columns:1fr 1fr;gap:6px;max-height:330px;overflow-y:auto;padding-right:2px">${palList.map(([tk,tv])=>`<div class="theme-card" style="padding:7px 8px" data-as-pal="${tk}"><span class="theme-sw" style="width:26px;height:26px;background:linear-gradient(135deg,${tv.bg} 34%,${tv.side} 34%,${tv.side} 64%,${tv.brown} 64%)"></span><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><b>${tv.label}</b></span></div>`).join('')}</div>
   </div>
   <details class="tg" style="margin-bottom:10px"><summary>🎛 Тонкая настройка вручную (пипетка)</summary>
    <div class="tgb">
     <div class="grid2" style="margin-bottom:8px">
      <div class="color-row"><input type="color" data-as-col="bg" value="${curColors.bg}">Фон страницы</div>
      <div class="color-row"><input type="color" data-as-col="side" value="${curColors.side}">Боковое меню</div>
      <div class="color-row"><input type="color" data-as-col="card" value="${curColors.card}">Карточки</div>
      <div class="color-row"><input type="color" data-as-col="brown" value="${curColors.brown}">Акцент / кнопки</div>
      <div class="color-row"><input type="color" data-as-col="ink" value="${curColors.ink}">Основной текст</div>
      <div class="color-row"><input type="color" data-as-col="muted" value="${curColors.muted}">Подписи</div>
     </div>
     <div class="grid3">
      <div class="color-row"><input type="color" data-as-sc="greenBg" value="${sc.greenBg}">Готово</div>
      <div class="color-row"><input type="color" data-as-sc="blueBg" value="${sc.blueBg}">В работе</div>
      <div class="color-row"><input type="color" data-as-sc="yellowBg" value="${sc.yellowBg}">Ожидание</div>
     </div>
    </div>
   </details>
   <div class="bsec"><h4>Фон (обои) и стекло</h4>
    <div class="file-row" style="margin-bottom:6px"><input id="as_bgimg" value="${esc(APP_CFG.bgImage||'')}" placeholder="URL картинки или загрузить 📤"><button class="sm sec" data-upfile="appbg|1">📤</button><button class="sm sec" id="as_bgclr">✕</button></div>
    <label class="mc"><input type="checkbox" class="icb" id="as_glass" ${APP_CFG.glassCards!==false?'checked':''}> 🧊 Матовое стекло на карточках</label>
    <div class="grid2" style="margin-top:6px">
     <div class="f"><label>Вуаль (${Math.round((APP_CFG.bgOpacity??0.8)*100)}%)</label><input type="range" min="15" max="96" id="as_bgop" value="${Math.round((APP_CFG.bgOpacity??0.8)*100)}"></div>
     <div class="f"><label>Размытие (${Number(APP_CFG.bgBlur)||0}px)</label><input type="range" min="0" max="16" id="as_bgblur" value="${Number(APP_CFG.bgBlur)||0}"></div>
    </div>
   </div>`;
  }else if(subtab=='typo'){
   body=`<div class="bsec"><h4>Шрифт и начертание</h4>
    <div class="f"><label>Семейство шрифта (10 вариантов)</label><select id="as_font">
     <option value='Georgia,"Times New Roman",serif' ${(APP_CFG.font||'').includes('Georgia')?'selected':''}>Georgia (Тёплый журнальный Serif)</option>
     <option value='-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,sans-serif' ${(APP_CFG.font||'').includes('Roboto')?'selected':''}>SF Pro / Apple Sans (Чистый современный)</option>
     <option value='Avenir,"Avenir Next","Helvetica Neue",sans-serif' ${(APP_CFG.font||'').includes('Avenir')?'selected':''}>Avenir Next (Элегантный геометричный)</option>
     <option value='ui-rounded,"SF Pro Rounded","Hiragino Maru Gothic ProN",sans-serif' ${(APP_CFG.font||'').includes('rounded')?'selected':''}>SF Rounded (Мягкий округлый)</option>
     <option value='"Palatino Linotype","Book Antiqua",Palatino,serif' ${(APP_CFG.font||'').includes('Palatino')?'selected':''}>Palatino (Книжная классика)</option>
     <option value='Baskerville,"Baskerville Old Face",Georgia,serif' ${(APP_CFG.font||'').includes('Baskerville')?'selected':''}>Baskerville (Изысканный Serif)</option>
     <option value='Charter,"Bitstream Charter",Georgia,serif' ${(APP_CFG.font||'').includes('Charter')?'selected':''}>Charter (Комфортный для чтения)</option>
     <option value='"Trebuchet MS","Gill Sans",sans-serif' ${(APP_CFG.font||'').includes('Trebuchet')?'selected':''}>Trebuchet / Gill Sans (Лёгкий)</option>
     <option value='Verdana,Geneva,sans-serif' ${(APP_CFG.font||'').includes('Verdana')?'selected':''}>Verdana (Широкий чёткий)</option>
     <option value='ui-monospace,SFMono-Regular,Menlo,monospace' ${(APP_CFG.font||'').includes('monospace')?'selected':''}>SF Mono (Технический)</option>
    </select></div>
    <div class="grid2">
     <div class="f"><label>Размер текста (${readVal('fs')||APP_CFG.fs||'14px'})</label><select id="as_fs">${['12px','13px','14px','15px','16px','17px'].map(x=>`<option ${(readVal('fs')||APP_CFG.fs||'14px')==x?'selected':''}>${x}</option>`).join('')}</select></div>
     <div class="f"><label>Начертание заголовков</label><select id="as_fw"><option value="400" ${readVal('fontWeight')==400?'selected':''}>Тонкое (400)</option><option value="600" ${readVal('fontWeight')==600?'selected':''}>Среднее (600)</option><option value="700" ${readVal('fontWeight')==700?'selected':''}>Жирное (700)</option></select></div>
    </div>
   </div>
   <div class="bsec"><h4>Плотность и карточки</h4>
    <div class="f"><label>Плотность интерфейса</label><div style="display:flex;gap:6px">${[['compact','Компактная'],['normal','Стандартная'],['relaxed','Свободная']].map(([k,l])=>`<button class="sm ${readVal('density')==k?'':'sec'}" data-as-dens="${k}">${l}</button>`).join('')}</div></div>
    <div class="grid3">
     <div class="f"><label>Скругление (${readVal('radius')}px)</label><input type="range" min="0" max="20" id="as_rad" value="${readVal('radius')}"></div>
     <div class="f"><label>Тени</label><select id="as_shad"><option value="none" ${readVal('shadow')=='none'?'selected':''}>Без теней</option><option value="soft" ${readVal('shadow')=='soft'?'selected':''}>Мягкие</option><option value="elevated" ${readVal('shadow')=='elevated'?'selected':''}>Объёмные</option></select></div>
     <div class="f"><label>Границы</label><select id="as_bw"><option value="0" ${readVal('borderW')==0?'selected':''}>Нет (0px)</option><option value="1" ${readVal('borderW')==1?'selected':''}>Тонкие (1px)</option><option value="2" ${readVal('borderW')==2?'selected':''}>Чёткие (2px)</option></select></div>
    </div>
   </div>
   <div class="bsec"><h4>Иконки</h4>
    <div style="display:flex;gap:6px">${[['emoji','🥥 Эмодзи'],['minimal','◦ Сдержанные (минимализм)']].map(([k,l])=>`<button class="sm ${readVal('iconStyle')==k?'':'sec'}" data-as-ico="${k}">${l}</button>`).join('')}</div>
   </div>`;
  }else if(subtab=='layout'){
   body=`<div class="bsec"><h4>Страницы и ширина контента</h4>
    <div class="grid2">
     <div class="f"><label>Ширина страницы</label><select id="as_maxw">${[['860px','Узкая (860px · чтение)'],['1120px','Средняя (1120px)'],['1360px','Широкая (1360px)'],['100%','На весь экран (100%)']].map(([k,l])=>`<option value="${k}" ${readVal('pageMaxW')==k?'selected':''}>${l}</option>`).join('')}</select></div>
     <div class="f"><label>Внешние отступы</label><select id="as_pad"><option value="compact" ${readVal('pagePad')=='compact'?'selected':''}>Компактные</option><option value="normal" ${readVal('pagePad')=='normal'?'selected':''}>Стандартные</option><option value="wide" ${readVal('pagePad')=='wide'?'selected':''}>Свободные</option></select></div>
    </div>
   </div>
   <div class="bsec"><h4>Навигация и боковое меню</h4>
    <div class="f"><label>Ширина левого меню (${readVal('sideW')}px)</label><input type="range" min="210" max="330" id="as_sidew" value="${readVal('sideW')}"></div>
    <div style="display:flex;flex-direction:column;gap:5px;margin-top:6px">
     <label class="mc"><input type="checkbox" class="icb" data-as-nav="favs" ${ns.favs!==false?'checked':''}> Показывать «⭐ Избранное»</label>
     <label class="mc"><input type="checkbox" class="icb" data-as-nav="search" ${ns.search!==false?'checked':''}> Показывать кнопку поиска Cmd+K</label>
     <label class="mc"><input type="checkbox" class="icb" data-as-nav="tools" ${ns.tools!==false?'checked':''}> Показывать панель инструментов в меню</label>
     <label class="mc"><input type="checkbox" class="icb" data-as-nav="sync" ${ns.sync!==false?'checked':''}> Показывать статус синхронизации</label>
    </div>
   </div>`;
  }else if(subtab=='home'){
   const blks=p0?(p0.blocks||[]):[];
   body=`<div class="bsec"><h4>Панель управления · Главная (P0)</h4>
    <div class="cnt" style="margin-bottom:8px">Включай, скрывай и меняй порядок блоков на Главной — данные в базах не затрагиваются.</div>
    ${blks.map((bk,i)=>`<div class="base-item">
     <label class="mc" style="margin:0"><input type="checkbox" class="icb" data-as-p0vis="${i}" ${bk.hidden?'':'checked'}> <span>${esc(bk.title||bk.kind||bk.type)}</span></label>
     <span class="mini-acts"><button class="mini-btn" data-as-p0mv="${i}|-1" ${i==0?'disabled':''}>↑</button><button class="mini-btn" data-as-p0mv="${i}|1" ${i==blks.length-1?'disabled':''}>↓</button></span>
    </div>`).join('')}
   </div>`;
  }else if(subtab=='presets'){
   body=`<div class="bsec"><h4><span>Мои пресеты оформления (${presets.length})</span><button class="sm" id="as_save_pr">+ Сохранить текущий</button></h4>
    ${presets.length?presets.map((pr,i)=>`<div class="base-item">
     <span><b>🎨 ${esc(pr.name)}</b> <small class="cnt">(${esc(pr.ui&&pr.ui.themeMode||'light')})</small></span>
     <span class="mini-acts"><button class="mini-btn pri" data-as-loadpr="${i}">Применить</button><button class="mini-btn del" data-as-delpr="${i}">🗑</button></span>
    </div>`).join(''):'<div class="cnt">Пресеты пока не сохранены — настрой стиль и сохрани под своим именем (например, «Утренний светлый», «Ночной фокус»).</div>'}
   </div>
   <div class="bsec"><h4>Сброс оформления</h4>
    <button class="sm danger" id="as_reset_def">↺ Вернуть оформление по умолчанию</button>
    <div class="cnt" style="margin-top:6px">Сбрасывает только цвета, шрифты, плотность и профили устройств. Все записи, связи и формулы остаются нетронутыми.</div>
   </div>`;
  }

  ov.innerHTML=`<div class="as-head">
   <div><b>🎨 Внешний вид</b><small class="cnt" style="display:block">Режим предпросмотра — изменения вступят в силу после «Применить»</small></div>
   <button class="sm sec" id="as_cancel">✕</button>
  </div>
  <div class="as-scope">
   <span>Профиль:</span>
   ${[['shared','🌐 Общий'],['desktop','💻 Mac'],['mobile','📱 iPhone']].map(([k,l])=>`<button class="mini-btn ${scope==k?'pri':''}" data-as-scope="${k}">${l}</button>`).join('')}
  </div>
  <div class="bm-tabs" style="padding:6px 12px 0">
   ${[['theme','Цвета'],['typo','Шрифт/Карточки'],['layout','Макет/Меню'],['home','Главная'],['presets','Пресеты']].map(([k,l])=>`<button class="tab ${subtab==k?'on':''}" data-as-tab="${k}">${l}</button>`).join('')}
  </div>
  <div class="bm-body" style="padding:12px 14px">${body}</div>
  <div class="bm-foot" style="padding:10px 14px">
   <button class="sm sec" id="as_cancel2">↩ Отменить</button>
   <button class="sm" id="as_apply">✅ Применить и сохранить</button>
  </div>`;
  ov.className='on';

  ov.oninput=e=>{
   const t=e.target,tgt=getTarget();
   if(t.dataset.asCol){
    const k=t.dataset.asCol;
    if((readVal('themeMode')||'light')=='dark'){APP_CFG.darkTheme=APP_CFG.darkTheme||{};APP_CFG.darkTheme[k]=t.value;}
    else{APP_CFG.theme=APP_CFG.theme||{};APP_CFG.theme[k]=t.value;}
    liveUpdate();return;
   }
   if(t.dataset.asSc){tgt.statusColors={...(tgt.statusColors||{}),[t.dataset.asSc]:t.value};liveUpdate();return;}
   if(t.id=='as_bgop'){APP_CFG.bgOpacity=(+t.value||80)/100;liveUpdate();return;}
   if(t.id=='as_bgblur'){APP_CFG.bgBlur=+t.value||0;liveUpdate();return;}
   if(t.id=='as_rad'){tgt.radius=+t.value;liveUpdate();return;}
   if(t.id=='as_sidew'){tgt.sideW=+t.value;liveUpdate();return;}
  };
  ov.onchange=e=>{
   const t=e.target,tgt=getTarget();
   if(t.id=='as_font'){APP_CFG.font=t.value;liveUpdate();return;}
   if(t.id=='as_fs'){tgt.fs=t.value;if(scope=='shared')APP_CFG.fs=t.value;liveUpdate();return;}
   if(t.id=='as_fw'){tgt.fontWeight=+t.value;liveUpdate();return;}
   if(t.id=='as_shad'){tgt.shadow=t.value;liveUpdate();return;}
   if(t.id=='as_bw'){tgt.borderW=+t.value;liveUpdate();return;}
   if(t.id=='as_maxw'){tgt.pageMaxW=t.value;liveUpdate();return;}
   if(t.id=='as_pad'){tgt.pagePad=t.value;liveUpdate();return;}
   if(t.id=='as_glass'){APP_CFG.glassCards=t.checked;liveUpdate();return;}
   if(t.id=='as_bgimg'){APP_CFG.bgImage=t.value.trim();liveUpdate();return;}
   if(t.dataset.asNav){tgt.navShow={...(tgt.navShow||{}),[t.dataset.asNav]:t.checked};liveUpdate();return;}
   if(t.dataset.asP0vis!=null&&p0){p0.blocks[+t.dataset.asP0vis].hidden=!t.checked;liveUpdate();return;}
  };
  ov.onclick=e=>{
   const t=e.target,tgt=getTarget();
   const scBtn=t.closest('[data-as-scope]');if(scBtn){scope=scBtn.dataset.asScope;draw();return;}
   const tb=t.closest('[data-as-tab]');if(tb){subtab=tb.dataset.asTab;draw();return;}
   const tm=t.closest('[data-as-tmode]');if(tm){tgt.themeMode=tm.dataset.asTmode;if(scope=='shared')APP_CFG.darkMode=(tm.dataset.asTmode=='dark');liveUpdate();draw();return;}
   const pal=t.closest('[data-as-pal]');if(pal){
    const pk=pal.dataset.asPal,pv=THEMES[pk];if(!pv)return;
    if(pv.dark){tgt.themeMode='dark';APP_CFG.darkMode=true;APP_CFG.darkTheme=clone(pv);}
    else{tgt.themeMode='light';APP_CFG.darkMode=false;APP_CFG.theme=clone(pv);}
    liveUpdate();draw();return;
   }
   const dn=t.closest('[data-as-dens]');if(dn){tgt.density=dn.dataset.asDens;liveUpdate();draw();return;}
   const ic=t.closest('[data-as-ico]');if(ic){tgt.iconStyle=ic.dataset.asIco;liveUpdate();draw();return;}
   if(t.id=='as_bgclr'){APP_CFG.bgImage='';liveUpdate();draw();return;}
   const mv=t.closest('[data-as-p0mv]');
   if(mv&&p0){const[i,d]=mv.dataset.asP0mv.split('|').map(Number),j=i+d;if(j>=0&&j<p0.blocks.length){[p0.blocks[i],p0.blocks[j]]=[p0.blocks[j],p0.blocks[i]];liveUpdate();draw();}return;}
   if(t.id=='as_save_pr'){
    (async()=>{
     const nm=((await root.V64PRO.UIDialog.prompt('Введи название нового пресета оформления (например, «Утренний светлый»):',{title:'🎨 Сохранить пресет',okText:'Сохранить'}))||'').trim();if(!nm)return;
     APP_CFG.stylePresets=APP_CFG.stylePresets||[];
     APP_CFG.stylePresets.push({name:nm,theme:clone(APP_CFG.theme||{}),darkTheme:clone(APP_CFG.darkTheme||{}),font:APP_CFG.font,fs:APP_CFG.fs,bgImage:APP_CFG.bgImage,bgOpacity:APP_CFG.bgOpacity,bgBlur:APP_CFG.bgBlur,glassCards:APP_CFG.glassCards,ui:clone(getEffectiveUI(APP_CFG))});
     draw();toast('🎨 Пресет «'+nm+'» добавлен (нажми «Применить» для сохранения)','ok');
    })();return;
   }
   const lp=t.closest('[data-as-loadpr]');
   if(lp){
    const pr=(APP_CFG.stylePresets||[])[+lp.dataset.asLoadpr];if(!pr)return;
    APP_CFG.theme=clone(pr.theme||{});APP_CFG.darkTheme=clone(pr.darkTheme||{});
    APP_CFG.font=pr.font||APP_CFG.font;APP_CFG.fs=pr.fs||APP_CFG.fs;
    APP_CFG.bgImage=pr.bgImage||'';APP_CFG.bgOpacity=pr.bgOpacity!=null?pr.bgOpacity:0.8;APP_CFG.bgBlur=pr.bgBlur||0;APP_CFG.glassCards=pr.glassCards!==false;
    APP_CFG.ui=clone(pr.ui||DEFAULT_UI_STYLE);APP_CFG.darkMode=(APP_CFG.ui.themeMode=='dark');
    liveUpdate();draw();return;
   }
   const dp=t.closest('[data-as-delpr]');if(dp){APP_CFG.stylePresets.splice(+dp.dataset.asDelpr,1);draw();return;}
   if(t.id=='as_reset_def'){
    APP_CFG.theme=clone(THEMES.oatmilk);APP_CFG.darkTheme=clone(THEMES.dark);APP_CFG.darkMode=false;
    APP_CFG.font='Georgia,"Times New Roman",serif';APP_CFG.fs='14px';APP_CFG.bgImage='';APP_CFG.bgOpacity=0.8;APP_CFG.bgBlur=0;APP_CFG.glassCards=true;
    APP_CFG.ui=clone(DEFAULT_UI_STYLE);APP_CFG.deviceUI={};
    if(p0)(p0.blocks||[]).forEach(b=>delete b.hidden);
    liveUpdate();draw();toast('↺ Оформление сброшено (нажми «Применить» для фиксации)','ok');return;
   }
   if(t.id=='as_cancel'||t.id=='as_cancel2'){
    Object.keys(APP_CFG).forEach(k=>delete APP_CFG[k]);
    Object.assign(APP_CFG,clone(beforeApp));
    if(p0)p0.blocks=clone(beforeP0Blocks);
    ov.className='';liveUpdate();toast('Предпросмотр отменён','ok');return;
   }
   if(t.id=='as_apply'){
    saveAppMeta();if(p0)savePageMeta('P0');
    ov.className='';all();save();toast('✅ Оформление сохранено!','ok');return;
   }
  };
 }
 draw();
}

// Listen to OS dark/light switch when themeMode=='system'
if(window.matchMedia){
 try{window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(root._v64ReapplyTheme)root._v64ReapplyTheme();});}catch(e){}
}


function buildRelationDigest(C,recId,titleFn){
 const r=C.DB.rec[recId];if(!r||r.b<=0)return'';
 const out=[];
 propsLoop:
 for(const p of C.props(r.b)){
  if(p.type!=='relation')continue;
  const ids=Array.isArray(r.v[p.name])?r.v[p.name]:[];
  if(!ids.length)continue;
  const names=ids.map(id=>C.DB.rec[id]?titleFn(C.DB.rec[id]):id).slice(0,6);
  out.push(p.name+': '+names.join(', '));
  if(out.length>=8)break propsLoop;
 }
 return out.join(' | ');
}

root.V64MOD={
 sanitizeRecordV,recordPreEditSnap,
 setAuditPersister,loadAuditLog,getAuditLog,pushAudit,openAuditLogModal,
 openReconcileModal,scanDatabaseHealth,openDbDoctorModal,
 exportEncryptedBackup,decryptIfEncrypted,openImportPreviewModal,
 calcReviewInsights,renderReviewInsights,
 openQuickActionSheet,
 DEFAULT_UI_STYLE,getEffectiveUI,applyAppearance,openAppearanceStudio
};
})(typeof window!='undefined'?window:globalThis);

// =========================================================================
// LIFE OS v6.4 PRO · ACCESS CONTROL, SAVE/SYNC QUEUE, CONFLICTS, NOTIF CENTER,
// SMART PLANNER, SYSTEM HEALTH, ACCESSIBLE DIALOGS, FULL EMOJI STUDIO & MIGRATIONS
// =========================================================================
(function(root){
'use strict';

const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const pad=n=>String(n).padStart(2,'0');
const todayISO=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const clone=o=>JSON.parse(JSON.stringify(o));
function _prepV6Box(box,opts){opts=opts||{};if(!opts.keepCleanup&&root.V6PART2&&root.V6PART2.runV6Cleanup)root.V6PART2.runV6Cleanup();if(!box)return;box.onclick=null;box.oninput=null;box.onchange=null;box.onkeydown=null;}

// -------------------------------------------------------------------------
// 1. UNIFIED ACCESS CONTROL (5.1)
// -------------------------------------------------------------------------
const ACCESS={
 canAccessBase(bnum,APP_CFG,st){
  if(!APP_CFG||!APP_CFG.pinHash)return true;
  const lb=APP_CFG.lockedBases||[];
  if(!lb.includes(Number(bnum)))return true;
  return !!(st&&st.pinUnlocked&&st.pinUnlocked['b_'+bnum]);
 },
 canAccessPage(pid,APP_CFG,st){
  if(!APP_CFG||!APP_CFG.pinHash)return true;
  const lp=APP_CFG.lockedPages||[];
  if(!lp.includes(String(pid)))return true;
  return !!(st&&st.pinUnlocked&&st.pinUnlocked[pid]);
 },
 canAccessRecord(r,APP_CFG,st){
  if(!r||r.b<=0)return true;
  return this.canAccessBase(r.b,APP_CFG,st);
 }
};

// -------------------------------------------------------------------------
// 2. ACCESSIBLE UNIFIED DIALOGS (12: replaces browser confirm()/prompt())
// -------------------------------------------------------------------------
const UIDialog={
 _open(opts){
  return new Promise(resolve=>{
   const prevFocus=document.activeElement;
   let el=$('#uidlg');
   if(!el){
    el=document.createElement('div');
    el.id='uidlg';el.className='modal';
    el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
    document.body.appendChild(el);
   }
   const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
   const isPrompt=opts.kind=='prompt';
   el.innerHTML=`<div class="sbox" style="max-width:440px" role="document">
    <h2 id="uidlg_title" style="margin:0 0 8px;font-size:16px">${esc(opts.title||'Подтверждение')}</h2>
    <div id="uidlg_msg" style="font-size:13px;line-height:1.5;color:var(--ink);margin-bottom:10px;white-space:pre-line">${esc(opts.message||'')}</div>
    ${isPrompt?`<input id="uidlg_inp" type="${opts.secret?'password':'text'}" value="${esc(opts.defaultValue||'')}" placeholder="${esc(opts.placeholder||'')}" aria-label="${esc(opts.title||'Ввод')}" style="width:100%;padding:7px 9px;border:1px solid var(--line-d);border-radius:7px;background:var(--input-bg);color:var(--ink);font:inherit;margin-bottom:10px">`:''}
    <div style="display:flex;justify-content:flex-end;gap:7px">
     ${opts.kind!='alert'?`<button type="button" class="sm sec" id="uidlg_no">${esc(opts.cancelText||'Отмена')}</button>`:''}
     <button type="button" class="sm ${opts.danger?'danger':''}" id="uidlg_ok">${esc(opts.okText||'ОК')}</button>
    </div>
   </div>`;
   el.setAttribute('aria-labelledby','uidlg_title');
   el.className='modal on';
   const finish=(val)=>{
    el.className='modal';el.innerHTML='';
    document.removeEventListener('keydown',onKey,true);
    if(prevFocus&&typeof prevFocus.focus=='function')try{prevFocus.focus();}catch(e){}
    resolve(val);
   };
   const onKey=(e)=>{
    if(e.key=='Escape'){e.preventDefault();e.stopImmediatePropagation();finish(isPrompt?null:false);}
    else if(e.key=='Enter'&&(isPrompt||document.activeElement.id!='uidlg_no')){
     e.preventDefault();e.stopImmediatePropagation();
     finish(isPrompt?($('#uidlg_inp')?$('#uidlg_inp').value:''):true);
    }
   };
   document.addEventListener('keydown',onKey,true);
   el.onclick=(e)=>{
    if(e.target===el||e.target.id=='uidlg_no')finish(isPrompt?null:false);
    else if(e.target.id=='uidlg_ok')finish(isPrompt?($('#uidlg_inp')?$('#uidlg_inp').value:''):true);
   };
   setTimeout(()=>{const f=isPrompt?$('#uidlg_inp'):$('#uidlg_ok');if(f)f.focus();},20);
  });
 },
 confirm(message,opts){return this._open({kind:'confirm',title:(opts&&opts.title)||'Подтверждение',message,...(opts||{})});},
 prompt(message,opts){return this._open({kind:'prompt',title:(opts&&opts.title)||'Ввод данных',message,...(opts||{})});},
 alert(message,opts){return this._open({kind:'alert',title:(opts&&opts.title)||'Уведомление',message,...(opts||{})});}
};

// -------------------------------------------------------------------------
// 3. SYNC CONFLICT ARCHIVE & VISUAL MERGE/RESOLUTION (5.3)
// -------------------------------------------------------------------------
let CONFLICTS=[];
let _conflictPersist=null;
function setConflictPersister(fn){_conflictPersist=fn;}
function loadConflicts(arr){CONFLICTS=Array.isArray(arr)?arr:[];}
function getConflicts(){return CONFLICTS;}

function recordConflict(localRec,serverRec,titleStr){
 if(!localRec||!serverRec)return;
 const id=localRec.id||serverRec.id;
 const idx=CONFLICTS.findIndex(c=>c.id===id);
 const item={
  id,b:localRec.b||serverRec.b||0,title:titleStr||'Запись',
  ts:Date.now(),localRec:clone(localRec),serverRec:clone(serverRec)
 };
 if(idx>=0)CONFLICTS[idx]=item;else CONFLICTS.unshift(item);
 if(CONFLICTS.length>80)CONFLICTS.length=80;
 if(_conflictPersist)_conflictPersist(CONFLICTS);
}

function diffRecordFields(lv,sv){
 const keys=[...new Set([...Object.keys(lv||{}),...Object.keys(sv||{})])].filter(k=>!k.startsWith('_')||k=='_body');
 return keys.filter(k=>JSON.stringify((lv||{})[k])!==JSON.stringify((sv||{})[k])).map(k=>({
  key:k,local:(lv||{})[k],server:(sv||{})[k]
 }));
}

function openConflictModal(API){
 const{esc,C,all,toast,save}=API;
 function draw(){
  const m=$('#v6modal'),box=$('#v6modal_box');if(!m||!box)return;
  _prepV6Box(box);box.style.maxWidth='820px';
  box.innerHTML=`<div class="bm-head"><h2>⚠️ Конфликты синхронизации (${CONFLICTS.length})</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   ${CONFLICTS.length?CONFLICTS.map((cf,ci)=>{
    const diffs=diffRecordFields(cf.localRec.v,cf.serverRec.v);
    const fmt=v=>v==null?'—':typeof v=='object'?(v.s||JSON.stringify(v).slice(0,80)):String(v).slice(0,120);
    return`<div class="bsec">
     <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <b>№${cf.b} · ${esc(cf.title)}</b>
      <small class="cnt">Обнаружено: ${new Date(cf.ts).toLocaleString('ru-RU')}</small>
     </div>
     <table class="rb-tbl" style="margin-bottom:8px">
      <thead><tr><th>Поле</th><th>Локальная версия</th><th>Серверная версия</th></tr></thead>
      <tbody>${diffs.length?diffs.map(d=>`<tr><td><b>${esc(d.key=='_body'?'Текст заметки':d.key)}</b></td><td>${esc(fmt(d.local))}</td><td>${esc(fmt(d.server))}</td></tr>`).join(''):'<tr><td colspan="3">Различаются только служебные метаданные</td></tr>'}</tbody>
     </table>
     <div style="display:flex;gap:6px;flex-wrap:wrap">
      <button class="sm" data-cf-res="${ci}|local">💻 Оставить локальную</button>
      <button class="sm sec" data-cf-res="${ci}|server">☁️ Принять серверную</button>
      <button class="sm sec" data-cf-res="${ci}|merge">🔀 Объединить совместимые</button>
     </div>
    </div>`;
   }).join(''):'<div class="sub-ok">✅ Неразрешённых конфликтов синхронизации нет.</div>'}
  </div>
  <div class="bm-foot"><span class="cnt">Обе версии сохраняются до твоего выбора</span><button class="sm sec" data-v6close="1">Закрыть</button></div>`;
  m.className='modal on';
  box.onclick=e=>{
   if(e.target.closest('[data-v6close]')){m.className='modal';return;}
   const btn=e.target.closest('[data-cf-res]');
   if(btn){
    const[ciStr,mode]=btn.dataset.cfRes.split('|'),ci=+ciStr,cf=CONFLICTS[ci];
    if(!cf)return;
    const now=Date.now();
    let chosen;
    if(mode=='local'){chosen=clone(cf.localRec);chosen.e=now;}
    else if(mode=='server'){chosen=clone(cf.serverRec);chosen.e=Math.max(now,(cf.serverRec.e||0)+1);}
    else{
     chosen=clone(cf.serverRec);
     const lv=cf.localRec.v||{},sv=chosen.v||{};
     Object.keys(lv).forEach(k=>{
      if(k=='_hist')return;
      if(sv[k]==null||sv[k]===''||(Array.isArray(sv[k])&&!sv[k].length))sv[k]=lv[k];
      else if(k=='_body'&&lv[k]&&sv[k]&&lv[k]!==sv[k])sv[k]=sv[k]+'\n\n--- Локальная версия ---\n'+lv[k];
     });
     chosen.v=sv;chosen.e=now;
    }
    if(C.touchTx)C.touchTx(chosen.id);
    C.DB.rec[chosen.id]=chosen;delete C.DB.del[chosen.id];C.DB.dirty[chosen.id]=1;if(C.touchRev)C.touchRev(chosen.id);
    CONFLICTS.splice(ci,1);
    if(_conflictPersist)_conflictPersist(CONFLICTS);
    C.inval(chosen.b);all();save();
    toast('✅ Конфликт разрешён ('+mode+') — поставлено на синхронизацию','ok');
    draw();
   }
  };
 }
 draw();
}

// -------------------------------------------------------------------------
// 4. NOTIFICATION CENTER (4.3: ALL CATEGORIES, PRIORITIES, DEDUP, HISTORY)
// -------------------------------------------------------------------------
let NOTIFS=[];
let _notifPersist=null;
function setNotifPersister(fn){_notifPersist=fn;}
function loadNotifs(arr){NOTIFS=Array.isArray(arr)?arr.slice(0,200):[];}
function getNotifs(){return NOTIFS;}
function unreadNotifCount(){return NOTIFS.filter(n=>!n.read).length;}

function pushNotif(n){
 if(!n||!n.title)return false;
 const dedup=n.dedupKey||'';
 if(dedup&&NOTIFS.some(x=>x.dedupKey===dedup))return false;
 NOTIFS.unshift({
  id:'nf_'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),
  ts:Date.now(),
  cat:n.cat||'system', // overdue | deadline | finance | routine | sync | system
  prio:n.prio||'normal', // high | normal | low
  title:String(n.title),
  body:String(n.body||''),
  recId:n.recId||'',
  pageId:n.pageId||'',
  dedupKey:dedup,
  read:false
 });
 if(NOTIFS.length>200)NOTIFS.length=200;
 if(_notifPersist)_notifPersist(NOTIFS);
 return true;
}

function isQuietHours(APP_CFG){
 const qh=APP_CFG&&APP_CFG.quietHours;if(!qh||!qh.start||!qh.end)return false;
 const n=new Date(),cur=n.getHours()*60+n.getMinutes();
 const[sh,sm]=String(qh.start).split(':').map(Number),[eh,em]=String(qh.end).split(':').map(Number);
 if([sh,sm,eh,em].some(Number.isNaN))return false;
 const s=sh*60+sm,e=eh*60+em;
 return s<=e?(cur>=s&&cur<=e):(cur>=s||cur<=e);
}
function scanAndGenerateNotifs(C,APP_CFG,st,titleFn){
 if(isQuietHours(APP_CFG))return;
 const t=todayISO();
 const disabled=new Set((APP_CFG.notifMutedCats)||[]);
 const dDiff=(iso)=>{
  if(!iso)return null;
  const a=String(iso).slice(0,10).split('-').map(Number),b=t.split('-').map(Number);
  if(a.length<3||isNaN(a[0]))return null;
  return Math.round((Date.UTC(a[0],a[1]-1,a[2])-Date.UTC(b[0],b[1]-1,b[2]))/864e5);
 };
 // 1. Overdue & upcoming tasks (№1)
 if(ACCESS.canAccessBase(1,APP_CFG,st)){
  C.list(1).forEach(r=>{
   if(['Завершено','Отменено'].includes(r.v['Статус']))return;
   const ds=r.v['Дата']&&r.v['Дата'].s;if(!ds)return;
   const df=dDiff(ds);
   if(df!=null&&df<0&&!disabled.has('overdue')){
    pushNotif({cat:'overdue',prio:'high',title:'Просрочено: '+titleFn(r),body:'Срок был '+String(ds).slice(0,10)+' ('+(-df)+' дн. назад)',recId:r.id,dedupKey:'ov:'+r.id+':'+t});
   }else if(df!=null&&df>=0&&df<=1&&!disabled.has('deadline')){
    pushNotif({cat:'deadline',prio:df===0?'high':'normal',title:(df===0?'Сегодня: ':'Завтра: ')+titleFn(r),body:'Срок: '+String(ds).slice(0,16),recId:r.id,dedupKey:'dl:'+r.id+':'+t});
   }
  });
 }
 // 2. Expiring documents (№22) & subscriptions (№56)
 if(!disabled.has('deadline')&&ACCESS.canAccessBase(22,APP_CFG,st)){
  C.list(22).forEach(r=>{
   const ds=r.v['Срок действия до']&&r.v['Срок действия до'].s;
   const df=dDiff(ds);
   if(df!=null&&df<=14){
    pushNotif({cat:'deadline',prio:df<=3?'high':'normal',title:'Срок документа: '+titleFn(r),body:df<0?'Просрочен!':('Истекает через '+df+' дн. ('+String(ds).slice(0,10)+')'),recId:r.id,dedupKey:'doc:'+r.id+':'+t});
   }
  });
 }
 if(!disabled.has('finance')&&ACCESS.canAccessBase(56,APP_CFG,st)){
  C.list(56).filter(r=>(r.v['Статус']||'Активна')=='Активна').forEach(r=>{
   const nextD=C.get(r,'Следующее списание');
   if(nextD instanceof Date){
    const iso=nextD.getFullYear()+'-'+pad(nextD.getMonth()+1)+'-'+pad(nextD.getDate());
    const df=dDiff(iso);
    if(df!=null&&df<=3){
     pushNotif({cat:'finance',prio:df<=0?'high':'normal',title:'Платёж по подписке: '+titleFn(r),body:(r.v['Сумма платежа, ₽']||0)+' ₽ · '+iso,recId:r.id,dedupKey:'sub:'+r.id+':'+iso});
    }
   }
  });
 }
 // 3. Due routines (№2)
 if(!disabled.has('routine')&&ACCESS.canAccessBase(2,APP_CFG,st)){
  const dueR=C.list(2).filter(r=>C.get(r,'Актуально сегодня?')===true);
  if(dueR.length){
   pushNotif({cat:'routine',prio:'low',title:'Регулярные дела на сегодня ('+dueR.length+')',body:dueR.slice(0,4).map(titleFn).join(', '),pageId:'1.2',dedupKey:'rt_day:'+t});
  }
 }
 // 4. Unresolved sync conflicts
 if(!disabled.has('sync')&&CONFLICTS.length){
  pushNotif({cat:'sync',prio:'high',title:'Конфликты синхронизации ('+CONFLICTS.length+')',body:'Требуется выбрать версию в окне конфликтов',dedupKey:'cf:'+CONFLICTS.length+':'+t});
 }
}

function openNotifCenterModal(API){
 const{esc,C,APP_CFG,st,title,openRec,all,saveAppMeta,save}=API;
 scanAndGenerateNotifs(C,APP_CFG,st,title);
 let cat='all';
 const catLabels={all:'Все',overdue:'🔴 Просрочки',deadline:'⏰ Сроки',finance:'💸 Финансы',routine:'🔁 Рутины',sync:'☁️ Синхр.',system:'⚙️ Система'};

 function draw(){
  const items=NOTIFS.filter(n=>cat=='all'||n.cat==cat);
  const muted=new Set(APP_CFG.notifMutedCats||[]);
  const m=$('#v6modal'),box=$('#v6modal_box');if(!m||!box)return;
  _prepV6Box(box);box.style.maxWidth='740px';
  box.innerHTML=`<div class="bm-head"><h2>🔔 Центр уведомлений (${unreadNotifCount()} непрочитанных)</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:10px">
    <div class="tabs" style="margin:0">${Object.entries(catLabels).map(([k,l])=>`<button class="tab ${cat==k?'on':''}" data-nf-cat="${k}">${l}</button>`).join('')}</div>
    <div style="display:flex;gap:5px"><button class="sm sec" id="nf_read_all">✓ Прочитать все</button><button class="sm sec" id="nf_clr_read">🧹 Убрать прочитанные</button></div>
   </div>
   ${items.length?items.slice(0,80).map(n=>`<div class="bsec" style="padding:8px 11px;margin-bottom:6px;opacity:${n.read?.65:1};border-left:3px solid ${n.prio=='high'?'#a64b3b':n.prio=='normal'?'var(--brown)':'var(--line-d)'}">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
     <span><span class="chip ${n.prio=='high'?'brown':'blue'}">${catLabels[n.cat]||n.cat}</span> <b>${esc(n.title)}</b></span>
     <span style="display:flex;gap:4px;align-items:center">
      <small class="cnt">${new Date(n.ts).toLocaleString('ru-RU')}</small>
      ${n.recId&&C.DB.rec[n.recId]?`<button class="mini-btn pri" data-nf-go-rec="${n.recId}|${n.id}">Открыть ↗</button>`:''}
      ${n.pageId?`<button class="mini-btn pri" data-nf-go-pg="${n.pageId}|${n.id}">Перейти ↗</button>`:''}
      ${n.cat=='sync'&&CONFLICTS.length?`<button class="mini-btn pri" data-nf-cf="1">Разобрать</button>`:''}
      ${!n.read?`<button class="mini-btn" data-nf-rd="${n.id}" title="Отметить прочитанным">✓</button>`:''}
     </span>
    </div>
    ${n.body?`<div class="cnt" style="margin-top:3px">${esc(n.body)}</div>`:''}
   </div>`).join(''):'<div class="empty-box">Уведомлений в этой категории нет.</div>'}
   <details class="tg" style="margin-top:10px"><summary>⚙️ Настройки категорий уведомлений</summary>
    <div class="tgb" style="display:flex;gap:10px;flex-wrap:wrap">
     ${['overdue','deadline','finance','routine','sync','system'].map(ck=>`<label class="mc"><input type="checkbox" class="icb" data-nf-mute="${ck}" ${muted.has(ck)?'':'checked'}> ${catLabels[ck]}</label>`).join('')}
    </div>
   </details>
  </div>
  <div class="bm-foot"><span class="cnt">История хранится локально в IndexedDB с защитой от повторов</span><button class="sm sec" data-v6close="1">Закрыть</button></div>`;
  m.className='modal on';
  box.onchange=e=>{
   if(e.target.dataset.nfMute){
    const ck=e.target.dataset.nfMute,s=new Set(APP_CFG.notifMutedCats||[]);
    e.target.checked?s.delete(ck):s.add(ck);
    APP_CFG.notifMutedCats=[...s];saveAppMeta();save();
   }
  };
  box.onclick=e=>{
   if(e.target.closest('[data-v6close]')){m.className='modal';API.side();return;}
   const cb=e.target.closest('[data-nf-cat]');if(cb){cat=cb.dataset.nfCat;draw();return;}
   if(e.target.id=='nf_read_all'){NOTIFS.forEach(n=>n.read=true);if(_notifPersist)_notifPersist(NOTIFS);API.side();draw();return;}
   if(e.target.id=='nf_clr_read'){NOTIFS=NOTIFS.filter(n=>!n.read);if(_notifPersist)_notifPersist(NOTIFS);API.side();draw();return;}
   const rd=e.target.closest('[data-nf-rd]');if(rd){const it=NOTIFS.find(x=>x.id==rd.dataset.nfRd);if(it){it.read=true;if(_notifPersist)_notifPersist(NOTIFS);API.side();draw();}return;}
   const gr=e.target.closest('[data-nf-go-rec]');if(gr){const[rid,nid]=gr.dataset.nfGoRec.split('|');const it=NOTIFS.find(x=>x.id==nid);if(it)it.read=true;if(_notifPersist)_notifPersist(NOTIFS);m.className='modal';API.side();openRec(rid);return;}
   const gp=e.target.closest('[data-nf-go-pg]');if(gp){const[pid,nid]=gp.dataset.nfGoPg.split('|');const it=NOTIFS.find(x=>x.id==nid);if(it)it.read=true;if(_notifPersist)_notifPersist(NOTIFS);m.className='modal';API.goPage(pid);return;}
   if(e.target.closest('[data-nf-cf]')){openConflictModal(API);return;}
  };
 }
 draw();
}

// -------------------------------------------------------------------------
// 5. SMART PLANNER (4.1 Suggest + 4.2 Mixed + 15: NO AUTO-RESCHEDULE)
// -------------------------------------------------------------------------
function openSmartPlannerModal(API){
 const{esc,C,APP_CFG,st,title,all,toast,save}=API;
 if(!ACCESS.canAccessBase(1,APP_CFG,st)){toast('🔐 База №1 защищена ПИН-кодом','err');return;}
 let targetDate=todayISO();
 let workStart=9,workEnd=19;
 let selected={};

 function buildPlan(){
  const tasks=C.list(1).filter(r=>!['Завершено','Отменено','Ожидание'].includes(r.v['Статус']));
  const doneIds=new Set(C.list(1).filter(r=>r.v['Статус']=='Завершено').map(r=>r.id));
  // Fixed busy intervals on targetDate (existing events or tasks with explicit time)
  const busy=[];
  const candidates=[];
  const blockedByDep=[];

  tasks.forEach(r=>{
   const dObj=r.v['Дата'],btObj=r.v['Блок (время)'];
   const tStr=(btObj&&btObj.s&&String(btObj.s).includes('T'))?String(btObj.s):((dObj&&dObj.s&&String(dObj.s).includes('T'))?String(dObj.s):'');
   const dur=Math.max(15,Number(r.v['Оценка (мин)'])||30);
   if(tStr&&tStr.startsWith(targetDate)){
    const hm=tStr.slice(11,16).split(':').map(Number);
    if(!isNaN(hm[0])){
     const sMin=hm[0]*60+(hm[1]||0);
     busy.push({s:sMin,e:sMin+dur,title:title(r),id:r.id});
     return;
    }
   }
   // Check dependencies (_dependsOn)
   const deps=Array.isArray(r.v._dependsOn)?r.v._dependsOn:[];
   const unfin=deps.filter(id=>C.DB.rec[id]&&!doneIds.has(id));
   if(unfin.length){
    blockedByDep.push({r,waitingFor:unfin.map(id=>title(C.DB.rec[id])).join(', ')});
    return;
   }
   // Score candidates (MIT, overdue, due today, high priority, deep focus in morning)
   const ds=dObj&&dObj.s?String(dObj.s).slice(0,10):'';
   let score=0,reasons=[];
   if(r.v['Приоритет / Фокус']=='🔥 Главный фокус дня (MIT)'){score+=100;reasons.push('MIT дня');}
   else if(r.v['Приоритет / Фокус']=='Высокий'){score+=60;reasons.push('высокий приоритет');}
   if(ds&&ds<targetDate){score+=80;reasons.push('просрочена ('+ds+')');}
   else if(ds===targetDate){score+=50;reasons.push('запланирована на '+targetDate);}
   else if(!ds){score+=10;reasons.push('без даты');}
   else return; // future task beyond targetDate
   const deep=(r.v['Энергия / Дофамин']||'').includes('Глубокий');
   if(deep)reasons.push('глубокий фокус → утро');
   candidates.push({r,dur,score,deep,reasons});
  });

  busy.sort((a,b)=>a.s-b.s);
  candidates.sort((a,b)=>b.score-a.score);

  // Build free slots between workStart..workEnd
  const slots=[];
  let cur=workStart*60,endDay=workEnd*60;
  busy.forEach(b=>{
   if(b.s>cur)slots.push({s:cur,e:Math.min(b.s,endDay)});
   cur=Math.max(cur,b.e+10); // 10 min buffer
  });
  if(cur<endDay)slots.push({s:cur,e:endDay});

  const proposals=[],overflow=[];
  candidates.forEach(c=>{
   const slot=slots.find(sl=>(sl.e-sl.s)>=c.dur);
   if(slot){
    const sMin=slot.s,eMin=slot.s+c.dur;
    slot.s=eMin+10; // buffer
    const hhmm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
    proposals.push({
     id:c.r.id,rec:c.r,startStr:hhmm(sMin),endStr:hhmm(eMin),dur:c.dur,
     reason:c.reasons.join(' · ')
    });
    if(!(c.r.id in selected))selected[c.r.id]=true;
   }else{
    overflow.push(c);
   }
  });
  return{busy,proposals,overflow,blockedByDep};
 }

 function draw(){
  const plan=buildPlan();
  const m=$('#v6modal'),box=$('#v6modal_box');if(!m||!box)return;
  _prepV6Box(box);box.style.maxWidth='780px';
  box.innerHTML=`<div class="bm-head"><h2>🧭 Умный планировщик дня (Suggest / Mixed)</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   <div class="grid3" style="margin-bottom:10px">
    <div class="f"><label>Дата планирования</label><input type="date" id="sp_date" value="${targetDate}"></div>
    <div class="f"><label>Начало дня (час)</label><input type="number" min="5" max="15" id="sp_ws" value="${workStart}"></div>
    <div class="f"><label>Конец дня (час)</label><input type="number" min="14" max="23" id="sp_we" value="${workEnd}"></div>
   </div>
   <div class="callout brown" style="font-size:12px">План только <b>предлагается</b> — ни одна задача не переносится автоматически. Сними галочки с лишнего или скорректируй время и нажми «Применить выбранное».</div>
   ${plan.busy.length?`<div class="bsec"><h4>🔒 Уже занятые окна (${plan.busy.length})</h4>${plan.busy.map(b=>`<span class="chip blue">${pad(Math.floor(b.s/60))}:${pad(b.s%60)}–${pad(Math.floor(b.e/60))}:${pad(b.e%60)} ${esc(b.title)}</span>`).join(' ')}</div>`:''}
   <div class="bsec"><h4>✨ Предложенные тайм-блоки (${plan.proposals.length})</h4>
    ${plan.proposals.length?plan.proposals.map(p=>`<div class="base-item" style="flex-wrap:wrap">
     <label class="mc" style="margin:0;flex:1;min-width:200px">
      <input type="checkbox" class="icb" data-sp-sel="${p.id}" ${selected[p.id]?'checked':''}>
      <span><b>${esc(title(p.rec))}</b> <small class="cnt">(${p.dur} мин · ${esc(p.reason)})</small></span>
     </label>
     <input type="time" data-sp-tm="${p.id}" value="${p.startStr}" style="padding:3px 6px;border:1px solid var(--line-d);border-radius:6px;background:var(--input-bg);color:var(--ink)">
    </div>`).join(''):'<div class="cnt">Нет незапланированных задач на эту дату — день свободен!</div>'}
   </div>
   ${plan.overflow.length?`<div class="sub-err" style="margin-bottom:8px">⚠️ Перегрузка: не поместились в окна (${plan.overflow.length} шт.): ${plan.overflow.map(x=>esc(title(x.r))+' ('+x.dur+'м)').join(', ')}</div>`:''}
   ${plan.blockedByDep.length?`<div class="bsec"><h4>🔗 Ожидают выполнения зависимостей (${plan.blockedByDep.length})</h4>${plan.blockedByDep.map(b=>`<div class="cnt">• <b>${esc(title(b.r))}</b> — ждёт: ${esc(b.waitingFor)}</div>`).join('')}</div>`:''}
  </div>
  <div class="bm-foot">
   <span class="cnt">Учтены приоритеты, сроки, длительность, зависимости и занятые окна</span>
   <div style="display:flex;gap:6px">
    <button class="sm sec" data-v6close="1">Отклонить</button>
    <button class="sm" id="sp_apply">✅ Применить выбранное</button>
   </div>
  </div>`;
  m.className='modal on';
  box.onchange=e=>{
   if(e.target.id=='sp_date'){targetDate=e.target.value||todayISO();draw();}
   else if(e.target.id=='sp_ws'){workStart=Math.max(5,Math.min(15,+e.target.value||9));draw();}
   else if(e.target.id=='sp_we'){workEnd=Math.max(workStart+2,Math.min(23,+e.target.value||19));draw();}
   else if(e.target.dataset.spSel){selected[e.target.dataset.spSel]=e.target.checked;}
  };
  box.onclick=e=>{
   if(e.target.closest('[data-v6close]')){m.className='modal';return;}
   if(e.target.id=='sp_apply'){
    const chosen=plan.proposals.filter(p=>selected[p.id]);
    if(!chosen.length){toast('Не выбрано ни одной задачи','err');return;}
    C.snap('Умный планировщик ('+chosen.length+' задач)');
    chosen.forEach(p=>{
     const tmEl=box.querySelector(`[data-sp-tm="${p.id}"]`);
     const stStr=(tmEl&&tmEl.value)||p.startStr;
     const iso=targetDate+'T'+stStr;
     C.setv(p.rec,'Дата',{s:iso,e:null},{noSnap:true});
     if(C.pdef(1,'Блок (время)'))C.setv(p.rec,'Блок (время)',{s:iso,e:null},{noSnap:true});
    });
    m.className='modal';all();save();
    toast('🧭 Запланировано тайм-блоков: '+chosen.length+' (можно отменить ↩)','ok');
   }
  };
 }
 draw();
}

// -------------------------------------------------------------------------
// 6. SYSTEM HEALTH DIAGNOSTICS CENTER (17)
// -------------------------------------------------------------------------
async function openSystemHealthModal(API){
 const{esc,C,APP_CFG,all,toast}=API;
 const m=$('#v6modal'),box=$('#v6modal_box');if(!m||!box)return;
 _prepV6Box(box);box.style.maxWidth='720px';
 const saveSt=API.getSaveStatus?API.getSaveStatus():{state:'unknown',lastSaved:0,lastError:''};
 const syncInfo=API.getSyncInfo?API.getSyncInfo():{status:'',text:'Локально',queueLen:0,lastSync:0};
 let quotaTxt='Не поддерживается браузером',persistTxt='неизвестно';
 if(navigator.storage&&navigator.storage.estimate){
  try{
   const est=await navigator.storage.estimate();
   const usedMB=((est.usage||0)/1048576).toFixed(2),totMB=((est.quota||0)/1048576).toFixed(0);
   quotaTxt=`${usedMB} МБ из ~${totMB} МБ`;
  }catch(e){}
 }
 if(navigator.storage&&navigator.storage.persisted){
  try{persistTxt=(await navigator.storage.persisted())?'🛡 Защищено (persistent)':'⚠️ Обычное (может очищаться ITP без PWA)';}catch(e){}
 }
 const pinAlgTxt=!APP_CFG.pinHash?'не задан':String(APP_CFG.pinHash).startsWith('pbkdf2:')?'🛡 PBKDF2-SHA256 (120k)':'⚠️ Старый FNV (обновится при вводе ПИН)';
 let swTxt='Не зарегистрирован (локальный файл или не HTTPS)';
 if('serviceWorker' in navigator){
  try{
   const reg=await navigator.serviceWorker.getRegistration();
   if(reg)swTxt=(reg.active?'Активен':'Ожидает')+(reg.waiting?' · ✨ Доступно обновление':'');
  }catch(e){}
 }
 const activeRecs=Object.values(C.DB.rec).filter(r=>r&&r.b>0&&!(r.v&&r.v._trashed)).length;
 const metaRecs=Object.values(C.DB.rec).filter(r=>r&&r.b<0).length;
 const trashedRecs=C.listTrashed().length;
 const dirtyCnt=Object.keys(C.DB.dirty||{}).length;

 box.innerHTML=`<div class="bm-head"><h2>🛡 Центр здоровья и диагностики Life OS v6.5</h2><button class="sm sec" data-v6close="1">✕</button></div>
 <div class="bm-body">
  <div class="kpi-grid" style="margin-bottom:12px">
   <div class="kpi-card"><div class="kpi-v">${activeRecs}</div><div class="kpi-l">Активных записей (+${metaRecs} мета)</div></div>
   <div class="kpi-card"><div class="kpi-v" style="color:${saveSt.lastError?'#9a4335':'#345638'}">${saveSt.state=='error'?'Ошибка':saveSt.state=='saving'?'Пишет…':'OK'}</div><div class="kpi-l">IndexedDB · ${trashedRecs} в корзине</div></div>
   <div class="kpi-card"><div class="kpi-v" style="color:${CONFLICTS.length?'#9a4335':'#345638'}">${CONFLICTS.length}</div><div class="kpi-l">Конфликтов синхр.</div></div>
   <div class="kpi-card"><div class="kpi-v">${dirtyCnt+syncInfo.queueLen}</div><div class="kpi-l">В очереди отправки</div></div>
  </div>
  <div class="bsec"><h4>Состояние подсистем</h4>
   <div class="gr"><span class="gk">Версия приложения / схемы:</span><span><b>v6.7.2</b> · Page Tree + Breadcrumbs + ToC + Page Trash/History + BulkMove UI (AutoGuard + SchemaVer + BackupCheck) · IDB v5 checkpoints · IDB v4 · Единый медиаконтур + Авто-OAuth + Бэкап фото · Schema v64</span></div>
   <div class="gr"><span class="gk">Локальное хранилище (IndexedDB):</span><span>${esc(quotaTxt)} · ${esc(persistTxt)}</span></div>
   <div class="gr"><span class="gk">Защита ПИН-кода:</span><span>${esc(pinAlgTxt)}</span></div>
   <div class="gr"><span class="gk">Последнее подтверждённое сохранение:</span><span>${saveSt.lastSaved?new Date(saveSt.lastSaved).toLocaleString('ru-RU'):'—'}</span></div>
   <div class="gr"><span class="gk">Сеть и синхронизация:</span><span>${navigator.onLine?'🟢 Онлайн':'🔴 Офлайн'} · ${esc(syncInfo.text)}</span></div>
   <div class="gr"><span class="gk">Service Worker (PWA):</span><span>${esc(swTxt)}</span></div>
   <div class="gr"><span class="gk">История Undo / Журнал:</span><span>Undo ${C.HIST.undo.length}/${C.HIST.max} · Redo ${C.HIST.redo.length} · Аудит ${root.V64MOD?root.V64MOD.getAuditLog().length:0}</span></div>
   ${saveSt.lastError?`<div class="sub-err">Последняя ошибка сохранения: ${esc(saveSt.lastError)}</div>`:''}
  </div>
  ${(API.getSyncOps?(()=>{
   const ops=API.getSyncOps();if(!ops.length)return'';
   return`<div class="bsec"><h4>📦 Журнал очереди синхронизации IndexedDB (${ops.length})</h4>
    ${ops.slice(0,6).map(op=>`<div class="gr"><span class="gk">${new Date(op.createdAt).toLocaleTimeString('ru-RU')} · ${op.count} зап. · попыток: ${op.attempts}</span><span class="chip ${op.status=='done'?'green':op.status=='error'?'brown':'yellow'}">${op.status=='done'?'✓ Отправлено':op.status=='error'?('⚠️ '+esc((op.lastError||'Ошибка').slice(0,30))):'⏳ В очереди'}</span></div>`).join('')}
   </div>`;
  })():'')}
  <div style="display:flex;gap:7px;flex-wrap:wrap">
   <button class="sm" id="sh_doctor">🩺 Запустить Доктор базы</button>
   <button class="sm sec" id="sh_missed">🔁 Пропущенные повторы</button>
   <button class="sm sec" id="sh_conflicts">⚠️ Конфликты (${CONFLICTS.length})</button>
   <button class="sm sec" id="sh_audit">📜 Журнал действий</button>
   <button class="sm sec" id="sh_flush">💾 Принудительно сохранить</button>
   <button class="sm sec" id="sh_sw_chk">🔄 Проверить обновление PWA</button>
  </div>
 </div>
 <div class="bm-foot"><span class="cnt">Все проверки выполняются локально без передачи данных наружу</span><button class="sm sec" data-v6close="1">Закрыть</button></div>`;
 m.className='modal on';
 box.onclick=async e=>{
  if(e.target.closest('[data-v6close]')){m.className='modal';return;}
  if(e.target.id=='sh_doctor'){root.V64MOD.openDbDoctorModal(API);return;}
  if(e.target.id=='sh_missed'){openMissedRecurModal(API);return;}
  if(e.target.id=='sh_conflicts'){openConflictModal(API);return;}
  if(e.target.id=='sh_audit'){root.V64MOD.openAuditLogModal(API);return;}
  if(e.target.id=='sh_flush'){if(API.flushSave){await API.flushSave();toast('💾 Запись в IndexedDB подтверждена','ok');openSystemHealthModal(API);}return;}
  if(e.target.id=='sh_sw_chk'){
   if('serviceWorker' in navigator){
    const reg=await navigator.serviceWorker.getRegistration();
    if(reg){await reg.update();toast('🔄 Проверка обновления PWA выполнена','ok');openSystemHealthModal(API);}
    else toast('Service Worker не активен (открыто не по HTTPS)','err');
   }
  }
 };
}

// -------------------------------------------------------------------------
// 7. FULL CATEGORIZED SEARCHABLE EMOJI PICKER (14: iPhone-compatible set)
// -------------------------------------------------------------------------
const EMOJI_CATS={
 'Частые':['🥥','🤍','🤎','🌿','✨','🔥','✅','📅','🎯','🚀','💡','📌','⭐','🌙','☀️','💰','📚','🏡','🚗','🐾','🫶','🌸','🍵','💎','🧘‍♀️','🩺','🛍️','✈️','💼','🎨'],
 'Лица и эмоции':['😀','😃','😄','😁','🥹','😊','😇','🙂','😉','😌','😍','🥰','😘','😋','😛','🤪','🤨','🧐','🤓','😎','🤩','🥳','😏','😒','😞','😔','😟','😕','🙁','😣','😖','😫','😩','🥺','😢','😭','😤','😠','😡','🤯','😳','🥵','🥶','😱','😨','🤗','🤔','🤭','🤫','🤥','😶','😐','😑','😬','🙄','😴','🤤','😪','😵','🤐','🥴','🤢','🤧','😷','🤒','🤕','🤑','🤠','🫶','❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❣️','💕','💞','💓','💗','💖','💘','💝'],
 'Жесты и люди':['👍','👎','👏','🙌','👐','🤲','🤝','🙏','✌️','🤞','🫰','🤟','🤘','👌','🤌','🤏','👈','👉','👆','👇','☝️','✋','🤚','🖐️','🖖','👋','🤙','💪','🦾','✍️','💅','🤳','💃','🕺','🧘‍♀️','🏃‍♀️','🚶‍♀️','🧗‍♀️','🚴‍♀️','🏋️‍♀️','🤸‍♀️','👩‍💻','👩‍🎨','👩‍🍳','👩‍⚕️','👩‍🏫','👩‍🎓','👰‍♀️','🤰','🤱','👩‍❤️‍👨','👨‍👩‍👧','👯‍♀️','🗣️','🫂'],
 'Природа и цветы':['🌿','🌱','🪴','🌲','🌳','🌴','🌵','🌾','🍀','🍁','🍂','🍃','🌷','🌸','🌹','🥀','🌺','🌻','🌼','💐','🍄','🌰','🐚','🪨','🪵','🌍','🌎','🌏','🌕','🌖','🌗','🌘','🌑','🌒','🌓','🌔','🌙','🌚','🌛','☀️','🌤️','⛅','🌥️','☁️','🌦️','🌧️','⛈️','🌩️','🌨️','❄️','☃️','🌬️','💨','💧','💦','☔','🌊','🌈','⭐','🌟','💫','✨','⚡','☄️','🔥','🌪️'],
 'Животные':['🐱','🐈','🐈‍⬛','🦁','🐯','🐶','🐕','🐩','🦊','🦝','🐻','🐼','🐨','🐰','🐇','🐹','🐭','🐿️','🦔','🦇','🦉','🦅','🦆','🦢','🕊️','🦜','🦚','🦩','🦋','🐝','🐞','🐢','🐍','🦎','🐬','🐳','🐋','🐟','🐠','🐡','🦈','🐙','🦀','🦄','🐴','🦌','🐑','🐄','🐾'],
 'Еда и напитки':['🥥','🥐','🥯','🍞','🥖','🥨','🧀','🥚','🍳','🧈','🥞','🧇','🥓','🥩','🍗','🍖','🌭','🍔','🍟','🍕','🥪','🌮','🌯','🥗','🥘','🍲','🥣','🍝','🍜','🍣','🍤','🥟','🍚','🍙','🍘','🍢','🍡','🍧','🍨','🍦','🥧','🧁','🍰','🎂','🍮','🍭','🍬','🍫','🍿','🍩','🍪','🍎','🍏','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🫐','🍈','🍒','🍑','🥭','🍍','🥝','🍅','🥑','🍆','🥔','🥕','🌽','🌶️','🫑','🥒','🥬','🥦','🧄','🧅','🥜','🫘','☕','🍵','🫖','🧃','🥤','🧋','🥛','🍼','🍾','🍷','🍸','🍹','🥂','🧊'],
 'Дом, вещи и уход':['🏡','🏠','🏢','🏛️','🕌','🕋','⛪','🏥','🏦','🏨','🏪','🏫','🏬','🛋️','🪑','🛏️','🚪','🪞','🪟','🛁','🚿','🚽','🪠','🧹','🧺','🧻','🪣','🧼','🫧','🪥','🧽','🧯','🛒','🛍️','🎁','🎈','🎀','🎊','🎉','🕯️','🪔','💡','🔦','🏮','🧴','💄','💅','💍','💎','👑','👒','🎩','🧢','👗','👘','🥻','🩱','🩲','🩳','👙','👚','👛','👜','👝','🎒','👠','👡','👢','👟','🥾','🕶️','👓','🧣','🧤','🧥','🧦','🧵','🧶','🪡'],
 'Дела, учёба и деньги':['✅','☑️','✔️','❌','⭕','❗','❓','‼️','⁉️','💯','🔟','🔢','📌','📍','📎','🖇️','📏','📐','✂️','🗑️','🔒','🔓','🔏','🔐','🔑','🗝️','🔨','🪓','⛏️','⚒️','🛠️','🔧','🪛','🔩','⚙️','⚖️','🔗','⛓️','🧰','🧲','🪜','📋','📝','📄','📃','📑','📊','📈','📉','🗒️','🗓️','📆','📅','📇','🗃️','🗳️','🗄️','📁','📂','🗂️','🗞️','📰','📓','📔','📒','📕','📗','📘','📙','📚','📖','🔖','🏷️','💰','🪙','💴','💵','💶','💷','💸','💳','🧾','💹','✉️','📧','📨','📩','📤','📥','📦','📫','✏️','✒️','🖋️','🖊️','🖌️','🖍️','💻','🖥️','🖨️','⌨️','🖱️','📱','📲','☎️','📞','🔋','🪫','🔌','🎥','📷','📸','📹','📼','🔍','🔎','🎙️','🎧','🎵','🎶','🎹','🎨','🎭','🎬','🎟️','🎫','🏆','🥇','🥈','🥉','🏅','🎖️','🎯','🧩','🎮'],
 'Поездки и спорт':['🚗','🚕','🚙','🚌','🚎','🏎️','🚓','🚑','🚒','🚐','🛻','🚚','🚜','🛵','🏍️','🚲','🛴','🚨','⛽','🛞','🚦','🚥','🗺️','🗿','🗽','🗼','🏰','🏯','🏟️','🎡','🎢','🎠','⛲','⛱️','🏖️','🏝️','🏜️','🌋','⛰️','🏔️','🗻','🏕️','⛺','🚂','🚆','🚇','🚊','✈️','🛫','🛬','🪂','💺','🚁','🚀','🛸','🛰️','⛵','🚤','🛳️','⛴️','🚢','⚓','🧳','⌛','⏳','⌚','⏰','⏱️','⏲️','🕰️','⚽','🏀','🏈','⚾','🥎','🎾','🏐','🏉','🥏','🎱','🏓','🏸','🏒','⛳','🏹','🎣','🤿','🥊','🥋','🎿','🛷','⛸️','🥌','🏋️','🤸','🧘'],
 'Символы и цвета':['🔴','🟠','🟡','🟢','🔵','🟣','🟤','⚫','⚪','🟥','🟧','🟨','🟩','🟦','🟪','🟫','⬛','⬜','🔶','🔷','🔸','🔹','🔺','🔻','💠','🔘','🔳','🔲','✨','⭐','🌟','💫','💥','💢','💤','💨','💬','💭','🗯️','🔔','🔕','📢','📣','👁️','🧠','🫀','🫁','🦷','🦴','🩸','💊','🩹','🩺','🧪','🧬','🔬','🔭','📡','♻️','⚜️','🔱','📛','🔰','⭐','✅','❇️','✳️','❎','🌐','💠','Ⓜ️','🌀','♾️','☮️','☪️','🕉️','☸️','✡️','✝️','☦️']
};

function renderEmojiStudioHTML(targetInputId){
 const fav=_getLS('lifeos_em_fav'),rec=_getLS('lifeos_em_recent');
 return`<div class="ep-pro" data-ep-wrap="${targetInputId}">
  <div style="display:flex;gap:4px;margin:4px 0">
   <input class="ep-q" data-ep-q="${targetInputId}" placeholder="🔍 Поиск (дом, кот, деньги, спорт…) или эмодзи с iPhone" style="flex:1;padding:3px 7px;font-size:12px;border:1px solid var(--line-d);border-radius:6px;background:var(--input-bg);color:var(--ink)">
   <button type="button" class="mini-btn" data-ep-more="${targetInputId}">Все (782) ▾</button>
  </div>
  <div class="ep-res" data-ep-res="${targetInputId}" style="display:none;margin-bottom:4px"></div>
  ${fav.length?`<div style="font-size:10px;color:var(--soft)">⭐ Избранные (правый клик по эмодзи — в/из избранного)</div><div class="epick" data-epick="${targetInputId}">${fav.map(e=>`<button type="button" data-eval="${e}" data-efav="1">${e}</button>`).join('')}</div>`:''}
  ${rec.length?`<div style="font-size:10px;color:var(--soft);margin-top:2px">🕘 Недавние</div><div class="epick" data-epick="${targetInputId}">${rec.slice(0,12).map(e=>`<button type="button" data-eval="${e}">${e}</button>`).join('')}</div>`:''}
  <div class="epick" data-epick="${targetInputId}">${EMOJI_CATS['Частые'].map(e=>`<button type="button" data-eval="${e}">${e}</button>`).join('')}</div>
  <div class="ep-drawer" data-ep-drawer="${targetInputId}" style="display:none;margin-top:5px;padding:6px;border:1px solid var(--line);border-radius:8px;background:var(--th-bg);max-height:190px;overflow-y:auto">
   ${Object.entries(EMOJI_CATS).map(([cat,arr])=>`<div style="font-size:10.5px;color:var(--soft);margin:4px 0 2px">${cat}</div><div class="epick" data-epick="${targetInputId}">${arr.map(e=>`<button type="button" data-eval="${e}">${e}</button>`).join('')}</div>`).join('')}
  </div>
 </div>`;
}

// -------------------------------------------------------------------------
// 8. SAFE SCHEMA MIGRATION MANAGER (20)
// -------------------------------------------------------------------------
const CURRENT_SCHEMA_VERSION=64;
async function runSafeMigrations(idbGet,idbSet,C){
 try{
  const prevVer=await idbGet('schema_version'),histRaw=await idbGet('schema_history'),hist=histRaw?JSON.parse(histRaw):[];
  if(String(prevVer||'')!==String(CURRENT_SCHEMA_VERSION)){hist.push({ts:Date.now(),from:prevVer||'init',to:CURRENT_SCHEMA_VERSION,bases:Object.keys((C&&C.S&&C.S())||{}).length});if(hist.length>30)hist.length=30;await idbSet('schema_version',String(CURRENT_SCHEMA_VERSION));await idbSet('schema_history',JSON.stringify(hist));}
 }catch(e){}
 try{
  const stored=Number(await idbGet('schema_ver'))||0;
  if(stored>=CURRENT_SCHEMA_VERSION)return{migrated:false,version:stored};
  // Only create pre-migration snapshot if existing records exist
  if(Object.keys(C.DB.rec||{}).length>0){
   await idbSet('pre_migration_backup_v'+stored,JSON.stringify({ts:Date.now(),fromVer:stored,rec:C.DB.rec,del:C.DB.del}));
  }
  // Safe non-destructive idempotent checks (does not alter user data!)
  await idbSet('schema_ver',String(CURRENT_SCHEMA_VERSION));
  return{migrated:true,from:stored,to:CURRENT_SCHEMA_VERSION};
 }catch(e){
  return{migrated:false,error:String(e)};
 }
}


// 9. EMOJI STUDIO: RUSSIAN SEARCH, RECENT & FAVORITES (14)
const EMOJI_KW={
 'деньги':['💰','🪙','💸','💳','🏦','🧾','⚖️','💵','💶','💷','💹'],
 'финанс':['💰','🪙','💸','💳','🏦','🧾','📊','📈'],
 'дом':['🏡','🏠','🛋️','🪑','🛏️','🪴','🧹','🧺','🔨','🔧','🔑','🪟','🚪'],
 'ремонт':['🔨','🔧','🪛','🛠️','🪜','🏡','📐','📏'],
 'кот':['🐱','🐈','🐈‍⬛','🐾','🦁'],
 'кошк':['🐱','🐈','🐈‍⬛','🐾'],
 'еда':['🥐','🥗','🥑','🍎','🍓','🥕','🍳','🍲','🍵','☕','🥥','🍞','🧀','🍗','🍕','🍜','🍰','🎂'],
 'питани':['🥗','🥑','🍎','🥕','🍳','🍲','🥐','🍵'],
 'кофе':['☕','🥐','🫖','🧋'],
 'чай':['🍵','🫖','☕'],
 'спорт':['🏋️','🏃‍♀️','🧘‍♀️','🚴','🏊','💪','⚽','🎾','🤸'],
 'фитнес':['🏋️','🧘‍♀️','🏃‍♀️','💪','🤸'],
 'здоров':['🩺','💊','🧪','🩸','🧬','🦷','💧','😴','🌡️','❤️'],
 'врач':['🩺','🏥','💊','🧪','👩‍⚕️'],
 'уход':['🧴','🪞','💄','🧼','🫧','🛁','🚿','💅','✨'],
 'красот':['🧴','💄','💅','🪞','👗','👠','💎','🌸'],
 'гардероб':['👗','👚','🧥','👠','👜','🕶️','🧣','👒'],
 'работа':['💼','💻','📊','📈','📋','📝','📞','📧','🏢','🤝'],
 'задач':['✅','☑️','📋','📝','📌','🎯','🔥','⚡','⏳','📅'],
 'план':['📅','🗓️','🎯','🧭','🏁','🚀','⏰','⏱️'],
 'время':['⏰','⏱️','⏳','🕰️','⌚','📅'],
 'книг':['📚','📖','📕','📗','📘','📙','📓','🧠','🎓'],
 'учеб':['🎓','📚','📖','🧠','💻','✏️','📝'],
 'машин':['🚗','🚕','🚙','⛽','🛞','🔧','🚦'],
 'авто':['🚗','⛽','🛞','🔧','🗺️'],
 'поездк':['✈️','🗺️','🧳','🏖️','🏔️','🚂','🏨','🌍'],
 'путешеств':['✈️','🗺️','🧳','🌍','🏖️','🏔️','🏕️'],
 'любов':['❤️','🤍','🤎','🫶','🥰','😍','💕','💖','🌷','🌹'],
 'сердц':['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💕','💖'],
 'духов':['🌙','🕌','🕋','🤲','📿','📖','🕊️','✨','🌿'],
 'намаз':['🕌','🕋','🤲','📿','🌙'],
 'природ':['🌿','🌱','🌾','🌷','🌸','🌹','🌻','🍃','🍂','🌊','🌈','☀️','🌙','⭐'],
 'цвет':['🌷','🌸','🌹','🌺','🌻','🌼','💐'],
 'подар':['🎁','🎀','🎈','🎉','🎂','💐','💎'],
 'покуп':['🛒','🛍️','📦','💳','🎁','🧾'],
 'музык':['🎵','🎶','🎧','🎹','🎙️'],
 'кино':['🎬','🎞️','🎥','🍿'],
 'идея':['💡','✨','🧠','🚀','🎨'],
 'сон':['😴','🌙','🛏️','💤'],
 'вода':['💧','💦','🌊','🧊']
};

function _getLS(k){try{const a=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(a)?a:[];}catch(e){return[];}}
function _setLS(k,a){try{localStorage.setItem(k,JSON.stringify(a));}catch(e){}}
function trackRecentEmoji(em){
 if(!em)return;
 let rec=_getLS('lifeos_em_recent').filter(x=>x!==em);
 rec.unshift(em);if(rec.length>18)rec.length=18;
 _setLS('lifeos_em_recent',rec);
}
function toggleFavEmoji(em){
 if(!em)return false;
 let fav=_getLS('lifeos_em_fav');
 const has=fav.includes(em);
 fav=has?fav.filter(x=>x!==em):[em,...fav].slice(0,24);
 _setLS('lifeos_em_fav',fav);
 return !has;
}
function searchEmojisByText(q){
 q=(q||'').trim().toLowerCase();
 if(!q)return null;
 const hits=new Set();
 Object.entries(EMOJI_KW).forEach(([kw,arr])=>{if(kw.includes(q)||q.includes(kw))arr.forEach(e=>hits.add(e));});
 Object.entries(EMOJI_CATS).forEach(([cat,arr])=>{if(cat.toLowerCase().includes(q))arr.forEach(e=>hits.add(e));});
 return [...hits];
}

// 10. UNIFIED RECURRING ENGINE: MISSED INSTANCES VIEWER (6)
function scanMissedRecurring(C){
 const t=todayISO();
 const diffD=(a,b)=>{const pa=String(a).slice(0,10).split('-').map(Number),pb=String(b).slice(0,10).split('-').map(Number);if(pa.length<3||pb.length<3)return 0;return Math.round((Date.UTC(pa[0],pa[1]-1,pa[2])-Date.UTC(pb[0],pb[1]-1,pb[2]))/864e5);};
 const missed=[];
 const keysInDb=new Set(Object.values(C.DB.rec).filter(r=>r&&r.v&&r.v._recurKey).map(r=>r.v._recurKey));

 [[2,'Дело','Регулярное дело','rt'],[63,'Процедура','Процедура ухода','care']].forEach(([bn,tProp,relProp,pref])=>{
  C.list(bn).filter(r=>r.v['Активно']).forEach(r=>{
   const nd=C.get(r,'Следующая дата');
   if(!(nd instanceof Date))return;
   const iso=nd.getFullYear()+'-'+pad(nd.getMonth()+1)+'-'+pad(nd.getDate());
   if(iso<t){
    const rKey=pref+':'+r.id+':'+iso;
    missed.push({
     kind:pref,b:bn,rec:r,title:r.v[tProp]||'Правило',dueOrigin:iso,
     daysLate:diffD(t,iso),policy:r.v['Правило пропуска']||'Пропустить без переноса',
     rKey,alreadyCreated:keysInDb.has(rKey),relProp
    });
   }
  });
 });
 C.list(56).filter(r=>(r.v['Статус']||'Активна')=='Активна').forEach(r=>{
  const nd=C.get(r,'Следующее списание');
  if(!(nd instanceof Date))return;
  const iso=nd.getFullYear()+'-'+pad(nd.getMonth()+1)+'-'+pad(nd.getDate());
  if(iso<t){
   const rKey='pay:'+r.id+':'+iso;
   missed.push({
    kind:'pay',b:56,rec:r,title:(r.v['Название']||'Подписка')+' ('+(r.v['Сумма платежа, ₽']||0)+' ₽)',
    dueOrigin:iso,daysLate:diffD(t,iso),policy:'Создать плановый платёж (требует подтверждения)',
    rKey,alreadyCreated:keysInDb.has(rKey)
   });
  }
 });
 missed.sort((a,b)=>b.daysLate-a.daysLate);
 return missed;
}

function openMissedRecurModal(API){
 const{esc,C,all,toast,save}=API;
 function draw(){
  const items=scanMissedRecurring(C);
  const m=$('#v6modal'),box=$('#v6modal_box');if(!m||!box)return;
  _prepV6Box(box);box.style.maxWidth='760px';
  box.innerHTML=`<div class="bm-head"><h2>🔁 Пропущенные регулярные события (${items.length})</h2><button class="sm sec" data-v6close="1">✕</button></div>
  <div class="bm-body">
   <div class="callout brown" style="font-size:12px">Единый движок повторов (№2 Рутины · №63 Уход · №56 Подписки) с защитой от дублей (<code>_recurKey</code>). Выбери действие для каждого пропущенного события — ничего не создаётся и не списывается без твоего подтверждения.</div>
   ${items.length?items.map((it,i)=>`<div class="bsec" style="padding:9px 11px;margin-bottom:7px">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
     <div><b>${it.kind=='pay'?'💳':it.kind=='care'?'🧴':'🔁'} ${esc(it.title)}</b>
      <div class="cnt">Исходная дата: <b>${it.dueOrigin}</b> (просрочено на ${it.daysLate} дн.) · Политика: ${esc(it.policy)}</div>
     </div>
     <div style="display:flex;gap:5px;flex-wrap:wrap">
      ${it.kind!='pay'?`<button class="sm" data-mr-act="${i}|create" ${it.alreadyCreated?'disabled':''}>${it.alreadyCreated?'✓ Уже создана':'➕ Создать на сегодня'}</button>
       <button class="sm sec" data-mr-act="${i}|skip">⏭ Пропустить</button>
       <button class="sm sec" data-mr-act="${i}|shift">↻ Сдвинуть цикл от сегодня</button>`
       :`<button class="sm" data-mr-act="${i}|pay" ${it.alreadyCreated?'disabled':''}>${it.alreadyCreated?'✓ Создан':'💳 Создать план. платёж'}</button>`}
     </div>
    </div>
   </div>`).join(''):'<div class="sub-ok">✅ Пропущенных регулярных дел, процедур и платежей нет!</div>'}
  </div>
  <div class="bm-foot"><span class="cnt">Финансовые платежи никогда не проводятся автоматически — только в статусе «Запланировано»</span><button class="sm sec" data-v6close="1">Закрыть</button></div>`;
  m.className='modal on';
  box.onclick=e=>{
   if(e.target.closest('[data-v6close]')){m.className='modal';return;}
   const btn=e.target.closest('[data-mr-act]');if(!btn)return;
   const[idxStr,act]=btn.dataset.mrAct.split('|'),it=items[+idxStr];if(!it)return;
   const t=todayISO();
   if(act=='create'){
    const vals={'Название':it.title,'Тип':'Задача','Статус':'Не начато','Дата':{s:t,e:null},'_recurKey':it.rKey,'_dueOrigin':it.dueOrigin};
    vals[it.relProp]=[it.rec.id];
    if(it.b==2&&it.rec.v['Сфера жизни'])vals['Сфера жизни']=it.rec.v['Сфера жизни'];
    C.create(1,vals);all();save();toast('✅ Задача создана на сегодня','ok');draw();
   }else if(act=='skip'||act=='shift'){
    C.setv(it.rec,'Дата старта / последнего выполнения',{s:t,e:null});
    all();save();toast(act=='skip'?'⏭ Пропущено — цикл обновлён':'↻ Цикл сдвинут от сегодня','ok');draw();
   }else if(act=='pay'){
    const vals={'Название':it.rec.v['Название']||'Подписка','Тип операции':'Расход','Статус':'Запланировано','Сумма':Number(it.rec.v['Сумма платежа, ₽'])||0,'Дата':{s:it.dueOrigin,e:null},'Платёж-правило':[it.rec.id],'_recurKey':it.rKey};
    if(it.rec.v['Счёт'])vals['Счёт']=it.rec.v['Счёт'];
    if(it.rec.v['Категория'])vals['Категория и бюджет']=it.rec.v['Категория'];
    C.create(11,vals);all();save();toast('💳 Создан плановый платёж (подтверди его в Финансах)','ok');draw();
   }
  };
 }
 draw();
}

// 11. MODAL FOCUS TRAP (12: WCAG Tab/Shift+Tab trapping inside open dialogs)
document.addEventListener('keydown',e=>{
 if(e.key!='Tab')return;
 const openModals=[...$$('.modal.on'),...$$('#ap-studio.on')];
 if(!openModals.length)return;
 openModals.sort((a,b)=>(parseInt(getComputedStyle(b).zIndex)||0)-(parseInt(getComputedStyle(a).zIndex)||0));
 const top=openModals[0];
 const focusable=Array.from(top.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(el=>el.offsetParent!==null);
 if(!focusable.length)return;
 const first=focusable[0],last=focusable[focusable.length-1];
 if(e.shiftKey){
  if(document.activeElement===first||!top.contains(document.activeElement)){e.preventDefault();last.focus();}
 }else{
  if(document.activeElement===last||!top.contains(document.activeElement)){e.preventDefault();first.focus();}
 }
});

root.V64PRO={
 ACCESS,UIDialog,
 setConflictPersister,loadConflicts,getConflicts,recordConflict,diffRecordFields,openConflictModal,
 setNotifPersister,loadNotifs,getNotifs,unreadNotifCount,pushNotif,scanAndGenerateNotifs,openNotifCenterModal,
 openSmartPlannerModal,openSystemHealthModal,
 EMOJI_CATS,EMOJI_KW,renderEmojiStudioHTML,trackRecentEmoji,toggleFavEmoji,searchEmojisByText,scanMissedRecurring,openMissedRecurModal,
 CURRENT_SCHEMA_VERSION,runSafeMigrations
};
})(typeof window!='undefined'?window:globalThis);
