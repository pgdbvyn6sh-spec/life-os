// Life OS v6.7.3 · ext-ui-security.js
// Раздел 15 (Персонализация: полноширинный режим, плотность баз, язык, формат дат, часовой пояс)
// Раздел 16 (Безопасность: верификация страниц, Zero Data Retention для AI, контроль экспорта, события безопасности).
(function(root){
 'use strict';
 const _esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
 const PREFS_KEY='lifeos_prefs_v15';
 const SEC_KEY='lifeos_sec_v16';
 const SEC_EVENTS_KEY='lifeos_sec_events_v16';

 function loadPrefs(){
  try{
   const p=JSON.parse(localStorage.getItem(PREFS_KEY)||'{}');
   return Object.assign({fullWidth:false,density:'normal',lang:'ru',dateFormat:'DD.MM.YYYY',timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||'Europe/Moscow'},p||{});
  }catch(e){return{fullWidth:false,density:'normal',lang:'ru',dateFormat:'DD.MM.YYYY',timezone:'Europe/Moscow'};}
 }
 function savePrefs(p){try{localStorage.setItem(PREFS_KEY,JSON.stringify(p||{}));}catch(e){}}

 function applyPersonalizationPrefs(){
  const p=loadPrefs();
  document.body.classList.toggle('full-width',!!p.fullWidth);
  document.body.classList.toggle('density-compact',p.density==='compact');
  document.body.classList.toggle('density-cozy',p.density==='cozy');
  document.documentElement.lang=p.lang||'ru';
  return p;
 }

 function formatDateByPref(d){
  if(!(d instanceof Date)||isNaN(d))return'';
  const p=loadPrefs(),dd=String(d.getDate()).padStart(2,'0'),mm=String(d.getMonth()+1).padStart(2,'0'),yy=d.getFullYear();
  if(p.dateFormat==='YYYY-MM-DD')return`${yy}-${mm}-${dd}`;
  if(p.dateFormat==='MM/DD/YYYY')return`${mm}/${dd}/${yy}`;
  return`${dd}.${mm}.${yy}`;
 }

 // === SECTION 16: SECURITY & DATA CONTROL ===
 function loadSecurityCfg(){
  try{
   const s=JSON.parse(localStorage.getItem(SEC_KEY)||'{}');
   return Object.assign({zeroDataRetention:true,blockExternalExport:false,aiAgentsEnabled:true,verifiedPages:{}},s||{});
  }catch(e){return{zeroDataRetention:true,blockExternalExport:false,aiAgentsEnabled:true,verifiedPages:{}};}
 }
 function saveSecurityCfg(s){try{localStorage.setItem(SEC_KEY,JSON.stringify(s||{}));}catch(e){}}

 function logSecurityEvent(kind,detail){
  let arr=[];try{arr=JSON.parse(localStorage.getItem(SEC_EVENTS_KEY)||'[]');}catch(e){arr=[];}
  arr.unshift({ts:Date.now(),kind:String(kind||'event'),detail:String(detail||'')});
  try{localStorage.setItem(SEC_EVENTS_KEY,JSON.stringify(arr.slice(0,100)));}catch(e){}
 }
 function getSecurityEvents(){
  try{return JSON.parse(localStorage.getItem(SEC_EVENTS_KEY)||'[]');}catch(e){return[];}
 }

 function togglePageVerified(pid,toastFn){
  if(!pid)return false;
  const s=loadSecurityCfg();
  s.verifiedPages=s.verifiedPages||{};
  if(s.verifiedPages[pid]){
   delete s.verifiedPages[pid];
   logSecurityEvent('page.unverified','Снята верификация страницы '+pid);
   if(typeof toastFn==='function')toastFn('Верификация страницы снята','ok');
  }else{
   s.verifiedPages[pid]={verifiedAt:Date.now(),by:'Владелец'};
   logSecurityEvent('page.verified','Верифицирована страница '+pid);
   if(typeof toastFn==='function')toastFn('✅ Страница верифицирована','ok');
  }
  saveSecurityCfg(s);
  return!!s.verifiedPages[pid];
 }

 function isPageVerified(pid){
  const s=loadSecurityCfg();
  return!!(s.verifiedPages&&s.verifiedPages[pid]);
 }

 function openPrefsSecurityModal(API,initialTab){
  const{st,P_MAP,all,toast}=API;
  let tab=initialTab||'ui';

  const render=()=>{
   const m=document.getElementById('v6modal'),box=document.getElementById('v6modal_box');
   if(!m||!box)return;
   const pr=loadPrefs(),sc=loadSecurityCfg(),ev=getSecurityEvents();
   const curPid=(st&&st.view==='page'&&st.page)?st.page:'';
   const curPage=curPid&&P_MAP?P_MAP[curPid]:null;
   const tabsHtml=`<div class="bm-tabs">
    <button type="button" class="tab ${tab==='ui'?'on':''}" data-us-tab="ui">🎛 Персонализация (15)</button>
    <button type="button" class="tab ${tab==='sec'?'on':''}" data-us-tab="sec">🛡 Безопасность и контроль (16)</button>
   </div>`;

   let body='';
   if(tab==='ui'){
    body=`<div class="bsec"><h4>Отображение и плотность</h4>
     <label class="mc"><input type="checkbox" class="icb" id="us_fw" ${pr.fullWidth?'checked':''}> ↔ Полноширинный режим страниц</label>
     <div class="grid2" style="margin-top:8px">
      <div class="f"><label>Плотность таблиц и баз</label><select id="us_den"><option value="normal" ${pr.density==='normal'?'selected':''}>Стандартная</option><option value="compact" ${pr.density==='compact'?'selected':''}>Компактная</option><option value="cozy" ${pr.density==='cozy'?'selected':''}>Свободная</option></select></div>
      <div class="f"><label>Язык интерфейса</label><select id="us_lang"><option value="ru" ${pr.lang==='ru'?'selected':''}>Русский</option><option value="en" ${pr.lang==='en'?'selected':''}>English</option></select></div>
     </div>
     <div class="grid2">
      <div class="f"><label>Формат дат</label><select id="us_df"><option value="DD.MM.YYYY" ${pr.dateFormat==='DD.MM.YYYY'?'selected':''}>DD.MM.YYYY (23.12.2026)</option><option value="YYYY-MM-DD" ${pr.dateFormat==='YYYY-MM-DD'?'selected':''}>YYYY-MM-DD (2026-12-23)</option><option value="MM/DD/YYYY" ${pr.dateFormat==='MM/DD/YYYY'?'selected':''}>MM/DD/YYYY (12/23/2026)</option></select></div>
      <div class="f"><label>Часовой пояс</label><input id="us_tz" value="${_esc(pr.timezone||'')}"></div>
     </div>
     <button type="button" class="sm pri" id="us_save_ui">💾 Сохранить персонализацию</button>
    </div>`;
   }else{
    body=`<div class="bsec"><h4>Контроль данных и приватности</h4>
     <label class="mc"><input type="checkbox" class="icb" id="sc_zdr" ${sc.zeroDataRetention?'checked':''}> 🔒 Zero Data Retention (не сохранять промпты у внешних LLM)</label>
     <label class="mc"><input type="checkbox" class="icb" id="sc_ai" ${sc.aiAgentsEnabled?'checked':''}> 🤖 Разрешить работу AI-агентов с базами</label>
     <label class="mc"><input type="checkbox" class="icb" id="sc_exp" ${sc.blockExternalExport?'checked':''}> 🚫 Ограничить внешний экспорт данных</label>
     <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">
      <button type="button" class="sm pri" id="sc_save">💾 Сохранить политики</button>
      ${curPage?`<button type="button" class="sm sec" id="sc_ver">${isPageVerified(curPid)?'✅ Снять верификацию':'☑️ Верифицировать «'+_esc(curPage.title)+'»'}</button>`:''}
     </div>
    </div>
    <div class="bsec"><h4>Журнал событий безопасности (${ev.length})</h4>
     <div style="max-height:200px;overflow:auto">${ev.slice(0,25).map(e=>`<div class="cv-item"><span><b>${_esc(e.kind)}</b> · ${_esc(e.detail)}</span><small class="cnt">${new Date(e.ts).toLocaleString('ru-RU')}</small></div>`).join('')||'<div class="empty-box">Событий безопасности пока нет</div>'}</div>
    </div>`;
   }

   box.style.maxWidth='720px';
   box.innerHTML=`<div class="bm-head"><h2>🎛 Персонализация и безопасность (15–16)</h2><button class="sm sec" data-v6close="1">✕</button></div>${tabsHtml}<div class="bm-body">${body}</div>`;
   m.className='modal on';

   box.onclick=e=>{
    const t=e.target;
    const tb=t.closest('[data-us-tab]');
    if(tb){tab=tb.dataset.usTab;render();return;}
    if(t.id==='us_save_ui'){
     savePrefs({
      fullWidth:!!document.getElementById('us_fw').checked,
      density:document.getElementById('us_den').value,
      lang:document.getElementById('us_lang').value,
      dateFormat:document.getElementById('us_df').value,
      timezone:document.getElementById('us_tz').value.trim()
     });
     applyPersonalizationPrefs();
     if(all)all();
     if(toast)toast('🎛 Настройки интерфейса сохранены','ok');
    }else if(t.id==='sc_save'){
     const next=Object.assign(loadSecurityCfg(),{
      zeroDataRetention:!!document.getElementById('sc_zdr').checked,
      aiAgentsEnabled:!!document.getElementById('sc_ai').checked,
      blockExternalExport:!!document.getElementById('sc_exp').checked
     });
     saveSecurityCfg(next);
     logSecurityEvent('policy.updated','ZDR='+next.zeroDataRetention+', AI='+next.aiAgentsEnabled+', BlockExport='+next.blockExternalExport);
     if(toast)toast('🛡 Политики безопасности сохранены','ok');
     render();
    }else if(t.id==='sc_ver'&&curPid){
     togglePageVerified(curPid,toast);
     render();
    }
   };
  };
  render();
 }

 applyPersonalizationPrefs();

 root.LIFEOS_EXT_SEC={
  loadPrefs,savePrefs,applyPersonalizationPrefs,formatDateByPref,
  loadSecurityCfg,saveSecurityCfg,logSecurityEvent,getSecurityEvents,
  togglePageVerified,isPageVerified,openPrefsSecurityModal
 };
})(window);
