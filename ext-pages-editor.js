// Life OS v6.7.3 · ext-pages-editor.js
// Расширения страниц и редактора: история блоков, diff-сравнение, блокировка блоков,
// сохранение пользовательских блоков, цветовая палитра, управление таблицами и медиа-инспектор.
(function(root){
 'use strict';
 const _blockHist=new Map();
 const _customBlocksKey='lifeos_custom_blocks_v1';

 function recordBlockVersion(recId,blockId,snapshot,note){
  if(!recId||!blockId)return;
  const k=recId+'::'+blockId;
  const arr=_blockHist.get(k)||[];
  arr.unshift({ts:Date.now(),note:note||'',snapshot:snapshot});
  if(arr.length>30)arr.length=30;
  _blockHist.set(k,arr);
 }
 function getBlockHistory(recId,blockId){return (_blockHist.get(recId+'::'+blockId)||[]).slice();}

 function diffTextLines(a,b){
  const la=String(a||'').split('\n'),lb=String(b||'').split('\n');
  const max=Math.max(la.length,lb.length),out=[];
  for(let i=0;i<max;i++){
   if(la[i]===lb[i])continue;
   if(la[i]!==undefined)out.push('- '+la[i]);
   if(lb[i]!==undefined)out.push('+ '+lb[i]);
  }
  return out;
 }

 function saveCustomBlock(name,blockObj){
  if(!name||!blockObj)return[];
  let list=[];
  try{list=JSON.parse(localStorage.getItem(_customBlocksKey)||'[]');}catch(e){list=[];}
  list.unshift({id:'cb_'+Date.now().toString(36),name:String(name).trim(),block:blockObj,ts:Date.now()});
  if(list.length>50)list.length=50;
  try{localStorage.setItem(_customBlocksKey,JSON.stringify(list));}catch(e){}
  return list;
 }
 function listCustomBlocks(){
  try{return JSON.parse(localStorage.getItem(_customBlocksKey)||'[]');}catch(e){return[];}
 }

 function toggleBlockLock(rec,blockId){
  if(!rec||!rec.v||!blockId)return[];
  const s=new Set(Array.isArray(rec.v._lockedBlocks)?rec.v._lockedBlocks:[]);
  if(s.has(blockId))s.delete(blockId);else s.add(blockId);
  rec.v._lockedBlocks=[...s];
  return rec.v._lockedBlocks;
 }

 function applyBlockPalette(block,opts){
  if(!block||typeof block!='object')return block;
  opts=opts||{};
  if(opts.color!==undefined)block.textColor=opts.color;
  if(opts.bg!==undefined)block.bgColor=opts.bg;
  return block;
 }

 function mergeTableCells(grid,r0,c0,rSpan,cSpan){
  if(!Array.isArray(grid)||!grid.length)return grid;
  const cell=grid[r0]&&grid[r0][c0];
  if(!cell||typeof cell!='object')return grid;
  cell.rowSpan=Math.max(1,rSpan||1);
  cell.colSpan=Math.max(1,cSpan||1);
  for(let r=r0;r<Math.min(grid.length,r0+cell.rowSpan);r++){
   for(let c=c0;c<Math.min(grid[r].length,c0+cell.colSpan);c++){
    if(r===r0&&c===c0)continue;
    grid[r][c]={mergedInto:r0+':'+c0};
   }
  }
  return grid;
 }

 function moveTableRow(grid,fromIdx,toIdx){
  if(!Array.isArray(grid)||fromIdx<0||toIdx<0||fromIdx>=grid.length||toIdx>=grid.length)return grid;
  const[row]=grid.splice(fromIdx,1);grid.splice(toIdx,0,row);return grid;
 }
 function moveTableCol(grid,fromIdx,toIdx){
  if(!Array.isArray(grid))return grid;
  grid.forEach(row=>{
   if(!Array.isArray(row)||fromIdx<0||toIdx<0||fromIdx>=row.length||toIdx>=row.length)return;
   const[cell]=row.splice(fromIdx,1);row.splice(toIdx,0,cell);
  });
  return grid;
 }
 function calcTableColumn(grid,colIdx,mode){
  const vals=(grid||[]).map(r=>parseFloat(String((r&&r[colIdx]&&r[colIdx].text!=null?r[colIdx].text:(r&&r[colIdx]))||'').replace(',','.'))).filter(n=>!Number.isNaN(n));
  if(!vals.length)return 0;
  if(mode==='sum')return vals.reduce((a,b)=>a+b,0);
  if(mode==='avg')return vals.reduce((a,b)=>a+b,0)/vals.length;
  if(mode==='min')return Math.min.apply(null,vals);
  if(mode==='max')return Math.max.apply(null,vals);
  return vals.length;
 }


 // === PAGE TREE, BREADCRUMBS, TOC, BLOCK ANCHORS, PAGE TRASH & HISTORY (v6.7.2) ===
 const _PAGE_TRASH_KEY='lifeos_page_trash_v1';
 const _PAGE_HIST_KEY='lifeos_page_hist_v1';

 function _escP(s){return String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}

 function computePageDepth(pageId,pMap){
  let d=0,cur=pMap&&pMap[pageId];
  const seen=new Set();
  while(cur&&cur.parent&&pMap[cur.parent]&&!seen.has(cur.id)){
   seen.add(cur.id);d++;cur=pMap[cur.parent];
  }
  return d;
 }

 function buildBreadcrumbs(pageId,pMap){
  const chain=[];
  let cur=pMap&&pMap[pageId];
  const seen=new Set();
  while(cur&&!seen.has(cur.id)){
   seen.add(cur.id);
   chain.unshift({id:cur.id,title:cur.title||cur.id,icon:cur.icon||''});
   cur=cur.parent&&pMap[cur.parent]?pMap[cur.parent]:null;
  }
  return chain;
 }

 function renderBreadcrumbsHtml(pageId,pMap){
  const chain=buildBreadcrumbs(pageId,pMap);
  if(chain.length<2)return'';
  return`<nav class="breadcrumbs" aria-label="Навигация" style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;font-size:12px;opacity:.82;margin-bottom:6px">${chain.map((c,i)=>{
   const lbl=(c.icon?_escP(c.icon)+' ':'')+_escP(c.title);
   return i<chain.length-1?`<a href="#page/${_escP(c.id)}" data-page="${_escP(c.id)}" style="color:inherit;text-decoration:none">${lbl}</a><span>/</span>`:`<b>${lbl}</b>`;
  }).join('')}</nav>`;
 }

 function buildPageToc(containerEl){
  if(!containerEl)return[];
  const heads=[...containerEl.querySelectorAll('h1,h2,h3')];
  const out=[];
  heads.forEach((h,i)=>{
   const txt=(h.textContent||'').trim();if(!txt)return;
   if(!h.id)h.id='blk-h-'+i+'-'+txt.toLowerCase().replace(/[^a-zа-яё0-9]+/gi,'-').replace(/^-|-$/g,'').slice(0,28);
   out.push({id:h.id,level:Number(h.tagName.slice(1)),text:txt});
  });
  return out;
 }

 function openTocModal(containerEl){
  const items=buildPageToc(containerEl);
  const m=document.getElementById('v6modal'),box=document.getElementById('v6modal_box');
  if(!m||!box)return;
  box.style.maxWidth='460px';
  box.innerHTML=`<div class="bm-head"><h2>📑 Оглавление страницы (${items.length})</h2><button class="sm sec" data-v6close="1">✕</button></div>
   <div class="bm-body">${items.length?items.map(it=>`<div class="qf-item" data-toc-go="${_escP(it.id)}" style="padding-left:${(it.level-1)*14+8}px"><span>${_escP(it.text)}</span><button type="button" class="mini-btn" data-blk-copy="${_escP(it.id)}" title="Копировать ссылку на блок">🔗</button></div>`).join(''):'<div class="empty-box">На этой странице пока нет заголовков H1–H3</div>'}</div>`;
  m.className='modal on';
  box.onclick=e=>{
   const cp=e.target.closest('[data-blk-copy]');
   if(cp){
    e.stopPropagation();
    const url=location.origin+location.pathname+location.hash.split('#blk-')[0]+'#'+cp.dataset.blkCopy;
    if(navigator.clipboard)navigator.clipboard.writeText(url).catch(()=>{});
    if(window.toast)window.toast('🔗 Ссылка на блок скопирована','ok');
    return;
   }
   const go=e.target.closest('[data-toc-go]');
   if(go){
    m.className='modal';
    const el=document.getElementById(go.dataset.tocGo);
    if(el){el.scrollIntoView({behavior:'smooth',block:'start'});el.style.outline='2px solid var(--brown,#8a5a44)';setTimeout(()=>{el.style.outline='';},1600);}
   }
  };
 }

 function copyBlockAnchor(blockId){
  if(!blockId)return'';
  const url=location.origin+location.pathname+location.hash.split('#blk-')[0]+'#'+blockId;
  if(navigator.clipboard)navigator.clipboard.writeText(url).catch(()=>{});
  return url;
 }

 function pushPageTrash(pageObj){
  if(!pageObj||!pageObj.id)return[];
  let list=[];try{list=JSON.parse(localStorage.getItem(_PAGE_TRASH_KEY)||'[]');}catch(e){list=[];}
  list.unshift({ts:Date.now(),page:JSON.parse(JSON.stringify(pageObj))});
  if(list.length>40)list.length=40;
  try{localStorage.setItem(_PAGE_TRASH_KEY,JSON.stringify(list));}catch(e){}
  return list;
 }
 function getPageTrash(){try{return JSON.parse(localStorage.getItem(_PAGE_TRASH_KEY)||'[]');}catch(e){return[];}}
 function removePageTrash(idx){
  const list=getPageTrash();list.splice(idx,1);
  try{localStorage.setItem(_PAGE_TRASH_KEY,JSON.stringify(list));}catch(e){}
  return list;
 }

 function recordPageVersion(pageObj,note){
  if(!pageObj||!pageObj.id)return;
  let all={};try{all=JSON.parse(localStorage.getItem(_PAGE_HIST_KEY)||'{}');}catch(e){all={};}
  const arr=all[pageObj.id]||[];
  arr.unshift({ts:Date.now(),note:note||'Сохранение',snap:JSON.parse(JSON.stringify(pageObj))});
  if(arr.length>20)arr.length=20;
  all[pageObj.id]=arr;
  try{localStorage.setItem(_PAGE_HIST_KEY,JSON.stringify(all));}catch(e){}
 }
 function getPageHistory(pageId){
  try{return (JSON.parse(localStorage.getItem(_PAGE_HIST_KEY)||'{}')[pageId])||[];}catch(e){return[];}
 }

 function openPageHistoryModal(pageId,API){
  const list=getPageHistory(pageId);
  const m=document.getElementById('v6modal'),box=document.getElementById('v6modal_box');
  if(!m||!box)return;
  box.style.maxWidth='620px';
  box.innerHTML=`<div class="bm-head"><h2>🕒 История версий страницы (${list.length})</h2><button class="sm sec" data-v6close="1">✕</button></div>
   <div class="bm-body">${list.length?list.map((it,i)=>`<div class="qf-item" style="justify-content:space-between"><span>${new Date(it.ts).toLocaleString('ru-RU')} · ${_escP(it.note||'Версия')}</span><button type="button" class="mini-btn" data-pgh-res="${i}">↩ Восстановить</button></div>`).join(''):'<div class="empty-box">Снимков этой страницы пока нет</div>'}</div>`;
  m.className='modal on';
  box.onclick=e=>{
   const b=e.target.closest('[data-pgh-res]');
   if(!b)return;
   const item=list[+b.dataset.pghRes];if(!item||!item.snap)return;
   const p=API.P_MAP[pageId];
   if(p){Object.assign(p,item.snap);API.savePageMeta(pageId);if(API.applyMeta)API.applyMeta();if(API.all)API.all();if(API.toast)API.toast('↩ Версия страницы восстановлена','ok');}
   m.className='modal';
  };
 }

 function openPageTrashModal(API){
  const list=getPageTrash();
  const m=document.getElementById('v6modal'),box=document.getElementById('v6modal_box');
  if(!m||!box)return;
  box.style.maxWidth='580px';
  box.innerHTML=`<div class="bm-head"><h2>🗑 Корзина страниц (${list.length})</h2><button class="sm sec" data-v6close="1">✕</button></div>
   <div class="bm-body">${list.length?list.map((it,i)=>`<div class="qf-item" style="justify-content:space-between"><span>${_escP(it.page.icon||'📄')} ${_escP(it.page.title||it.page.id)} <small>${new Date(it.ts).toLocaleString('ru-RU')}</small></span><button type="button" class="mini-btn" data-pgtr-res="${i}">↩ Восстановить</button></div>`).join(''):'<div class="empty-box">Корзина страниц пуста</div>'}</div>`;
  m.className='modal on';
  box.onclick=e=>{
   const b=e.target.closest('[data-pgtr-res]');
   if(!b)return;
   const idx=+b.dataset.pgtrRes,item=list[idx];if(!item||!item.page)return;
   if(!API.P_MAP[item.page.id]){window.PAGES.push(item.page);API.P_MAP[item.page.id]=item.page;}
   API.savePageMeta(item.page.id);removePageTrash(idx);
   if(API.applyMeta)API.applyMeta();if(API.all)API.all();if(API.toast)API.toast('↩ Страница восстановлена','ok');
   openPageTrashModal(API);
  };
 }

 root.LIFEOS_EXT_EDITOR={
  recordBlockVersion,getBlockHistory,diffTextLines,
  saveCustomBlock,listCustomBlocks,toggleBlockLock,applyBlockPalette,
  mergeTableCells,moveTableRow,moveTableCol,calcTableColumn,
  computePageDepth,buildBreadcrumbs,renderBreadcrumbsHtml,buildPageToc,openTocModal,copyBlockAnchor,
  pushPageTrash,getPageTrash,removePageTrash,recordPageVersion,getPageHistory,openPageHistoryModal,openPageTrashModal
 };
})(window);
