// Life OS v6.7.3 · ext-formulas.js
// Раздел 5: Расширенный движок Notion Formulas 2.0 (математика, тригонометрия, логарифмы,
// логика, текст, ссылки, даты/диапазоны, списки), 15 практических пресетов (5.3) и самотест.
(function(root){
 'use strict';

 function _safeUrl(u){
  const s=String(u||'').trim();
  return /^(https?:\/\/|mailto:|tel:|#)/i.test(s)?s:'';
 }

 function registerFormulaExtensions(LF){
  if(!LF||!LF.FN)return false;
  const FN=LF.FN, num=LF.num, fmt=LF.fmt;

  // --- 5.2 МАТЕМАТИКА (корень, степени, логарифмы, тригонометрия, статистика) ---
  Object.assign(FN,{
   add:(a,b)=>num(a)+num(b),
   subtract:(a,b)=>num(a)-num(b),
   multiply:(a,b)=>num(a)*num(b),
   divide:(a,b)=>{const nb=num(b);return nb===0?null:num(a)/nb;},
   mod:(a,b)=>{const nb=num(b);return nb===0?null:num(a)%nb;},
   pow:(a,b)=>Math.pow(num(a),num(b)),
   sqrt:v=>{const n=num(v);return n<0?null:Math.sqrt(n);},
   cbrt:v=>Math.cbrt(num(v)),
   exp:v=>Math.exp(num(v)),
   ln:v=>{const n=num(v);return n<=0?null:Math.log(n);},
   log10:v=>{const n=num(v);return n<=0?null:Math.log10(n);},
   log2:v=>{const n=num(v);return n<=0?null:Math.log2(n);},
   sign:v=>Math.sign(num(v)),
   trunc:v=>Math.trunc(num(v)),
   sin:v=>Math.sin(num(v)),
   cos:v=>Math.cos(num(v)),
   tan:v=>Math.tan(num(v)),
   asin:v=>{const n=num(v);return (n<-1||n>1)?null:Math.asin(n);},
   acos:v=>{const n=num(v);return (n<-1||n>1)?null:Math.acos(n);},
   atan:v=>Math.atan(num(v)),
   pi:()=>Math.PI,
   e:()=>Math.E,
   mean:(...a)=>{const ns=a.flat().map(num);return ns.length?ns.reduce((s,x)=>s+x,0)/ns.length:null;},
   avg:(...a)=>FN.mean(...a),
   median:(...a)=>{const ns=a.flat().map(num).sort((x,y)=>x-y);if(!ns.length)return null;const m=Math.floor(ns.length/2);return ns.length%2?ns[m]:(ns[m-1]+ns[m])/2;},

   // --- 5.2 ЛОГИКА ---
   equal:(a,b)=>a===b||fmt(a)===fmt(b),
   unequal:(a,b)=>!FN.equal(a,b),
   larger:(a,b)=>num(a)>num(b),
   largerEq:(a,b)=>num(a)>=num(b),
   smaller:(a,b)=>num(a)<num(b),
   smallerEq:(a,b)=>num(a)<=num(b),
   toBoolean:v=>!!v&&v!=='false'&&v!=='0',

   // --- 5.2 ТЕКСТ И ССЫЛКИ ---
   split:(s,sep)=>String(s==null?'':s).split(sep==null?',':String(sep)),
   match:(s,rx)=>{try{return String(s==null?'':s).match(new RegExp(String(rx),'g'))||[];}catch(e){return[];}},
   indexOf:(s,sub)=>Array.isArray(s)?s.indexOf(sub):String(s==null?'':s).indexOf(String(sub==null?'':sub)),
   substring:(s,a,b)=>String(s==null?'':s).substring(num(a),b===undefined?undefined:num(b)),
   substr:(s,a,b)=>String(s==null?'':s).slice(num(a),b===undefined?undefined:num(a)+num(b)),
   padEnd:(s,n,ch=' ')=>String(s==null?'':s).padEnd(num(n),String(ch||' ')),
   capitalize:s=>{const t=String(s==null?'':s);return t?t[0].toUpperCase()+t.slice(1):'';},
   repeat:(s,n)=>String(s==null?'':s).repeat(Math.max(0,Math.min(200,Math.trunc(num(n))))),
   link:(label,url)=>({__link:true,text:String(label||url||'Ссылка'),url:_safeUrl(url)}),
   style:(txt,...styles)=>({__styled:true,text:fmt(txt),styles:styles.map(String)}),

   // --- 5.2 ДАТЫ И ВРЕМЯ ---
   date:d=>(d instanceof Date&&!isNaN(d))?d.getDate():0,
   second:d=>(d instanceof Date&&!isNaN(d))?d.getSeconds():0,
   week:d=>{
    if(!(d instanceof Date)||isNaN(d))return 0;
    const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));
    const n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);
    return Math.ceil(((t-Date.UTC(t.getUTCFullYear(),0,1))/864e5+1)/7);
   },
   dateSubtract:(d,n,u)=>FN.dateAdd(d,-num(n),u),
   dateRange:(s,e)=>{
    const ds=FN.parseDate(s),de=FN.parseDate(e);
    if(!ds)return null;
    const out=new Date(ds);out.start=out;out.end=de||null;return out;
   },
   timestamp:d=>(d instanceof Date&&!isNaN(d))?d.getTime():0,
   fromTimestamp:ms=>{const d=new Date(num(ms));return isNaN(d)?null:d;},
   isSameDay:(a,b)=>{
    const da=FN.parseDate(a),db=FN.parseDate(b);
    return !!(da&&db&&da.getFullYear()===db.getFullYear()&&da.getMonth()===db.getMonth()&&da.getDate()===db.getDate());
   },

   // --- 5.2 СПИСКИ ---
   count:a=>Array.isArray(a)?a.length:(a==null||a===''?0:1),
   flat:a=>Array.isArray(a)?a.flat():[a],
   reverse:a=>Array.isArray(a)?[...a].reverse():String(a||'').split('').reverse().join(''),
   sort:a=>Array.isArray(a)?[...a].sort((x,y)=>String(x).localeCompare(String(y),'ru')):[],
   at:(a,i)=>Array.isArray(a)?a[Math.trunc(num(i))]:String(a||'')[Math.trunc(num(i))],
   slice:(a,s,e)=>Array.isArray(a)?a.slice(num(s),e===undefined?undefined:num(e)):String(a||'').slice(num(s),e===undefined?undefined:num(e)),
   includes:(a,v)=>Array.isArray(a)?a.includes(v):String(a||'').includes(String(v||''))
  });
  return true;
 }

 // --- 5.3 ГОТОВЫЕ ПРАКТИЧЕСКИЕ ФОРМУЛЫ (15 шаблонов) ---
 const FORMULA_PRESETS=[
  {name:'Остаток бюджета',src:'prop("Лимит") - prop("Расход")'},
  {name:'Сумма расходов за месяц',src:'prop("Операции").filter(current.prop("Тип операции") == "Расход").map(current.prop("Сумма")).sum()'},
  {name:'Процент выполнения цели',src:'if(prop("Цель") > 0, round(prop("Факт") / prop("Цель") * 100), 0)'},
  {name:'Количество выполненных задач',src:'prop("Задачи").filter(current.prop("Статус") == "Завершено").length()'},
  {name:'Количество просроченных дел',src:'prop("Задачи").filter(current.prop("Статус") != "Завершено" and dateBetween(current.prop("Дата"), today(), "days") < 0).length()'},
  {name:'Дней до события',src:'if(empty(prop("Дата")), "", dateBetween(dateStart(prop("Дата")), today(), "days"))'},
  {name:'Возраст записи (дней)',src:'dateBetween(now(), prop("Создано"), "days")'},
  {name:'Время с последнего изменения (ч)',src:'dateBetween(now(), prop("Изменено"), "hours")'},
  {name:'Баланс доходов и расходов',src:'prop("Доходы") - prop("Расходы")'},
  {name:'Динамика привычек (%)',src:'round((toNumber(prop("Сон")) + toNumber(prop("Вода")) + toNumber(prop("Спорт"))) / 3 * 100)'},
  {name:'Дней подряд с привычкой (серия)',src:'prop("Лог привычки").filter(current.prop("Выполнено")).length()'},
  {name:'Следующая дата повторения',src:'if(empty(prop("Дата")), empty(), dateAdd(dateStart(prop("Дата")), prop("Интервал (дней)"), "days"))'},
  {name:'Прогресс накоплений (%)',src:'if(prop("Целевая сумма") > 0, min(100, round(prop("Накоплено") / prop("Целевая сумма") * 100)), 0)'},
  {name:'Остаток долга',src:'max(0, prop("Сумма долга") - prop("Выплачено"))'},
  {name:'Состояние задачи по условиям',src:'ifs(prop("Статус") == "Завершено", "✅ Готово", dateBetween(prop("Дата"), today(), "days") < 0, "🔴 Просрочено", dateBetween(prop("Дата"), today(), "days") == 0, "🟠 Сегодня", "🟢 В плане")'}
 ];

 function runFormulaSelfTest(LF){
  if(!LF||typeof LF.evaluate!=='function')return{passed:0,failed:1,errors:['LF недоступен']};
  const cases=[
   ['2 + 3 * 4', 14],
   ['pow(2, 5)', 32],
   ['sqrt(81)', 9],
   ['round(sin(pi() / 2), 4)', 1],
   ['round(log10(1000), 4)', 3],
   ['mod(17, 5)', 2],
   ['split("a,b,c", ",").length()', 3],
   ['[10, 20, 30].mean()', 20],
   ['[10, 50, 20].median()', 20],
   ['[1, 2, 2, 3].unique().length()', 3],
   ['date(parseDate("2026-12-23"))', 23],
   ['dateBetween(dateAdd(parseDate("2026-01-10"), 5, "days"), parseDate("2026-01-10"), "days")', 5],
   ['dateBetween(dateSubtract(parseDate("2026-01-10"), 3, "days"), parseDate("2026-01-10"), "days")', -3],
   ['ifs(false, "a", 2 > 1, "b", "c")', 'b'],
   ['lets(x, 5, y, 7, x * y)', 35],
   ['link("Сайт", "https://example.com").url', 'https://example.com']
  ];
  let passed=0,failed=0;const errors=[];
  cases.forEach(([expr,expected])=>{
   try{
    const got=LF.evaluate(expr,()=>null,{});
    if(got===expected)passed++;
    else{failed++;errors.push(expr+' => '+JSON.stringify(got)+' (ожидалось '+JSON.stringify(expected)+')');}
   }catch(err){failed++;errors.push(expr+' => ERR: '+err.message);}
  });
  return{passed,failed,total:cases.length,errors};
 }

 function openFormulaPresetsModal(onInsert){
  const m=document.getElementById('v6modal'),box=document.getElementById('v6modal_box');
  if(!m||!box)return;
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  box.style.maxWidth='680px';
  box.innerHTML=`<div class="bm-head"><h2>📚 Библиотека формул (${FORMULA_PRESETS.length})</h2><button class="sm sec" data-v6close="1">✕</button></div>
   <div class="bm-body">${FORMULA_PRESETS.map((pr,i)=>`<div class="qf-item" data-fp-ins="${i}" style="flex-direction:column;align-items:flex-start;gap:3px">
    <b>${esc(pr.name)}</b>
    <code style="font-size:11.5px;opacity:.85;word-break:break-all">${esc(pr.src)}</code>
   </div>`).join('')}</div>`;
  m.className='modal on';
  box.onclick=e=>{
   const it=e.target.closest('[data-fp-ins]');
   if(!it)return;
   const pr=FORMULA_PRESETS[+it.dataset.fpIns];
   if(pr&&typeof onInsert==='function')onInsert(pr.src);
   m.className='modal';
  };
 }

 // Auto-register into CORE.LF / window.LF immediately on load
 if(root.CORE&&root.CORE.LF)registerFormulaExtensions(root.CORE.LF);
 else if(root.LF)registerFormulaExtensions(root.LF);

 root.LIFEOS_EXT_FORMULAS={registerFormulaExtensions,FORMULA_PRESETS,runFormulaSelfTest,openFormulaPresetsModal};
})(window);
