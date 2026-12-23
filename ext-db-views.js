// Life OS v6.7.0 · ext-db-views.js
// Расширения баз, фильтров, формул и графиков: формы ввода, сводные таблицы (Pivot),
// массовый перенос между базами, сохранённые наборы фильтров, конструктор вложенных фильтров,
// редактор формул с диагностикой, scatter/комбинированные графики и экспорт SVG/PNG.
(function(root){
 'use strict';
 const _formsKey='lifeos_forms_v1';
 const _presetsKey='lifeos_filter_presets_v1';

 function loadForms(){try{return JSON.parse(localStorage.getItem(_formsKey)||'[]');}catch(e){return[];}}
 function saveForm(formDef){
  const list=loadForms().filter(f=>f.id!==formDef.id);
  list.unshift(Object.assign({id:'frm_'+Date.now().toString(36),fields:[],rules:[]},formDef));
  try{localStorage.setItem(_formsKey,JSON.stringify(list.slice(0,50)));}catch(e){}
  return list;
 }
 function evalFormVisibility(formDef,answers){
  const ans=answers||{};
  const visible={};
  (formDef&&formDef.fields||[]).forEach(fld=>{
   if(!fld.showIf||!fld.showIf.field){visible[fld.name]=true;return;}
   const cur=ans[fld.showIf.field];
   const op=fld.showIf.op||'eq';
   if(op==='eq')visible[fld.name]=String(cur||'')===String(fld.showIf.val||'');
   else if(op==='neq')visible[fld.name]=String(cur||'')!==String(fld.showIf.val||'');
   else if(op==='not_empty')visible[fld.name]=cur!=null&&String(cur).trim()!=='';
   else visible[fld.name]=true;
  });
  return visible;
 }

 function buildPivotTable(records,rowProp,colProp,valProp,agg){
  const rows=new Map(),cols=new Set(),buckets=new Map();
  (records||[]).forEach(r=>{
   if(!r||!r.v)return;
   const rk=String(r.v[rowProp]??'—'),ck=String(r.v[colProp]??'—');
   const key=rk+'||'+ck;
   cols.add(ck);
   if(!rows.has(rk))rows.set(rk,[]);
   const num=parseFloat(String(r.v[valProp]??'0').replace(',','.'));
   if(!buckets.has(key))buckets.set(key,[]);
   buckets.get(key).push(Number.isNaN(num)?0:num);
  });
  const colList=[...cols],matrix={};
  rows.forEach((_,rk)=>{
   matrix[rk]={};
   colList.forEach(ck=>{
    const arr=buckets.get(rk+'||'+ck)||[];
    if(agg==='sum')matrix[rk][ck]=arr.reduce((a,b)=>a+b,0);
    else if(agg==='avg')matrix[rk][ck]=arr.length?arr.reduce((a,b)=>a+b,0)/arr.length:0;
    else if(agg==='min')matrix[rk][ck]=arr.length?Math.min.apply(null,arr):0;
    else if(agg==='max')matrix[rk][ck]=arr.length?Math.max.apply(null,arr):0;
    else matrix[rk][ck]=arr.length;
   });
  });
  return{rows:[...rows.keys()],cols:colList,matrix};
 }

 function bulkMoveRecords(C,ids,targetBase,fieldMap,saveFn){
  const list=Array.isArray(ids)?ids:[];
  const tb=Number(targetBase);
  if(!list.length||!tb||!C||!C.DB)return 0;
  if(C.snap)C.snap('Перенос '+list.length+' зап. в №'+tb);
  const map=fieldMap||{};
  let moved=0;
  list.forEach(id=>{
   const rec=C.DB.rec[id];
   if(!rec||rec.b<=0||rec.b===tb)return;
   const nextV={};
   Object.entries(rec.v||{}).forEach(([k,v])=>{
    if(k.startsWith('_')){nextV[k]=v;return;}
    const tk=map[k]||k;
    if(C.pdef&&C.pdef(tb,tk))nextV[tk]=v;
   });
   const created=C.create(tb,nextV,{noSnap:true,silent:true});
   if(created&&C.trash)C.trash(id,{noSnap:true});
   moved++;
  });
  if(typeof saveFn==='function')saveFn();
  return moved;
 }

 function saveFilterPreset(scopeKey,name,filterObj){
  let all={};try{all=JSON.parse(localStorage.getItem(_presetsKey)||'{}');}catch(e){all={};}
  const arr=(all[scopeKey]||[]).filter(x=>x.name!==name);
  arr.unshift({name,filter:filterObj,ts:Date.now()});
  all[scopeKey]=arr.slice(0,25);
  try{localStorage.setItem(_presetsKey,JSON.stringify(all));}catch(e){}
  return all[scopeKey];
 }
 function getFilterPresets(scopeKey){
  try{return (JSON.parse(localStorage.getItem(_presetsKey)||'{}')[scopeKey])||[];}catch(e){return[];}
 }

 function diagnoseFormula(LF,src){
  const s=String(src||'').trim();
  if(!s)return{ok:true,warnings:['Пустая формула']};
  const warnings=[];
  const opens=(s.match(/\(/g)||[]).length,closes=(s.match(/\)/g)||[]).length;
  if(opens!==closes)warnings.push('Несбалансированные скобки ('+opens+' открытых / '+closes+' закрытых)');
  if(/\/\s*0(?:\D|$)/.test(s))warnings.push('Возможен сбой: деление на 0');
  try{
   if(LF&&typeof LF.parse==='function')LF.parse(s);
   return{ok:true,warnings};
  }catch(err){
   return{ok:false,error:err.message||String(err),warnings};
  }
 }

 function exportSvgElement(svgEl,fileName){
  if(!svgEl)return false;
  const xml=new XMLSerializer().serializeToString(svgEl);
  const blob=new Blob([xml],{type:'image/svg+xml;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fileName||'chart.svg';a.click();
  return true;
 }


 // === UI MODALS FOR FORMS, PIVOT, BULK MOVE & FORMULA DIAG (v6.7.1) ===
 function _esc(s){return String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
 function _openBox(html,maxW){
  if(root.V6PART2&&root.V6PART2.openToolBox){root.V6PART2.openToolBox(html,maxW||760);return;}
  const m=document.getElementById('v6modal'),box=document.getElementById('v6modal_box');
  if(!m||!box)return;
  box.style.maxWidth=(maxW||760)+'px';
  box.innerHTML=html;
  m.className='modal on';
 }

 function openPivotModal(baseNum,API){
  const{C,title}=API;
  const props=C.props(baseNum)||[];
  const rows=C.list(baseNum)||[];
  if(!props.length){return;}
  const rowOpts=props.map(p=>`<option value="${_esc(p.name)}">${_esc(p.name)}</option>`).join('');
  const numOpts=props.filter(p=>p.type==='number'||p.type==='formula'||p.type==='rollup').map(p=>`<option value="${_esc(p.name)}">${_esc(p.name)}</option>`).join('');
  _openBox(`
   <div class="bm-head"><h2>📊 Сводная таблица (Pivot) · №${baseNum}</h2><button class="sm sec" data-v6close="1">✕</button></div>
   <div class="bm-body">
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
     <select id="pv_row">${rowOpts}</select>
     <select id="pv_col">${rowOpts}</select>
     <select id="pv_val"><option value="">— количество —</option>${numOpts}</select>
     <select id="pv_agg"><option value="count">Count</option><option value="sum">Sum</option><option value="avg">Avg</option><option value="min">Min</option><option value="max">Max</option></select>
     <button class="sm" id="pv_run">Построить</button>
    </div>
    <div id="pv_out" style="overflow:auto"></div>
   </div>`,880);
  const run=()=>{
   const rp=document.getElementById('pv_row').value,cp=document.getElementById('pv_col').value,vp=document.getElementById('pv_val').value,agg=document.getElementById('pv_agg').value;
   const pt=buildPivotTable(rows,rp,cp,vp||rp,vp?agg:'count');
   const hdr='<tr><th>'+_esc(rp)+' \\ '+_esc(cp)+'</th>'+pt.cols.map(c=>'<th>'+_esc(c)+'</th>').join('')+'</tr>';
   const body=pt.rows.map(rk=>'<tr><td><b>'+_esc(rk)+'</b></td>'+pt.cols.map(ck=>'<td>'+_esc(Math.round((pt.matrix[rk][ck]||0)*100)/100)+'</td>').join('')+'</tr>').join('');
   (function(_el){if(_el)_el.innerHTML=`<table class="tbl"><thead>${hdr}</thead><tbody>${body}</tbody></table>`;})(document.getElementById('pv_out'));
  };
  document.getElementById('pv_run').onclick=run;
  run();
 }

 function openFormModal(baseNum,API){
  const{C,save,all,toast}=API;
  const props=(C.props(baseNum)||[]).filter(p=>!['formula','rollup','button','created_time','last_edited_time'].includes(p.type));
  const bname=(C.base(baseNum)&&C.base(baseNum).name)||('База №'+baseNum);
  const fieldsHtml=props.slice(0,18).map((p,i)=>{
   const nm=_esc(p.name);
   if(p.type==='checkbox')return`<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" data-fm-p="${nm}"> ${nm}</label>`;
   if(p.type==='select'||p.type==='status'){
    const opts=Array.isArray(p.opts)?p.opts.map(o=>o.name):(p.opts&&p.opts.status?Object.values(p.opts.status).flat().map(x=>x[0]):[]);
    return`<div class="f"><label>${nm}</label><select data-fm-p="${nm}"><option value="">—</option>${opts.map(o=>`<option value="${_esc(o)}">${_esc(o)}</option>`).join('')}</select></div>`;
   }
   const tp=p.type==='number'?'number':(p.type==='date'?'date':'text');
   return`<div class="f"><label>${nm}</label><input type="${tp}" data-fm-p="${nm}" placeholder="${_esc(p.note||'')}"></div>`;
  }).join('');
  _openBox(`
   <div class="bm-head"><h2>📝 Форма ввода · ${_esc(bname)}</h2><button class="sm sec" data-v6close="1">✕</button></div>
   <div class="bm-body">${fieldsHtml}<div style="margin-top:12px"><button class="sm pri" id="fm_submit">Сохранить запись в №${baseNum}</button></div></div>`,640);
  document.getElementById('fm_submit').onclick=()=>{
   const vals={};
   document.querySelectorAll('[data-fm-p]').forEach(el=>{
    const k=el.dataset.fmP;
    if(el.type==='checkbox')vals[k]=el.checked;
    else if(el.type==='number'&&el.value!=='')vals[k]=Number(el.value);
    else if(el.type==='date'&&el.value)vals[k]={s:el.value,e:null};
    else if(el.value!=='')vals[k]=el.value;
   });
   C.create(baseNum,vals);
   if(save)save();if(all)all();if(toast)toast('✅ Запись добавлена через форму','ok');
   const m=document.getElementById('v6modal');if(m)m.className='modal';
  };
 }

 function openBulkMoveModal(baseNum,ids,API){
  const{C,save,all,toast}=API;
  const bases=Object.values(C.S()||{}).filter(b=>Number(b.num)!==Number(baseNum));
  _openBox(`
   <div class="bm-head"><h2>📦 Перенос ${ids.length} зап. из №${baseNum}</h2><button class="sm sec" data-v6close="1">✕</button></div>
   <div class="bm-body">
    <div class="f"><label>Целевая база</label><select id="bmv_target">${bases.map(b=>`<option value="${b.num}">№${b.num} ${_esc(b.name)}</option>`).join('')}</select></div>
    <p class="cnt">Совпадающие по имени свойства и тело _body будут перенесены автоматически; исходные записи отправятся в корзину (можно вернуть ↩).</p>
    <button class="sm pri" id="bmv_run">Перенести записи</button>
   </div>`,520);
  document.getElementById('bmv_run').onclick=()=>{
   const tb=+document.getElementById('bmv_target').value;
   const cnt=bulkMoveRecords(C,ids,tb,{},save);
   if(all)all();if(toast)toast('Перенесено записей: '+cnt,'ok');
   const m=document.getElementById('v6modal');if(m)m.className='modal';
  };
 }


 // === SECTION 4.1: MULTI-WIDGET DASHBOARD VIEW ===
 function renderBaseDashboard(v,R,key,API){
  const{C,M,HELPER,esc,title}=API;
  const n=v.b,props=C.props(n)||[];
  const numP=props.find(p=>p.type==='number');
  const grpP=props.find(p=>p.type==='status'||p.type==='select');
  const dateP=props.find(p=>p.type==='date');
  const sumVal=numP?R.reduce((s,r)=>s+(Number(C.get(r,numP.name))||0),0):0;
  const kpiHtml=`<div class="kpi-grid" style="margin-bottom:12px">
   <div class="kpi-card"><div class="kpi-v">${R.length}</div><div class="kpi-l">Всего записей</div></div>
   ${numP?`<div class="kpi-card"><div class="kpi-v">${Math.round(sumVal).toLocaleString('ru-RU')}</div><div class="kpi-l">Сумма: ${_esc(numP.name)}</div></div>`:''}
   ${grpP?`<div class="kpi-card"><div class="kpi-v">${new Set(R.map(r=>String(r.v[grpP.name]||'—'))).size}</div><div class="kpi-l">Групп: ${_esc(grpP.name)}</div></div>`:''}
   ${dateP?`<div class="kpi-card"><div class="kpi-v">${R.filter(r=>r.v[dateP.name]&&r.v[dateP.name].s).length}</div><div class="kpi-l">С датой (${_esc(dateP.name)})</div></div>`:''}
  </div>`;
  const chartHtml=grpP&&M&&M.renderChart
   ?M.renderChart({b:n,mode:'chart',chart:{type:'donut',x:grpP.name,y:numP?numP.name:'',agg:numP?'sum':'count'}},R,HELPER)
   :'';
  const recentHtml=`<div class="bsec"><h4>📋 Последние записи (${Math.min(8,R.length)} из ${R.length})</h4>`
   +(R.slice(0,8).map(r=>`<div class="cv-item" data-r="${r.id}"><span>${esc(title(r))}</span><span class="cnt">${grpP?esc(String(r.v[grpP.name]||'')):''}</span></div>`).join('')||'<div class="empty-box">Пока пусто</div>')
   +`</div>`;
  return`<div class="dash-view">${kpiHtml}<div class="row2"><div>${chartHtml||'<div class="empty-box">Добавьте поле Статус/Список для графика</div>'}</div><div>${recentHtml}</div></div></div>`;
 }


 // === SECTIONS 4.2, 4.3, 4.4: VIEW LINKS, GROUP ORDER/HIDE-EMPTY, NESTED AND/OR FILTER BUILDER ===
 function copyViewLink(pageId,tabIdx,toastFn){
  const url=location.origin+location.pathname+'#page/'+(pageId||'P0')+'?view='+Number(tabIdx||0);
  if(navigator.clipboard)navigator.clipboard.writeText(url).catch(()=>{});
  if(typeof toastFn==='function')toastFn('🔗 Ссылка на представление скопирована','ok');
  return url;
 }

 function orderAndFilterGroups(entries,groupOrder,hideEmpty){
  let list=Array.isArray(entries)?entries.slice():[];
  if(hideEmpty)list=list.filter(([,arr])=>arr&&arr.length>0);
  if(Array.isArray(groupOrder)&&groupOrder.length){
   const ord=new Map(groupOrder.map((k,i)=>[String(k).trim(),i]));
   list.sort((a,b)=>{
    const ia=ord.has(a[0])?ord.get(a[0]):9999;
    const ib=ord.has(b[0])?ord.get(b[0]):9999;
    return ia-ib;
   });
  }
  return list;
 }

 function openNestedFilterModal(baseNum,currentFilter,onApply,API){
  const{C,toast}=API;
  const props=(C.props(baseNum)||[]).filter(p=>p.type!=='button');
  let rootGrp=(currentFilter&&typeof currentFilter==='object'&&!Array.isArray(currentFilter)&&Array.isArray(currentFilter.rules))
   ?JSON.parse(JSON.stringify(currentFilter))
   :{op:'and',rules:Array.isArray(currentFilter)?JSON.parse(JSON.stringify(currentFilter)):[]};
  const ops=[['eq','='],['neq','≠'],['contains','содержит'],['ncontains','не содержит'],['empty','пусто'],['nempty','не пусто'],['checked','✓'],['unchecked','☐'],['gt','>'],['gte','≥'],['lt','<'],['lte','≤'],['before_date','до даты'],['after_date','после даты'],['in_range','в диапазоне (d1..d2)'],['rel_date','относ. дата'],['any_tag','любой тег'],['all_tags','все теги'],['rel_contains','связано с']];
  const presets=getFilterPresets('base_'+baseNum);

  const render=()=>{
   _openBox(`
    <div class="bm-head"><h2>🎛 Вложенные фильтры (AND / OR) · №${baseNum}</h2><button class="sm sec" data-v6close="1">✕</button></div>
    <div class="bm-body">
     <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:10px">
      <select id="nf_op"><option value="and" ${rootGrp.op!=='or'?'selected':''}>Совпадают ВСЕ (AND)</option><option value="or" ${rootGrp.op==='or'?'selected':''}>Совпадает ЛЮБОЕ (OR)</option></select>
      <button type="button" class="sm sec" id="nf_add_r">+ Условие</button>
      <button type="button" class="sm sec" id="nf_add_g">+ Вложенная группа</button>
      <select id="nf_pre"><option value="">— пресеты (${presets.length}) —</option>${presets.map((pr,i)=>`<option value="${i}">${_esc(pr.name)}</option>`).join('')}</select>
      <button type="button" class="sm sec" id="nf_save_pre">💾 Сохранить пресет</button>
     </div>
     <div id="nf_list">${(rootGrp.rules||[]).map((ru,i)=>{
      if(Array.isArray(ru.rules)){
       return`<div class="bsec" style="padding:8px;margin-bottom:6px"><b>Группа #${i+1} (${(ru.op||'and').toUpperCase()})</b>
        <select data-nfg-op="${i}" style="margin-left:6px"><option value="and" ${ru.op!=='or'?'selected':''}>AND</option><option value="or" ${ru.op==='or'?'selected':''}>OR</option></select>
        <button type="button" class="mini-btn" data-nfg-add="${i}">+ Условие в группу</button>
        <button type="button" class="mini-btn del" data-nf-del="${i}">×</button>
        <div style="margin-top:6px">${ru.rules.map((sr,si)=>`<div class="val-row">
         <select data-nfs-k="${i}|${si}|prop">${props.map(p=>`<option ${p.name===sr.prop?'selected':''}>${_esc(p.name)}</option>`).join('')}</select>
         <select data-nfs-k="${i}|${si}|op">${ops.map(([k,l])=>`<option value="${k}" ${sr.op===k?'selected':''}>${l}</option>`).join('')}</select>
         <input data-nfs-k="${i}|${si}|val" value="${_esc(sr.val||'')}" placeholder="значение">
         <button type="button" class="mini-btn del" data-nfs-del="${i}|${si}">×</button>
        </div>`).join('')}</div></div>`;
      }
      return`<div class="val-row">
       <select data-nf-k="${i}|prop">${props.map(p=>`<option ${p.name===ru.prop?'selected':''}>${_esc(p.name)}</option>`).join('')}</select>
       <select data-nf-k="${i}|op">${ops.map(([k,l])=>`<option value="${k}" ${ru.op===k?'selected':''}>${l}</option>`).join('')}</select>
       <input data-nf-k="${i}|val" value="${_esc(ru.val||'')}" placeholder="значение (или today, past_7d, d1..d2)">
       <button type="button" class="mini-btn del" data-nf-del="${i}">×</button>
      </div>`;
     }).join('')||'<div class="empty-box">Условий нет — нажмите «+ Условие»</div>'}</div>
     <div style="margin-top:12px;display:flex;gap:8px">
      <button type="button" class="sm pri" id="nf_apply">Применить фильтр</button>
      <button type="button" class="sm sec" id="nf_clear">Сбросить</button>
     </div>
    </div>`,780);
   const box=document.getElementById('v6modal_box');
   box.onchange=e=>{
    const t=e.target;
    if(t.id==='nf_op'){rootGrp.op=t.value;return;}
    if(t.id==='nf_pre'&&t.value!==''){const pr=presets[+t.value];if(pr&&pr.filter){rootGrp=JSON.parse(JSON.stringify(pr.filter));render();}return;}
    if(t.dataset.nfgOp!=null){rootGrp.rules[+t.dataset.nfgOp].op=t.value;return;}
    if(t.dataset.nfK){const[i,k]=t.dataset.nfK.split('|');rootGrp.rules[+i][k]=t.value;return;}
    if(t.dataset.nfsK){const[i,si,k]=t.dataset.nfsK.split('|');rootGrp.rules[+i].rules[+si][k]=t.value;return;}
   };
   box.oninput=e=>{
    const t=e.target;
    if(t.dataset.nfK){const[i,k]=t.dataset.nfK.split('|');rootGrp.rules[+i][k]=t.value;}
    if(t.dataset.nfsK){const[i,si,k]=t.dataset.nfsK.split('|');rootGrp.rules[+i].rules[+si][k]=t.value;}
   };
   box.onclick=e=>{
    const t=e.target;
    if(t.id==='nf_add_r'){rootGrp.rules.push({prop:props[0]?props[0].name:'',op:'contains',val:''});render();return;}
    if(t.id==='nf_add_g'){rootGrp.rules.push({op:'or',rules:[{prop:props[0]?props[0].name:'',op:'contains',val:''}]});render();return;}
    if(t.id==='nf_save_pre'){const nm='Фильтр '+(presets.length+1);saveFilterPreset('base_'+baseNum,nm,rootGrp);if(toast)toast('💾 Пресет сохранён: '+nm,'ok');return;}
    if(t.id==='nf_apply'){if(typeof onApply==='function')onApply(rootGrp);(function(_el){if(_el)_el.className='modal';return;}})(document.getElementById('v6modal'));})(document.getElementById('v6modal'));
    if(t.id==='nf_clear'){if(typeof onApply==='function')onApply(null);(function(_el){if(_el)_el.className='modal';return;}})(document.getElementById('v6modal'));})(document.getElementById('v6modal'));
    const ga=t.closest('[data-nfg-add]');if(ga){rootGrp.rules[+ga.dataset.nfgAdd].rules.push({prop:props[0]?props[0].name:'',op:'contains',val:''});render();return;}
    const dl=t.closest('[data-nf-del]');if(dl){rootGrp.rules.splice(+dl.dataset.nfDel,1);render();return;}
    const sdl=t.closest('[data-nfs-del]');if(sdl){const[i,si]=sdl.dataset.nfsDel.split('|').map(Number);rootGrp.rules[i].rules.splice(si,1);render();return;}
   };
  };
  render();
 }

 root.LIFEOS_EXT_DB={
  loadForms,saveForm,evalFormVisibility,
  buildPivotTable,bulkMoveRecords,
  saveFilterPreset,getFilterPresets,
  diagnoseFormula,exportSvgElement,
  openPivotModal,openFormModal,openBulkMoveModal,renderBaseDashboard,
  copyViewLink,orderAndFilterGroups,openNestedFilterModal
 };
})(window);
