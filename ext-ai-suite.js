// Life OS v6.7.3 · ext-ai-suite.js
// Раздел 12 (12.1 AI-редактор, 12.2 Workspace Agent, 12.3 AI Autofill, 12.4 Enterprise Search,
// 12.5 Notetaker, 12.6 Custom Agents, 12.7 Работа с файлами, 12.8 Генерация схем и изображений).
(function(root){
 'use strict';
 const _esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
 const AGENTS_KEY='lifeos_custom_agents_v1';
 const AUTOFILL_KEY='lifeos_ai_autofill_v1';

 const AI_MODELS=['gemini-2.5-flash','gemini-2.5-pro','local-fallback'];

 async function askModel(prompt,opts){
  opts=opts||{};
  const model=opts.model||'gemini-2.5-flash';
  const apiKey=(opts.apiKey||localStorage.getItem('lifeos_gemini_key')||'').trim();
  if(apiKey&&model!=='local-fallback'){
   try{
    const url='https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent?key='+encodeURIComponent(apiKey);
    const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})});
    const j=await res.json();
    const txt=j&&j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts&&j.candidates[0].content.parts.map(p=>p.text||'').join('');
    if(txt)return{ok:true,model,text:txt.trim()};
   }catch(e){}
  }
  return{ok:false,model:'local-fallback',text:''};
 }

 // === 12.1 AI-РЕДАКТОР ===
 const TEXT_ACTIONS=[
  ['generate','Сгенерировать текст'],['continue','Продолжить текст'],['rewrite','Переписать'],
  ['shorten','Сократить'],['expand','Расширить'],['grammar','Исправить грамматику'],
  ['style','Улучшить стиль'],['tone','Изменить тон'],['translate','Перевести (EN/RU)'],
  ['outline','Структура документа'],['list','Сделать список'],['table','Сделать таблицу'],
  ['summarize','Суммаризировать'],['key_points','Ключевые мысли']
 ];

 async function runAiTextAction(action,text,opts){
  opts=opts||{};
  const src=String(text||'').trim();
  const label=(TEXT_ACTIONS.find(x=>x[0]===action)||[action,action])[1];
  const tone=opts.tone||'деловой';
  const lang=opts.lang||'English';
  const prompt=`Задача: ${label}${action==='tone'?' (тон: '+tone+')':''}${action==='translate'?' (язык: '+lang+')':''}.\nИсходный текст:\n${src}`;
  const res=await askModel(prompt,opts);
  if(res.ok&&res.text)return res.text;

  // Локальный офлайн-фолбэк
  const sents=src.split(/(?<=[.!?])\s+/).filter(Boolean);
  if(action==='shorten'||action==='summarize')return sents.slice(0,Math.max(1,Math.ceil(sents.length/2))).join(' ');
  if(action==='key_points'||action==='list')return sents.map(s=>'- '+s.replace(/^[-•*]\s*/,'')).join('\n');
  if(action==='outline')return'## Введение\n'+(sents[0]||src)+'\n\n## Основные пункты\n'+sents.slice(1).map((s,i)=>`### ${i+1}. ${s.slice(0,48)}`).join('\n');
  if(action==='table')return'| № | Пункт |\n|---|---|\n'+sents.map((s,i)=>`| ${i+1} | ${s.replace(/\|/g,'/')} |`).join('\n');
  if(action==='continue')return src+(src?'\n\n':'')+'[Продолжение: добавьте API-ключ Gemini в настройках ИИ для генерации моделью]';
  if(action==='expand')return src+'\n\nДетализация:\n- Контекст и цель\n- Следующие шаги\n- Ожидаемый результат';
  return src||('[AI: '+label+' — введите текст или подключите Gemini API]');
 }

 // === 12.2 WORKSPACE AGENT ===
 async function runWorkspaceAgent(instruction,API){
  const{C,title,saveBaseMeta,applyMeta,all,save,toast}=API;
  const q=String(instruction||'').trim();
  if(!q)return{steps:['Пустая инструкция'],result:''};
  const steps=[];
  // Многоэтапный разбор команд для локального исполнения
  if(/созда(й|ть)\s+баз/i.test(q)&&root.LIFEOS_EXT_DBP&&LIFEOS_EXT_DBP.createDatabaseFromPrompt){
   const num=LIFEOS_EXT_DBP.createDatabaseFromPrompt(q,{saveBaseMeta,applyMeta,all,save,toast});
   steps.push('Создана база данных №'+num);
  }
  if(/созда(й|ть)\s+задач/i.test(q)&&C){
   const ttl=q.replace(/^.*созда(й|ть)\s+задач[уи]?\s*[:\-]?\s*/i,'').trim()||'Новая задача от агента';
   const r=C.create(1,{'Название':ttl,'Тип':'Задача','Статус':'Не начато','Дата':{s:new Date().toISOString().slice(0,10),e:null}});
   steps.push('Создана задача в №1: «'+title(r)+'»');
  }
  const ctxRecs=C?Object.values(C.DB.rec||{}).filter(r=>r&&r.b>0&&!(r.v&&r.v._trashed)).slice(0,25).map(r=>`[№${r.b}] ${title(r)}`).join('\n'):'';
  const res=await askModel(`Ты Workspace Agent в Life OS. Инструкция: ${q}\nКонтекст (последние записи):\n${ctxRecs}`,{});
  if(steps.length&&save)save();
  if(steps.length&&all)all();
  return{steps,result:res.ok?res.text:(steps.length?'Выполнены шаги:\n- '+steps.join('\n- '):'Контекст проанализирован. Для сложных многоэтапных ответов укажите ключ Gemini API.')};
 }

 // === 12.3 AI AUTOFILL ===
 function loadAutofillRules(){try{return JSON.parse(localStorage.getItem(AUTOFILL_KEY)||'[]');}catch(e){return[];}}
 function saveAutofillRules(arr){try{localStorage.setItem(AUTOFILL_KEY,JSON.stringify(arr||[]));}catch(e){}}

 async function runAiAutofill(rec,propName,instruction,API){
  const{C,title,save,all}=API;
  if(!rec||!propName||!C.pdef(rec.b,propName))return'';
  const body=String(rec.v._body||'').trim();
  const basePrompt=`Заполни свойство «${propName}» для записи «${title(rec)}».\nИнструкция: ${instruction||'Краткое описание (1-2 предложения)'}\nСодержимое:\n${body}`;
  const res=await askModel(basePrompt,{});
  const val=res.ok&&res.text?res.text:(body?body.split('\n')[0].slice(0,140):title(rec));
  C.setv(rec,propName,val,{noSnap:true});
  if(save)save();if(all)all();
  return val;
 }

 // === 12.4 ENTERPRISE SEARCH ===
 async function runEnterpriseSearch(query,opts,API){
  const{C,title}=API;
  const q=String(query||'').trim().toLowerCase();
  const hits=[];
  Object.values(C.DB.rec||{}).forEach(r=>{
   if(!r||r.b<=0||(r.v&&r.v._trashed))return;
   const t=title(r),b=String(r.v._body||'');
   const urls=(C.props(r.b)||[]).filter(p=>p.type==='url'||p.type==='file'||p.type==='files').map(p=>String(r.v[p.name]||'')).join(' ');
   if(t.toLowerCase().includes(q)||b.toLowerCase().includes(q)||urls.toLowerCase().includes(q)){
    hits.push({id:r.id,b:r.b,title:t,snippet:(b||urls).slice(0,140)});
   }
  });
  const top=hits.slice(0,15);
  const ctx=top.map((h,i)=>`[${i+1}] ${h.title} (№${h.b}): ${h.snippet}`).join('\n');
  const ai=await askModel(`Ответь на вопрос «${query}» на основе найденных источников и укажи ссылки [1], [2]…:\n${ctx}`,opts);
  return{
   sources:top,
   answer:ai.ok&&ai.text?ai.text:(top.length?`Найдено источников: ${top.length}. Ключевые совпадения:\n`+top.slice(0,5).map((h,i)=>`[${i+1}] ${h.title} — ${h.snippet||'без описания'}`).join('\n'):'По запросу ничего не найдено.')
  };
 }

 // === 12.5 NOTETAKER (ВСТРЕЧИ И ТРАНСКРИБАЦИЯ) ===
 async function summarizeMeetingTranscript(transcript,opts){
  const src=String(transcript||'').trim();
  const ai=await askModel(`Сделай конспект встречи:\n1. Итоги\n2. Ключевые идеи\n3. Принятые решения\n4. Следующие действия (списком задач с "- [ ] ")\n\nТекст встречи:\n${src}`,opts);
  if(ai.ok&&ai.text)return ai.text;
  const lines=src.split(/\n+/).map(x=>x.trim()).filter(Boolean);
  const acts=lines.filter(l=>/нужно|сделать|задач|до\s+\d|отправ|провер/i.test(l));
  return`## Итоги встречи\n${lines.slice(0,2).join(' ')}\n\n## Ключевые идеи и решения\n${lines.slice(0,5).map(l=>'- '+l).join('\n')}\n\n## Последующие действия\n${(acts.length?acts:lines.slice(-3)).map(l=>'- [ ] '+l).join('\n')}`;
 }

 // === 12.6 CUSTOM AGENTS ===
 function loadCustomAgents(){
  try{
   const a=JSON.parse(localStorage.getItem(AGENTS_KEY)||'[]');
   if(Array.isArray(a)&&a.length)return a;
  }catch(e){}
  return[{id:'ag_rev',name:'Аналитик недели',instructions:'Собери незавершённые задачи и предложи 3 главных фокуса.',sources:[1,7],access:'read'}];
 }
 function saveCustomAgents(arr){try{localStorage.setItem(AGENTS_KEY,JSON.stringify(arr||[]));}catch(e){}}

 // === 12.8 ГЕНЕРАЦИЯ СХЕМ И SVG-ИЛЛЮСТРАЦИЙ ===
 function generateVisualDiagram(promptText,kind){
  const raw=String(promptText||'Идея -> План -> Действие -> Результат').trim();
  if(kind==='mermaid'){
   const parts=raw.split(/->|→|,|\n/).map(x=>x.trim()).filter(Boolean);
   const nodes=(parts.length>=2?parts:['Старт','Этап 1','Этап 2','Финиш']);
   const edges=nodes.slice(0,-1).map((n,i)=>`  N${i}["${n.replace(/"/g,"'")}"] --> N${i+1}["${nodes[i+1].replace(/"/g,"'")}"]`).join('\n');
   return'```mermaid\ngraph LR\n'+edges+'\n```';
  }
  const titleTxt=_esc(raw.slice(0,48));
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 240" width="640" height="240"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f2e8dc"/><stop offset="100%" stop-color="#d8c3a8"/></linearGradient></defs><rect width="640" height="240" rx="16" fill="url(#g1)"/><circle cx="540" cy="60" r="90" fill="#8b6b4e" opacity="0.14"/><circle cx="110" cy="200" r="70" fill="#5c7a5f" opacity="0.14"/><text x="320" y="115" text-anchor="middle" font-family="Georgia,serif" font-size="24" fill="#3b2f2a">${titleTxt}</text><text x="320" y="148" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#7d6c5d">Life OS · Visual Card</text></svg>`;
 }

 // === ЕДИНОЕ ОКНО AI-СТУДИИ (12.1–12.8) ===
 function openAiStudioModal(API,initialTab){
  const{C,st,title,openRec,save,all,toast}=API;
  let tab=initialTab||'editor';
  let recog=null;

  const render=()=>{
   const m=document.getElementById('v6modal'),box=document.getElementById('v6modal_box');
   if(!m||!box)return;
   const rec=st&&st.open?C.DB.rec[st.open]:null;
   const tabsHtml=`<div class="bm-tabs">
    ${[['editor','✍️ Редактор'],['agent','🤖 Агент'],['autofill','✨ Autofill'],['search','🔎 Поиск'],['notetaker','🎙 Встречи'],['agents','🧩 Агенты'],['files','📄 Файлы'],['visual','🎨 Схемы/SVG']].map(([k,l])=>`<button type="button" class="tab ${tab===k?'on':''}" data-ais-tab="${k}">${l}</button>`).join('')}
   </div>`;

   let body='';
   if(tab==='editor'){
    body=`<div class="grid2">
     <div class="f"><label>Действие (12.1)</label><select id="ais_act">${TEXT_ACTIONS.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></div>
     <div class="f"><label>Модель</label><select id="ais_mod">${AI_MODELS.map(m=>`<option>${m}</option>`).join('')}</select></div>
    </div>
    <div class="f"><label>Исходный текст</label><textarea id="ais_in" rows="4">${_esc(rec&&rec.v._body?rec.v._body:'')}</textarea></div>
    <div style="display:flex;gap:6px;margin-bottom:8px"><button type="button" class="sm pri" id="ais_run_ed">▶ Выполнить</button>${rec?'<button type="button" class="sm sec" id="ais_ins_rec">📥 Вставить в запись</button>':''}</div>
    <div class="f"><label>Результат</label><textarea id="ais_out" rows="5"></textarea></div>`;
   }else if(tab==='agent'){
    body=`<p class="cnt">12.2 Workspace Agent: создаёт базы, задачи, анализирует контекст пространства.</p>
    <div class="f"><label>Инструкция агенту</label><textarea id="ais_ag_in" rows="3" placeholder="Например: Создай задачу Проверить бюджет ремонта..."></textarea></div>
    <button type="button" class="sm pri" id="ais_ag_run">🚀 Запустить агента</button>
    <pre id="ais_ag_out" class="rb-code" style="margin-top:10px;white-space:pre-wrap;padding:10px;display:block"></pre>`;
   }else if(tab==='autofill'){
    const rules=loadAutofillRules();
    const props=rec?(C.props(rec.b)||[]).filter(p=>p.type==='text'||p.type==='select'):[];
    body=`<div class="bsec"><h4>Ручной запуск AI Autofill (12.3)</h4>
     ${rec?`<div class="grid2"><div class="f"><label>Свойство записи «${_esc(title(rec))}»</label><select id="ais_af_p">${props.map(p=>`<option>${_esc(p.name)}</option>`).join('')}</select></div><div class="f"><label>Инструкция</label><input id="ais_af_i" value="Краткое резюме в 1-2 предложения"></div></div><button type="button" class="sm pri" id="ais_af_run">✨ Заполнить свойство</button>`:'<div class="empty-box">Откройте любую запись, чтобы запустить AI Autofill для её полей.</div>'}
    </div>
    <div class="bsec"><h4>Правила автозаполнения (${rules.length})</h4>
     <button type="button" class="sm sec" id="ais_af_add">+ Добавить правило (on_create / on_change)</button>
     <div style="margin-top:6px">${rules.map((rl,i)=>`<div class="base-item"><span><b>№${rl.b} · ${_esc(rl.prop)}</b> <small>(${_esc(rl.trigger)}) — ${_esc(rl.instruction)}</small></span><button type="button" class="mini-btn del" data-af-del="${i}">×</button></div>`).join('')}</div>
    </div>`;
   }else if(tab==='search'){
    body=`<div class="file-row"><input id="ais_sq" placeholder="Вопрос по всему пространству, файлам и ссылкам…"><select id="ais_smod" style="max-width:170px">${AI_MODELS.map(m=>`<option>${m}</option>`).join('')}</select><button type="button" class="sm pri" id="ais_srun">🔎 Искать</button></div>
    <div id="ais_sres" style="margin-top:10px"></div>`;
   }else if(tab==='notetaker'){
    body=`<div style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap">
     <button type="button" class="sm" id="ais_nt_rec">🎙 Начать запись речи</button>
     <button type="button" class="sm sec" id="ais_nt_stop">⏹ Стоп</button>
     <button type="button" class="sm pri" id="ais_nt_sum">✨ Сформировать конспект</button>
     <button type="button" class="sm sec" id="ais_nt_tasks">✅ Создать задачи из итогов</button>
    </div>
    <div class="f"><label>Транскрипт встречи</label><textarea id="ais_nt_in" rows="4" placeholder="Надиктуйте или вставьте расшифровку встречи…"></textarea></div>
    <div class="f"><label>Конспект, решения и действия</label><textarea id="ais_nt_out" rows="5"></textarea></div>`;
   }else if(tab==='agents'){
    const list=loadCustomAgents();
    body=`<div class="bsec"><h4>Создать Custom Agent (12.6)</h4>
     <div class="grid2"><div class="f"><label>Имя агента</label><input id="ais_ca_nm" placeholder="Финансовый контролёр"></div><div class="f"><label>Доступ</label><select id="ais_ca_acc"><option value="read">Только чтение</option><option value="write">Чтение и запись</option></select></div></div>
     <div class="f"><label>Инструкции агента</label><textarea id="ais_ca_ins" rows="2" placeholder="Опишите роль и шаги…"></textarea></div>
     <button type="button" class="sm pri" id="ais_ca_add">+ Сохранить агента</button>
    </div>
    <div class="bsec"><h4>Мои агенты (${list.length})</h4>
     ${list.map((ag,i)=>`<div class="base-item"><span><b>🤖 ${_esc(ag.name)}</b> <small>[${ag.access}] — ${_esc(ag.instructions.slice(0,70))}</small></span><span class="mini-acts"><button type="button" class="mini-btn pri" data-ca-run="${i}">▶</button><button type="button" class="mini-btn del" data-ca-del="${i}">×</button></span></div>`).join('')}
    </div>
    <pre id="ais_ca_out" class="rb-code" style="white-space:pre-wrap;padding:8px;display:block"></pre>`;
   }else if(tab==='files'){
    body=`<p class="cnt">12.7: загрузите TXT / MD / CSV / JSON, проанализируйте и скачайте отчёт или слайды.</p>
    <div class="f"><input type="file" id="ais_fup" accept=".txt,.md,.csv,.json"></div>
    <div class="f"><label>Содержимое / Отчёт</label><textarea id="ais_fout" rows="6"></textarea></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">
     <button type="button" class="sm pri" id="ais_fsum">✨ Проанализировать</button>
     <button type="button" class="sm sec" id="ais_fdl_md">⬇ Скачать .md</button>
     <button type="button" class="sm sec" id="ais_fdl_html">⬇ Отчёт HTML / PDF</button>
    </div>`;
   }else if(tab==='visual'){
    body=`<div class="grid2">
     <div class="f"><label>Описание схемы или иллюстрации (12.8)</label><input id="ais_vp" placeholder="Цель -> Проект -> Задачи -> Итог"></div>
     <div class="f"><label>Формат</label><select id="ais_vk"><option value="svg">SVG-иллюстрация / обложка</option><option value="mermaid">Диаграмма Mermaid</option></select></div>
    </div>
    <div style="display:flex;gap:6px;margin-bottom:8px">
     <button type="button" class="sm pri" id="ais_vgen">🎨 Сгенерировать</button>
     <button type="button" class="sm sec" id="ais_vdl">⬇ Скачать SVG</button>
    </div>
    <div id="ais_vprev"></div>`;
   }

   box.style.maxWidth='840px';
   box.innerHTML=`<div class="bm-head"><h2>✨ AI-Студия Life OS (12.1–12.8)</h2><button class="sm sec" data-v6close="1">✕</button></div>${tabsHtml}<div class="bm-body">${body}</div>`;
   m.className='modal on';

   box.onchange=async e=>{
    if(e.target.id==='ais_fup'){
     const f=e.target.files[0];if(!f)return;
     document.getElementById('ais_fout').value=await f.text();
    }
   };
   box.onclick=async e=>{
    const t=e.target;
    const tb=t.closest('[data-ais-tab]');
    if(tb){tab=tb.dataset.aisTab;render();return;}
    if(t.id==='ais_run_ed'){
     document.getElementById('ais_out').value='⏳ Обработка…';
     document.getElementById('ais_out').value=await runAiTextAction(document.getElementById('ais_act').value,document.getElementById('ais_in').value,{model:document.getElementById('ais_mod').value});
    }else if(t.id==='ais_ins_rec'&&rec){
     const txt=document.getElementById('ais_out').value;
     if(txt){C.setv(rec,'_body',(rec.v._body?rec.v._body+'\n\n':'')+txt);if(save)save();if(all)all();if(toast)toast('📥 Вставлено в запись','ok');}
    }else if(t.id==='ais_ag_run'){
     const res=await runWorkspaceAgent(document.getElementById('ais_ag_in').value,API);
     (function(_el){if(_el)_el.textContent=res.result;})(document.getElementById('ais_ag_out'));
    }else if(t.id==='ais_af_run'&&rec){
     const val=await runAiAutofill(rec,document.getElementById('ais_af_p').value,document.getElementById('ais_af_i').value,API);
     if(toast)toast('✨ Заполнено: '+val.slice(0,40),'ok');
    }else if(t.id==='ais_af_add'){
     const rules=loadAutofillRules();
     rules.push({b:rec?rec.b:1,prop:'Заметка',trigger:'on_create',instruction:'Краткое резюме'});
     saveAutofillRules(rules);render();
    }else if(t.closest('[data-af-del]')){
     const rules=loadAutofillRules();rules.splice(+t.closest('[data-af-del]').dataset.afDel,1);saveAutofillRules(rules);render();
    }else if(t.id==='ais_srun'){
     const res=await runEnterpriseSearch(document.getElementById('ais_sq').value,{model:document.getElementById('ais_smod').value},API);
     (function(_el){if(_el)_el.innerHTML=`<div class="callout brown" style="white-space:pre-wrap;margin-bottom:8px">${_esc(res.answer)}</div>`+res.sources.map((s,i)=>`<div class="cv-item" data-ais-open="${s.id}"><span><b>[${i+1}] ${_esc(s.title)}</b></span><span class="cnt">№${s.b}</span></div>`).join('');})(document.getElementById('ais_sres'));
    }else if(t.closest('[data-ais-open]')){
     m.className='modal';if(typeof openRec==='function')openRec(t.closest('[data-ais-open]').dataset.aisOpen);
    }else if(t.id==='ais_nt_rec'){
     const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
     if(!SR){if(toast)toast('Распознавание речи не поддерживается этим браузером','err');return;}
     recog=new SR();recog.lang='ru-RU';recog.continuous=true;
     recog.onresult=ev=>{const txt=Array.from(ev.results).map(r=>r[0].transcript).join(' ');document.getElementById('ais_nt_in').value=txt;};
     recog.start();if(toast)toast('🎙 Идёт запись речи…','ok');
    }else if(t.id==='ais_nt_stop'){
     if(recog){try{recog.stop();}catch(err){}recog=null;if(toast)toast('⏹ Запись остановлена','ok');}
    }else if(t.id==='ais_nt_sum'){
     document.getElementById('ais_nt_out').value=await summarizeMeetingTranscript(document.getElementById('ais_nt_in').value,{});
    }else if(t.id==='ais_nt_tasks'){
     const lines=(document.getElementById('ais_nt_out').value||'').split('\n').filter(l=>/^\s*-\s*\[\s*\]/.test(l));
     lines.forEach(l=>C.create(1,{'Название':l.replace(/^\s*-\s*\[\s*\]\s*/,'').trim(),'Тип':'Задача','Статус':'Не начато'}));
     if(lines.length){if(save)save();if(all)all();if(toast)toast('✅ Создано задач в №1: '+lines.length,'ok');}
    }else if(t.id==='ais_ca_add'){
     const list=loadCustomAgents();
     list.unshift({id:'ag_'+Date.now().toString(36),name:document.getElementById('ais_ca_nm').value.trim()||'Агент',access:document.getElementById('ais_ca_acc').value,instructions:document.getElementById('ais_ca_ins').value.trim(),sources:[1]});
     saveCustomAgents(list);render();
    }else if(t.closest('[data-ca-del]')){
     const list=loadCustomAgents();list.splice(+t.closest('[data-ca-del]').dataset.caDel,1);saveCustomAgents(list);render();
    }else if(t.closest('[data-ca-run]')){
     const ag=loadCustomAgents()[+t.closest('[data-ca-run]').dataset.caRun];
     if(ag){const res=await runWorkspaceAgent(ag.instructions,API);(function(_el){if(_el)_el.textContent=res.result;})(document.getElementById('ais_ca_out'));}
    }else if(t.id==='ais_fsum'){
     document.getElementById('ais_fout').value=await runAiTextAction('summarize',document.getElementById('ais_fout').value,{});
    }else if(t.id==='ais_fdl_md'){
     const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([document.getElementById('ais_fout').value||''],{type:'text/markdown;charset=utf-8'}));a.download='ai-report.md';a.click();
    }else if(t.id==='ais_fdl_html'){
     const html='<!doctype html><meta charset="utf-8"><body style="font-family:Georgia,serif;max-width:720px;margin:40px auto;line-height:1.6"><pre style="white-space:pre-wrap">'+_esc(document.getElementById('ais_fout').value||'')+'</pre></body>';
     const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));a.download='ai-report.html';a.click();
    }else if(t.id==='ais_vgen'){
     const out=generateVisualDiagram(document.getElementById('ais_vp').value,document.getElementById('ais_vk').value);
     const prev=document.getElementById('ais_vprev');
     prev.dataset.raw=out;
     prev.innerHTML=out.startsWith('<svg')?out:`<pre class="rb-code" style="padding:10px">${_esc(out)}</pre>`;
    }else if(t.id==='ais_vdl'){
     const raw=document.getElementById('ais_vprev').dataset.raw||'';
     if(raw.startsWith('<svg')){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:'image/svg+xml'}));a.download='visual.svg';a.click();}
    }
   };
  };
  render();
 }

 root.LIFEOS_EXT_AI={
  TEXT_ACTIONS,runAiTextAction,runWorkspaceAgent,loadAutofillRules,saveAutofillRules,
  runAiAutofill,runEnterpriseSearch,summarizeMeetingTranscript,loadCustomAgents,saveCustomAgents,
  generateVisualDiagram,openAiStudioModal
 };
})(window);
