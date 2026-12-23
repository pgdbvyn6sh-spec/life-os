// Life OS v6.7.3 · ext-forms-tasks.js
// Раздел 8 (Формы: конструктор, вопросы, обязательность, лимит выбора, условная логика, превью, экран отправки)
// Раздел 9 (Task Database, подзадачи, зависимости с режимами сдвига, спринты 1-8 недель с переносом незавершённых).
(function(root){
 'use strict';
 const _esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
 const FORMS_KEY='lifeos_forms_v2';
 const SPRINTS_KEY='lifeos_sprints_v1';

 function _openBox(html,maxW){
  if(root.V6PART2&&root.V6PART2.openToolBox){root.V6PART2.openToolBox(html,maxW||820);return;}
  const m=document.getElementById('v6modal'),box=document.getElementById('v6modal_box');
  if(!m||!box)return;
  box.style.maxWidth=(maxW||820)+'px';
  box.innerHTML=html;
  m.className='modal on';
 }

 // === SECTION 8: FORM BUILDER & CONDITIONAL LOGIC RUNNER ===
 function loadFormsV2(){try{return JSON.parse(localStorage.getItem(FORMS_KEY)||'[]');}catch(e){return[];}}
 function saveFormsV2(list){try{localStorage.setItem(FORMS_KEY,JSON.stringify((list||[]).slice(0,60)));}catch(e){}}

 function evalFormCond(q,answers){
  if(!q||!q.showIf||!q.showIf.field)return true;
  const cur=answers[q.showIf.field];
  const s=Array.isArray(cur)?cur.join(', '):String(cur??'');
  const tv=String(q.showIf.val??'');
  const op=q.showIf.op||'eq';
  if(op==='eq')return s.toLowerCase()===tv.toLowerCase();
  if(op==='neq')return s.toLowerCase()!==tv.toLowerCase();
  if(op==='contains')return s.toLowerCase().includes(tv.toLowerCase());
  if(op==='not_empty')return s.trim()!=='';
  return true;
 }

 function openFormStudioModal(baseNum,API){
  const{C,save,all,toast}=API;
  const b=C.base(baseNum);if(!b)return;
  const props=(C.props(baseNum)||[]).filter(p=>!['formula','rollup','button','created_time','last_edited_time','created_by','last_edited_by'].includes(p.type));
  let forms=loadFormsV2();
  let form=forms.find(f=>Number(f.b)===Number(baseNum));
  if(!form){
   form={
    id:'frm_'+baseNum+'_'+Date.now().toString(36),
    b:Number(baseNum),icon:b.icon||'📝',cover:'',title:'Форма: '+b.name,desc:'Заполните поля — запись автоматически сохранится в базу.',
    submitText:'Отправить',successMsg:'✅ Спасибо! Ответ сохранён в базу.',anonymous:false,emailCopy:'',
    questions:props.slice(0,6).map(p=>({id:'q_'+Math.random().toString(36).slice(2,7),prop:p.name,label:p.name,type:p.type,required:p.type==='title',maxSelect:0,showIf:{field:'',op:'eq',val:''}}))
   };
  }
  let mode='preview'; // 'preview' | 'build'
  const answers={};

  const persistForm=()=>{
   forms=loadFormsV2().filter(f=>f.id!==form.id);
   forms.unshift(form);
   saveFormsV2(forms);
  };

  const render=()=>{
   const tabs=`<div class="bm-tabs">
    <button type="button" class="tab ${mode==='preview'?'on':''}" id="fs_t_prev">👁 Заполнение / Превью</button>
    <button type="button" class="tab ${mode==='build'?'on':''}" id="fs_t_bld">🛠 Конструктор вопросов (${form.questions.length})</button>
   </div>`;

   let body='';
   if(mode==='build'){
    body=`<div class="bsec"><h4>Оформление и экран отправки</h4>
     <div class="grid3">
      <div class="f"><label>Иконка</label><input id="fs_icon" value="${_esc(form.icon||'')}"></div>
      <div class="f"><label>Название формы</label><input id="fs_title" value="${_esc(form.title||'')}"></div>
      <div class="f"><label>Обложка (URL)</label><input id="fs_cover" value="${_esc(form.cover||'')}" placeholder="https://..."></div>
     </div>
     <div class="f"><label>Описание формы</label><input id="fs_desc" value="${_esc(form.desc||'')}"></div>
     <div class="grid3">
      <div class="f"><label>Текст кнопки отправки</label><input id="fs_sub" value="${_esc(form.submitText||'Отправить')}"></div>
      <div class="f"><label>Сообщение после отправки</label><input id="fs_ok" value="${_esc(form.successMsg||'')}"></div>
      <div class="f"><label>Копия на Email (опц.)</label><input id="fs_mail" value="${_esc(form.emailCopy||'')}" placeholder="you@example.com"></div>
     </div>
     <label class="mc"><input type="checkbox" class="icb" id="fs_anon" ${form.anonymous?'checked':''}> Анонимная отправка (не указывать автора)</label>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0">
     <b>Вопросы и условная логика (${form.questions.length})</b>
     <button type="button" class="sm" id="fs_add_q">+ Добавить вопрос</button>
    </div>
    ${form.questions.map((q,i)=>`<div class="tab-ed">
     <div class="grid3">
      <div class="f"><label>Свойство базы</label><select data-fq-k="${i}|prop">${props.map(p=>`<option value="${_esc(p.name)}" ${p.name===q.prop?'selected':''}>${_esc(p.name)} (${p.type})</option>`).join('')}</select></div>
      <div class="f"><label>Текст вопроса</label><input data-fq-k="${i}|label" value="${_esc(q.label||q.prop)}"></div>
      <div class="f"><label>Опции</label><div style="display:flex;gap:6px;align-items:center;padding-top:4px">
       <label class="mc" style="margin:0"><input type="checkbox" class="icb" data-fq-req="${i}" ${q.required?'checked':''}>Обяз.</label>
       <input type="number" min="0" style="width:62px" title="Макс. вариантов (0=без лимита)" data-fq-k="${i}|maxSelect" value="${q.maxSelect||0}" placeholder="Макс">
      </div></div>
     </div>
     <div class="val-row" style="margin-top:4px">
      <span class="cnt">Показывать если:</span>
      <select data-fq-c="${i}|field"><option value="">— всегда —</option>${form.questions.filter((_,j)=>j!==i).map(oq=>`<option value="${_esc(oq.prop)}" ${(q.showIf&&q.showIf.field===oq.prop)?'selected':''}>${_esc(oq.label||oq.prop)}</option>`).join('')}</select>
      <select data-fq-c="${i}|op" style="max-width:115px">${[['eq','='],['neq','≠'],['contains','содержит'],['not_empty','не пусто']].map(([ok,ol])=>`<option value="${ok}" ${(q.showIf&&q.showIf.op===ok)?'selected':''}>${ol}</option>`).join('')}</select>
      <input data-fq-c="${i}|val" value="${_esc((q.showIf&&q.showIf.val)||'')}" placeholder="значение">
      <button type="button" class="mini-btn" data-fq-mv="${i}|-1" ${i===0?'disabled':''}>↑</button>
      <button type="button" class="mini-btn" data-fq-mv="${i}|1" ${i===form.questions.length-1?'disabled':''}>↓</button>
      <button type="button" class="mini-btn" data-fq-dup="${i}" title="Дублировать">⧉</button>
      <button type="button" class="mini-btn del" data-fq-del="${i}">×</button>
     </div>
    </div>`).join('')}
    <div style="margin-top:10px"><button type="button" class="sm pri" id="fs_save_b">💾 Сохранить форму и открыть превью</button></div>`;
   }else{
    const covHtml=form.cover?`<img src="${_esc(form.cover)}" style="width:100%;height:120px;object-fit:cover;border-radius:8px;margin-bottom:10px">`:'';
    const qHtml=form.questions.filter(q=>evalFormCond(q,answers)).map(q=>{
     const p=C.pdef(baseNum,q.prop)||{name:q.prop,type:q.type||'text'};
     const nm=_esc(q.prop),val=answers[q.prop];
     let ctrl='';
     if(p.type==='checkbox'){
      ctrl=`<label class="mc"><input type="checkbox" class="icb" data-fa="${nm}" ${val?'checked':''}> Да</label>`;
     }else if(p.type==='select'||p.type==='status'){
      const opts=Array.isArray(p.opts)?p.opts.map(o=>o.name):(p.opts&&p.opts.status?Object.values(p.opts.status).flat().map(x=>x[0]):[]);
      ctrl=`<select data-fa="${nm}"><option value="">— выберите —</option>${opts.map(o=>`<option value="${_esc(o)}" ${val===o?'selected':''}>${_esc(o)}</option>`).join('')}</select>`;
     }else if(p.type==='multi_select'){
      const opts=Array.isArray(p.opts)?p.opts.map(o=>o.name):[];
      const cur=Array.isArray(val)?val:[];
      ctrl=`<div class="col-pick">${opts.map(o=>`<label><input type="checkbox" class="icb" data-fam="${nm}" value="${_esc(o)}" ${cur.includes(o)?'checked':''}>${_esc(o)}</label>`).join('')}</div>${q.maxSelect?`<small class="cnt">Макс. вариантов: ${q.maxSelect}</small>`:''}`;
     }else if(p.type==='text'){
      ctrl=`<textarea data-fa="${nm}" rows="2">${_esc(val||'')}</textarea>`;
     }else{
      const tp=p.type==='number'?'number':(p.type==='date'?'date':(p.type==='email'?'email':'text'));
      ctrl=`<input type="${tp}" data-fa="${nm}" value="${_esc(val||'')}">`;
     }
     return`<div class="f"><label>${_esc(q.label||q.prop)}${q.required?' <b style="color:#b5473c">*</b>':''}</label>${ctrl}</div>`;
    }).join('');
    body=`${covHtml}<div style="margin-bottom:10px"><h3 style="margin:0 0 4px">${_esc(form.icon||'📝')} ${_esc(form.title)}</h3><div class="cnt">${_esc(form.desc||'')}</div></div>
     <div id="fs_form_body">${qHtml}</div>
     <div style="margin-top:12px;display:flex;gap:8px;align-items:center">
      <button type="button" class="sm pri" id="fs_submit">${_esc(form.submitText||'Отправить')}</button>
      ${form.anonymous?'<span class="cnt">🕶 Анонимная форма</span>':''}
     </div>`;
   }

   _openBox(`<div class="bm-head"><h2>📝 Форма · №${baseNum} ${_esc(b.name)}</h2><button class="sm sec" data-v6close="1">✕</button></div>${tabs}<div class="bm-body">${body}</div>`,820);

   const box=document.getElementById('v6modal_box');
   box.oninput=e=>{
    const t=e.target;
    if(mode==='build'){
     if(t.id==='fs_icon')form.icon=t.value;
     else if(t.id==='fs_title')form.title=t.value;
     else if(t.id==='fs_cover')form.cover=t.value;
     else if(t.id==='fs_desc')form.desc=t.value;
     else if(t.id==='fs_sub')form.submitText=t.value;
     else if(t.id==='fs_ok')form.successMsg=t.value;
     else if(t.id==='fs_mail')form.emailCopy=t.value;
     else if(t.dataset.fqK){const[i,k]=t.dataset.fqK.split('|');form.questions[+i][k]=(k==='maxSelect'?+t.value||0:t.value);}
     else if(t.dataset.fqC){const[i,k]=t.dataset.fqC.split('|');form.questions[+i].showIf=form.questions[+i].showIf||{};form.questions[+i].showIf[k]=t.value;}
    }else if(t.dataset.fa){
     answers[t.dataset.fa]=t.value;
    }
   };
   box.onchange=e=>{
    const t=e.target;
    if(mode==='build'){
     if(t.id==='fs_anon'){form.anonymous=t.checked;return;}
     if(t.dataset.fqReq!=null){form.questions[+t.dataset.fqReq].required=t.checked;return;}
     if(t.dataset.fqK){const[i,k]=t.dataset.fqK.split('|');form.questions[+i][k]=t.value;if(k==='prop'){const p=C.pdef(baseNum,t.value);if(p)form.questions[+i].type=p.type;}render();return;}
     if(t.dataset.fqC){const[i,k]=t.dataset.fqC.split('|');form.questions[+i].showIf=form.questions[+i].showIf||{};form.questions[+i].showIf[k]=t.value;return;}
    }else{
     if(t.dataset.fa){
      answers[t.dataset.fa]=(t.type==='checkbox')?t.checked:t.value;
      render();
     }else if(t.dataset.fam){
      const nm=t.dataset.fam,q=form.questions.find(x=>x.prop===nm);
      let cur=Array.isArray(answers[nm])?answers[nm].slice():[];
      if(t.checked){
       if(q&&q.maxSelect>0&&cur.length>=q.maxSelect){t.checked=false;if(toast)toast('Максимум вариантов: '+q.maxSelect,'err');return;}
       cur.push(t.value);
      }else cur=cur.filter(x=>x!==t.value);
      answers[nm]=cur;render();
     }
    }
   };
   box.onclick=e=>{
    const t=e.target;
    if(t.id==='fs_t_prev'){persistForm();mode='preview';render();return;}
    if(t.id==='fs_t_bld'){mode='build';render();return;}
    if(t.id==='fs_save_b'){persistForm();mode='preview';render();if(toast)toast('💾 Форма сохранена','ok');return;}
    if(t.id==='fs_add_q'){const p=props[0]||{name:'Заметка',type:'text'};form.questions.push({id:'q_'+Date.now().toString(36),prop:p.name,label:p.name,type:p.type,required:false,maxSelect:0,showIf:{field:'',op:'eq',val:''}});render();return;}
    let x;
    if(x=t.closest('[data-fq-mv]')){const[i,d]=x.dataset.fqMv.split('|').map(Number),j=i+d;if(j>=0&&j<form.questions.length){[form.questions[i],form.questions[j]]=[form.questions[j],form.questions[i]];render();}return;}
    if(x=t.closest('[data-fq-dup]')){const i=+x.dataset.fqDup,cp=JSON.parse(JSON.stringify(form.questions[i]));cp.id='q_'+Date.now().toString(36);cp.label+=' (копия)';form.questions.splice(i+1,0,cp);render();return;}
    if(x=t.closest('[data-fq-del]')){form.questions.splice(+x.dataset.fqDel,1);render();return;}
    if(t.id==='fs_submit'){
     const visQ=form.questions.filter(q=>evalFormCond(q,answers));
     for(const q of visQ){
      const v=answers[q.prop];
      if(q.required&&(v==null||v===''||(Array.isArray(v)&&!v.length))){if(toast)toast('Заполните обязательное поле: '+(q.label||q.prop),'err');return;}
     }
     const vals={};
     visQ.forEach(q=>{
      const v=answers[q.prop];if(v==null||v==='')return;
      const p=C.pdef(baseNum,q.prop);
      if(p&&p.type==='number')vals[q.prop]=Number(v);
      else if(p&&p.type==='date')vals[q.prop]={s:String(v),e:null};
      else vals[q.prop]=v;
     });
     if(form.anonymous)vals._anonymous=true;
     C.create(baseNum,vals);
     if(save)save();if(all)all();
     if(form.emailCopy){
      const mailBody=encodeURIComponent(visQ.map(q=>(q.label||q.prop)+': '+String(answers[q.prop]??'')).join('\n'));
      window.open('mailto:'+encodeURIComponent(form.emailCopy)+'?subject='+encodeURIComponent(form.title)+'&body='+mailBody,'_blank');
     }
     (function(_el){if(_el)_el.innerHTML=`<div class="bm-head"><h2>${_esc(form.icon||'✅')} Отправлено</h2><button class="sm sec" data-v6close="1">✕</button></div><div class="bm-body"><div class="callout brown" style="padding:16px">${_esc(form.successMsg||'✅ Ответ сохранён в базу.')}</div></div>`;})(document.getElementById('v6modal_box'));
    }
   };
  };
  render();
 }

 // === SECTION 9: TASK DATABASE, DEPENDENCY MODES & SPRINTS (1-8 WEEKS) ===
 function convertToTaskDatabase(baseNum,API){
  const b=window.SCHEMA&&window.SCHEMA[String(baseNum)];if(!b)return false;
  const has=nm=>(b.props||[]).some(p=>p.name===nm);
  const add=(nm,tp,extra)=>b.props.push(Object.assign({n:b.props.length+1,name:nm,type:tp,vis:'Show'},extra||{}));
  if(!has('Статус'))add('Статус','status',{opts:{status:{to_do:[['Не начато','gray']],in_progress:[['В работе','blue']],complete:[['Завершено','green']]},default:'Не начато'}});
  if(!has('Дата'))add('Дата','date');
  if(!has('Приоритет'))add('Приоритет','select',{opts:[{name:'Высокий',color:'brown'},{name:'Средний',color:'yellow'},{name:'Низкий',color:'gray'}]});
  if(!has('Исполнитель'))add('Исполнитель','person');
  if(!has('Спринт'))add('Спринт','select',{opts:[{name:'Backlog',color:'gray'},{name:'Спринт 1',color:'blue'}]});
  b.isTaskDb=true;
  if(API&&API.saveBaseMeta)API.saveBaseMeta(baseNum);
  if(API&&API.applyMeta)API.applyMeta();
  if(API&&API.all)API.all();
  if(API&&API.toast)API.toast('✅ База №'+baseNum+' настроена как Task Database (Статус, Дата, Приоритет, Исполнитель, Спринт)','ok');
  return true;
 }

 function loadSprints(){try{return JSON.parse(localStorage.getItem(SPRINTS_KEY)||'[]');}catch(e){return[];}}
 function saveSprints(arr){try{localStorage.setItem(SPRINTS_KEY,JSON.stringify(arr||[]));}catch(e){}}

 function createSprint(cfg){
  const list=loadSprints();
  const weeks=Math.max(1,Math.min(8,Number(cfg.weeks)||2));
  const start=cfg.startDate||new Date().toISOString().slice(0,10);
  const dEnd=new Date(start+'T00:00:00');dEnd.setDate(dEnd.getDate()+weeks*7-1);
  const sp={
   id:'sp_'+Date.now().toString(36),
   num:list.length+1,
   name:cfg.name||('Спринт '+(list.length+1)),
   weeks,startDate:start,endDate:dEnd.toISOString().slice(0,10),
   status:'active',rolloverMode:cfg.rolloverMode||'next'
  };
  list.unshift(sp);saveSprints(list);return sp;
 }

 function completeSprintAndRollover(sprintId,baseNum,API){
  const{C,save,all,toast}=API;
  const list=loadSprints(),sp=list.find(x=>x.id===sprintId);
  if(!sp)return null;
  sp.status='completed';
  const nextStart=new Date(sp.endDate+'T00:00:00');nextStart.setDate(nextStart.getDate()+1);
  const nextEnd=new Date(nextStart);nextEnd.setDate(nextEnd.getDate()+sp.weeks*7-1);
  const nextSp={
   id:'sp_'+Date.now().toString(36),num:list.length+1,
   name:'Спринт '+(list.length+1),weeks:sp.weeks,
   startDate:nextStart.toISOString().slice(0,10),endDate:nextEnd.toISOString().slice(0,10),
   status:'active',rolloverMode:sp.rolloverMode||'next'
  };
  list.unshift(nextSp);saveSprints(list);

  // Move unfinished tasks according to rolloverMode ('next' | 'backlog' | 'keep')
  let moved=0;
  if(sp.rolloverMode!=='keep'&&C&&C.pdef(baseNum,'Спринт')){
   const targetName=sp.rolloverMode==='backlog'?'Backlog':nextSp.name;
   C.list(baseNum).forEach(r=>{
    if(r.v['Спринт']===sp.name&&!/Завершено|Готово|Отменено/i.test(String(r.v['Статус']||''))){
     C.setv(r,'Спринт',targetName,{noSnap:true});moved++;
    }
   });
  }
  if(save)save();if(all)all();
  if(toast)toast('🏁 '+sp.name+' завершён → создан '+nextSp.name+(moved?' (перенесено задач: '+moved+')':''),'ok');
  return nextSp;
 }

 function openSprintManagerModal(baseNum,API){
  const{C,toast}=API;
  const render=()=>{
   const list=loadSprints();
   _openBox(`<div class="bm-head"><h2>🏃 Спринты и Task DB · №${baseNum}</h2><button class="sm sec" data-v6close="1">✕</button></div>
    <div class="bm-body">
     <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
      <button type="button" class="sm sec" id="sp_conv">✅ Преобразовать базу №${baseNum} в Task Database</button>
     </div>
     <div class="bsec"><h4>Новый спринт (1–8 недель)</h4>
      <div class="grid3">
       <div class="f"><label>Название</label><input id="sp_nm" value="Спринт ${list.length+1}"></div>
       <div class="f"><label>Длительность (недель)</label><select id="sp_wks">${[1,2,3,4,6,8].map(w=>`<option value="${w}" ${w===2?'selected':''}>${w} нед.</option>`).join('')}</select></div>
       <div class="f"><label>Дата начала</label><input type="date" id="sp_st" value="${new Date().toISOString().slice(0,10)}"></div>
      </div>
      <div class="grid2">
       <div class="f"><label>Незавершённые задачи при закрытии</label><select id="sp_roll"><option value="next">Перенести в следующий спринт</option><option value="backlog">Перенести в Backlog</option><option value="keep">Оставить в исходном спринте</option></select></div>
       <div style="display:flex;align-items:flex-end"><button type="button" class="sm pri" id="sp_add">+ Создать спринт</button></div>
      </div>
     </div>
     <div class="bsec"><h4>Список спринтов (${list.length})</h4>
      ${list.map(sp=>`<div class="base-item">
       <span><b>${_esc(sp.name)}</b> <small>· ${sp.startDate} → ${sp.endDate} (${sp.weeks} нед.) · ${sp.status==='active'?'🟢 Активен':'✅ Завершён'}</small></span>
       ${sp.status==='active'?`<button type="button" class="mini-btn pri" data-sp-done="${sp.id}">Завершить и создать след.</button>`:''}
      </div>`).join('')||'<div class="empty-box">Спринтов пока нет</div>'}
     </div>
    </div>`,720);
   const box=document.getElementById('v6modal_box');
   box.onclick=e=>{
    const t=e.target;
    if(t.id==='sp_conv'){convertToTaskDatabase(baseNum,API);return;}
    if(t.id==='sp_add'){
     const sp=createSprint({name:document.getElementById('sp_nm').value,weeks:document.getElementById('sp_wks').value,startDate:document.getElementById('sp_st').value,rolloverMode:document.getElementById('sp_roll').value});
     if(toast)toast('🏃 Создан '+sp.name,'ok');render();return;
    }
    const dn=t.closest('[data-sp-done]');
    if(dn){completeSprintAndRollover(dn.dataset.spDone,baseNum,API);render();}
   };
  };
  render();
 }

 root.LIFEOS_EXT_FT={
  loadFormsV2,saveFormsV2,evalFormCond,openFormStudioModal,
  convertToTaskDatabase,loadSprints,createSprint,completeSprintAndRollover,openSprintManagerModal
 };
})(window);
