// Life OS v6.7.3 · ext-io-integrations.js
// Раздел 13 (Импорт MD/CSV/HTML, Экспорт страниц/баз/пространства в MD/CSV/HTML/PDF/JSON, Программный экспорт)
// Раздел 14 (Интеграции внешних сервисов, Developer API window.LIFEOS_API, Вебхуки, Workers Beta).
(function(root){
 'use strict';
 const _esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
 const CONN_KEY='lifeos_integrations_v1';
 const WORKERS_KEY='lifeos_workers_v1';
 const EXPORT_JOBS={};

 const SERVICES=[
  {id:'gdrive',name:'Google Drive',icon:'📁'},
  {id:'slack',name:'Slack',icon:'💬'},
  {id:'github',name:'GitHub',icon:'🐙'},
  {id:'jira',name:'Jira',icon:'🟦'},
  {id:'asana',name:'Asana',icon:'🟠'},
  {id:'teams',name:'Microsoft Teams',icon:'🟣'},
  {id:'onedrive',name:'OneDrive',icon:'☁️'},
  {id:'box',name:'Box',icon:'📦'},
  {id:'salesforce',name:'Salesforce',icon:'⚡'},
  {id:'webhook',name:'Custom Webhook / API',icon:'🔗'}
 ];

 // === 13.2 IMPORT HTML / MARKDOWN ===
 function importHtmlAsPage(htmlText,fileName,API){
  const{P_MAP,savePageMeta,applyMeta,all,toast}=API;
  const doc=new DOMParser().parseFromString(String(htmlText||''),'text/html');
  const ttl=(doc.querySelector('title,h1')&&doc.querySelector('title,h1').textContent.trim())||(fileName||'Импорт HTML').replace(/\.\w+$/,'');
  const txt=(doc.body&&doc.body.innerText||'').trim();
  const id='imp_'+Date.now().toString(36).slice(-5);
  const pg={id,icon:'📄',title:ttl.slice(0,80),sub:'Импортировано из HTML',parent:'',level:0,links:['P0'],btns:[],blocks:[{type:'html',title:ttl,text:txt,style:'default'}]};
  if(Array.isArray(window.PAGES))window.PAGES.push(pg);
  if(P_MAP)P_MAP[id]=pg;
  if(savePageMeta)savePageMeta(id);
  if(applyMeta)applyMeta();
  if(all)all();
  if(toast)toast('📥 Страница «'+ttl+'» импортирована из HTML','ok');
  return pg;
 }

 function importMarkdownAsPage(mdText,fileName,API){
  const{P_MAP,savePageMeta,applyMeta,all,toast}=API;
  const raw=String(mdText||'').trim();
  const h1=/^#\s+(.+)$/m.exec(raw);
  const ttl=(h1&&h1[1].trim())||(fileName||'Импорт Markdown').replace(/\.\w+$/,'');
  const id='imp_'+Date.now().toString(36).slice(-5);
  const pg={id,icon:'📝',title:ttl.slice(0,80),sub:'Импортировано из Markdown',parent:'',level:0,links:['P0'],btns:[],blocks:[{type:'html',title:ttl,text:raw,style:'default'}]};
  if(Array.isArray(window.PAGES))window.PAGES.push(pg);
  if(P_MAP)P_MAP[id]=pg;
  if(savePageMeta)savePageMeta(id);
  if(applyMeta)applyMeta();
  if(all)all();
  if(toast)toast('📥 Страница «'+ttl+'» импортирована из Markdown','ok');
  return pg;
 }

 // === 13.3 EXPORT PAGE / BASE / WORKSPACE (MD / HTML / CSV / JSON / PDF) ===
 function pageToMarkdown(p){
  if(!p)return'';
  const lines=['# '+(p.icon?p.icon+' ':'')+p.title];
  if(p.sub)lines.push('',p.sub);
  if(p.ayat)lines.push('','> '+p.ayat);
  (p.blocks||[]).forEach(b=>{
   if(b.title)lines.push('','## '+b.title);
   if(b.text)lines.push('',b.text);
  });
  return lines.join('\n');
 }

 function exportPageAs(p,fmt,toastFn){
  if(!p)return;
  const slug=(p.id||'page').replace(/[^a-z0-9_-]/gi,'_');
  if(fmt==='md'){
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([pageToMarkdown(p)],{type:'text/markdown;charset=utf-8'}));
   a.download=slug+'.md';a.click();
   if(toastFn)toastFn('⬇ Страница выгружена в Markdown','ok');
  }else if(fmt==='html'){
   const html=`<!doctype html><html lang="ru"><meta charset="utf-8"><title>${_esc(p.title)}</title><body style="font-family:Georgia,serif;max-width:760px;margin:40px auto;line-height:1.65;color:#2c2a27"><h1>${_esc((p.icon||'')+' '+p.title)}</h1><pre style="white-space:pre-wrap;font-family:inherit">${_esc(pageToMarkdown(p))}</pre></body></html>`;
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
   a.download=slug+'.html';a.click();
   if(toastFn)toastFn('⬇ Страница выгружена в HTML','ok');
  }else if(fmt==='pdf'){
   window.print();
  }
 }

 // === 13.4 PROGRAMMATIC WORKSPACE EXPORT JOB (Admin API style) ===
 function startWorkspaceExportJob(C,opts){
  opts=opts||{};
  const jobId='exp_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,6);
  const job={id:jobId,status:'running',createdAt:Date.now(),includeFiles:opts.includeFiles!==false,payload:null};
  EXPORT_JOBS[jobId]=job;
  const data={
   version:'6.8.0',
   exportedAt:new Date().toISOString(),
   pages:window.PAGES||[],
   schema:window.SCHEMA||{},
   records:C?C.DB.rec:{},
   deleted:C?C.DB.del:{}
  };
  job.payload=JSON.stringify(data,null,2);
  job.size=job.payload.length;
  job.status='ready';
  job.completedAt=Date.now();
  return{jobId,status:job.status,size:job.size};
 }
 function getExportJobStatus(jobId){
  const j=EXPORT_JOBS[jobId];
  return j?{jobId:j.id,status:j.status,size:j.size,createdAt:j.createdAt,completedAt:j.completedAt}:{jobId,status:'not_found'};
 }
 function downloadExportJob(jobId,toastFn){
  const j=EXPORT_JOBS[jobId];
  if(!j||j.status!=='ready'||!j.payload)return false;
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([j.payload],{type:'application/json'}));
  a.download='lifeos-workspace-'+jobId+'.json';a.click();
  if(toastFn)toastFn('⬇ Архив рабочего пространства скачан ('+Math.round(j.size/1024)+' КБ)','ok');
  return true;
 }

 // === 14.1–14.2 EXTERNAL INTEGRATIONS & WEBHOOKS ===
 function loadConnections(){try{return JSON.parse(localStorage.getItem(CONN_KEY)||'[]');}catch(e){return[];}}
 function saveConnections(arr){try{localStorage.setItem(CONN_KEY,JSON.stringify(arr||[]));}catch(e){}}

 async function triggerWebhook(url,payload){
  if(!url||!/^https?:\/\//i.test(url))return{ok:false,error:'Некорректный URL'};
  try{
   const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload||{})});
   return{ok:res.ok,status:res.status};
  }catch(e){return{ok:false,error:String(e.message||e)};}
 }

 // === 14.3 DEVELOPER API (window.LIFEOS_API) ===
 function initDeveloperApi(API){
  const{C,P_MAP,savePageMeta,applyMeta,save,all}=API;
  const listeners={};
  const api={
   version:'6.8.0',
   readPage:pid=>P_MAP&&P_MAP[pid]?JSON.parse(JSON.stringify(P_MAP[pid])):null,
   createPage:(titleTxt,parentId)=>{
    const id='api_'+Date.now().toString(36).slice(-5);
    const pg={id,icon:'📄',title:String(titleTxt||'Новая страница'),parent:parentId||'',level:parentId?1:0,links:['P0'],btns:[],blocks:[]};
    if(Array.isArray(window.PAGES))window.PAGES.push(pg);
    if(P_MAP)P_MAP[id]=pg;
    if(savePageMeta)savePageMeta(id);
    if(applyMeta)applyMeta();
    if(all)all();
    api.emit('page.created',{id,title:pg.title});
    return pg;
   },
   updatePage:(pid,patch)=>{
    const pg=P_MAP&&P_MAP[pid];if(!pg)return null;
    Object.assign(pg,patch||{});
    if(savePageMeta)savePageMeta(pid);
    if(all)all();
    api.emit('page.updated',{id:pid});
    return pg;
   },
   getBase:bnum=>C.base(bnum)?JSON.parse(JSON.stringify(C.base(bnum))):null,
   listRecords:bnum=>C.list(bnum),
   createRecord:(bnum,vals)=>{const r=C.create(bnum,vals||{});if(save)save();api.emit('record.created',{id:r.id,b:bnum});return r;},
   updateRecord:(recId,patch)=>{
    const r=C.DB.rec[recId];if(!r)return null;
    Object.entries(patch||{}).forEach(([k,v])=>C.setv(r,k,v,{noSnap:true}));
    if(save)save();api.emit('record.updated',{id:recId,b:r.b});return r;
   },
   addComment:(recId,text)=>{
    const r=C.DB.rec[recId];if(!r||!text)return false;
    const cm=Array.isArray(r.v._comments)?r.v._comments.slice():[];
    cm.push({id:'c_'+Date.now().toString(36),ts:Date.now(),text:String(text)});
    C.setv(r,'_comments',cm,{noSnap:true});if(save)save();
    api.emit('comment.created',{recId,text});return true;
   },
   on:(ev,fn)=>{(listeners[ev]=listeners[ev]||[]).push(fn);},
   emit:(ev,data)=>{(listeners[ev]||[]).forEach(fn=>{try{fn(data);}catch(e){}});},
   startExport:opts=>startWorkspaceExportJob(C,opts),
   exportStatus:getExportJobStatus
  };
  root.LIFEOS_API=api;
  return api;
 }

 // === 14.4 WORKERS BETA (Custom JS Tools & Workflows) ===
 function loadWorkers(){
  try{const a=JSON.parse(localStorage.getItem(WORKERS_KEY)||'[]');if(Array.isArray(a)&&a.length)return a;}catch(e){}
  return[{id:'wk_stat',name:'Сводка задач (Worker)',code:'const tasks = api.listRecords(1);\nreturn "Всего задач в №1: " + tasks.length;'}];
 }
 function saveWorkers(arr){try{localStorage.setItem(WORKERS_KEY,JSON.stringify(arr||[]));}catch(e){}}

 function runWorker(worker,API){
  const devApi=root.LIFEOS_API||initDeveloperApi(API);
  try{
   const fn=new Function('api',String(worker.code||'return "OK";'));
   const res=fn(devApi);
   return{ok:true,output:typeof res==='string'?res:JSON.stringify(res,null,2)};
  }catch(e){
   return{ok:false,output:'Ошибка Worker: '+String(e.message||e)};
  }
 }

 // === UI MODAL: IMPORT/EXPORT & INTEGRATIONS HUB (13 & 14) ===
 function openIoIntegrationsModal(API,initialTab){
  const{C,st,P_MAP,toast}=API;
  initDeveloperApi(API);
  let tab=initialTab||'io';
  let lastJobId='';

  const render=()=>{
   const m=document.getElementById('v6modal'),box=document.getElementById('v6modal_box');
   if(!m||!box)return;
   const curPage=st&&st.view==='page'&&P_MAP?P_MAP[st.page]:null;
   const tabsHtml=`<div class="bm-tabs">
    ${[['io','📦 Импорт / Экспорт (13)'],['ext','🔌 Интеграции (14.1–14.2)'],['api','🛠 Developer API (14.3)'],['workers','⚙️ Workers Beta (14.4)']].map(([k,l])=>`<button type="button" class="tab ${tab===k?'on':''}" data-io-tab="${k}">${l}</button>`).join('')}
   </div>`;

   let body='';
   if(tab==='io'){
    body=`<div class="bsec"><h4>📥 Импорт страниц (Markdown / HTML)</h4>
     <input type="file" id="io_imp_file" accept=".md,.markdown,.html,.htm,.txt">
    </div>
    <div class="bsec"><h4>📤 Экспорт текущей страницы${curPage?' («'+_esc(curPage.title)+'»)':''}</h4>
     <div style="display:flex;gap:6px;flex-wrap:wrap">
      <button type="button" class="sm sec" id="io_exp_md" ${curPage?'':'disabled'}>⬇ Markdown (.md)</button>
      <button type="button" class="sm sec" id="io_exp_html" ${curPage?'':'disabled'}>⬇ HTML (.html)</button>
      <button type="button" class="sm sec" id="io_exp_pdf">🖨 PDF (Печать)</button>
     </div>
    </div>
    <div class="bsec"><h4>🏢 Программный экспорт рабочего пространства (13.4 Admin API)</h4>
     <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
      <button type="button" class="sm pri" id="io_job_start">▶ Запустить экспорт</button>
      ${lastJobId?`<button type="button" class="sm sec" id="io_job_dl">⬇ Скачать архив (${_esc(lastJobId)})</button>`:''}
     </div>
    </div>`;
   }else if(tab==='ext'){
    const conns=loadConnections();
    body=`<div class="bsec"><h4>Подключить внешний сервис</h4>
     <div class="grid3">
      <div class="f"><label>Сервис</label><select id="io_srv">${SERVICES.map(s=>`<option value="${s.id}">${s.icon} ${s.name}</option>`).join('')}</select></div>
      <div class="f"><label>URL / Webhook / Endpoint</label><input id="io_url" placeholder="https://..."></div>
      <div class="f"><label>Токен / Ключ (опц.)</label><input id="io_tok" type="password" placeholder="••••"></div>
     </div>
     <button type="button" class="sm pri" id="io_conn_add">+ Подключить</button>
    </div>
    <div class="bsec"><h4>Подключённые сервисы (${conns.length})</h4>
     ${conns.map((c,i)=>`<div class="base-item"><span><b>${_esc(c.name)}</b> <small>${_esc((c.url||'').slice(0,48))}</small></span><span class="mini-acts"><button type="button" class="mini-btn" data-io-ping="${i}">⚡ Тест</button><button type="button" class="mini-btn del" data-io-cdel="${i}">×</button></span></div>`).join('')||'<div class="empty-box">Нет подключённых сервисов</div>'}
    </div>`;
   }else if(tab==='api'){
    body=`<p class="cnt">В браузере доступен программный интерфейс <code>window.LIFEOS_API</code> для внешних скриптов и расширений:</p>
    <pre class="rb-code" style="padding:10px;white-space:pre-wrap;display:block">LIFEOS_API.readPage('P0')
LIFEOS_API.createPage('Новая страница', 'P0')
LIFEOS_API.listRecords(1)
LIFEOS_API.createRecord(1, {'Название': 'Из API', 'Статус': 'Не начато'})
LIFEOS_API.updateRecord(recId, {'Статус': 'Завершено'})
LIFEOS_API.addComment(recId, 'Комментарий из API')
LIFEOS_API.on('record.created', e =&gt; console.log(e))
LIFEOS_API.startExport({includeFiles: true})</pre>`;
   }else if(tab==='workers'){
    const wks=loadWorkers();
    body=`<div class="bsec"><h4>Создать Worker (пользовательский код)</h4>
     <div class="f"><label>Название</label><input id="wk_nm" placeholder="Мой скрипт"></div>
     <div class="f"><label>JS-код (доступен объект <code>api</code>)</label><textarea id="wk_code" rows="3" style="font-family:monospace">return "Записей в №1: " + api.listRecords(1).length;</textarea></div>
     <button type="button" class="sm pri" id="wk_add">+ Сохранить Worker</button>
    </div>
    <div class="bsec"><h4>Мои Workers (${wks.length})</h4>
     ${wks.map((w,i)=>`<div class="base-item"><span><b>⚙️ ${_esc(w.name)}</b></span><span class="mini-acts"><button type="button" class="mini-btn pri" data-wk-run="${i}">▶ Запустить</button><button type="button" class="mini-btn del" data-wk-del="${i}">×</button></span></div>`).join('')}
    </div>
    <pre id="wk_out" class="rb-code" style="padding:8px;white-space:pre-wrap;display:block"></pre>`;
   }

   box.style.maxWidth='780px';
   box.innerHTML=`<div class="bm-head"><h2>🔌 Импорт, Экспорт и Интеграции (13–14)</h2><button class="sm sec" data-v6close="1">✕</button></div>${tabsHtml}<div class="bm-body">${body}</div>`;
   m.className='modal on';

   box.onchange=async e=>{
    if(e.target.id==='io_imp_file'){
     const f=e.target.files[0];if(!f)return;
     const txt=await f.text();
     if(/\.html?$/i.test(f.name))importHtmlAsPage(txt,f.name,API);
     else importMarkdownAsPage(txt,f.name,API);
    }
   };
   box.onclick=async e=>{
    const t=e.target;
    const tb=t.closest('[data-io-tab]');
    if(tb){tab=tb.dataset.ioTab;render();return;}
    if(t.id==='io_exp_md'&&curPage)exportPageAs(curPage,'md',toast);
    else if(t.id==='io_exp_html'&&curPage)exportPageAs(curPage,'html',toast);
    else if(t.id==='io_exp_pdf')exportPageAs(curPage||{title:'Life OS'},'pdf',toast);
    else if(t.id==='io_job_start'){const j=startWorkspaceExportJob(C,{includeFiles:true});lastJobId=j.jobId;if(toast)toast('✅ Экспорт готов ('+Math.round(j.size/1024)+' КБ)','ok');render();}
    else if(t.id==='io_job_dl'&&lastJobId)downloadExportJob(lastJobId,toast);
    else if(t.id==='io_conn_add'){
     const sid=document.getElementById('io_srv').value;
     const srv=SERVICES.find(s=>s.id===sid)||SERVICES[0];
     const list=loadConnections();
     list.unshift({id:'c_'+Date.now().toString(36),service:sid,name:srv.icon+' '+srv.name,url:document.getElementById('io_url').value.trim(),token:document.getElementById('io_tok').value.trim()});
     saveConnections(list);if(toast)toast('🔌 Подключено: '+srv.name,'ok');render();
    }else if(t.closest('[data-io-cdel]')){
     const list=loadConnections();list.splice(+t.closest('[data-io-cdel]').dataset.ioCdel,1);saveConnections(list);render();
    }else if(t.closest('[data-io-ping]')){
     const c=loadConnections()[+t.closest('[data-io-ping]').dataset.ioPing];
     const r=await triggerWebhook(c.url,{event:'ping',source:'Life OS',ts:Date.now()});
     if(toast)toast(r.ok?'✅ Вебхук ответил OK':'⚠️ '+(r.error||('HTTP '+r.status)),r.ok?'ok':'err');
    }else if(t.id==='wk_add'){
     const list=loadWorkers();
     list.unshift({id:'wk_'+Date.now().toString(36),name:document.getElementById('wk_nm').value.trim()||'Worker',code:document.getElementById('wk_code').value});
     saveWorkers(list);render();
    }else if(t.closest('[data-wk-del]')){
     const list=loadWorkers();list.splice(+t.closest('[data-wk-del]').dataset.wkDel,1);saveWorkers(list);render();
    }else if(t.closest('[data-wk-run]')){
     const w=loadWorkers()[+t.closest('[data-wk-run]').dataset.wkRun];
     const r=runWorker(w,API);
     (function(_el){if(_el)_el.textContent=r.output;})(document.getElementById('wk_out'));
    }
   };
  };
  render();
 }

 root.LIFEOS_EXT_IO={
  SERVICES,importHtmlAsPage,importMarkdownAsPage,exportPageAs,
  startWorkspaceExportJob,getExportJobStatus,downloadExportJob,
  loadConnections,saveConnections,triggerWebhook,initDeveloperApi,
  loadWorkers,saveWorkers,runWorker,openIoIntegrationsModal
 };
})(window);
