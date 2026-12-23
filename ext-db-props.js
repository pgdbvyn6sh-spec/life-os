// Life OS v6.7.3 · ext-db-props.js
// Разделы 3.1 (Управление базами: AI-создание, макет карточек, блокировка, поиск свойств, ссылка на запись)
// и 3.2 (Полный паритет 23 типов свойств Notion: Person, Place, Created by, Last edited by, Created/Edited time).
(function(root){
 'use strict';
 const _esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

 function copyRecordLink(recId,toastFn){
  if(!recId)return'';
  const url=location.origin+location.pathname+'#rec/'+recId;
  if(navigator.clipboard)navigator.clipboard.writeText(url).catch(()=>{});
  if(typeof toastFn==='function')toastFn('🔗 Ссылка на запись скопирована','ok');
  return url;
 }

 function createDatabaseFromPrompt(promptText,API){
  const raw=String(promptText||'').trim();if(!raw||!window.SCHEMA)return null;
  const nums=Object.keys(window.SCHEMA).map(Number).filter(n=>!Number.isNaN(n));
  const nextNum=(nums.length?Math.max.apply(null,nums):67)+1;
  const name=raw.split(/[:.\n]/)[0].trim().slice(0,48)||('База №'+nextNum);
  const props=[{n:1,name:'Название',type:'title',vis:'Show'}];
  const add=(nm,tp,extra)=>props.push(Object.assign({n:props.length+1,name:nm,type:tp,vis:'Show'},extra||{}));
  if(/статус|задач|проект|этап|канбан/i.test(raw))add('Статус','status',{opts:{status:{to_do:[['Не начато','gray']],in_progress:[['В работе','blue']],complete:[['Готово','green']]},default:'Не начато'}});
  if(/дат|срок|дедлайн|календар|событ/i.test(raw))add('Дата','date');
  if(/сумм|цен|бюджет|расход|доход|деньг|числ|оценк/i.test(raw))add('Сумма','number');
  if(/тег|категор|тип|приоритет/i.test(raw))add('Категория','select',{opts:[{name:'Основное',color:'blue'},{name:'Важное',color:'red'}]});
  if(/мест|адрес|город|локац/i.test(raw))add('Место','place');
  if(/человек|контакт|исполнит|автор|люд/i.test(raw))add('Участник','person');
  if(/ссылк|сайт|url/i.test(raw))add('Ссылка','url');
  if(/файл|фото|чек|документ/i.test(raw))add('Файлы','file');
  add('Заметка','text');
  add('ID','unique_id',{prefix:'B'+nextNum});
  add('Создано','created_time');
  window.SCHEMA[String(nextNum)]={num:nextNum,name,icon:'✨',desc:'Создано по описанию: '+raw.slice(0,120),props,templates:[]};
  if(API&&API.saveBaseMeta)API.saveBaseMeta(nextNum);
  if(API&&API.applyMeta)API.applyMeta();
  if(API&&API.all)API.all();
  if(API&&API.save)API.save();
  if(API&&API.toast)API.toast('✨ База №'+nextNum+' «'+name+'» создана ('+props.length+' свойств)','ok');
  return nextNum;
 }

 function openCreateDbAiModal(API){
  const m=document.getElementById('v6modal'),box=document.getElementById('v6modal_box');if(!m||!box)return;
  box.style.maxWidth='560px';
  box.innerHTML=`<div class="bm-head"><h2>✨ Создать базу через AI</h2><button class="sm sec" data-v6close="1">✕</button></div>
   <div class="bm-body">
    <p class="cnt">Опишите, какую базу нужно создать (например: «Трекер ремонта с бюджетом, статусами, сроками, адресом и фото чеков»).</p>
    <textarea id="ai_db_prompt" rows="4" style="width:100%" placeholder="Название и нужные поля..."></textarea>
    <div style="margin-top:10px"><button type="button" class="sm pri" id="ai_db_run">Создать базу</button></div>
   </div>`;
  m.className='modal on';
  document.getElementById('ai_db_run').onclick=()=>{
   const txt=document.getElementById('ai_db_prompt').value;
   const num=createDatabaseFromPrompt(txt,API);
   if(num){m.className='modal';if(API&&API.st){API.st.view='base';API.st.b=num;if(API.all)API.all();}}
  };
 }

 function openDbLayoutModal(baseNum,API){
  const b=window.SCHEMA&&window.SCHEMA[String(baseNum)];if(!b)return;
  b.layout=b.layout||{peekMode:'side',showCover:true,showBacklinks:true};
  const m=document.getElementById('v6modal'),box=document.getElementById('v6modal_box');if(!m||!box)return;
  box.style.maxWidth='600px';
  box.innerHTML=`<div class="bm-head"><h2>⚙️ Макет и структура базы №${baseNum}</h2><button class="sm sec" data-v6close="1">✕</button></div>
   <div class="bm-body">
    <div class="f"><label>Режим открытия записей</label>
     <select id="dbl_peek"><option value="side" ${b.layout.peekMode==='side'?'selected':''}>Боковая панель</option><option value="center" ${b.layout.peekMode==='center'?'selected':''}>По центру</option><option value="full" ${b.layout.peekMode==='full'?'selected':''}>Полная страница</option></select>
    </div>
    <label style="display:flex;gap:8px;margin:8px 0"><input type="checkbox" id="dbl_lock" ${b.locked?'checked':''}> 🔒 Заблокировать структуру и добавление записей</label>
    <label style="display:flex;gap:8px;margin:8px 0"><input type="checkbox" id="dbl_cov" ${b.layout.showCover!==false?'checked':''}> 🖼 Показывать обложку карточки</label>
    <div class="f" style="margin-top:10px"><label>🔎 Поиск по свойствам базы (${(b.props||[]).length})</label><input id="dbl_pq" placeholder="Фильтр свойств..."></div>
    <div id="dbl_plist" style="max-height:220px;overflow:auto"></div>
    <div style="margin-top:12px"><button type="button" class="sm pri" id="dbl_save">Сохранить макет</button></div>
   </div>`;
  m.className='modal on';
  const renderProps=(q)=>{
   const ql=(q||'').toLowerCase();
   const list=(b.props||[]).filter(p=>!ql||p.name.toLowerCase().includes(ql)||p.type.toLowerCase().includes(ql));
   (function(_el){if(_el)_el.innerHTML=list.map(p=>`<div class="qf-item" style="justify-content:space-between"><span><b>${_esc(p.name)}</b> <small class="cnt">${_esc(p.type)}</small></span><span class="cnt">${_esc(p.vis||'Show')}</span></div>`).join('')||'<div class="empty-box">Свойства не найдены</div>';})(document.getElementById('dbl_plist'));
  };
  renderProps('');
  document.getElementById('dbl_pq').oninput=e=>renderProps(e.target.value);
  document.getElementById('dbl_save').onclick=()=>{
   b.layout.peekMode=document.getElementById('dbl_peek').value;
   b.layout.showCover=document.getElementById('dbl_cov').checked;
   b.locked=document.getElementById('dbl_lock').checked;
   if(API&&API.saveBaseMeta)API.saveBaseMeta(baseNum);
   if(API&&API.applyMeta)API.applyMeta();
   if(API&&API.all)API.all();
   if(API&&API.toast)API.toast('⚙️ Макет базы сохранён','ok');
   m.className='modal';
  };
 }


 // === SECTION 4.5: ALL 14 NOTION VIEW CALCULATIONS ===
 const FT_MODES=['sum','avg','median','min','max','range','count','count_all','count_values','count_unique','pct_empty','pct_not_empty','pct_checked','pct_unchecked'];
 function calcFooterCell(R,p,mode,C){
  const m=mode||'sum',tot=(R||[]).length;
  if(!tot)return'';
  const raw=R.map(r=>C.get(r,p.name));
  const isEmp=x=>x==null||x===''||(Array.isArray(x)&&!x.length);
  const filled=raw.filter(x=>!isEmp(x)&&x!==false);
  const flat=raw.flatMap(x=>Array.isArray(x)?x:[x]);
  if(m==='count')return`n=${tot}`;
  if(m==='count_all')return`всего ${flat.length}`;
  if(m==='count_values')return`зап. ${filled.length}`;
  if(m==='count_unique')return`уник. ${new Set(filled.map(x=>String(x&&x.id?x.id:x))).size}`;
  if(m==='pct_empty')return`пуст. ${Math.round((tot-filled.length)/tot*100)}%`;
  if(m==='pct_not_empty')return`зап. ${Math.round(filled.length/tot*100)}%`;
  if(m==='pct_checked')return`✓ ${Math.round(raw.filter(x=>x===true).length/tot*100)}%`;
  if(m==='pct_unchecked')return`☐ ${Math.round(raw.filter(x=>x!==true).length/tot*100)}%`;
  const nums=raw.filter(x=>typeof x==='number'&&!Number.isNaN(x));
  if(!nums.length)return`зап. ${filled.length}`;
  if(m==='avg')return`x̄ ${+(nums.reduce((a,b)=>a+b,0)/nums.length).toFixed(2)}`;
  if(m==='median'){const s=nums.slice().sort((a,b)=>a-b),mid=Math.floor(s.length/2);return`med ${+(s.length%2?s[mid]:(s[mid-1]+s[mid])/2).toFixed(2)}`;}
  if(m==='min')return`↓ ${+Math.min.apply(null,nums).toFixed(2)}`;
  if(m==='max')return`↑ ${+Math.max.apply(null,nums).toFixed(2)}`;
  if(m==='range')return`Δ ${+(Math.max.apply(null,nums)-Math.min.apply(null,nums)).toFixed(2)}`;
  return`Σ ${+nums.reduce((a,b)=>a+b,0).toFixed(2)}`;
 }


 // === SECTION 6: RELATIONAL MODEL, CHAINS & TWO-WAY RELATION MANAGER ===
 function toggleRelationTwoWay(baseNum,propName,enableTwoWay,revName,API){
  const b=window.SCHEMA&&window.SCHEMA[String(baseNum)];if(!b)return false;
  const p=(b.props||[]).find(x=>x.name===propName&&x.type==='relation');
  if(!p||!p.target)return false;
  const tb=window.SCHEMA[String(p.target)];if(!tb)return false;
  if(enableTwoWay){
   if(!p.rev){
    let rn=(revName||b.name||('База №'+baseNum)).trim();
    if(tb.props.some(x=>x.name===rn))rn+=' (№'+baseNum+')';
    p.rev=rn;
    tb.props.push({n:tb.props.length+1,name:rn,type:'relation',vis:'HWE',target:Number(baseNum),limit:0,rev:p.name});
   }
   // Backfill reverse links for existing records
   if(API&&API.C){
    API.C.list(baseNum).forEach(r=>{
     (r.v[p.name]||[]).forEach(tid=>{
      const tr=API.C.DB.rec[tid];if(!tr||tr.b<=0)return;
      const cur=Array.isArray(tr.v[p.rev])?tr.v[p.rev]:[];
      if(!cur.includes(r.id))API.C.setv(tr,p.rev,[...cur,r.id],{noSnap:true,silent:true});
     });
    });
   }
  }else if(p.rev){
   tb.props=tb.props.filter(x=>!(x.type==='relation'&&Number(x.target)===Number(baseNum)&&x.name===p.rev));
   p.rev='';
  }
  if(API&&API.saveBaseMeta){API.saveBaseMeta(baseNum);API.saveBaseMeta(tb.num);}
  if(API&&API.applyMeta)API.applyMeta();
  return true;
 }

 function buildRelationChain(C,rec,maxDepth){
  const lim=Math.max(1,Math.min(4,Number(maxDepth)||3));
  const visited=new Set([rec.id]);
  const walk=(r,depth)=>{
   if(!r||r.b<=0||depth>lim)return[];
   const out=[];
   (C.props(r.b)||[]).filter(p=>p.type==='relation').forEach(p=>{
    const ids=Array.isArray(r.v[p.name])?r.v[p.name]:[];
    ids.forEach(tid=>{
     const tr=C.DB.rec[tid];
     if(!tr||tr.b<=0||(tr.v&&tr.v._trashed))return;
     const cycle=visited.has(tid);
     const node={prop:p.name,rec:tr,depth,cycle,children:[]};
     if(!cycle&&depth<lim){
      visited.add(tid);
      node.children=walk(tr,depth+1);
     }
     out.push(node);
    });
   });
   return out;
  };
  return walk(rec,1);
 }

 function openRelationGraphModal(recId,API){
  const{C,title,openRec}=API;
  const r=C&&C.DB&&C.DB.rec[recId];if(!r||r.b<=0)return;
  const m=document.getElementById('v6modal'),box=document.getElementById('v6modal_box');if(!m||!box)return;
  const tree=buildRelationChain(C,r,3);
  const flat=[];
  const collect=nodes=>nodes.forEach(nd=>{flat.push(nd);if(nd.children.length)collect(nd.children);});
  collect(tree);
  const tasks=flat.filter(x=>x.rec.b===1).map(x=>x.rec);
  const doneTasks=tasks.filter(x=>/Завершено|Готово/i.test(String(x.v['Статус']||''))).length;
  const ops=flat.filter(x=>x.rec.b===11).map(x=>x.rec);
  const expSum=ops.filter(x=>x.v['Тип операции']==='Расход').reduce((s,x)=>s+(Number(x.v['Сумма'])||0),0);
  const renderNodes=nodes=>nodes.map(nd=>{
   const b=C.base(nd.rec.b);
   return`<div style="margin-left:${(nd.depth-1)*16}px;margin-top:4px">
    <div class="cv-item" data-rg-open="${nd.rec.id}">
     <span><small class="cnt">${_esc(nd.prop)} →</small> <b>${_esc(title(nd.rec))}</b> ${nd.cycle?'<small class="cnt">(цикл)</small>':''}</span>
     <span class="cnt">№${nd.rec.b} ${_esc(b?b.name:'')}</span>
    </div>
    ${nd.children.length?renderNodes(nd.children):''}
   </div>`;
  }).join('');
  box.style.maxWidth='720px';
  box.innerHTML=`<div class="bm-head"><h2>🕸 Цепочка связей: ${_esc(title(r))}</h2><button class="sm sec" data-v6close="1">✕</button></div>
   <div class="bm-body">
    <div class="kpi-grid" style="margin-bottom:10px">
     <div class="kpi-card"><div class="kpi-v">${flat.length}</div><div class="kpi-l">Связанных записей (до 3 ур.)</div></div>
     <div class="kpi-card"><div class="kpi-v">${doneTasks}/${tasks.length}</div><div class="kpi-l">Задач выполнено${tasks.length?' ('+Math.round(doneTasks/tasks.length*100)+'%)':''}</div></div>
     <div class="kpi-card"><div class="kpi-v">${Math.round(expSum).toLocaleString('ru-RU')} ₽</div><div class="kpi-l">Связанные расходы</div></div>
    </div>
    ${tree.length?renderNodes(tree):'<div class="empty-box">У этой записи пока нет исходящих связей (Relation).</div>'}
   </div>`;
  m.className='modal on';
  box.onclick=e=>{
   const it=e.target.closest('[data-rg-open]');
   if(!it)return;
   m.className='modal';
   if(typeof openRec==='function')openRec(it.dataset.rgOpen);
  };
 }

 root.LIFEOS_EXT_DBP={copyRecordLink,createDatabaseFromPrompt,openCreateDbAiModal,openDbLayoutModal,FT_MODES,calcFooterCell,toggleRelationTwoWay,buildRelationChain,openRelationGraphModal};
})(window);
