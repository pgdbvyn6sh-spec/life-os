// =========================================================================
// LIFE OS v6.4.5 · BUILT-IN GEMINI AI ASSISTANT (DIRECT READ + SUGGEST ACTIONS)
// =========================================================================
(function(root){
 const $=s=>document.querySelector(s);
 const LS_KEY='lifeos_gemini_api_key_local';
 const LS_MOD='lifeos_gemini_model_local';
 let _memKey='';
 const _SS_KEY='lifeos_gemini_api_key_session';
 function _obf(s,salt){const src=String(s||''),sl=String(salt||'lifeos_v6');let out='';for(let i=0;i<src.length;i++)out+=String.fromCharCode(src.charCodeAt(i)^sl.charCodeAt(i%sl.length));return btoa(unescape(encodeURIComponent(out)));}
 function _deobf(b,salt){try{const raw=decodeURIComponent(escape(atob(String(b||'')))),sl=String(salt||'lifeos_v6');let out='';for(let i=0;i<raw.length;i++)out+=String.fromCharCode(raw.charCodeAt(i)^sl.charCodeAt(i%sl.length));return out;}catch(e){return'';}}
 let _history=[];
 let _busy=false;
 let _cfgOpen=false;
 let _recog=null;
 let _escBound=false;

 function stopVoice(){
  if(_recog){try{_recog.stop();}catch(err){}_recog=null;}
  const mb=$('#ai_mic');if(mb)mb.classList.remove('mic-on');
 }
 function closeAIDrawer(){
  stopVoice();
  const box=$('#ai-drawer');if(box)box.className='';
 }

 function getKey(){
  if(_memKey)return _memKey;
  try{const ss=sessionStorage.getItem(_SS_KEY);if(ss){const k=_deobf(ss,'ss_v6');if(k){_memKey=k;return k;}}}catch(e){}
  try{const raw=localStorage.getItem(LS_KEY)||'';if(!raw)return'';if(raw.startsWith('enc1:')){const k=_deobf(raw.slice(5),'ls_v6');if(k){_memKey=k;return k;}}_memKey=raw;return raw;}catch(e){return'';}
 }
 function getModel(){
  try{return localStorage.getItem(LS_MOD)||'gemini-2.5-flash';}catch(e){return'gemini-2.5-flash';}
 }
 function saveKey(key,persist){
  _memKey=(key||'').trim();
  try{if(_memKey)sessionStorage.setItem(_SS_KEY,'enc1:'+_obf(_memKey,'ss_v6'));else sessionStorage.removeItem(_SS_KEY);}catch(e){}
  try{if(persist&&_memKey)localStorage.setItem(LS_KEY,'enc1:'+_obf(_memKey,'ls_v6'));else localStorage.removeItem(LS_KEY);}catch(e){}
 }
 function saveModel(m){
  try{localStorage.setItem(LS_MOD,m||'gemini-2.5-flash');}catch(e){}
 }

 function buildLiveContext(API,userQuery){
  const{C,PAGES,APP_CFG,st}=API;
  const PRO=root.V64PRO;
  const today=new Date().toISOString().slice(0,10);
  const canSee=r=>!PRO||!PRO.ACCESS||PRO.ACCESS.canAccessRecord(r,APP_CFG,st);
  const recs=Object.values(C.DB.rec||{}).filter(r=>r&&r.b>0&&!(r.v&&r.v._trashed)&&canSee(r));

  const titleOf=r=>{
   const b=C.base(r.b);if(!b)return r.id;
   const tp=b.props.find(p=>p.type==='title');
   return String((tp&&r.v&&r.v[tp.name])||r.v&&r.v['Название']||r.id).slice(0,80);
  };

  // Tasks summary (Base 1)
  const openTasks=recs.filter(r=>r.b===1&&!['Завершено','Отменено'].includes(r.v['Статус']));
  const todayTasks=openTasks.filter(r=>r.v['Дата']&&String(r.v['Дата'].s||'').slice(0,10)===today).slice(0,15);
  const overdueTasks=openTasks.filter(r=>r.v['Дата']&&String(r.v['Дата'].s||'').slice(0,10)<today).slice(0,10);
  const inbox=recs.filter(r=>r.b===6&&r.v['Статус']!=='Разобрано').slice(0,10);

  // Finance summary this month (Base 11)
  const ym=today.slice(0,7);
  let mExp=0,mInc=0;
  recs.filter(r=>r.b===11&&r.v['Статус']==='Проведено'&&r.v['Дата']&&String(r.v['Дата'].s||'').slice(0,7)===ym).forEach(r=>{
   const s=Number(r.v['Сумма'])||0;
   if(r.v['Тип операции']==='Расход')mExp+=s;
   else if(r.v['Тип операции']==='Доход')mInc+=s;
  });

  // Keyword matches across all accessible records
  const words=String(userQuery||'').toLowerCase().split(/[^a-zа-яё0-9]+/i).filter(w=>w.length>=3);
  const matched=[];
  if(words.length){
   for(const r of recs){
    const txt=(titleOf(r)+' '+JSON.stringify(r.v||{})).toLowerCase();
    if(words.some(w=>txt.includes(w))){
     matched.push({id:r.id,b:r.b,base:C.base(r.b)?C.base(r.b).name:'',title:titleOf(r),status:r.v['Статус']||'',date:(r.v['Дата']&&r.v['Дата'].s)||''});
     if(matched.length>=18)break;
    }
   }
  }

  const basesList=Object.values(window.SCHEMA).sort((a,b)=>a.num-b.num).map(b=>`№${b.num} ${b.name}`).join('; ');
  const pagesList=(PAGES||[]).map(p=>`${p.id}:${p.title}`).join(', ');
  const curPage=st.view==='page'?st.page:('base:'+st.base);

  return `Ты — встроенный ИИ-ассистент внутри персональной системы Life OS v6.4 пользователя.
Сегодня: ${today}. Текущий экран: ${curPage}.
Доступные 67 баз: ${basesList}.
Доступные 26 страниц: ${pagesList}.

Сводка сейчас:
- Задачи на сегодня (${todayTasks.length}): ${todayTasks.map(r=>`[${r.id}] ${titleOf(r)} (${r.v['Статус']||''})`).join('; ')||'нет'}
- Просроченные задачи (${overdueTasks.length}): ${overdueTasks.map(r=>`[${r.id}] ${titleOf(r)} (дата: ${r.v['Дата']&&r.v['Дата'].s||''})`).join('; ')||'нет'}
- Входящие не разобраны (${inbox.length}): ${inbox.map(r=>`[${r.id}] ${titleOf(r)}`).join('; ')||'нет'}
- Финансы за ${ym}: Доходы ${Math.round(mInc)} ₽, Расходы ${Math.round(mExp)} ₽.
${matched.length?`- Найденные записи по запросу: ${JSON.stringify(matched)}`:''}

ВАЖНЫЕ ПРАВИЛА ОТВЕТА:
1. Отвечай кратко, по делу, на русском языке.
2. Если пользователь просит создать, изменить, закрыть запись или перейти на страницу — верни краткий текстовый ответ И в конце добавь JSON-блок в тегах \`\`\`actions ... \`\`\` со списком предлагаемых действий (режим SUGGEST — пользователь подтвердит их кнопкой).
3. Формат действий внутри \`\`\`actions\`:
[
  {"type":"create","b":1,"label":"Создать задачу: ...","vals":{"Название":"...","Тип":"Задача","Статус":"Не начато","Дата":"TODAY"}},
  {"type":"create","b":11,"label":"Записать расход: 1200 ₽","vals":{"Название":"Продукты","Тип операции":"Расход","Статус":"Проведено","Сумма":1200,"Дата":"TODAY"}},
  {"type":"create","b":6,"label":"Во входящие: ...","vals":{"Название":"...","Статус":"Новое"}},
  {"type":"update","id":"EXISTING_ID","label":"Завершить задачу ...","vals":{"Статус":"Завершено"}},
  {"type":"navigate","page":"4.1","label":"Открыть Финансы"}
]
4. Для дат используй "TODAY", "NOW" или "YYYY-MM-DD". Не выдумывай несуществующие ID при update — бери id только из сводки выше.`;
 }

 function parseActions(text){
  const rx=/```actions\s*([\s\S]*?)```/i;
  const m=rx.exec(text||'');
  if(!m)return{cleanText:text||'',actions:[]};
  let actions=[];
  try{
   const parsed=JSON.parse(m[1].trim());
   if(Array.isArray(parsed))actions=parsed;
  }catch(e){}
  const cleanText=(text||'').replace(rx,'').trim();
  return{cleanText,actions};
 }

 function normalizeVals(C,bNum,vals){
  const out={};
  const bdef=C.base(Number(bNum));
  const today=new Date().toISOString().slice(0,10);
  const nowStr=new Date().toISOString().slice(0,16);
  Object.entries(vals||{}).forEach(([k,v])=>{
   const pdef=bdef&&bdef.props.find(p=>p.name===k);
   if(pdef&&pdef.type==='date'){
    if(v==='TODAY'||v==='$TODAY')out[k]={s:today,e:null};
    else if(v==='NOW'||v==='$NOW')out[k]={s:nowStr,e:null};
    else if(typeof v==='string')out[k]={s:v,e:null};
    else out[k]=v;
   }else if(pdef&&pdef.type==='number'){
    out[k]=Number(String(v).replace(',','.'))||0;
   }else{
    out[k]=v;
   }
  });
  return out;
 }

 function executeAction(act,API){
  const{C,all,save,toast,goPage}=API;
  if(!act||act._done)return false;
  if(act.type==='navigate'&&act.page){
   if(goPage)goPage(act.page);
   act._done=true;return true;
  }
  C.snap('ИИ: '+(act.label||act.type));
  if(act.type==='create'&&act.b){
   const vals=normalizeVals(C,act.b,act.vals);
   C.create(Number(act.b),vals);
   act._done=true;
   all();save();toast('✅ Выполнено: '+(act.label||'создана запись'),'ok');
   return true;
  }
  if(act.type==='update'&&act.id){
   const rec=C.DB.rec[act.id];
   if(!rec){toast('Запись не найдена: '+act.id,'err');return false;}
   const vals=normalizeVals(C,rec.b,act.vals);
   Object.entries(vals).forEach(([k,v])=>C.setv(rec,k,v));
   act._done=true;
   all();save();toast('✅ Обновлено: '+(act.label||rec.id),'ok');
   return true;
  }
  return false;
 }

 async function sendPrompt(promptText,API,draw){
  const key=getKey();
  if(!key){_cfgOpen=true;draw();API.toast('Сначала укажи Gemini API Key в настройках выше','err');return;}
  const q=(promptText||'').trim();if(!q||_busy)return;
  _history.push({role:'user',text:q});
  _busy=true;draw();

  const sysPrompt=buildLiveContext(API,q);
  const contents=_history.slice(-10).map(m=>({
   role:m.role==='user'?'user':'model',
   parts:[{text:m.rawText||m.text}]
  }));

  try{
   const model=getModel();
   const url=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
   const res=await fetch(url,{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
     systemInstruction:{parts:[{text:sysPrompt}]},
     contents,
     generationConfig:{temperature:0.35}
    })
   });
   const data=await res.json();
   if(!res.ok||data.error){
    throw Error((data.error&&data.error.message)||('HTTP '+res.status));
   }
   const rawText=(data.candidates&&data.candidates[0]&&data.candidates[0].content&&data.candidates[0].content.parts||[]).map(p=>p.text||'').join('\n').trim()||'Пустой ответ от модели.';
   const{cleanText,actions}=parseActions(rawText);
   _history.push({role:'bot',text:cleanText,rawText,actions});
  }catch(err){
   _history.push({role:'bot',text:'⚠️ Ошибка запроса к Gemini API: '+err.message+'\nПроверь API-ключ, выбранную модель и подключение (в РФ для прямого доступа к API Google может понадобиться VPN).',actions:[]});
  }finally{
   _busy=false;draw();
  }
 }

 function openAIDrawer(API){
  const{esc}=API;
  const box=$('#ai-drawer');if(!box)return;
  if(!getKey())_cfgOpen=true;
 if(!_escBound){
  _escBound=true;
  document.addEventListener('keydown',e=>{
   if(e.key==='Escape'){
    const dr=$('#ai-drawer');
    if(dr&&dr.classList.contains('on'))closeAIDrawer();
   }
  });
 }

  function draw(){
   const key=getKey(),model=getModel();
   let hasPersisted=false;try{hasPersisted=!!localStorage.getItem(LS_KEY);}catch(e){}
   box.innerHTML=`<div class="ai-head">
    <h3>✨ ИИ-ассистент Life OS <span class="chip ${key?'green':'yellow'}" style="font-size:10.5px">${key?'Gemini подключён':'Нужен ключ'}</span></h3>
    <div style="display:flex;gap:4px">
     <button class="mini-btn" id="ai_tog_cfg" title="Настройки API">⚙️</button>
     <button class="mini-btn" id="ai_clr" title="Очистить чат">🗑</button>
     <button class="mini-btn" id="ai_close">✕</button>
    </div>
   </div>
   ${_cfgOpen?`<div class="ai-cfg">
    <div><b>Gemini API Key</b> <small style="color:var(--soft)">(из aistudio.google.com — никогда не синкается в Таблицу)</small></div>
    <input id="ai_key_inp" type="password" value="${esc(key)}" placeholder="AIzaSy...">
    <div style="display:flex;gap:6px;margin-top:6px;align-items:center">
     <select id="ai_mod_sel" style="flex:1;margin:0">
      ${['gemini-2.5-flash','gemini-2.5-pro','gemini-2.0-flash'].map(m=>`<option value="${m}" ${model===m?'selected':''}>${m}</option>`).join('')}
     </select>
     <label style="display:inline-flex;align-items:center;gap:4px;font-size:11.5px;white-space:nowrap;cursor:pointer"><input type="checkbox" id="ai_pers" ${hasPersisted?'checked':''}> Запомнить</label>
     <button class="sm" id="ai_save_cfg">OK</button>
    </div>
   </div>`:''}
   <div class="ai-msgs" id="ai_msgs">
    ${_history.length?_history.map((m,mi)=>`<div class="ai-msg ${m.role}">${esc(m.text)}${(m.actions&&m.actions.length)?`<div class="ai-act-list">
     ${m.actions.map((a,ai)=>`<div class="ai-act-card ${a._done?'done':''}">
      <div class="ai-act-top"><span>${a.type==='create'?'➕':a.type==='update'?'✏️':'🧭'} ${esc(a.label||a.type)}</span>${a._done?'<span>✅ Готово</span>':`<button class="sm" data-ai-exec="${mi}|${ai}">Выполнить</button>`}</div>
      ${a.vals?`<div class="ai-edit-grid">${a.b?`<div class="ai-act-meta" style="margin:0">База №${a.b}</div>`:''}${Object.entries(a.vals).map(([k,v])=>{
        const sv=typeof v==='object'&&v!==null?(v.s||JSON.stringify(v)):String(v??'');
        return a._done
         ? `<div class="ai-act-meta" style="margin:0">${esc(k)}: <b>${esc(sv)}</b></div>`
         : `<div class="ai-edit-row"><span title="${esc(k)}">${esc(k)}</span><input data-ai-edit="${mi}|${ai}|${esc(k)}" value="${esc(sv)}"></div>`;
      }).join('')}</div>`:''}
     </div>`).join('')}
     ${m.actions.filter(a=>!a._done).length>1?`<button class="sm" data-ai-exec-all="${mi}">✅ Выполнить все (${m.actions.filter(a=>!a._done).length})</button>`:''}
    </div>`:''}</div>`).join('')
    :`<div class="ai-msg bot">Привет! Я вижу твои задачи, входящие, финансы и все 67 баз (кроме закрытых ПИН-кодом).\n\nНапиши, что нужно сделать — например:\n• «Добавь задачу купить грунтовку на завтра»\n• «Запиши расход 850 ₽ на кофе и перекус»\n• «Что у меня просрочено и с чего лучше начать?»\n\nВсе изменения я сначала покажу карточкой, а ты подтвердишь одним кликом.</div>`}
    ${_busy?'<div class="ai-msg bot">⏳ Думаю…</div>':''}
   </div>
   <div class="ai-chips">
    <button data-ai-q="Сделай короткую сводку на сегодня: задачи, просроченное и входящие">☀️ Сводка дня</button>
    <button data-ai-q="Что у меня просрочено? Предложи перенести на сегодня">🕊️ Просроченное</button>
    <button data-ai-q="Разбери мои входящие (база №6) и предложи, куда перенести каждую запись">📥 Разбор входящих</button>
    <button data-ai-q="Подведи итог финансов за этот месяц">🪙 Финансы</button>
    <button data-ai-q="Проверь этапы и смету ремонта (база №60) и ближайшие задачи по ремонту">🔨 Смета ремонта</button>
    <button data-ai-q="Помоги составить недельный обзор: что закрыто, что перенести и какой фокус на следующую неделю">📅 Недельный обзор</button>
   </div>
   <div class="ai-foot">
    <button id="ai_mic" class="sec" title="Голосовой ввод (диктовка)" ${_busy?'disabled':''}>🎙</button>
    <textarea id="ai_inp" placeholder="Напиши или надиктуй команду… (Enter — отправить)" ${_busy?'disabled':''}></textarea>
    <button id="ai_send" ${_busy?'disabled':''}>➤</button>
   </div>`;
   box.className='on';
   const ms=$('#ai_msgs');if(ms)ms.scrollTop=ms.scrollHeight;
  }

  box.onclick=e=>{
   const t=e.target;
   if(t.id==='ai_close'){closeAIDrawer();return;}
   if(t.id==='ai_tog_cfg'){_cfgOpen=!_cfgOpen;draw();return;}
   if(t.id==='ai_clr'){_history=[];draw();return;}
   if(t.id==='ai_save_cfg'){
    saveKey($('#ai_key_inp').value,$('#ai_pers').checked);
    saveModel($('#ai_mod_sel').value);
    _cfgOpen=false;draw();API.toast('✅ Настройки ИИ сохранены','ok');return;
   }
   if(t.id==='ai_send'){const inp=$('#ai_inp');if(inp)sendPrompt(inp.value,API,draw);return;}
   const qBtn=t.closest('[data-ai-q]');
   if(qBtn){sendPrompt(qBtn.dataset.aiQ,API,draw);return;}
   const ex=t.closest('[data-ai-exec]');
   if(ex){
    const[mi,ai]=ex.dataset.aiExec.split('|').map(Number);
    const act=_history[mi]&&_history[mi].actions&&_history[mi].actions[ai];
    if(act){executeAction(act,API);draw();}
    return;
   }
   const exAll=t.closest('[data-ai-exec-all]');
   if(exAll){
    const mi=Number(exAll.dataset.aiExecAll);
    const acts=(_history[mi]&&_history[mi].actions)||[];
    acts.forEach(a=>{if(!a._done)executeAction(a,API);});
    draw();return;
   }
   const micBtn=t.closest('#ai_mic');
   if(micBtn){
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){API.toast('Голосовой ввод не поддерживается в этом браузере','err');return;}
    if(_recog){stopVoice();return;}
    const r=new SR();r.lang='ru-RU';r.interimResults=false;r.maxAlternatives=1;
    _recog=r;micBtn.classList.add('mic-on');
    r.onresult=ev=>{
     const txt=(ev.results&&ev.results[0]&&ev.results[0][0]&&ev.results[0][0].transcript)||'';
     const inp=$('#ai_inp');if(inp&&txt){inp.value=(inp.value?inp.value+' ':'')+txt;inp.focus();}
    };
    r.onerror=()=>{API.toast('Не удалось распознать речь','err');};
    r.onend=()=>{stopVoice();};
    try{r.start();}catch(err){stopVoice();}
    return;
   }
  };
  box.oninput=e=>{
   const ed=e.target.closest('[data-ai-edit]');
   if(!ed)return;
   const parts=ed.dataset.aiEdit.split('|');
   const mi=Number(parts[0]),ai=Number(parts[1]),key=parts.slice(2).join('|');
   const act=_history[mi]&&_history[mi].actions&&_history[mi].actions[ai];
   if(act&&act.vals)act.vals[key]=ed.value;
  };
  box.onkeydown=e=>{
   if(e.target.id==='ai_inp'&&e.key==='Enter'&&!e.shiftKey){
    e.preventDefault();sendPrompt(e.target.value,API,draw);
   }
  };
  draw();
 }


 async function backupToGoogleDrive(API){
  const{C,APP_CFG,saveAppMeta,toast}=API;
  if(!window.MEDIA_LIB){toast('Модуль Google Drive недоступен','err');return;}
  try{
   const clientId=APP_CFG.oauthClientId||APP_CFG.googleOAuthClientId||'';
   if(!MEDIA_LIB.isTokenValid()){
    if(!clientId){toast('Сначала укажи Google OAuth Client ID в 🖼 Медиа','err');MEDIA_LIB.openMediaLibraryModal(API);return;}
    await MEDIA_LIB.connectOAuth(clientId,true);
   }
   toast('☁️ Сохраняю бэкап на Google Диск…');
   const G=MEDIA_LIB.GoogleDriveOAuthAdapter;
   const cleanCfg=Object.assign({},APP_CFG);
   delete cleanCfg.geminiKey;
   let expRec=C.DB.rec;
   const lb=(APP_CFG&&APP_CFG.pinHash&&APP_CFG.lockedBases)||[];
   if(lb.length&&root.V64PRO&&root.V64PRO.UIDialog){
    const incLocked=await root.V64PRO.UIDialog.confirm('В базе есть закрытые ПИН-кодом разделы ('+lb.length+'). Включить их в открытый JSON-бэкап на Google Диск?\n\nНажми «Исключить закрытые», чтобы не выгружать закрытые базы.',{title:'🔐 Закрытые базы при бэкапе',okText:'Включить всё',cancelText:'Исключить закрытые'});
    if(!incLocked){
     expRec={};
     Object.entries(C.DB.rec).forEach(([id,r])=>{if(!r||r.b<=0||!lb.includes(r.b)||(API.st&&API.st.pinUnlocked&&API.st.pinUnlocked['b_'+r.b]))expRec[id]=r;});
    }
   }
   const audit=(root.V64MOD&&root.V64MOD.getAuditLog)?root.V64MOD.getAuditLog():[];
   const mediaRegistry=(MEDIA_LIB.exportRegistryCompact)?await MEDIA_LIB.exportRegistryCompact():[];
   const planPhotos=(API.exportPlanPhotos)?await API.exportPlanPhotos():{};
   const payload=JSON.stringify({version:'6.8.0',exportedAt:new Date().toISOString(),rec:expRec,del:C.DB.del,audit,mediaRegistry,planPhotos,cfg:cleanCfg},null,2);
   const ts=new Date().toISOString().replace(/[:T]/g,'-').slice(0,16);
   const fileName=`life-os-backup-${ts}.json`;
   const fileObj=new File([payload],fileName,{type:'application/json'});
   await G.upload(fileObj,'Backups',APP_CFG,saveAppMeta);
   toast(`✅ Бэкап сохранён на Google Диск: Life OS / Backups / ${fileName}`,'ok');
  }catch(err){
   toast('Ошибка бэкапа на Диск: '+(err.message||err),'err');
  }
 }

 root.AI_ASSISTANT={openAIDrawer,closeAIDrawer,getKey,getModel,backupToGoogleDrive};
})(window);
