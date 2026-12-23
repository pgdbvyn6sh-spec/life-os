// Notion Formulas 2.0 subset: tokenizer + Pratt parser -> closures
(function(root){
const P=/\s*(?:(\d+(?:\.\d+)?)|"((?:[^"\\]|\\.)*)"|([A-Za-z_\u0400-\u04FF][\w\u0400-\u04FF]*)|(==|!=|<=|>=|&&|\|\||[-+*\/%^<>!?:(),.\[\]]))/y;
function tok(s){P.lastIndex=0;const o=[];let m;while(P.lastIndex<s.length&&(m=P.exec(s))){if(m[1]!=null)o.push(['n',+m[1]]);else if(m[2]!=null)o.push(['s',m[2].replace(/\\(.)/g,(_,c)=>c=='n'?'\n':c)]);else if(m[3]!=null)o.push(['i',m[3]]);else o.push(['o',m[4]]);}
 if(P.lastIndex<s.replace(/\s+$/,'').length)throw Error('bad token near '+s.slice(P.lastIndex,P.lastIndex+20));return o;}
const BP={'||':1,'&&':2,'==':3,'!=':3,'<':4,'>':4,'<=':4,'>=':4,'+':5,'-':5,'*':6,'/':6,'%':6,'^':7};
function parse(src){const t=tok(src);let i=0;const pk=()=>t[i],nx=()=>t[i++],is=v=>t[i]&&t[i][0]=='o'&&t[i][1]==v;
 function ex(min=0){let l=un();for(;;){const x=pk();if(!x)break;const op=x[0]=='o'?x[1]:x[0]=='i'&&x[1]=='and'?'&&':x[0]=='i'&&x[1]=='or'?'||':null;if(!op)break;if(op=='?'&&min<=0){nx();const a=ex(0);nx();const b=ex(0);l=['?',l,a,b];continue}
  const p=BP[op];if(p==null||p<min)break;nx();const r=ex(op=='^'?p:p+1);l=['b',op,l,r];}return l}
 function un(){if(is('-')){nx();return['u','-',un()]}if(is('!')){nx();return['u','!',un()]}return po()}
 function po(){let e=at();for(;;){if(is('.')){nx();const n=nx()[1];if(is('(')){nx();const a=args();e=['m',e,n,a]}else e=['f',e,n]}else if(is('[')){nx();const k=ex();nx();e=['ix',e,k]}else break}return e}
 function args(){const a=[];if(is(')')){nx();return a}for(;;){a.push(ex());if(is(',')){nx();continue}nx();return a}}
 function at(){const x=nx();if(!x)throw Error('unexpected end');if(x[0]=='n')return['c',x[1]];if(x[0]=='s')return['c',x[1]];
  if(x[0]=='o'&&x[1]=='('){const e=ex();nx();return e}if(x[0]=='o'&&x[1]=='['){const a=args2();return['arr',a]}
  if(x[0]=='i'){if(x[1]=='true')return['c',true];if(x[1]=='false')return['c',false];if(is('(')){nx();return['call',x[1],args()]}return['v',x[1]]}throw Error('unexpected '+x[1])}
 function args2(){const a=[];if(is(']')){nx();return a}for(;;){a.push(ex());if(is(',')){nx();continue}nx();return a}}
 const e=ex();if(i<t.length)throw Error('trailing '+t[i][1]);return e}
const isDate=v=>v instanceof Date,isStyled=v=>!!(v&&typeof v=='object'&&v.__styled),isE=v=>v==null||v===''||(isStyled(v)&&isE(v.text))||(Array.isArray(v)&&!v.length)||(isDate(v)&&isNaN(v));
const pad=(n,l=2)=>String(n).padStart(l,'0'),D0=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
const MN=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
function isoY(d){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);return t.getUTCFullYear()}
function fmtD(d,f){if(!isDate(d))return'';const M={GGGG:isoY(d),YYYY:d.getFullYear(),YY:pad(d.getFullYear()%100),MMMM:MN[d.getMonth()],MM:pad(d.getMonth()+1),DD:pad(d.getDate()),HH:pad(d.getHours()),mm:pad(d.getMinutes()),WW:pad(isoW(d)),W:isoW(d),D:d.getDate(),M:d.getMonth()+1,H:d.getHours(),dddd:['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'][d.getDay()],ddd:['Вс','Пн','Вт','Ср','Чт','Пт','Сб'][d.getDay()]};
 return f.replace(/\[([^\]]*)\]|GGGG|YYYY|YY|MMMM|MM|DD|HH|mm|dddd|ddd|WW|W|D|M|H/g,(m,lit)=>lit!=null?lit:M[m])}
function isoW(d){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);return Math.ceil(((t-Date.UTC(t.getUTCFullYear(),0,1))/864e5+1)/7)}
const U={days:864e5,hours:36e5,minutes:6e4,seconds:1e3,weeks:6048e5};
function dBetween(a,b,u){if(!isDate(a)||!isDate(b))return null;if(u=='months')return (a.getFullYear()-b.getFullYear())*12+a.getMonth()-b.getMonth();if(u=='years')return a.getFullYear()-b.getFullYear();if(u=='days'||u=='weeks'){const ua=Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()),ub=Date.UTC(b.getFullYear(),b.getMonth(),b.getDate());return Math.trunc((ua-ub)/(U[u]||U.days))}return Math.trunc((a-b)/(U[u]||U.days))}
function dAdd(d,n,u){if(!isDate(d)||isNaN(d))return null;const r=new Date(d);if(u=='months'||u=='years'){const step=Math.trunc(num(n));const day=r.getDate();const totalM=r.getFullYear()*12+r.getMonth()+(u=='years'?step*12:step);const ty=Math.floor(totalM/12),tm=((totalM%12)+12)%12;const maxD=new Date(ty,tm+1,0).getDate();r.setFullYear(ty,tm,Math.min(day,maxD));}else r.setTime(r.getTime()+num(n)*(U[u]||U.days));return r}
const fmt=v=>v==null?'':isStyled(v)?fmt(v.text):(v&&typeof v=='object'&&v.__link)?fmt(v.text):typeof v=='number'?String(+v.toFixed(10)):isDate(v)?fmtD(v,'YYYY-MM-DD'):Array.isArray(v)?v.map(fmt).join(', '):String(v);
function parseNum(v){if(typeof v=='number')return Number.isFinite(v)?v:null;if(typeof v=='boolean')return +v;if(v==null||v==='')return null;const s=String(v).replace(/[\s\u00a0\u202f]+/g,'').replace(',','.');if(!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i.test(s))return null;const n=parseFloat(s);return Number.isFinite(n)?n:null;}
const num=v=>{if(typeof v=='number')return Number.isFinite(v)?v:0;if(typeof v=='boolean')return +v;if(v==null||v==='')return 0;const n=parseFloat(String(v).replace(/[\s\u00a0\u202f]+/g,'').replace(',','.'));return Number.isFinite(n)?n:0;};
const FN={
 if:(c,a,b)=>c?a():b(),ifs:(...a)=>{for(let i=0;i+1<a.length;i+=2)if(a[i]())return a[i+1]();return a.length%2?a[a.length-1]():null},
 empty:v=>isE(v),or:(...a)=>a.some(x=>x()),and:(...a)=>a.every(x=>x()),not:v=>!v,
 format:fmt,toNumber:v=>typeof v=='string'&&!/\d/.test(v)?0:num(v),round:(v,d)=>d?Math.round(num(v)*10**d)/10**d:Math.round(num(v)),floor:v=>Math.floor(num(v)),ceil:v=>Math.ceil(num(v)),abs:v=>Math.abs(num(v)),
 min:(...a)=>Math.min(...a.flat().map(num)),max:(...a)=>Math.max(...a.flat().map(num)),sum:(...a)=>a.flat().reduce((s,x)=>s+num(x),0),
 now:()=>new Date(),today:()=>D0(new Date()),parseDate:s=>{if(isDate(s))return s;const m=/^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d))?/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3],+(m[4]||0),+(m[5]||0)):null},
 formatDate:fmtD,dateStart:d=>d&&d.start?d.start:d,dateEnd:d=>d&&d.end?d.end:null,dateBetween:dBetween,dateAdd:dAdd,
 year:d=>d?d.getFullYear():0,month:d=>d?d.getMonth()+1:0,day:d=>d?(d.getDay()||7):0,hour:d=>d?d.getHours():0,minute:d=>d?d.getMinutes():0,
 length:v=>v==null?0:v.length,concat:(...a)=>a.flat(),join:(a,s)=>a.join(s),contains:(a,b)=>String(a).includes(b),replace:(s,a,b)=>String(s).replace(a,b),replaceAll:(s,a,b)=>String(s).split(String(a)).join(String(b)),trim:s=>String(s==null?'':s).trim(),padStart:(s,n,ch=' ')=>String(s==null?'':s).padStart(num(n),String(ch||' ')),lower:s=>String(s==null?'':s).toLowerCase(),upper:s=>String(s==null?'':s).toUpperCase(),startsWith:(s,p)=>String(s==null?'':s).startsWith(String(p||'')),endsWith:(s,p)=>String(s==null?'':s).endsWith(String(p||'')),unique:a=>Array.isArray(a)?[...new Set(a)]:[],first:a=>Array.isArray(a)&&a.length?a[0]:null,last:a=>Array.isArray(a)&&a.length?a[a.length-1]:null,
 lower:s=>String(s).toLowerCase(),upper:s=>String(s).toUpperCase(),test:(s,r)=>new RegExp(r).test(s),
};
const LAZY={map:1,filter:1,sort:1,some:1,every:1,find:1,findIndex:1,lets:1,let:1};
function run(ast,env){switch(ast[0]){
 case'c':return ast[1];case'v':if(ast[1] in env.vars)return env.vars[ast[1]];if(ast[1]=='current')return env.cur;if(ast[1]=='index')return env.idx;throw Error('var '+ast[1]);
 case'arr':return ast[1].map(a=>run(a,env));
 case'u':{const v=run(ast[2],env);return ast[1]=='-'?-num(v):!v}
 case'?':return run(ast[1],env)?run(ast[2],env):run(ast[3],env);
 case'b':{const o=ast[1];if(o=='&&')return run(ast[2],env)&&run(ast[3],env);if(o=='||')return run(ast[2],env)||run(ast[3],env);
  const a=run(ast[2],env),b=run(ast[3],env);switch(o){case'+':return(typeof a=='string'||typeof b=='string'||isStyled(a)||isStyled(b))?fmt(a)+fmt(b):num(a)+num(b);case'-':return isDate(a)&&isDate(b)?a-b:num(a)-num(b);case'*':return num(a)*num(b);case'/':{const nb=num(b);return nb===0?null:num(a)/nb}case'%':{const nb=num(b);return nb===0?null:num(a)%nb}case'^':return num(a)**num(b);
   case'==':return eq(a,b);case'!=':return!eq(a,b);case'<':return cmp(a,b)<0;case'>':return cmp(a,b)>0;case'<=':return cmp(a,b)<=0;case'>=':return cmp(a,b)>=0}}
 case'f':{const o=run(ast[1],env);return o==null?null:o[ast[2]]}
 case'ix':return run(ast[1],env)[run(ast[2],env)];
 case'call':{const n=ast[1],a=ast[2];if(n=='lets'||n=='let'){const vars=Object.create(env.vars);const e2={...env,vars};let i=0;for(;i+1<a.length;i+=2)vars[a[i][1]]=run(a[i+1],e2);return run(a[a.length-1],e2)}
  if(n=='empty'&&!a.length)return null;if(n=='prop')return env.prop(run(a[0],env),env.cur&&env.cur.prop?env.cur:null);
  if(n=='if'||n=='ifs'||n=='or'||n=='and')return FN[n](...a.map(x=>()=>run(x,env)));
  const f=FN[n];if(!f)throw Error('fn '+n);return f(...a.map(x=>run(x,env)))}
 case'm':{const o=run(ast[1],env),n=ast[2],a=ast[3];
  if(n=='prop'&&o&&o.prop)return o.prop(run(a[0],env));
  const L=(x,i)=>({...env,cur:x,idx:i});
  const arr=Array.isArray(o)?o:o==null?[]:[o];
  switch(n){case'map':return arr.map((x,i)=>run(a[0],L(x,i)));case'filter':return arr.filter((x,i)=>run(a[0],L(x,i)));case'some':return arr.some((x,i)=>run(a[0],L(x,i)));case'every':return arr.every((x,i)=>run(a[0],L(x,i)));case'find':return arr.find((x,i)=>run(a[0],L(x,i)));case'findIndex':return arr.findIndex((x,i)=>run(a[0],L(x,i)));
   case'sort':return[...arr].sort((x,y)=>a.length?cmp(run(a[0],L(x)),run(a[0],L(y))):cmp(x,y));
   case'style':return{__styled:true,text:isStyled(o)?o.text:fmt(o),styles:(isStyled(o)?o.styles:[]).concat(a.map(x=>String(run(x,env))))};case'empty':return isE(o);case'length':return o==null?0:o.length;case'first':return arr[0];case'last':return arr[arr.length-1];case'at':return arr[num(run(a[0],env))];
   case'sum':return arr.reduce((s,x)=>s+num(x),0);case'mean':case'avg':return arr.length?arr.reduce((s,x)=>s+num(x),0)/arr.length:null;case'median':{const ns=arr.map(num).sort((x,y)=>x-y);if(!ns.length)return null;const m=Math.floor(ns.length/2);return ns.length%2?ns[m]:(ns[m-1]+ns[m])/2;}case'count':return arr.length;case'max':return arr.length?Math.max(...arr.map(num)):null;case'min':return arr.length?Math.min(...arr.map(num)):null;case'unique':{const seen=new Set();return arr.filter(x=>{const k=isDate(x)?'d:'+x.getTime():(x&&typeof x=='object'&&'id'in x)?'id:'+x.id:(isStyled(x)?'s:'+x.text:typeof x+':'+String(x));if(seen.has(k))return false;seen.add(k);return true;});}case'flat':return arr.flat();
   case'includes':{const v=run(a[0],env);const s0=isStyled(o)?o.text:o;return typeof s0=='string'?s0.includes(v):arr.some(x=>eq(x,v))}case'join':return arr.map(fmt).join(a.length?run(a[0],env):', ');case'format':return fmt(o);case'toNumber':return FN.toNumber(o);case'contains':return String(o).includes(run(a[0],env));case'reverse':return[...arr].reverse();case'slice':{const args=a.map(x=>num(run(x,env)));return typeof o=='string'?o.slice(...args):arr.slice(...args);}case'concat':return arr.concat(...a.map(x=>run(x,env)));case'repeat':return String(o||'').repeat(Math.max(0,num(run(a[0],env))));
   default:{const f=FN[n];if(f)return f(o,...a.map(x=>run(x,env)));throw Error('method '+n)}}}}}
function eq(a,b){if(isDate(a)&&isDate(b))return+a===+b;if(a&&a.id&&b&&b.id)return a.id===b.id;return a===b||(isE(a)&&isE(b))}
function cmp(a,b){if(isDate(a)||isDate(b))return(+a||0)-(+b||0);if(typeof a=='string'&&typeof b=='string')return a<b?-1:a>b?1:0;return num(a)-num(b)}
const cache={};
function compile(src){return cache[src]||(cache[src]=parse(src))}
function evaluate(src,prop,vars){return run(compile(src),{vars:vars||{},cur:null,idx:0,prop})}
const api={compile,evaluate,fmt,fmtD,isE,num,parseNum,FN,parse};
if(typeof module!='undefined')module.exports=api;else root.LF=api;
})(this);

(function(root){
const LF=root.LF||require('./formula.js');
const S=()=>root.SCHEMA;
const DB={rec:{},del:{},dirty:{}};let _c={},_busy={},_depGraph={},_listCache={},_listRef=null;
let _mutSeq=0,_activeTx=null,_txScheduled=false;
const _recRev=new Map();
function getRev(id){return _recRev.get(id)||0;}
function touchRev(id){if(id)_recRev.set(id,++_mutSeq);}
function clearRevs(){_recRev.clear();}
function _scheduleTxCommit(){if(_txScheduled)return;_txScheduled=true;const fn=()=>{_txScheduled=false;commitSnap();};if(typeof queueMicrotask=='function')queueMicrotask(fn);else Promise.resolve().then(fn);}
function touchTx(id){if(!_activeTx||!id||_activeTx.ids.has(id))return;_activeTx.ids.add(id);_activeTx.before[id]={rec:DB.rec[id]?_stripHist(DB.rec[id]):null,del:DB.del[id]||null};}
function commitSnap(){if(!_activeTx)return;const tx=_activeTx;_activeTx=null;if(!tx.ids.size)return;const changes={};tx.ids.forEach(id=>{const bef=tx.before[id]||{rec:null,del:null};const aft={rec:DB.rec[id]?_stripHist(DB.rec[id]):null,del:DB.del[id]||null};if(JSON.stringify(bef)!==JSON.stringify(aft))changes[id]={before:bef,after:aft};});if(!Object.keys(changes).length)return;HIST.undo.push({label:tx.label||'Действие',ts:tx.ts,changes});if(HIST.undo.length>HIST.max)HIST.undo.shift();HIST.redo=[];_notifyHist();}
const HIST={undo:[],redo:[],max:40,mute:false};
const HOOKS={onCreate:null,onChange:null,onHistChange:null,onAudit:null};
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const base=n=>S()[n],props=n=>(base(n)&&base(n).props)||[],pdef=(n,name)=>props(n).find(p=>p.name==name);
function _syncListRef(){if(_listRef!==DB.rec){_listRef=DB.rec;_listCache={};}}
function list(n){_syncListRef();const k=String(n);if(_listCache[k])return _listCache[k].slice();const arr=Object.values(DB.rec).filter(r=>r&&r.b==n&&!(r.v&&r.v._trashed)&&!(r.v&&r.v._archived));_listCache[k]=arr;return arr.slice();}
const listTrashed=()=>Object.values(DB.rec).filter(r=>r&&r.b>0&&r.v&&r.v._trashed).sort((a,b)=>(b.v._trashed||0)-(a.v._trashed||0));
const toD=(s)=>{if(!s)return null;const m=/^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(s);if(!m)return null;return new Date(+m[1],m[2]-1,+m[3],+(m[4]||0),+(m[5]||0))};
function mkDate(v){if(!v||!v.s)return null;const d=toD(v.s);if(!d)return null;d.start=d;d.end=v.e?toD(v.e):null;return d}
const page=r=>({id:r.id,prop:name=>get(r,name)});
function _cl(o){return o==null?null:JSON.parse(JSON.stringify(o));}
function _stripHist(r){if(!r||!r.v)return _cl(r);const c=_cl(r);if(c.v&&c.v._hist)delete c.v._hist;return c;}
function _notifyHist(){if(HOOKS.onHistChange)try{HOOKS.onHistChange();}catch(e){}}

function pushDiff(label,ids,beforeMap){
 if(HIST.mute)return;
 if(_activeTx){
  ids.forEach(id=>{
   if(!_activeTx.ids.has(id)){
    _activeTx.ids.add(id);
    _activeTx.before[id]=beforeMap[id]||{rec:null,del:null};
   }
  });
  return;
 }
 const changes={};
 ids.forEach(id=>{
  const bef=beforeMap[id]||{rec:null,del:null};
  const aft={rec:DB.rec[id]?_stripHist(DB.rec[id]):null,del:DB.del[id]||null};
  if(JSON.stringify(bef)!==JSON.stringify(aft))changes[id]={before:bef,after:aft};
 });
 if(!Object.keys(changes).length)return;
 HIST.undo.push({label:label||'Действие',ts:Date.now(),changes});
 if(HIST.undo.length>HIST.max)HIST.undo.shift();
 HIST.redo=[];
 _notifyHist();
}

function snap(label,opts){
 opts=opts||{};
 if(HIST.mute)return;
 if(_activeTx)commitSnap();
 if(opts.full){
  const keys=Object.keys(DB.rec);
  const entry={label:label||'Действие',ts:Date.now(),full:true,checkpoint:true,count:keys.length,del:_cl(DB.del),dirty:_cl(DB.dirty),revMap:{}};
  const MAX_INMEM_FULL=400;
  if(keys.length<=MAX_INMEM_FULL){
   const snapRec={};
   keys.forEach(id=>{snapRec[id]=_stripHist(DB.rec[id]);entry.revMap[id]=getRev(id);});
   entry.rec=snapRec;
  }else{
   entry.spillKey='cp_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,6);
   keys.forEach(id=>{entry.revMap[id]=getRev(id);});
   if(HOOKS.onCheckpoint)try{HOOKS.onCheckpoint(entry.spillKey,DB.rec);}catch(e){}
  }
  HIST.undo.push(entry);
  if(HIST.undo.length>HIST.max){const dropped=HIST.undo.shift();if(dropped&&dropped.spillKey&&HOOKS.onCheckpointDrop)try{HOOKS.onCheckpointDrop(dropped.spillKey);}catch(e){}}
  HIST.redo=[];
  _notifyHist();
  return;
 }
 _activeTx={label:label||'Действие',ts:Date.now(),before:{},ids:new Set()};
 _scheduleTxCommit();
}

function _applyDiffEntry(entry,dir){
 const ts=Date.now();
 if(entry.full){
  const srcRec=entry.rec||(entry._spilledRec||null);
  if(!srcRec)return null;
  const curRec={};Object.keys(DB.rec).forEach(id=>{curRec[id]=_stripHist(DB.rec[id]);});
  const rev={label:entry.label,ts,full:true,rec:curRec,del:_cl(DB.del)};
  const changedIds=new Set([...Object.keys(DB.rec),...Object.keys(srcRec),...Object.keys(DB.del),...Object.keys(entry.del||{})]);
  DB.rec=_cl(srcRec);DB.del=_cl(entry.del||{});
  changedIds.forEach(id=>{if(DB.rec[id])DB.rec[id].e=ts;else if(DB.del[id])DB.del[id]=ts;DB.dirty[id]=1;touchRev(id);});
  inval();return rev;
 }
 const ch=entry.changes||{};
 Object.keys(ch).forEach(id=>{
  const target=dir=='undo'?ch[id].before:ch[id].after;
  if(target&&target.rec){DB.rec[id]=_cl(target.rec);DB.rec[id].e=ts;delete DB.del[id];}
  else{delete DB.rec[id];if(target&&target.del)DB.del[id]=ts;else delete DB.del[id];}
  DB.dirty[id]=1;touchRev(id);
 });
 inval();
 return entry;
}

function undo(){
 if(_activeTx)commitSnap();
 if(!HIST.undo.length)return null;
 const s=HIST.undo.pop();
 if(s.full&&!s.rec&&s.spillKey&&HOOKS.onCheckpointLoad){
  try{s._spilledRec=HOOKS.onCheckpointLoad(s.spillKey)||null;}catch(e){}
 }
 const rev=_applyDiffEntry(s,'undo');
 if(!rev)return null;
 HIST.redo.push(rev);
 if(HIST.redo.length>HIST.max)HIST.redo.shift();
 _notifyHist();
 return s.label;
}
function redo(){
 if(_activeTx)commitSnap();
 if(!HIST.redo.length)return null;
 const s=HIST.redo.pop();
 const rev=_applyDiffEntry(s,'redo');
 HIST.undo.push(rev);
 if(HIST.undo.length>HIST.max)HIST.undo.shift();
 _notifyHist();
 return s.label;
}
function _recTitle(r){
 if(!r)return'';if(r.b<0)return r._metaTitle||r.id;
 const tp=props(r.b).find(p=>p.type=='title');
 return(tp&&r.v&&r.v[tp.name])||'Без названия';
}
function get(r,name){if(!r||r.b<=0)return null;const p=pdef(r.b,name);if(!p)return null;const k=r.b+'|'+r.id+'|'+name;if(k in _c)return _c[k];
 if(_busy[k])return null;_busy[k]=1;let v;
 try{switch(p.type){
  case'title':case'text':case'url':case'phone_number':case'email':case'unique_id':case'person':case'place':v=r.v[name]||'';break;case'created_by':v=r.cb||'Я';break;case'last_edited_by':v=r.eb||r.cb||'Я';break;
  case'number':v=LF.parseNum(r.v[name]);break;
  case'checkbox':v=!!r.v[name];break;
  case'select':case'status':v=r.v[name]||(p.type=='status'?statusDefault(p):'');break;
  case'multi_select':v=r.v[name]||[];break;
  case'date':v=mkDate(r.v[name]);break;
  case'relation':v=(r.v[name]||[]).map(id=>DB.rec[id]).filter(x=>x&&!(x.v&&x.v._trashed)).map(page);break;
  case'created_time':v=new Date(r.c);break;case'last_edited_time':v=new Date(r.e);break;
  case'files':case'file':v=r.v[name]||'';break;
  case'formula':try{v=p.src?LF.evaluate(p.src,n=>get(r,n),{}):null}catch(e){v='⚠ '+e.message}break;
  case'rollup':v=rollup(r,p);break;
  default:v=null}}finally{_busy[k]=0}
 return _c[k]=v}
function statusDefault(p){const g=p.opts&&p.opts.status;return p.opts&&p.opts.default||(g&&g.to_do&&g.to_do[0]&&g.to_do[0][0])||''}
function rollup(r,p){const q=p.roll;if(!q)return null;const items=get(r,q.rel)||[];let vals=items.map(it=>it.prop(q.tprop));const f=vals.flat().filter(x=>!LF.isE(x)&&x!==false);
 switch(q.agg){case'sum':return vals.flat().reduce((s,x)=>s+LF.num(x),0);case'count':return items.length;
  case'max':{const ns=f.map(x=>x instanceof Date?x.getTime():LF.parseNum(x)).filter(x=>x!=null);return ns.length?Math.max(...ns):null;}
  case'min':{const ns=f.map(x=>x instanceof Date?x.getTime():LF.parseNum(x)).filter(x=>x!=null);return ns.length?Math.min(...ns):null;}
  case'earliest_date':{const ds=f.map(x=>x instanceof Date?x.getTime():NaN).filter(Number.isFinite);return ds.length?new Date(Math.min(...ds)):null;}
  case'latest_date':{const ds=f.map(x=>x instanceof Date?x.getTime():NaN).filter(Number.isFinite);return ds.length?new Date(Math.max(...ds)):null;}
  case'show_unique':{const seen=new Set();return f.filter(x=>{const k=x instanceof Date?'d:'+x.getTime():(x&&typeof x=='object'&&'id'in x)?'id:'+x.id:typeof x+':'+String(x);if(seen.has(k))return false;seen.add(k);return true;});}
  default:return vals.length==1?vals[0]:vals.flat()}}
function inval(baseNum){
 _syncListRef();
 if(!baseNum){_c={};_listCache={};return}
 const start=String(baseNum);
 delete _listCache[start];
 const aff=new Set([start]);
 const q=[start];
 while(q.length){
  const cur=q.shift();
  const deps=_depGraph[cur];
  if(!deps)continue;
  deps.forEach(dep=>{if(!aff.has(dep)){aff.add(dep);q.push(dep);}});
 }
 Object.keys(_c).forEach(k=>{const p=k.split('|')[0];if(aff.has(p))delete _c[k]});
}
function setv(r,name,val,opts){
 opts=opts||{};
 if(!opts.force&&r&&r.b>0&&base(r.b)&&base(r.b).locked)return;
 if(name&&name.startsWith('_')){
  touchTx(r.id);
  if(root.V64MOD&&name!='_hist'&&r.b>0)root.V64MOD.recordPreEditSnap(r);
  const befMap=(!opts.noSnap&&name!='_hist')?{[r.id]:{rec:_stripHist(r),del:null}}:null;
  r.v[name]=val;r.e=Date.now();DB.dirty[r.id]=1;touchRev(r.id);
  if(root.V64MOD)root.V64MOD.sanitizeRecordV(r.v);
  if(befMap)pushDiff('Изменение «'+(name=='_body'?'Заметка':name)+'»',[r.id],befMap);
  if(name!='_body'&&name!='_cover'&&name!='_comments'&&name!='_hist')inval(r.b);
  return;
 }
 const p=pdef(r.b,name);if(!p)return;
 const prevVal=r.v[name];
 touchTx(r.id);
 const snapBeforeObj=(!opts.noSnap&&r.b>0)?_stripHist(r):null;
 const affIds=[r.id],befMap={};
 if(!opts.noSnap){
  if(root.V64MOD&&r.b>0)root.V64MOD.recordPreEditSnap(r);
  befMap[r.id]={rec:_stripHist(r),del:null};
  if(p.type=='relation'){
   const old=r.v[name]||[],nw=Array.isArray(val)?val:[];
   [...new Set([...old,...nw])].forEach(tid=>{if(DB.rec[tid]){affIds.push(tid);befMap[tid]={rec:_stripHist(DB.rec[tid]),del:null};}});
  }
 }
 if(p.type=='relation'){const old=r.v[name]||[];let nw=Array.isArray(val)?val:[];if(p.limit>0&&nw.length>p.limit)nw=nw.slice(-p.limit);
  old.filter(x=>!nw.includes(x)).forEach(id=>rev(DB.rec[id],p,r.id,false));nw.filter(x=>!old.includes(x)).forEach(id=>{const t=DB.rec[id];if(t)rev(t,p,r.id,true)});
  r.v[name]=nw}else r.v[name]=(p.type=='number')?(val===''||val==null?null:LF.parseNum(val)):val;
 r.e=Date.now();DB.dirty[r.id]=1;touchRev(r.id);
 if(root.V64MOD)root.V64MOD.sanitizeRecordV(r.v);
 if(!opts.noSnap)pushDiff('Изменение «'+name+'»',affIds,befMap);
 if(!opts.noSnap&&!opts.silent&&HOOKS.onAudit&&r.b>0&&JSON.stringify(prevVal)!==JSON.stringify(r.v[name])){
  HOOKS.onAudit({type:'edit',b:r.b,recId:r.id,recTitle:_recTitle(r),field:name,before:prevVal,after:r.v[name],snapBefore:snapBeforeObj});
 }
 inval(r.b);
 if(!opts.silent&&HOOKS.onChange&&r.b>0)HOOKS.onChange(r,name,r.v[name],prevVal);
}
function rev(t,p,id,add){if(!t||t.b<=0)return;const rp=props(t.b).find(x=>x.type=='relation'&&x.name==p.rev&&x.target==p.__b);if(!rp)return;touchTx(t.id);let a=t.v[rp.name]||[];
 a=add?(a.includes(id)?a:(rp.limit>0?[...a,id].slice(-rp.limit):[...a,id])):a.filter(x=>x!=id);t.v[rp.name]=a;t.e=Date.now();DB.dirty[t.id]=1;touchRev(t.id)}
function create(n,vals,opts){
 opts=opts||{};
 const id=uid();
 const befMap=!opts.noSnap?{[id]:{rec:null,del:null}}:null;
 touchTx(id);
 const r={id,b:n,v:{},c:Date.now(),e:Date.now()};DB.rec[r.id]=r;DB.dirty[r.id]=1;touchRev(id);_syncListRef();delete _listCache[String(n)];
 props(n).filter(p=>p.type=='unique_id').forEach(p=>{if(!vals||!vals[p.name]){const pref=(p.prefix||('B'+n)).toUpperCase();let mx=0;Object.values(DB.rec).forEach(x=>{if(x&&x.b==n&&x.v&&x.v[p.name]){const m=/(\d+)$/.exec(String(x.v[p.name]));if(m&&+m[1]>mx)mx=+m[1]}});r.v[p.name]=pref+'-'+String(mx+1).padStart(3,'0');}});
 for(const[k,v]of Object.entries(vals||{}))setv(r,k,v,{noSnap:true,silent:true});
 if(befMap)pushDiff('Создание «'+_recTitle(r)+'»',[r.id],befMap);
 if(!opts.silent&&HOOKS.onAudit&&n>0)HOOKS.onAudit({type:'create',b:n,recId:r.id,recTitle:_recTitle(r)});
 inval(n);
 if(!opts.silent&&HOOKS.onCreate&&n>0)HOOKS.onCreate(r);
 return r;
}
function trash(id,opts){
 opts=opts||{};
 const r=DB.rec[id];if(!r||r.b<=0)return;if(base(r.b)&&base(r.b).locked)return;
 const bef=_stripHist(r);
 touchTx(id);
 const befMap=!opts.noSnap?{[id]:{rec:bef,del:null}}:null;
 r.v._trashed=Date.now();r.e=Date.now();DB.dirty[id]=1;touchRev(id);
 if(befMap)pushDiff('В корзину «'+_recTitle(r)+'»',[id],befMap);
 if(HOOKS.onAudit)HOOKS.onAudit({type:'trash',b:r.b,recId:id,recTitle:_recTitle(r),snapBefore:bef});
 inval(r.b);
}
function restore(id){
 const r=DB.rec[id];if(!r||r.b<=0)return;
 const bef=_stripHist(r);
 touchTx(id);
 const befMap={[id]:{rec:bef,del:null}};
 delete r.v._trashed;r.e=Date.now();DB.dirty[id]=1;touchRev(id);
 pushDiff('Восстановление «'+_recTitle(r)+'»',[id],befMap);
 if(HOOKS.onAudit)HOOKS.onAudit({type:'restore',b:r.b,recId:id,recTitle:_recTitle(r)});
 inval(r.b);
}
function del(id,opts){
 opts=opts||{};
 const r=DB.rec[id];if(!r)return;
 const bef=_stripHist(r),bnum=r.b,rt=_recTitle(r);
 const affIds=[id],befMap={[id]:{rec:bef,del:null}};
 if(r.b>0)props(r.b).filter(p=>p.type=='relation').forEach(p=>{(r.v[p.name]||[]).forEach(tid=>{if(DB.rec[tid]){affIds.push(tid);befMap[tid]={rec:_stripHist(DB.rec[tid]),del:null};}});setv(r,p.name,[],{noSnap:true,silent:true});});
 touchTx(id);
 delete DB.rec[id];DB.del[id]=Date.now();DB.dirty[id]=1;touchRev(id);
 if(!opts.noSnap)pushDiff('Удаление навсегда «'+rt+'»',affIds,befMap);
 if(HOOKS.onAudit&&bnum>0)HOOKS.onAudit({type:'delete',b:bnum,recId:id,recTitle:rt,snapBefore:bef});
 inval();
}
function setMeta(id,b,baseName,t,vObj,opts){opts=opts||{};touchTx(id);const befMap=!opts.noSnap?{[id]:{rec:DB.rec[id]?_stripHist(DB.rec[id]):null,del:DB.del[id]||null}}:null;const ts=Date.now();DB.rec[id]={id,b,v:vObj,c:(DB.rec[id]&&DB.rec[id].c)||ts,e:ts,_metaBase:baseName,_metaTitle:t};delete DB.del[id];DB.dirty[id]=1;touchRev(id);if(befMap)pushDiff('Настройка «'+t+'»',[id],befMap);return DB.rec[id]}
function delMeta(id){touchTx(id);if(DB.rec[id])delete DB.rec[id];DB.del[id]=Date.now();DB.dirty[id]=1;touchRev(id)}
function init(){
 _depGraph={};
 const relMap={};
 for(const b of Object.values(S())){
  const bn=String(b.num);
  relMap[bn]={};
  for(const p of b.props){
   p.__b=b.num;
   if(p.type=='relation'&&p.target)relMap[bn][p.name]=String(p.target);
  }
 }
 const addEdge=(src,dep)=>{if(!src||!dep||src===dep)return;(_depGraph[src]=_depGraph[src]||new Set()).add(dep);};
 const propRx=/(current\.)?prop\("([^"]+)"\)/g;
 for(const b of Object.values(S())){
  const bn=String(b.num),rels=relMap[bn]||{};
  for(const p of b.props){
   if(p.type=='rollup'&&p.roll&&p.roll.rel&&rels[p.roll.rel]){
    addEdge(rels[p.roll.rel],bn);
   }else if(p.type=='formula'&&p.src){
    const tbs=new Set(),curNames=[];
    let m;propRx.lastIndex=0;
    while((m=propRx.exec(p.src))){
     if(m[1])curNames.push(m[2]);
     else if(rels[m[2]]){addEdge(rels[m[2]],bn);tbs.add(rels[m[2]]);}
    }
    curNames.forEach(cn=>{
     tbs.forEach(tb=>{if(relMap[tb]&&relMap[tb][cn])addEdge(relMap[tb][cn],bn);});
    });
   }
  }
 }
}
const _autoLog=[];
function pushAutoLog(entry){_autoLog.unshift(Object.assign({ts:Date.now()},entry||{}));if(_autoLog.length>200)_autoLog.length=200;}
function getAutoLog(){return _autoLog.slice();}
const api={DB,S,base,props,pdef,list,listTrashed,get,setv,create,trash,restore,del,setMeta,delMeta,inval,init,uid,page,LF,HIST,HOOKS,snap,touchTx,commitSnap,getRev,touchRev,clearRevs,pushDiff,undo,redo,getAutoLog};
if(typeof module!='undefined')module.exports=api;else root.CORE=api;
})(typeof window!='undefined'?window:globalThis);

(function(root){
const PALETTE=['#8b6b4e','#5c7a5f','#4a6c8c','#b5893d','#99584a','#736382','#52807a','#a67458','#6b7c54','#856b60'];

function imgUrl(val){
 if(!val||typeof val!='string')return'';
 const s=val.trim();
 if(/^data:image\//.test(s))return s;
 if(/^https?:\/\/drive\.google\.com\/thumbnail/.test(s))return s;
 const dm=/drive\.google\.com\/file\/d\/([^\/?]+)/.exec(s);
 if(dm)return'https://drive.google.com/thumbnail?id='+dm[1]+'&sz=w800';
 if(/^https?:\/\/.+\.(png|jpe?g|gif|webp|avif|svg)(\?.*)?$/i.test(s))return s;
 if(/images\.unsplash\.com\//.test(s))return s;
 return'';
}

function renderStyledFormula(obj,esc){
 const st=obj.styles||[];
 const cls=['f-st'];
 st.forEach(s=>{
  const k=String(s).toLowerCase();
  if(k=='b'||k=='bold')cls.push('fb');
  else if(k=='i'||k=='italic')cls.push('fi');
  else if(k=='u'||k=='underline')cls.push('fu');
  else if(k=='s'||k=='strikethrough')cls.push('fs');
  else if(k=='c'||k=='code')cls.push('fc');
  else if(k.includes('brown_background')||k.includes('red_background'))cls.push('fbg-brown');
  else if(k.includes('yellow_background')||k.includes('orange_background'))cls.push('fbg-yellow');
  else if(k.includes('green_background'))cls.push('fbg-green');
  else if(k.includes('blue_background')||k.includes('purple_background'))cls.push('fbg-blue');
  else if(k.includes('gray_background'))cls.push('fbg-gray');
  else if(['red','brown'].includes(k))cls.push('ft-brown');
  else if(['green'].includes(k))cls.push('ft-green');
  else if(['blue'].includes(k))cls.push('ft-blue');
  else if(['yellow','orange'].includes(k))cls.push('ft-yellow');
 });
 return`<span class="${cls.join(' ')}">${esc(obj.text)}</span>`;
}

function aggVal(nums,agg){
 if(!nums.length)return 0;
 if(agg=='count')return nums.length;
 if(agg=='sum')return nums.reduce((a,b)=>a+b,0);
 if(agg=='avg')return nums.reduce((a,b)=>a+b,0)/nums.length;
 if(agg=='max')return Math.max(...nums);
 if(agg=='min')return Math.min(...nums);
 return nums.reduce((a,b)=>a+b,0);
}

// === UNIVERSAL SVG CHARTS (Line / Bar / Donut / Radar / KPI) ===
function renderChart(v,R,H){
 const C=H.C,LF=H.LF,esc=H.esc,dstr=H.dstr,st=H.st;
 const cfg=v.chart||(v.b==65?{type:'line',x:'Дата',y:'Значение',group:'Показатель',agg:'avg'}:{type:'bar',x:'',y:'',agg:'count'});
 const ctype=cfg.type||'bar';

 if(ctype=='kpi'){
  const metrics=cfg.metrics&&cfg.metrics.length?cfg.metrics:[{label:cfg.y||'Всего записей',prop:cfg.y||'',agg:cfg.agg||'count'}];
  return`<div class="kpi-grid">${metrics.map(m=>{
   let val=0;
   if(m.agg=='count'||!m.prop)val=R.length;
   else{const nums=R.map(r=>C.get(r,m.prop)).filter(x=>typeof x=='number'&&!isNaN(x));val=aggVal(nums,m.agg||'sum')}
   const fval=typeof val=='number'?(Number.isInteger(val)?val.toLocaleString('ru-RU'):(+val.toFixed(1)).toLocaleString('ru-RU')):val;
   return`<div class="kpi-card"><div class="kpi-v">${esc(fval)}</div><div class="kpi-l">${esc(m.label||m.prop||'Метрика')}</div></div>`;
  }).join('')}</div>`;
 }

 if(!R.length)return`<div class="empty-box">${esc(v.empty||'Нет данных для диаграммы')}</div>`;
 const xProp=cfg.x||(C.props(v.b).find(p=>p.type=='date'||p.type=='title')||C.props(v.b)[0]).name;
 const yProp=cfg.y||'';
 const agg=cfg.agg||(yProp?'sum':'count');

 let filtR=R,grpBar='';
 if(cfg.group){
  const gVals=[...new Set(R.map(r=>LF.fmt(C.get(r,cfg.group))).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));
  if(gVals.length){
   const gKey='cg_'+v.b+'_'+cfg.group;
   if(!st[gKey]||!gVals.includes(st[gKey]))st[gKey]=gVals[0];
   const activeGrp=st[gKey];
   filtR=R.filter(r=>LF.fmt(C.get(r,cfg.group))==activeGrp);
   grpBar=`<div class="chart-top"><b>${esc(cfg.group)}:</b><select data-cgrp="${esc(gKey)}">${gVals.map(g=>`<option ${g==activeGrp?'selected':''}>${esc(g)}</option>`).join('')}</select></div>`;
  }
 }

 // RADAR (Wheel of Balance / multi-axis)
 if(ctype=='radar'){
  const items=filtR.map(r=>{
   const lbl=LF.fmt(C.get(r,xProp))||H.title(r);
   const raw=yProp?C.get(r,yProp):0;
   return{id:r.id,label:lbl,val:typeof raw=='number'&&!isNaN(raw)?raw:0};
  });
  if(items.length<3)return`<div class="empty-box">Для радарной диаграммы нужно минимум 3 записи (сейчас: ${items.length}).</div>`;
  const maxV=Number(cfg.max)||Math.max(10,...items.map(i=>i.val),1);
  const cx=230,cy=165,rad=110,n=items.length,ang=i=>-Math.PI/2+(2*Math.PI*i/n);
  let rings='',axes='',labels='';
  [0.25,0.5,0.75,1].forEach(f=>{
   const pts=items.map((_,i)=>`${(cx+Math.cos(ang(i))*rad*f).toFixed(1)},${(cy+Math.sin(ang(i))*rad*f).toFixed(1)}`).join(' ');
   rings+=`<polygon points="${pts}" fill="none" stroke="var(--line-d)" stroke-width="1"/>`;
  });
  items.forEach((it,i)=>{
   const a=ang(i),x2=cx+Math.cos(a)*rad,y2=cy+Math.sin(a)*rad;
   axes+=`<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--line)"/>`;
   const lx=cx+Math.cos(a)*(rad+22),ly=cy+Math.sin(a)*(rad+16);
   const anc=Math.abs(Math.cos(a))<0.2?'middle':Math.cos(a)>0?'start':'end';
   const short=it.label.length>15?it.label.slice(0,14)+'…':it.label;
   labels+=`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anc}" font-size="10.5" fill="var(--ink)" data-r="${it.id}" style="cursor:pointer">${esc(short)} (${it.val})</text>`;
  });
  const poly=items.map((it,i)=>{const f=Math.max(0,Math.min(1,it.val/maxV));return`${(cx+Math.cos(ang(i))*rad*f).toFixed(1)},${(cy+Math.sin(ang(i))*rad*f).toFixed(1)}`}).join(' ');
  const dots=items.map((it,i)=>{const f=Math.max(0,Math.min(1,it.val/maxV));return`<circle cx="${(cx+Math.cos(ang(i))*rad*f).toFixed(1)}" cy="${(cy+Math.sin(ang(i))*rad*f).toFixed(1)}" r="4.5" fill="var(--brown)" stroke="var(--card)" stroke-width="1.5" data-r="${it.id}" style="cursor:pointer"><title>${esc(it.label)}: ${it.val} / ${maxV}</title></circle>`}).join('');
  return`<div class="chart-box">${grpBar}<svg viewBox="0 0 460 330" style="width:100%;max-height:310px">${rings}${axes}<polygon points="${poly}" fill="var(--brown)" fill-opacity="0.22" stroke="var(--brown)" stroke-width="2"/>${dots}${labels}</svg></div>`;
 }

 // Aggregate points by X
 const map=new Map(),xDef=C.pdef(v.b,xProp);
 const isDateX=xDef&&(xDef.type=='date'||xDef.type=='created_time'||xDef.type=='last_edited_time');
 filtR.forEach(r=>{
  const rawX=C.get(r,xProp);let key,sortK,lbl;
  if(rawX instanceof Date){key=rawX.getFullYear()+'-'+String(rawX.getMonth()+1).padStart(2,'0')+'-'+String(rawX.getDate()).padStart(2,'0');sortK=+rawX;lbl=dstr(rawX).slice(0,5)}
  else if(Array.isArray(rawX)&&rawX.length&&rawX[0]&&rawX[0].id){lbl=rawX.map(it=>H.title(C.DB.rec[it.id])).join(', ');key=lbl;sortK=lbl}
  else{lbl=LF.fmt(rawX)||'Без значения';key=lbl;sortK=lbl}
  const rawY=yProp?C.get(r,yProp):1;
  const numY=(typeof rawY=='number'&&!isNaN(rawY))?rawY:(agg=='count'?1:0);
  if(!map.has(key))map.set(key,{key,label:lbl,sortK,nums:[],recs:[]});
  const e=map.get(key);e.nums.push(numY);e.recs.push(r);
 });
 let pts=[...map.values()].map(e=>({...e,val:+aggVal(e.nums,agg).toFixed(2)}));
 if(isDateX)pts.sort((a,b)=>(a.sortK||0)-(b.sortK||0));
 else if(ctype=='donut'||ctype=='bar')pts.sort((a,b)=>b.val-a.val);
 if(pts.length>24&&ctype!='line')pts=pts.slice(0,24);

 // DONUT
 if(ctype=='donut'){
  const pos=pts.filter(p=>p.val>0),sum=pos.reduce((s,p)=>s+p.val,0);
  if(!sum)return`<div class="chart-box">${grpBar}<div class="empty-box">Сумма значений равна 0</div></div>`;
  let a0=-Math.PI/2,arcs='';const cx=105,cy=105,ro=84,ri=48;
  pos.forEach((p,i)=>{
   const da=(p.val/sum)*Math.PI*2,a1=a0+da,large=da>Math.PI?1:0,col=PALETTE[i%PALETTE.length];
   if(pos.length==1)arcs+=`<circle cx="${cx}" cy="${cy}" r="${(ro+ri)/2}" fill="none" stroke="${col}" stroke-width="${ro-ri}"><title>${esc(p.label)}: ${p.val}</title></circle>`;
   else{
    const x1=cx+Math.cos(a0)*ro,y1=cy+Math.sin(a0)*ro,x2=cx+Math.cos(a1)*ro,y2=cy+Math.sin(a1)*ro;
    const x3=cx+Math.cos(a1)*ri,y3=cy+Math.sin(a1)*ri,x4=cx+Math.cos(a0)*ri,y4=cy+Math.sin(a0)*ri;
    arcs+=`<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${ro} ${ro} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${ri} ${ri} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z" fill="${col}" stroke="var(--card)" stroke-width="1.5"><title>${esc(p.label)}: ${p.val} (${Math.round(p.val/sum*100)}%)</title></path>`;
   }
   a0=a1;
  });
  const leg=pos.slice(0,12).map((p,i)=>`<div class="dleg-row"><span class="dleg-dot" style="background:${PALETTE[i%PALETTE.length]}"></span><span class="dleg-name">${esc(p.label)}</span><b>${p.val.toLocaleString('ru-RU')}</b><small>${Math.round(p.val/sum*100)}%</small></div>`).join('');
  return`<div class="chart-box">${grpBar}${expBar}<div class="donut-wrap"><svg viewBox="0 0 210 210" style="width:190px;height:190px;flex:none">${arcs}<text x="${cx}" y="${cy-2}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">${Math.round(sum).toLocaleString('ru-RU')}</text><text x="${cx}" y="${cy+14}" text-anchor="middle" font-size="10" fill="var(--muted)">всего</text></svg><div class="dleg">${leg}</div></div></div>`;
 }

 const expBar=`<div class="chart-top" style="justify-content:flex-end;gap:4px;margin-bottom:4px"><button type="button" class="mini-btn" data-chart-exp="svg" title="Экспорт в SVG">⬇ SVG</button><button type="button" class="mini-btn" data-chart-exp="png" title="Экспорт в PNG">⬇ PNG</button></div>`;
 // HORIZONTAL BAR (Section 10)
 if(ctype=='hbar'){
  const W=620,rowH=28,PT=12,PB=14,PL=125,PR=48,H0=Math.max(120,PT+PB+pts.length*rowH),maxV=Math.max(...pts.map(p=>p.val),1);
  const bars=pts.map((p,i)=>{
   const bw=Math.max(4,(p.val/maxV)*(W-PL-PR)),y=PT+i*rowH+4;
   const lbl=p.label.length>16?p.label.slice(0,15)+'…':p.label;
   return`<g data-chart-drill="${v.b}|${esc(xProp)}|${esc(p.label)}" style="cursor:pointer"><text x="${PL-8}" y="${y+13}" text-anchor="end" font-size="10.5" fill="var(--ink)">${esc(lbl)}</text><rect x="${PL}" y="${y}" width="${bw.toFixed(1)}" height="18" rx="4" fill="${PALETTE[i%PALETTE.length]}" opacity="0.88"><title>${esc(p.label)}: ${p.val} (клик — исходные записи)</title></rect><text x="${(PL+bw+6).toFixed(1)}" y="${y+13}" font-size="10" fill="var(--muted)">${p.val}</text></g>`;
  }).join('');
  return`<div class="chart-box">${grpBar}${expBar}<svg viewBox="0 0 ${W} ${H0}" style="width:100%;max-height:320px">${bars}</svg></div>`;
 }
 // BAR
 if(ctype=='bar'){
  const W=620,H0=225,PL=52,PR=16,PT=18,PB=42,maxV=Math.max(...pts.map(p=>p.val),1);
  const bw=Math.max(12,Math.min(44,(W-PL-PR)/pts.length-6)),step=(W-PL-PR)/pts.length;
  const bars=pts.map((p,i)=>{
   const bh=Math.max(2,(p.val/maxV)*(H0-PT-PB)),x=PL+i*step+(step-bw)/2,y=H0-PB-bh;
   const lbl=p.label.length>10?p.label.slice(0,9)+'…':p.label;
   const rid=`data-chart-drill="${v.b}|${esc(xProp)}|${esc(p.label)}"`;
   return`<g ${rid} style="${rid?'cursor:pointer':''}"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${PALETTE[i%PALETTE.length]}" opacity="0.88"><title>${esc(p.label)}: ${p.val}</title></rect><text x="${(x+bw/2).toFixed(1)}" y="${(y-4).toFixed(1)}" text-anchor="middle" font-size="9.5" fill="var(--ink)">${p.val}</text><text x="${(x+bw/2).toFixed(1)}" y="${H0-PB+14}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${esc(lbl)}</text></g>`;
  }).join('');
  return`<div class="chart-box">${grpBar}${expBar}<svg viewBox="0 0 ${W} ${H0}" style="width:100%;max-height:245px"><line x1="${PL}" y1="${PT}" x2="${PL}" y2="${H0-PB}" stroke="var(--line-d)"/><line x1="${PL}" y1="${H0-PB}" x2="${W-PR}" y2="${H0-PB}" stroke="var(--line-d)"/><text x="${PL-6}" y="${PT+6}" text-anchor="end" font-size="9.5" fill="var(--muted)">${+maxV.toFixed(1)}</text><text x="${PL-6}" y="${H0-PB}" text-anchor="end" font-size="9.5" fill="var(--muted)">0</text>${bars}</svg></div>`;
 }

 // LINE
 let refLo=null,refHi=null,unit='';
 if(v.b==65&&filtR.length){
  refLo=filtR.map(r=>C.get(r,'Референс от')).find(x=>typeof x=='number');
  refHi=filtR.map(r=>C.get(r,'Референс до')).find(x=>typeof x=='number');
  unit=C.get(filtR[filtR.length-1],'Единица')||'';
 }
 const vals=pts.map(p=>p.val);
 let minV=Math.min(...vals,...(refLo!=null?[refLo]:[])),maxV=Math.max(...vals,...(refHi!=null?[refHi]:[]));
 if(minV==maxV){minV-=1;maxV+=1}
 const padV=(maxV-minV)*0.15;minV=Math.max(0,minV-padV);maxV+=padV;
 const W=620,H0=215,PL=48,PR=18,PT=18,PB=34;
 const xPos=i=>pts.length==1?PL+(W-PL-PR)/2:PL+i*(W-PL-PR)/(pts.length-1);
 const yPos=val=>PT+(1-(val-minV)/(maxV-minV))*(H0-PT-PB);
 const refBand=(refLo!=null&&refHi!=null)?`<rect x="${PL}" y="${yPos(refHi)}" width="${W-PL-PR}" height="${Math.max(2,yPos(refLo)-yPos(refHi))}" fill="#c8dfc1" opacity="0.58"/><line x1="${PL}" y1="${yPos(refHi)}" x2="${W-PR}" y2="${yPos(refHi)}" stroke="#4f7a53" stroke-dasharray="4,3" stroke-width="1"/><line x1="${PL}" y1="${yPos(refLo)}" x2="${W-PR}" y2="${yPos(refLo)}" stroke="#4f7a53" stroke-dasharray="4,3" stroke-width="1"/><text x="${W-PR-4}" y="${yPos(refHi)+11}" font-size="9.5" fill="#345638" text-anchor="end">Норма: ${refLo}–${refHi} ${esc(unit)}</text>`:'';
 const poly=pts.map((p,i)=>`${xPos(i).toFixed(1)},${yPos(p.val).toFixed(1)}`).join(' ');
 const dots=pts.map((p,i)=>{
  const rid=`data-chart-drill="${v.b}|${esc(xProp)}|${esc(p.label)}"`;
  const col=(v.b==65&&p.recs[0]&&/[▼▲]/.test(String(C.get(p.recs[0],'Оценка')||'')))?'#8b5246':'var(--brown)';
  const showLbl=pts.length<=12||i%Math.ceil(pts.length/10)==0||i==pts.length-1;
  return`<g ${rid} style="${rid?'cursor:pointer':''}"><circle cx="${xPos(i).toFixed(1)}" cy="${yPos(p.val).toFixed(1)}" r="4.5" fill="${col}" stroke="var(--card)" stroke-width="1.5"><title>${esc(p.label)}: ${p.val} ${esc(unit)}</title></circle>${showLbl?`<text x="${xPos(i).toFixed(1)}" y="${(yPos(p.val)-8).toFixed(1)}" text-anchor="middle" font-size="9.5" fill="var(--ink)">${p.val}</text><text x="${xPos(i).toFixed(1)}" y="${H0-10}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${esc(p.label)}</text>`:''}</g>`;
 }).join('');
 const metaInfo=(v.b==65&&refLo!=null&&refHi!=null)?`<div class="cnt" style="margin-bottom:6px">${unit?esc(unit)+' · ':''}норма: ${refLo}–${refHi}</div>`:'';
 return`<div class="chart-box">${grpBar}${expBar}${metaInfo}<svg viewBox="0 0 ${W} ${H0}" style="width:100%;max-height:240px">${refBand}<line x1="${PL}" y1="${PT}" x2="${PL}" y2="${H0-PB}" stroke="var(--line-d)"/><line x1="${PL}" y1="${H0-PB}" x2="${W-PR}" y2="${H0-PB}" stroke="var(--line-d)"/><text x="${PL-6}" y="${PT+6}" text-anchor="end" font-size="9.5" fill="var(--muted)">${+maxV.toFixed(1)}</text><text x="${PL-6}" y="${H0-PB}" text-anchor="end" font-size="9.5" fill="var(--muted)">${+minV.toFixed(1)}</text>${pts.length>1?`<polyline fill="none" stroke="var(--brown)" stroke-width="2" points="${poly}"/>`:''}${dots}</svg></div>`;
}

// === TIMELINE (GANTT) VIEW ===
function renderTimeline(v,R,H){
 const C=H.C,esc=H.esc,dstr=H.dstr,st=H.st;
 const dProp=v.dateProp||(C.props(v.b).find(p=>p.type=='date')||{}).name||'Дата';
 const eProp=v.endProp||'';
 const scale=st.tlScale||'month';
 const spanDays=scale=='week'?14:scale=='quarter'?90:35;
 const today=new Date();today.setHours(0,0,0,0);
 const offDays=(st.tlOff||0)*Math.round(spanDays/2);
 const winStart=new Date(today.getTime()+(offDays-Math.round(spanDays*0.2))*864e5);
 const winEnd=new Date(winStart.getTime()+spanDays*864e5);
 const toPct=d=>((d-winStart)/(winEnd-winStart))*100;

 const rows=R.map(r=>{
  const d1=C.get(r,dProp),d2=eProp?C.get(r,eProp):null;
  let s=d1?(d1.start||d1):null;
  let e=d2?(d2.end||d2.start||d2):(d1&&d1.end?d1.end:null);
  if(!s&&e)s=e;if(!s)return null;
  if(!e||e<s)e=new Date(s.getTime()+864e5);
  return{r,s,e};
 }).filter(Boolean).sort((a,b)=>a.s-b.s);

 const hdrTicks=[],tickStep=scale=='week'?1:scale=='quarter'?7:3;
 for(let d=0;d<=spanDays;d+=tickStep){
  const dt=new Date(winStart.getTime()+d*864e5);
  hdrTicks.push(`<span class="tl-tick" style="left:${(d/spanDays*100).toFixed(1)}%">${String(dt.getDate()).padStart(2,'0')}.${String(dt.getMonth()+1).padStart(2,'0')}</span>`);
 }
 const tPct=toPct(today);
 const tLine=(tPct>=0&&tPct<=100)?`<div class="tl-today" style="left:${tPct.toFixed(1)}%" title="Сегодня"></div>`:'';
 const rowPos={};let depCount=0;
 rows.forEach(({r,s,e},idx)=>{rowPos[r.id]={idx,s,e,l:Math.max(0,toPct(s)),rr:Math.min(100,toPct(e))};if(r.v&&Array.isArray(r.v._dependsOn)&&r.v._dependsOn.length)depCount+=r.v._dependsOn.length;});
 const bars=rows.map(({r,s,e})=>{
  const l=Math.max(0,toPct(s)),rr=Math.min(100,toPct(e)),vis=(rr>0&&l<100),w=Math.max(2,rr-l);
  const stVal=C.get(r,'Статус')||'',cls=/Завершено|Готово|Достигнуто/.test(stVal)?'done':'';
  const deps=Array.isArray(r.v&&r.v._dependsOn)?r.v._dependsOn:[];
  const badDep=deps.some(did=>rowPos[did]&&s<rowPos[did].e);
  return`<div class="tl-row"><div class="tl-lbl" data-r="${r.id}" title="${esc(H.title(r))}">${deps.length?'🔗 ':''}${esc(H.title(r))}</div><div class="tl-track">${tLine}${vis?`<div class="tl-bar ${cls}${badDep?' dep-warn':''}" data-r="${r.id}" style="left:${l.toFixed(1)}%;width:${w.toFixed(1)}%" title="${esc(H.title(r))}: ${dstr(s)} — ${dstr(e)}${badDep?' ⚠ Начинается раньше зависимости!':''}">${esc(H.title(r))}</div>`:`<span class="tl-out">${dstr(s)}</span>`}</div></div>`;
 }).join('');
 let depSvg='';
 if(depCount>0&&rows.length){
  const svgH=26+rows.length*30,lines=[];
  rows.forEach(({r},idx)=>{
   (Array.isArray(r.v&&r.v._dependsOn)?r.v._dependsOn:[]).forEach(did=>{
    const p=rowPos[did];if(!p)return;
    const x1=Math.min(99,Math.max(1,p.rr)),y1=26+p.idx*30+15;
    const x2=Math.min(99,Math.max(1,rowPos[r.id].l)),y2=26+idx*30+15;
    const mx=((x1+x2)/2).toFixed(2);
    lines.push(`<path d="M ${x1.toFixed(2)} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2.toFixed(2)} ${y2}" fill="none" stroke="#8b6b4e" stroke-width="1.8" stroke-dasharray="4,3" vector-effect="non-scaling-stroke"/>`);
    lines.push(`<circle cx="${x2.toFixed(2)}" cy="${y2}" r="1.2" fill="#8b6b4e"/>`);
   });
  });
  if(lines.length)depSvg=`<svg class="tl-svg" viewBox="0 0 100 ${svgH}" preserveAspectRatio="none" style="left:165px;width:calc(100% - 165px);height:${svgH}px">${lines.join('')}</svg>`;
 }

 return`<div class="tl-wrap">
  <div class="tl-head">
   <button class="sm sec" id="tl_prev">←</button><button class="sm sec" id="tl_today">Сегодня</button><button class="sm sec" id="tl_next">→</button>
   <select id="tl_scale"><option value="week" ${scale=='week'?'selected':''}>2 недели</option><option value="month" ${scale=='month'?'selected':''}>Месяц</option><option value="quarter" ${scale=='quarter'?'selected':''}>Квартал</option></select>
   ${depCount?`<button class="sm sec" data-tl-shift="${v.b}|${esc(dProp)}|${esc(eProp)}" title="Сдвинуть даты зависимых задач с обходом выходных">🔗 Автосдвиг (${depCount})</button>`:''}
   <span class="cnt">${dstr(winStart)} — ${dstr(winEnd)} · ${rows.length} с датами</span>
  </div>
  ${rows.length?`<div class="tl-grid" style="position:relative">${depSvg}<div class="tl-row tl-hdr"><div class="tl-lbl">Запись</div><div class="tl-track">${hdrTicks.join('')}</div></div>${bars}</div>`:`<div class="empty-box">Нет записей с заполненным полем «${esc(dProp)}»</div>`}
 </div>`;
}

// === RICH BODY RENDERER (Checklists, Toggles, Callouts, Images, @Mentions) ===
function inlineFmt(s,H){
 const esc=H.esc;let h=esc(s);
 h=h.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g,(_,alt,u)=>`<img class="rb-img" src="${esc(imgUrl(u)||u)}" alt="${esc(alt)}">`);
 h=h.replace(/@\[([^\]]+)\]\(rec:([^)]+)\)/g,(_,lbl,id)=>`<span class="chip rel" data-open="${esc(id)}">↗ ${esc(lbl)}</span>`);
 h=h.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
 h=h.replace(/`([^`]+)`/g,'<code class="rb-code">$1</code>');
 h=h.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
 h=h.replace(/\*(.+?)\*/g,'<i>$1</i>');
 h=h.replace(/~~(.+?)~~/g,'<s>$1</s>');
 return h;
}

function renderRichBody(text,H){
 if(!text||!text.trim())return`<div class="hint" style="padding:8px 0">Пока пусто. Нажми «✏️ Редактор» — поддерживаются заголовки, чек-листы, тогглы, фото, <code>/</code> и <code>@ссылки</code>.</div>`;
 const lines=String(text).split('\n');let out='',inToggle=false;
 for(let i=0;i<lines.length;i++){
  const raw=lines[i];
  if(inToggle&&!/^\s{2,}/.test(raw)&&raw.trim()!=''){out+=`</div></details>`;inToggle=false}
  if(/^---+$/.test(raw.trim())){out+='<hr class="rb-hr">';continue}
  const tm=/^>\s*\[!toggle\]\s*(.*)$/i.exec(raw);
  if(tm){out+=`<details class="tg rb-tg"><summary>${inlineFmt(tm[1]||'Раздел',H)}</summary><div class="tgb">`;inToggle=true;continue}
  const cm=/^>\s*\[!callout\]\s*(.*)$/i.exec(raw);
  if(cm){out+=`<div class="callout brown rb-cal">${inlineFmt(cm[1],H)}</div>`;continue}
  const h2=/^##\s+(.*)$/.exec(raw);if(h2){out+=`<div class="rb-h2">${inlineFmt(h2[1],H)}</div>`;continue}
  const h3=/^###\s+(.*)$/.exec(raw);if(h3){out+=`<div class="rb-h3">${inlineFmt(h3[1],H)}</div>`;continue}
  const cb=/^\s*-\s*\[( |x|X)\]\s*(.*)$/.exec(raw);
  if(cb){const chk=cb[1].toLowerCase()=='x';out+=`<label class="rb-todo ${chk?'done':''}"><input type="checkbox" class="icb" data-btodo="${i}" ${chk?'checked':''}><span>${inlineFmt(cb[2],H)}</span></label>`;continue}
  const li=/^\s*[-*•]\s+(.*)$/.exec(raw);if(li){out+=`<div class="rb-li">• ${inlineFmt(li[1],H)}</div>`;continue}
  const bq=/^>\s?(.*)$/.exec(raw);if(bq){out+=`<blockquote class="ayat rb-q">${inlineFmt(bq[1],H)}</blockquote>`;continue}
  if(!raw.trim()){out+='<div class="rb-sp"></div>';continue}
  out+=`<div class="rb-p">${inlineFmt(raw.trim(),H)}</div>`;
 }
 if(inToggle)out+='</div></details>';
 return`<div class="rb-view">${out}</div>`;
}

// === CSV PARSER ===
function parseCSV(text){
 text=String(text||'').replace(/^\ufeff/,'');
 const firstLine=text.split(/\r?\n/)[0]||'';
 const delim=(firstLine.split(';').length>firstLine.split(',').length)?';':',';
 const rows=[];let row=[],cur='',inQ=false;
 for(let i=0;i<text.length;i++){
  const ch=text[i],nx=text[i+1];
  if(inQ){if(ch=='"'&&nx=='"'){cur+='"';i++}else if(ch=='"')inQ=false;else cur+=ch}
  else{if(ch=='"')inQ=true;else if(ch==delim){row.push(cur);cur=''}else if(ch=='\r'&&nx=='\n'){row.push(cur);rows.push(row);row=[];cur='';i++}else if(ch=='\n'){row.push(cur);rows.push(row);row=[];cur=''}else cur+=ch}
 }
 if(cur!==''||row.length){row.push(cur);rows.push(row)}
 return rows.filter(r=>r.some(c=>String(c).trim()!==''));
}

// === CLIENT-SIDE EVENT AUTOMATIONS ENGINE ===
let autoDepth=0;
const _autoRecent=new Map();
const _autoLog=[];

function runAutomations(eventType,rec,propName,newVal,H){
 if(autoDepth>2||!rec||rec.b<=0)return;
 const rules=H.getAutoRules().filter(rl=>rl.enabled&&rl.trigger==eventType&&Number(rl.b)==Number(rec.b));
 if(!rules.length)return;
 const now=Date.now();
 for(const[k,ts]of _autoRecent.entries()){if(now-ts>1200)_autoRecent.delete(k);}
 autoDepth++;
 try{
  rules.forEach(rl=>{
   const dk=(rl.id||rl.name||eventType)+':'+rec.id+':'+(propName||'');
   const prevTs=_autoRecent.get(dk)||0;
   if(now-prevTs<1200)return;
   _autoRecent.set(dk,now);
   if(eventType=='on_change'){
    if(rl.prop&&rl.prop!=propName)return;
    if(rl.val!=null&&rl.val!==''&&String(newVal)!=String(rl.val))return;
   }
   if(rl.action=='edit_self'&&rl.setProp){
    const d=H.C.pdef(rec.b,rl.setProp);
    if(d)H.C.setv(rec,rl.setProp,H.resolveVal(rec,rl.setVal,d),{noSnap:true,silent:true});
   }else if(rl.action=='create_record'&&rl.targetBase){
    const tb=+rl.targetBase,vals={};
    for(const[k,v] of Object.entries(rl.createVals||{})){
     const d=H.C.pdef(tb,k);if(d)vals[k]=H.resolveVal(rec,v,d);
    }
    H.C.create(tb,vals,{noSnap:true,silent:true});
   }
   _autoLog.unshift({ts:Date.now(),ruleId:rl.id||'',name:rl.name||'',recId:rec.id,b:rec.b,ev:eventType,status:'ok'});if(_autoLog.length>120)_autoLog.length=120;
   H.toast('⚡ Автоматизация: '+rl.name,'ok');
  });
 }finally{autoDepth--}
}


// === v5: EMBED URL NORMALIZER (Canva / YouTube / Spotify / Indify / Maps) ===
function normalizeEmbedUrl(raw){
 let s=String(raw||'').trim();if(!s)return'';
 // Allow pasting full <iframe> snippet from Canva or Spotify
 const im=/src=["']([^"']+)["']/i.exec(s);
 if(im)s=im[1];
 if(!/^https?:\/\//i.test(s))return'';
 // Canva design share link -> ?embed
 if(/canva\.com\/design\//i.test(s)){
  s=s.replace(/\/edit(\?.*)?$/i,'/view');
  if(!/[?&]embed\b/i.test(s))s+=(s.includes('?')?'&':'?')+'embed';
  return s;
 }
 // YouTube -> /embed/
 const yt=/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/i.exec(s);
 if(yt)return'https://www.youtube.com/embed/'+yt[1];
 // Spotify -> /embed/
 const sp=/open\.spotify\.com\/(track|album|playlist|episode)\/([A-Za-z0-9]+)/i.exec(s);
 if(sp&&!s.includes('/embed/'))return'https://open.spotify.com/embed/'+sp[1]+'/'+sp[2];
 return s;
}

// === v5: BUILT-IN AESTHETIC WIDGETS (Clock, Progress, Countdown, Collage) ===
function renderAestheticWidget(blk,H){
 const esc=H.esc,now=new Date();
 const daysRu=['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'];
 const monthsRu=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
 const hh=String(now.getHours()).padStart(2,'0'),mm=String(now.getMinutes()).padStart(2,'0');
 const greet=now.getHours()<6?'Тихой ночи':now.getHours()<12?'Доброго утра':now.getHours()<18?'Спокойного дня':'Уютного вечера';
 const dateTxt=daysRu[now.getDay()]+', '+now.getDate()+' '+monthsRu[now.getMonth()];

 const y=now.getFullYear(),yStart=new Date(y,0,1),yEnd=new Date(y+1,0,1);
 const yPct=Math.round((now-yStart)/(yEnd-yStart)*100);
 const mStart=new Date(y,now.getMonth(),1),mEnd=new Date(y,now.getMonth()+1,1);
 const mPct=Math.round((now-mStart)/(mEnd-mStart)*100);
 const wd=(now.getDay()||7)-1;
 const wPct=Math.round(((wd*24+now.getHours())/(7*24))*100);

 const progHtml=`<div class="wid-prog-list">
  <div class="wid-prog-row"><span>Год ${y}</span><div class="wid-prog-bar"><i style="width:${yPct}%"></i></div><b>${yPct}%</b></div>
  <div class="wid-prog-row"><span>Месяц</span><div class="wid-prog-bar"><i style="width:${mPct}%"></i></div><b>${mPct}%</b></div>
  <div class="wid-prog-row"><span>Неделя</span><div class="wid-prog-bar"><i style="width:${wPct}%"></i></div><b>${wPct}%</b></div>
 </div>`;

 const kind=blk.kind||'clock_progress';
 if(kind=='clock'){
  return`<div class="wid-box" style="text-align:center"><div class="wid-clock-t" data-live-clock="1">${hh}:${mm}</div><div class="wid-clock-d">${esc(dateTxt)}</div><div class="wid-clock-g">${esc(blk.subtitle||greet)}</div></div>`;
 }
 if(kind=='progress'){
  return`<div class="wid-box">${blk.title?`<div style="font-weight:600;color:var(--brown-d);margin-bottom:8px;font-size:13px">${esc(blk.title)}</div>`:''}${progHtml}</div>`;
 }
 if(kind=='countdown'){
  const tgt=blk.targetDate?new Date(blk.targetDate+'T00:00:00'):null;
  const t0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const diff=tgt&&!isNaN(tgt)?Math.round((tgt-t0)/864e5):null;
  const numTxt=diff==null?'—':diff>0?diff:diff===0?'Сегодня!':('+'+(-diff));
  const unitTxt=diff==null?'укажи дату':diff>0?'дн. осталось':diff===0?'':('дн. прошло');
  return`<div class="wid-box"><div class="wid-cd"><div><div class="wid-cd-lbl">⏳ ${esc(blk.title||'Важная дата')}</div><div class="wid-cd-sub">${esc(blk.subtitle||(blk.targetDate?blk.targetDate:'Настрой дату в ✏️ Настроить страницу'))}</div></div><div style="text-align:right"><div class="wid-cd-num">${esc(numTxt)}</div><div class="cnt">${esc(unitTxt)}</div></div></div></div>`;
 }
 if(kind=='collage'){
  const imgs=(blk.images||[]).map(u=>imgUrl(u)||u).filter(Boolean);
  if(!imgs.length)return`<div class="wid-box"><div class="empty-box">🖼 Коллаж пуст — добавь 2–4 картинки в «✏️ Настроить страницу → Блоки»</div></div>`;
  const cls=imgs.length==2?'c2':imgs.length==3?'c3':'c4';
  return`<div class="wid-box">${blk.title?`<div style="font-weight:600;color:var(--brown-d);margin-bottom:8px;font-size:13px">${esc(blk.title)}</div>`:''}<div class="wid-collage ${cls}">${imgs.slice(0,4).map(u=>`<img src="${esc(u)}" alt="">`).join('')}</div></div>`;
 }
 // Default: clock_progress combined
 return`<div class="wid-box"><div class="wid-strip"><div><div class="wid-clock-t" data-live-clock="1">${hh}:${mm}</div><div class="wid-clock-d">${esc(dateTxt)}</div><div class="wid-clock-g">${esc(blk.subtitle||greet)}</div></div>${progHtml}</div></div>`;
}

// === v5: LOCAL IMAGE COMPRESSOR (fallback when Google Drive sync is not connected) ===
function compressImageToDataUrl(file,maxW=900,maxChars=36000){
 return new Promise((resolve,reject)=>{
  const fr=new FileReader();
  fr.onerror=()=>reject(Error('Не удалось прочитать файл'));
  fr.onload=()=>{
   const img=new Image();
   img.onerror=()=>reject(Error('Файл не является изображением'));
   img.onload=()=>{
    let w=img.width,h=img.height;
    if(w>maxW){h=Math.round(h*(maxW/w));w=maxW}
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    const ctx=cv.getContext('2d');ctx.drawImage(img,0,0,w,h);
    let q=0.82,out=cv.toDataURL('image/jpeg',q);
    while(out.length>maxChars&&q>0.32){q-=0.12;out=cv.toDataURL('image/jpeg',q)}
    if(out.length>maxChars){
     const scale=Math.sqrt(maxChars/out.length)*0.9;
     cv.width=Math.max(240,Math.round(w*scale));cv.height=Math.max(160,Math.round(h*scale));
     ctx.drawImage(img,0,0,cv.width,cv.height);
     out=cv.toDataURL('image/jpeg',0.65);
    }
    resolve(out);
   };
   img.src=fr.result;
  };
  fr.readAsDataURL(file);
 });
}

root.V4MOD={imgUrl,renderStyledFormula,renderChart,renderTimeline,renderRichBody,parseCSV,runAutomations,normalizeEmbedUrl,renderAestheticWidget,compressImageToDataUrl,PALETTE};
})(window);
