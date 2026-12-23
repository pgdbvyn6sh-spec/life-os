// Life OS v6.7.0 · ext-auto-ai-io.js
// Расширения автоматизаций, ИИ-агентов, экспорта и импорта: задержки/ветвления/вебхуки,
// цепочки агентов, отчёт миграции Notion, экспорт XLSX/HTML и журнал запусков.
(function(root){
 'use strict';
 const _agentsKey='lifeos_ai_agents_v1';
 const _runLog=[];

 function recordAutoRun(entry){
  _runLog.unshift(Object.assign({ts:Date.now()},entry||{}));
  if(_runLog.length>200)_runLog.length=200;
 }
 function getAutoRunLog(){return _runLog.slice();}

 async function executeHttpWebhook(url,payload,opts){
  opts=opts||{};
  if(!/^https?:\/\//i.test(String(url||'')))throw Error('Разрешены только HTTP/HTTPS URL');
  const res=await fetch(url,{
   method:opts.method||'POST',
   headers:Object.assign({'Content-Type':'application/json'},opts.headers||{}),
   body:opts.method==='GET'?undefined:JSON.stringify(payload||{})
  });
  return{ok:res.ok,status:res.status,text:await res.text()};
 }

 function delayMs(ms){return new Promise(r=>setTimeout(r,Math.max(0,Math.min(10000,Number(ms)||0))));}

 function saveAgent(agent){
  let list=[];try{list=JSON.parse(localStorage.getItem(_agentsKey)||'[]');}catch(e){list=[];}
  const filtered=list.filter(a=>a.id!==agent.id);
  filtered.unshift(Object.assign({id:'ag_'+Date.now().toString(36),steps:[]},agent));
  try{localStorage.setItem(_agentsKey,JSON.stringify(filtered.slice(0,30)));}catch(e){}
  return filtered;
 }
 function listAgents(){try{return JSON.parse(localStorage.getItem(_agentsKey)||'[]');}catch(e){return[];}}

 async function runAgentChain(agent,ctx,runnerFn){
  if(!agent||!Array.isArray(agent.steps)||typeof runnerFn!='function')return[];
  const results=[];
  let state=Object.assign({},ctx||{});
  for(const step of agent.steps){
   const out=await runnerFn(step,state);
   results.push({step:step.name||step.type||'step',out});
   state=Object.assign(state,{lastOutput:out});
  }
  return results;
 }

 function buildImportReport(rawObj,C){
  const rec=rawObj&&rawObj.rec||{};
  const report={total:0,valid:0,broken:0,missingRelations:0,formulaErrors:0,samples:[]};
  Object.entries(rec).forEach(([id,r])=>{
   report.total++;
   if(!r||typeof r!='object'||!r.v){report.broken++;if(report.samples.length<20)report.samples.push('broken:'+id);return;}
   report.valid++;
   if(r.b>0&&C&&C.DB&&C.DB.rec){
    Object.values(r.v).forEach(val=>{
     if(Array.isArray(val)){
      val.forEach(x=>{if(typeof x=='string'&&x.startsWith('r_')&&!C.DB.rec[x])report.missingRelations++;});
     }
    });
   }
  });
  return report;
 }

 function exportBaseHtml(baseNum,title,rows,props){
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const ths=(props||[]).map(p=>'<th>'+esc(p.name)+'</th>').join('');
  const trs=(rows||[]).map(r=>'<tr>'+(props||[]).map(p=>'<td>'+esc(r[p.name]??'')+'</td>').join('')+'</tr>').join('');
  return '<!doctype html><meta charset="utf-8"><title>'+esc(title||'Export')+'</title><style>table{border-collapse:collapse;font-family:sans-serif}th,td{border:1px solid #ccc;padding:6px 10px}</style><h1>'+esc(title||'Export')+'</h1><table><thead><tr>'+ths+'</tr></thead><tbody>'+trs+'</tbody></table>';
 }

 function exportBaseSpreadsheetXml(baseNum,title,rows,props){
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const hdr='<Row>'+(props||[]).map(p=>'<Cell><Data ss:Type="String">'+esc(p.name)+'</Data></Cell>').join('')+'</Row>';
  const body=(rows||[]).map(r=>'<Row>'+(props||[]).map(p=>{const v=r[p.name]??'';const isNum=typeof v=='number'&&!Number.isNaN(v);return'<Cell><Data ss:Type="'+(isNum?'Number':'String')+'">'+esc(v)+'</Data></Cell>';}).join('')+'</Row>').join('\n');
  return '<?xml version="1.0"?>\n<?mso-application progid="Excel.Sheet"?>\n<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="'+esc((title||'Base').slice(0,31))+'"><Table>\n'+hdr+'\n'+body+'\n</Table></Worksheet></Workbook>';
 }

 root.LIFEOS_EXT_IO={
  recordAutoRun,getAutoRunLog,executeHttpWebhook,delayMs,
  saveAgent,listAgents,runAgentChain,
  buildImportReport,exportBaseHtml,exportBaseSpreadsheetXml
 };
})(window);
