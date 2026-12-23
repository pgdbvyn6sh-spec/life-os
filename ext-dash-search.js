// Life OS v6.7.3 · ext-dash-search.js
// Раздел 10 (Визуализация: экспорт графиков в SVG/PNG, drill-down из графика к исходным записям)
// Раздел 11 (Навигация по истории Назад/Вперёд, недавние страницы, поиск по файлам/Медиатеке и ИИ-поиск).
(function(root){
 'use strict';
 const _esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
 const REC_PAGES_KEY='lifeos_recent_pages_v1';

 // === SECTION 10: CHART EXPORT (SVG / PNG) & DRILL-DOWN ===
 function exportChartSvg(chartBox,fileName){
  const svg=chartBox&&chartBox.querySelector('svg');
  if(!svg)return false;
  const cloneSvg=svg.cloneNode(true);
  cloneSvg.setAttribute('xmlns','http://www.w3.org/2000/svg');
  const xml=new XMLSerializer().serializeToString(cloneSvg);
  const blob=new Blob([xml],{type:'image/svg+xml;charset=utf-8'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=fileName||('chart-'+Date.now()+'.svg');
  a.click();
  return true;
 }

 function exportChartPng(chartBox,fileName,toastFn){
  const svg=chartBox&&chartBox.querySelector('svg');
  if(!svg)return false;
  const cloneSvg=svg.cloneNode(true);
  cloneSvg.setAttribute('xmlns','http://www.w3.org/2000/svg');
  const vb=(svg.getAttribute('viewBox')||'0 0 620 240').split(/\s+/).map(Number);
  const w=vb[2]||620,h=vb[3]||240;
  cloneSvg.setAttribute('width',String(w));
  cloneSvg.setAttribute('height',String(h));
  const xml=new XMLSerializer().serializeToString(cloneSvg);
  const url=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml;charset=utf-8'}));
  const img=new Image();
  img.onload=()=>{
   const cv=document.createElement('canvas');
   cv.width=w*2;cv.height=h*2;
   const ctx=cv.getContext('2d');
   ctx.fillStyle='#ffffff';
   ctx.fillRect(0,0,cv.width,cv.height);
   ctx.scale(2,2);
   ctx.drawImage(img,0,0,w,h);
   URL.revokeObjectURL(url);
   const a=document.createElement('a');
   a.href=cv.toDataURL('image/png');
   a.download=fileName||('chart-'+Date.now()+'.png');
   a.click();
   if(typeof toastFn==='function')toastFn('🖼 График сохранён в PNG','ok');
  };
  img.onerror=()=>{URL.revokeObjectURL(url);if(typeof toastFn==='function')toastFn('Не удалось экспортировать PNG','err');};
  img.src=url;
  return true;
 }

 function openChartDrillModal(baseNum,propName,groupVal,API){
  const{C,LF,title,openRec}=API;
  const m=document.getElementById('v6modal'),box=document.getElementById('v6modal_box');
  if(!m||!box||!C)return;
  const rows=C.list(+baseNum).filter(r=>{
   const raw=C.get(r,propName);
   const lbl=(raw instanceof Date)?(String(raw.getDate()).padStart(2,'0')+'.'+String(raw.getMonth()+1).padStart(2,'0')):(LF.fmt(raw)||'Без значения');
   return lbl===groupVal||String(LF.fmt(raw)||'Без значения')===groupVal;
  });
  box.style.maxWidth='640px';
  box.innerHTML=`<div class="bm-head"><h2>🔎 Исходные данные: ${_esc(propName)} = «${_esc(groupVal)}» (${rows.length})</h2><button class="sm sec" data-v6close="1">✕</button></div>
   <div class="bm-body">${rows.map(r=>`<div class="cv-item" data-cd-open="${r.id}"><span><b>${_esc(title(r))}</b></span><span class="cnt">${_esc(String(r.v['Статус']||''))}</span></div>`).join('')||'<div class="empty-box">Записи не найдены</div>'}</div>`;
  m.className='modal on';
  box.onclick=e=>{
   const it=e.target.closest('[data-cd-open]');
   if(!it)return;
   m.className='modal';
   if(typeof openRec==='function')openRec(it.dataset.cdOpen);
  };
 }

 // === SECTION 11: NAVIGATION HISTORY (BACK/FORWARD) & RECENT PAGES ===
 const NavHistory={
  stack:[],idx:-1,mute:false,
  push(entry){
   if(this.mute||!entry)return;
   const sig=entry.view+':'+(entry.view==='base'?entry.b:entry.page);
   const cur=this.stack[this.idx];
   if(cur&&cur.sig===sig)return;
   this.stack=this.stack.slice(0,this.idx+1);
   this.stack.push(Object.assign({sig,ts:Date.now()},entry));
   if(this.stack.length>50)this.stack.shift();
   this.idx=this.stack.length-1;
  },
  canBack(){return this.idx>0;},
  canForward(){return this.idx>=0&&this.idx<this.stack.length-1;},
  back(){if(!this.canBack())return null;this.idx--;return this.stack[this.idx];},
  forward(){if(!this.canForward())return null;this.idx++;return this.stack[this.idx];}
 };

 function trackRecentPage(pid){
  if(!pid)return;
  let arr=[];try{arr=JSON.parse(localStorage.getItem(REC_PAGES_KEY)||'[]');}catch(e){arr=[];}
  arr=arr.filter(x=>x!==pid);
  arr.unshift(pid);
  try{localStorage.setItem(REC_PAGES_KEY,JSON.stringify(arr.slice(0,12)));}catch(e){}
 }
 function getRecentPages(){
  try{return JSON.parse(localStorage.getItem(REC_PAGES_KEY)||'[]');}catch(e){return[];}
 }

 function searchFilesAndExternal(C,q){
  const ql=String(q||'').trim().toLowerCase();
  if(!ql)return[];
  const hits=[];
  Object.values(C.DB.rec||{}).forEach(r=>{
   if(!r||r.b<=0||(r.v&&r.v._trashed))return;
   (C.props(r.b)||[]).filter(p=>p.type==='file'||p.type==='files'||p.type==='url').forEach(p=>{
    const raw=String(r.v[p.name]||'');
    if(raw&&raw.toLowerCase().includes(ql)){
     hits.push({recId:r.id,b:r.b,prop:p.name,val:raw.slice(0,90)});
    }
   });
  });
  return hits.slice(0,20);
 }

 root.LIFEOS_EXT_DASH={
  exportChartSvg,exportChartPng,openChartDrillModal,
  NavHistory,trackRecentPage,getRecentPages,searchFilesAndExternal
 };
})(window);
