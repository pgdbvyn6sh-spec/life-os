// =========================================================================
// LIFE OS v6.4 · GOOGLE-ONLY MEDIA LIBRARY (HYBRID OAUTH + DRIVE API + IDB v3)
// + NOTION MIGRATION PREP MODULE
// =========================================================================
(function(root){
 const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
 const ALBUMS=['Covers','Gallery','Recipes','Beauty','Fitness','Home','Moodboards','Other','Documents','Backups'];
 const ALLOWED_MIMES=[
  'image/jpeg','image/png','image/gif','image/webp','image/heic','image/heif','image/svg+xml',
  'application/pdf','text/plain','text/csv','text/markdown','application/json',
  'audio/mpeg','audio/mp4','audio/wav','audio/ogg','video/mp4','video/quicktime',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
 ];
 const MAX_UPLOAD_BYTES=50*1024*1024;

 const _auth={
  accessToken:null,expiresAt:0,email:'',clientId:'',
  scope:'https://www.googleapis.com/auth/drive.file',
  tokenClient:null,gisLoaded:false,lastSync:0,status:'disconnected',quota:null,
  refreshTimer:null,refreshPromise:null
 };
 function _clearRefreshTimer(){if(_auth.refreshTimer){clearTimeout(_auth.refreshTimer);_auth.refreshTimer=null;}}
 function _scheduleRefresh(){
  _clearRefreshTimer();
  if(!_auth.accessToken||!_auth.expiresAt||!_auth.clientId)return;
  const delay=Math.max(15000,(_auth.expiresAt-Date.now())-300000);
  _auth.refreshTimer=setTimeout(()=>{silentRefreshOAuth().catch(()=>{});},delay);
 }
 const _objUrls=new Map();
 const _activeUploads=new Map();
 const _verifiedFolders=new Set();
 let _metaSyncHook=null;
 function setMetaSyncHook(fn){_metaSyncHook=fn;}
 function _stripThumb(it){if(!it||typeof it!=='object')return null;const c=Object.assign({},it);delete c.thumbDataUrl;return c;}

 function openMediaDB(){
  return new Promise((ok,no)=>{
   const q=indexedDB.open('lifeos',4);
   q.onupgradeneeded=()=>{
    const d=q.result;
    if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');
    if(!d.objectStoreNames.contains('ops')){
     const os=d.createObjectStore('ops',{keyPath:'opId'});
     os.createIndex('by_status','status',{unique:false});
     os.createIndex('by_ts','createdAt',{unique:false});
    }
    if(!d.objectStoreNames.contains('media_meta')){
     const mm=d.createObjectStore('media_meta',{keyPath:'mediaId'});
     mm.createIndex('by_album','album',{unique:false});
     mm.createIndex('by_fileId','fileId',{unique:false});
     mm.createIndex('by_hash','checksum',{unique:false});
    }
    if(!d.objectStoreNames.contains('media_cache')){
     const mc=d.createObjectStore('media_cache',{keyPath:'key'});
     mc.createIndex('by_lastUsed','lastUsed',{unique:false});
    }
    if(!d.objectStoreNames.contains('records')){
     const rs=d.createObjectStore('records',{keyPath:'id'});
     rs.createIndex('by_b','b',{unique:false});
    }
    if(!d.objectStoreNames.contains('tombstones'))d.createObjectStore('tombstones',{keyPath:'id'});
    if(!d.objectStoreNames.contains('dirty_ids'))d.createObjectStore('dirty_ids',{keyPath:'id'});
   };
   q.onsuccess=()=>ok(q.result);
   q.onerror=()=>no(q.error);
  });
 }

 async function metaGetAll(){
  const d=await openMediaDB();
  return new Promise(ok=>{
   const q=d.transaction('media_meta','readonly').objectStore('media_meta').getAll();
   q.onsuccess=()=>ok((q.result||[]).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)));
   q.onerror=()=>ok([]);
  });
 }
 async function metaGet(mediaId){
  const d=await openMediaDB();
  return new Promise(ok=>{
   const q=d.transaction('media_meta','readonly').objectStore('media_meta').get(mediaId);
   q.onsuccess=()=>ok(q.result||null);
   q.onerror=()=>ok(null);
  });
 }
 async function metaPut(item,opts){
  opts=opts||{};
  const d=await openMediaDB();
  const saved=await new Promise((ok,no)=>{
   const tx=d.transaction('media_meta','readwrite');
   tx.objectStore('media_meta').put(item);
   tx.oncomplete=()=>ok(item);
   tx.onerror=()=>no(tx.error);
  });
  if(!opts.skipHook&&_metaSyncHook&&item&&item.mediaId&&item.fileId){
   try{_metaSyncHook('put',_stripThumb(item));}catch(e){}
  }
  return saved;
 }
 async function metaDel(mediaId,opts){
  opts=opts||{};
  const d=await openMediaDB();
  const res=await new Promise((ok,no)=>{
   const tx=d.transaction('media_meta','readwrite');
   tx.objectStore('media_meta').delete(mediaId);
   tx.oncomplete=()=>ok(true);
   tx.onerror=()=>no(tx.error);
  });
  if(!opts.skipHook&&_metaSyncHook&&mediaId){
   try{_metaSyncHook('del',mediaId);}catch(e){}
  }
  return res;
 }

 async function cacheGet(key){
  const d=await openMediaDB();
  return new Promise(ok=>{
   const tx=d.transaction('media_cache','readwrite');
   const st=tx.objectStore('media_cache');
   const q=st.get(key);
   q.onsuccess=()=>{
    const rec=q.result;
    if(!rec){ok(null);return;}
    rec.lastUsed=Date.now();
    try{st.put(rec);}catch(e){}
    ok(rec.blob||null);
   };
   q.onerror=()=>ok(null);
  });
 }
 async function cachePut(key,blob,limitMB){
  const maxBytes=(Number(limitMB)||50)*1024*1024;
  const d=await openMediaDB();
  await new Promise((ok,no)=>{
   const tx=d.transaction('media_cache','readwrite');
   tx.objectStore('media_cache').put({key,blob,size:blob.size||0,lastUsed:Date.now()});
   tx.oncomplete=()=>ok(true);
   tx.onerror=()=>no(tx.error);
  });
  const all=await new Promise(ok=>{
   const q=d.transaction('media_cache','readonly').objectStore('media_cache').getAll();
   q.onsuccess=()=>ok(q.result||[]);
   q.onerror=()=>ok([]);
  });
  let total=all.reduce((s,x)=>s+(x.size||0),0);
  if(total>maxBytes){
   all.sort((a,b)=>(a.lastUsed||0)-(b.lastUsed||0));
   // Оригинал, которого нет на Диске, из кэша не удаляем: другой копии может не быть
   const safe=new Set((await metaGetAll()).filter(m=>m.syncStatus==='synced').map(m=>m.mediaId+':full'));
   const tx=d.transaction('media_cache','readwrite'),st=tx.objectStore('media_cache');
   for(const it of all){
    if(total<=maxBytes*0.85)break;
    if(String(it.key).endsWith(':full')&&!safe.has(it.key))continue;
    st.delete(it.key);
    total-=(it.size||0);
   }
  }
 }
 async function cacheDel(mediaId){
  for(const k of [mediaId+':thumb',mediaId+':full']){
   const u=_objUrls.get(k);
   if(u){try{URL.revokeObjectURL(u);}catch(e){}_objUrls.delete(k);}
  }
  const d=await openMediaDB();
  return new Promise(ok=>{
   const tx=d.transaction('media_cache','readwrite');
   const st=tx.objectStore('media_cache');
   st.delete(mediaId+':thumb');
   st.delete(mediaId+':full');
   tx.oncomplete=()=>ok(true);
   tx.onerror=()=>ok(false);
  });
 }
 async function cacheStats(){
  const d=await openMediaDB();
  const all=await new Promise(ok=>{
   const q=d.transaction('media_cache','readonly').objectStore('media_cache').getAll();
   q.onsuccess=()=>ok(q.result||[]);
   q.onerror=()=>ok([]);
  });
  return{count:all.length,bytes:all.reduce((s,x)=>s+(x.size||0),0)};
 }

 async function sha256Hex(file){
  try{
   if(!crypto||!crypto.subtle)return'';
   const buf=await file.arrayBuffer();
   const h=await crypto.subtle.digest('SHA-256',buf);
   return Array.from(new Uint8Array(h)).map(b=>b.toString(16).padStart(2,'0')).join('');
  }catch(e){return'';}
 }

 async function extractImageInfoAndThumb(file){
  if(!(file.type||'').startsWith('image/'))return{width:0,height:0,thumbBlob:null,thumbDataUrl:''};
  return new Promise(ok=>{
   const url=URL.createObjectURL(file);
   const img=new Image();
   img.onload=()=>{
    const w=img.naturalWidth||0,h=img.naturalHeight||0;
    const maxW=420,scale=w>maxW?maxW/w:1;
    const tw=Math.max(1,Math.round(w*scale)),th=Math.max(1,Math.round(h*scale));
    const cv=document.createElement('canvas');cv.width=tw;cv.height=th;
    const ctx=cv.getContext('2d');ctx.drawImage(img,0,0,tw,th);
    URL.revokeObjectURL(url);
    cv.toBlob(blob=>{
     const b=blob||null;
     let durl='';
     try{durl=cv.toDataURL('image/webp',0.78);}catch(e){try{durl=cv.toDataURL('image/jpeg',0.78);}catch(e2){}}
     ok({width:w,height:h,thumbBlob:b,thumbDataUrl:durl});
    },'image/webp',0.78);
   };
   img.onerror=()=>{URL.revokeObjectURL(url);ok({width:0,height:0,thumbBlob:null,thumbDataUrl:''});};
   img.src=url;
  });
 }

 function loadGIS(){
  return new Promise((ok,no)=>{
   if(window.google&&window.google.accounts&&window.google.accounts.oauth2){_auth.gisLoaded=true;ok(true);return;}
   const s=document.createElement('script');
   s.src='https://accounts.google.com/gsi/client';
   s.async=true;s.defer=true;
   s.onload=()=>{_auth.gisLoaded=true;ok(true);};
   s.onerror=()=>no(Error('Не удалось загрузить Google Identity Services (проверь интернет)'));
   document.head.appendChild(s);
  });
 }

 function isTokenValid(){
  return !!(_auth.accessToken && Date.now() < (_auth.expiresAt - 60000));
 }

 async function _requestToken(clientId,promptMode,timeoutMs){
  const cid=(clientId||_auth.clientId||'').trim();
  if(!cid)throw Error('Укажи OAuth Client ID из Google Cloud Console');
  _auth.clientId=cid;
  await loadGIS();
  return new Promise((ok,no)=>{
   let settled=false;
   const timer=setTimeout(()=>{if(!settled){settled=true;no(Error('Таймаут Google OAuth (требуется вход в аккаунт)'));}},timeoutMs||25000);
   try{
    const tc=window.google.accounts.oauth2.initTokenClient({
     client_id:cid,
     scope:_auth.scope,
     callback:async(resp)=>{
      if(settled)return;settled=true;clearTimeout(timer);
      if(resp&&resp.error){
       if(!promptMode)_auth.status='expired';
       else _auth.status='error';
       no(Error('Google OAuth: '+(resp.error_description||resp.error)));
       return;
      }
      _auth.accessToken=resp.access_token;
      _auth.expiresAt=Date.now()+((Number(resp.expires_in)||3600)*1000);
      _auth.status='connected';
      _auth.lastSync=Date.now();
      _scheduleRefresh();
      try{
       const ab=await fetch('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress),storageQuota',{headers:{Authorization:'Bearer '+_auth.accessToken}});
       if(ab.ok){const j=await ab.json();_auth.email=(j.user&&j.user.emailAddress)||'';_auth.quota=j.storageQuota||null;}
      }catch(e){}
      ok({email:_auth.email,expiresAt:_auth.expiresAt,quota:_auth.quota});
     }
    });
    _auth.tokenClient=tc;
    const reqOpts=(promptMode===undefined)?{}:(promptMode===null?{prompt:''}:{prompt:promptMode});
    tc.requestAccessToken(reqOpts);
   }catch(e){if(!settled){settled=true;clearTimeout(timer);no(e);}}
  });
 }
 async function silentRefreshOAuth(clientId){
  const cid=(clientId||_auth.clientId||'').trim();
  if(!cid)return null;
  if(_auth.refreshPromise)return _auth.refreshPromise;
  _auth.refreshPromise=(async()=>{
   try{return await _requestToken(cid,null,15000);}
   finally{_auth.refreshPromise=null;}
  })();
  return _auth.refreshPromise;
 }
 async function connectOAuth(clientId,promptMode){
  return _requestToken(clientId,promptMode||'consent',45000);
 }
 async function ensureFreshToken(APP_CFG){
  if(isTokenValid())return true;
  const cid=(APP_CFG&&APP_CFG.oauthClientId)||_auth.clientId||'';
  if(!cid)return false;
  try{await silentRefreshOAuth(cid);return isTokenValid();}catch(e){return false;}
 }

 function disconnectOAuth(revoke){
  const tok=_auth.accessToken;
  _clearRefreshTimer();
  _auth.accessToken=null;_auth.expiresAt=0;_auth.email='';_auth.status='disconnected';
  if(revoke&&tok&&window.google&&window.google.accounts&&window.google.accounts.oauth2){
   try{window.google.accounts.oauth2.revoke(tok,()=>{});}catch(e){}
  }
  _verifiedFolders.clear();
  revokeAllObjectUrls();
 }

 const GoogleDriveOAuthAdapter={
  name:'gdrive_oauth',
  async _fetch(url,opts={}){
   if(!isTokenValid()){
    if(_auth.clientId){
     try{await silentRefreshOAuth(_auth.clientId);}catch(e){}
    }
    if(!isTokenValid()){
     _auth.status=_auth.accessToken?'expired':'disconnected';
     throw Error('Токен Google Drive не активен или истёк — нажми «Подключить Google Drive»');
    }
   }
   const headers=Object.assign({Authorization:'Bearer '+_auth.accessToken},opts.headers||{});
   let res=await fetch(url,Object.assign({},opts,{headers}));
   if(res.status===401&&_auth.clientId){
    try{
     await silentRefreshOAuth(_auth.clientId);
     if(isTokenValid()){
      const h2=Object.assign({Authorization:'Bearer '+_auth.accessToken},opts.headers||{});
      res=await fetch(url,Object.assign({},opts,{headers:h2}));
     }
    }catch(e){}
   }
   if(res.status===401){_auth.status='expired';_auth.accessToken=null;throw Error('Сессия Google Drive истекла — переподключись');}
   return res;
  },
  async _findOrCreateFolder(name,parentId){
   const q=`mimeType='application/vnd.google-apps.folder' and name='${name.replace(/'/g,"\\'")}' and trashed=false`+(parentId?` and '${parentId}' in parents`:` and 'root' in parents`);
   const res=await this._fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name)&pageSize=5');
   if(!res.ok)throw Error('Drive API folder search failed ('+res.status+')');
   const j=await res.json();
   if(j.files&&j.files.length)return j.files[0].id;
   const meta={name,mimeType:'application/vnd.google-apps.folder'};
   if(parentId)meta.parents=[parentId];
   const cr=await this._fetch('https://www.googleapis.com/drive/v3/files?fields=id',{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(meta)
   });
   if(!cr.ok)throw Error('Drive API folder create failed ('+cr.status+')');
   const cj=await cr.json();
   return cj.id;
  },
  async _ensureFolderValid(f,key,name,parentId,forceVerify){
   const curId=f[key];
   if(curId&&(forceVerify||!_verifiedFolders.has(curId))){
    const chk=await this.checkExists(curId);
    if(chk.exists){_verifiedFolders.add(curId);return false;}
    if(!chk.error){_verifiedFolders.delete(curId);delete f[key];}
    else{return false;} // временная ошибка сети — не плодим дубликаты папок
   }
   if(!f[key]){
    f[key]=await this._findOrCreateFolder(name,parentId);
    _verifiedFolders.add(f[key]);
    return true;
   }
   return false;
  },
  async ensureFolderTree(APP_CFG,saveAppMeta,opts){
   opts=opts||{};
   const force=!!opts.forceVerify,onlyAlb=opts.onlyAlbum||null;
   APP_CFG.mediaFolders=APP_CFG.mediaFolders||{};
   const f=APP_CFG.mediaFolders;
   let dirty=false;
   const oldRoot=f._root;
   if(await this._ensureFolderValid(f,'_root','Life OS',null,force))dirty=true;
   if(oldRoot&&oldRoot!==f._root){
    delete f._media;
    ALBUMS.forEach(a=>delete f[a]);
    dirty=true;
   }
   const needMedia=!onlyAlb||(onlyAlb!=='Documents'&&onlyAlb!=='Backups');
   if(needMedia){
    const oldMedia=f._media;
    if(await this._ensureFolderValid(f,'_media','Media Library',f._root,force))dirty=true;
    if(oldMedia&&oldMedia!==f._media){
     ALBUMS.forEach(a=>{if(a!=='Documents'&&a!=='Backups')delete f[a];});
     dirty=true;
    }
   }
   const targets=onlyAlb?[onlyAlb]:ALBUMS;
   for(const alb of targets){
    const parent=(alb==='Documents'||alb==='Backups')?f._root:f._media;
    if(await this._ensureFolderValid(f,alb,alb,parent,force))dirty=true;
   }
   if(dirty&&saveAppMeta)saveAppMeta();
   return f;
  },
  async upload(file,album,APP_CFG,saveAppMeta,onProgress,signal){
   const useAlb=(album&&ALBUMS.includes(album))?album:'Other';
   for(let attempt=0;attempt<2;attempt++){
    const folders=await this.ensureFolderTree(APP_CFG,saveAppMeta,{forceVerify:attempt>0,onlyAlbum:useAlb});
    const parentId=folders[useAlb]||folders['Other'];
    const meta={name:file.name,parents:[parentId]};
    if(file.size>1024*1024){
     const initRes=await this._fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,mimeType,size',{
      method:'POST',
      headers:{'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':file.type||'application/octet-stream','X-Upload-Content-Length':String(file.size)},
      body:JSON.stringify(meta),signal
     });
     if(initRes.status===404&&attempt===0){_verifiedFolders.delete(parentId);continue;}
     if(!initRes.ok)throw Error('Resumable init failed ('+initRes.status+')');
     const loc=initRes.headers.get('Location');
     if(!loc)throw Error('Drive API не вернул resumable Location');
     if(onProgress)onProgress(35);
     const upRes=await fetch(loc,{method:'PUT',headers:{'Content-Type':file.type||'application/octet-stream'},body:file,signal});
     if(!upRes.ok)throw Error('Resumable PUT failed ('+upRes.status+')');
     if(onProgress)onProgress(100);
     return await upRes.json();
    }else{
     const boundary='lifeos_ml_'+Date.now().toString(36);
     const head=`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: ${file.type||'application/octet-stream'}\r\n\r\n`;
     const tail=`\r\n--${boundary}--`;
     const body=new Blob([head,file,tail],{type:'multipart/related; boundary='+boundary});
     if(onProgress)onProgress(40);
     const res=await this._fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size',{
      method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body,signal
     });
     if(res.status===404&&attempt===0){_verifiedFolders.delete(parentId);continue;}
     if(!res.ok)throw Error('Multipart upload failed ('+res.status+')');
     if(onProgress)onProgress(100);
     return await res.json();
    }
   }
   throw Error('Не удалось загрузить файл: папка Google Drive недоступна');
  },
  async fetchBlob(fileId){
   const res=await this._fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`);
   if(!res.ok)throw Error('Drive fetchBlob failed ('+res.status+')');
   return await res.blob();
  },
  async checkExists(fileId){
   const res=await this._fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?fields=id,trashed`);
   if(res.status===404)return{exists:false,trashed:false};
   if(!res.ok)return{exists:false,error:res.status};
   const j=await res.json();
   return{exists:!j.trashed,trashed:!!j.trashed};
  },
  async trashFile(fileId){
   const res=await this._fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`,{
    method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({trashed:true})
   });
   return res.ok;
  }
 };

 function revokeAllObjectUrls(){
  _objUrls.forEach(u=>{try{URL.revokeObjectURL(u);}catch(e){}});
  _objUrls.clear();
 }

 async function resolveMediaUrl(mediaId,variant='thumb',APP_CFG){
  const cKey=mediaId+':'+variant;
  if(_objUrls.has(cKey))return _objUrls.get(cKey);
  let blob=await cacheGet(cKey);
  if(!blob&&variant==='thumb')blob=await cacheGet(mediaId+':full');
  const meta=await metaGet(mediaId);
  if(!blob&&variant==='thumb'&&meta&&meta.thumbDataUrl)return meta.thumbDataUrl;
  if(!blob&&meta&&meta.fileId&&isTokenValid()){
   try{
    blob=await GoogleDriveOAuthAdapter.fetchBlob(meta.fileId);
    if(blob)await cachePut(mediaId+':full',blob,(APP_CFG&&APP_CFG.mediaCacheMB)||50);
   }catch(e){return(meta&&meta.thumbDataUrl)||'';}
  }
  if(blob){
   const u=URL.createObjectURL(blob);
   _objUrls.set(cKey,u);
   return u;
  }
  return(meta&&meta.thumbDataUrl)||'';
 }

 async function hydrateMediaNodes(APP_CFG){
  const nodes=$$('[data-media-id]');
  for(const el of nodes){
   const mid=el.dataset.mediaId,variant=el.dataset.mediaVar||'thumb';
   if(!mid||el.dataset.mediaHydrated===mid+':'+variant)continue;
   const u=await resolveMediaUrl(mid,variant,APP_CFG);
   if(!u)continue;
   if(el.tagName==='IMG')el.src=u;
   else el.style.backgroundImage=`url('${u}')`;
   el.dataset.mediaHydrated=mid+':'+variant;
  }
 }

 function scanUsages(C,PAGES){
  const map={};
  const add=(mid,ref)=>{if(!mid)return;(map[mid]=map[mid]||[]).push(ref);};
  const extract=(str,ref)=>{
   if(!str||typeof str!=='string')return;
   const rx=/media:\/\/([A-Za-z0-9_-]+)/g;let m;
   while((m=rx.exec(str)))add(m[1],ref);
  };
  (PAGES||[]).forEach(p=>{
   extract(p.cover,{kind:'page',id:p.id,label:'Обложка: '+p.title});
   extract(p.iconImg,{kind:'page',id:p.id,label:'Иконка: '+p.title});
   extract(p.pageBg,{kind:'page',id:p.id,label:'Фон: '+p.title});
   const walk=(arr)=>(arr||[]).forEach(b=>{
    if(b.url)extract(b.url,{kind:'page',id:p.id,label:'Блок на «'+p.title+'»'});
    if(Array.isArray(b.images))b.images.forEach(u=>extract(u,{kind:'page',id:p.id,label:'Коллаж на «'+p.title+'»'}));
    if(b.blocks)walk(b.blocks);if(b.cols)walk(b.cols);if(b.tabs)walk(b.tabs);
   });
   walk(p.blocks);
  });
  Object.values(C.DB.rec||{}).forEach(r=>{
   if(!r||r.b<=0||(r.v&&r.v._trashed))return;
   const s=JSON.stringify(r.v||{});
   if(s.indexOf('media://')!==-1){
    const bn=C.base(r.b)?C.base(r.b).name:('№'+r.b);
    extract(s,{kind:'rec',id:r.id,b:r.b,label:`№${r.b} ${bn}`});
   }
  });
  return map;
 }

 async function uploadFiles(files,album,API,onProgress){
  const{APP_CFG,saveAppMeta,toast}=API;
  const existing=await metaGetAll();
  const byHash=new Map(existing.filter(x=>x.checksum).map(x=>[x.checksum,x]));
  const results=[];
  for(let i=0;i<files.length;i++){
   const file=files[i];
   if(!file)continue;
   const mime=(file.type||'').toLowerCase();
   if(mime&&ALLOWED_MIMES.indexOf(mime)===-1){toast('Неподдерживаемый формат: '+file.name,'err');continue;}
   if(file.size>MAX_UPLOAD_BYTES){toast('Файл больше 50 МБ: '+file.name,'err');continue;}
   const hash=await sha256Hex(file);
   if(hash&&byHash.has(hash)){
    const dup=byHash.get(hash);
    toast('♻️ Дубликат уже в медиатеке: '+dup.filename+' (использован существующий)','ok');
    results.push(dup);continue;
   }
   const info=await extractImageInfoAndThumb(file);
   const mediaId='med_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,6);
   const ctrl=new AbortController();
   _activeUploads.set(mediaId,ctrl);
   let fileId='',provider='local_cache',syncStatus='local_only';
   if(isTokenValid()){
    try{
     const up=await GoogleDriveOAuthAdapter.upload(file,album||'Other',APP_CFG,saveAppMeta,p=>{
      if(onProgress)onProgress(i+1,files.length,file.name,p);
     },ctrl.signal);
     fileId=up.id||'';provider='gdrive_oauth';syncStatus='synced';
    }catch(err){
     if(err.name==='AbortError'){toast('Загрузка отменена: '+file.name,'err');_activeUploads.delete(mediaId);continue;}
     toast('⚠️ Drive недоступен ('+err.message+') — сохранено локально в кэш','err');
     syncStatus='pending_upload';
    }
   }else{
    syncStatus='local_only';
   }
   _activeUploads.delete(mediaId);
   const cacheMB=(APP_CFG&&APP_CFG.mediaCacheMB)||50;
   if(info.thumbBlob)await cachePut(mediaId+':thumb',info.thumbBlob,cacheMB);
   if(!fileId||(file.size<2*1024*1024))await cachePut(mediaId+':full',file,cacheMB);
   const item={
    mediaId,provider,fileId,mime:mime||'application/octet-stream',filename:file.name,
    size:file.size||0,width:info.width,height:info.height,
    createdAt:Date.now(),updatedAt:Date.now(),
    album:album||'Other',tags:[],favorite:false,usedBy:[],
    thumbDataUrl:info.thumbDataUrl||'',
    cacheStatus:info.thumbBlob?'cached':'none',syncStatus,checksum:hash,privacy:'private'
   };
   await metaPut(item);
   byHash.set(hash,item);
   results.push(item);
  }
  return results;
 }

 function openMediaLibraryModal(API,opts={}){
  const{esc,C,PAGES,APP_CFG,saveAppMeta,toast}=API;
  const onPick=opts.onPick||null;
  let curAlbum=opts.album||'ALL',q='',onlyFav=false,selectedId=null,healthReport=null,uploadingText='',renderSeq=0,lastItems=[],lastUsages={};
  const m=$('#v6modal'),box=$('#v6modal_box');if(!m||!box)return;
  box.style.maxWidth='940px';
  box.onkeydown=null;box.oninput=null;box.onchange=null;

  function filterItems(items){
   const ql=q.toLowerCase();
   return items.filter(it=>{
    if(curAlbum!=='ALL'&&it.album!==curAlbum)return false;
    if(onlyFav&&!it.favorite)return false;
    if(ql){
     const s=(it.filename+' '+(it.tags||[]).join(' ')+' '+it.album).toLowerCase();
     if(!s.includes(ql))return false;
    }
    return true;
   });
  }
  function renderGridCards(filtered,usages){
   return filtered.length?filtered.map(it=>{
    const uCnt=(usages[it.mediaId]||[]).length;
    const isImg=(it.mime||'').startsWith('image/');
    return`<div class="card" data-ml-sel="${it.mediaId}" style="padding:8px;${selectedId===it.mediaId?'border-color:var(--brown);box-shadow:0 0 0 2px var(--brown-bg)':''}">
     ${isImg?`<img class="card-img" data-media-id="${it.mediaId}" data-media-var="thumb" src="${esc(it.thumbDataUrl||'')}" loading="lazy" style="height:105px;margin:-8px -8px 6px;width:calc(100% + 16px)">`
      :`<div style="height:105px;display:flex;align-items:center;justify-content:center;font-size:32px;background:var(--th-bg);margin:-8px -8px 6px;border-bottom:1px solid var(--line)">📄</div>`}
     <div style="font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${it.favorite?'⭐ ':''}${esc(it.filename)}</div>
     <div class="cnt" style="font-size:10.8px">${esc(it.album)} · ${(it.size/1024).toFixed(0)} КБ · ${uCnt?`🔗 ${uCnt}`:'не исп.'}</div>
     ${onPick?`<button class="sm" style="width:100%;margin-top:6px" data-ml-pick="${it.mediaId}">Выбрать</button>`:''}
    </div>`;
   }).join(''):'<div class="empty-box" style="grid-column:1/-1">В этом альбоме пока нет файлов. Загрузи фото или перетащи их в область выше.</div>';
  }

  async function draw(){
   const mySeq=++renderSeq;
   const items=await metaGetAll();
   const usages=scanUsages(C,PAGES);
   const cStats=await cacheStats();
   if(mySeq!==renderSeq)return;
   lastItems=items;lastUsages=usages;
   const filtered=filterItems(items);
   const sel=selectedId?items.find(x=>x.mediaId===selectedId):null;
   const cid=APP_CFG.oauthClientId||'';
   const authBadge=isTokenValid()
    ?`<span class="chip green">☁️ Подключено: ${esc(_auth.email||'Google Drive')}</span>`
    :(_auth.status==='expired'?`<span class="chip yellow">⚠️ Токен истёк — переподключись</span>`:`<span class="chip">Локальный кэш (OAuth не подключён)</span>`);
   const quotaStr=_auth.quota&&_auth.quota.limit
    ?` · Диск: ${(Number(_auth.quota.usage||0)/1073741824).toFixed(1)} / ${(Number(_auth.quota.limit)/1073741824).toFixed(0)} ГБ`:'';

   box.innerHTML=`<div class="bm-head">
    <h2>🖼 Медиатека Life OS ${onPick?'<small style="font-weight:400;opacity:.75">(выбор файла)</small>':''}</h2>
    <button class="sm sec" data-v6close="1">✕</button>
   </div>
   <div class="bm-body">
    <div class="bsec" style="padding:9px 12px">
     <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
      <div style="font-size:12px">${authBadge} <span class="cnt">Файлов: ${items.length} · Кэш IDB: ${(cStats.bytes/1048576).toFixed(1)} / ${APP_CFG.mediaCacheMB||50} МБ${quotaStr}</span></div>
      <div style="display:flex;gap:5px;flex-wrap:wrap">
       ${isTokenValid()
        ?`<button class="sm sec" id="ml_reconn">↻ Сменить аккаунт</button><button class="sm sec" id="ml_disconn">Отключить</button>`
        :`<button class="sm" id="ml_conn">🔑 Подключить Google Drive</button>`}
       <button class="sm sec" id="ml_health">🩺 Проверить ссылки</button>
       <button class="sm sec" id="ml_exp_reg">⬇ Реестр</button>
       <button class="sm sec" id="ml_imp_reg">⬆ Реестр</button>
      </div>
     </div>
     <details class="tg" style="margin:7px 0 0;padding:5px 9px"><summary style="font-size:11.5px">⚙️ Настройка Google OAuth Client ID и кэша (токены хранятся только в памяти)</summary>
      <div class="tgb grid2" style="margin-top:6px">
       <div class="f" style="margin:0"><label>Google OAuth Client ID (Web application)</label><input id="ml_cid" value="${esc(cid)}" placeholder="123456789-xxxx.apps.googleusercontent.com"></div>
       <div class="f" style="margin:0"><label>Лимит локального LRU-кэша (МБ)</label><input id="ml_cm" type="number" min="10" max="300" value="${APP_CFG.mediaCacheMB||50}"></div>
      </div>
      <div style="margin-top:6px;display:flex;gap:6px;align-items:center">
       <button class="sm" id="ml_save_cfg">Сохранить настройки</button>
       <span class="cnt">Scope: <code>drive.file</code> (приватный доступ)</span>
      </div>
     </details>
    </div>

    <div class="bar" style="margin-bottom:8px">
     <input id="ml_q" value="${esc(q)}" placeholder="🔍 Поиск по имени, тегу, альбому…" style="flex:1;min-width:160px">
     <select id="ml_alb">${[['ALL','Все альбомы'],...ALBUMS.map(a=>[a,a])].map(([k,l])=>`<option value="${k}" ${curAlbum===k?'selected':''}>${l}</option>`).join('')}</select>
     <button class="sm ${onlyFav?'':'sec'}" id="ml_fav">⭐ Избранное</button>
     <button class="sm" id="ml_up_btn">➕ Загрузить фото / файлы</button>
     <input id="ml_file_inp" type="file" multiple hidden>
    </div>

    <div id="ml_drop" style="border:1.5px dashed var(--line-d);border-radius:10px;padding:10px;text-align:center;font-size:12px;color:var(--muted);margin-bottom:10px;background:var(--th-bg)">
     ${uploadingText?`<b>⏳ ${esc(uploadingText)}</b> <button class="mini-btn del" id="ml_cancel_up">Отменить</button>`
      :'Перетащи сюда фото или документы (массовая загрузка, дедупликация SHA-256 и авто-превью WebP)'}
    </div>

    ${healthReport?`<div class="callout brown" style="font-size:12px;margin-bottom:10px"><b>🩺 Проверка медиатеки:</b> ${esc(healthReport)}</div>`:''}

    <div style="display:grid;grid-template-columns:${sel?'1fr 270px':'1fr'};gap:12px;align-items:start">
     <div id="ml_gal" class="gal sz-sm" style="max-height:370px;overflow-y:auto;padding-right:2px">
      ${renderGridCards(filtered,usages)}
     </div>

     ${sel?(()=>{
      const uList=usages[sel.mediaId]||[];
      return`<div class="bsec" style="margin:0;padding:11px">
       <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <b style="font-size:13px;word-break:break-word">${esc(sel.filename)}</b>
        <button class="mini-btn" id="ml_tog_fav">${sel.favorite?'⭐':'☆'}</button>
       </div>
       <div class="cnt" style="margin-bottom:6px">
        URI: <code>media://${sel.mediaId}</code><br>
        Размер: ${(sel.size/1024).toFixed(1)} КБ ${sel.width?`· ${sel.width}×${sel.height}px`:''}<br>
        Хранилище: ${sel.provider==='gdrive_oauth'?'☁️ Google Drive (приватно)':'💾 Локальный кэш'}<br>
        Статус: ${esc(sel.syncStatus)}
       </div>
       <div class="f"><label>Альбом</label><select id="ml_ed_alb">${ALBUMS.map(a=>`<option value="${a}" ${sel.album===a?'selected':''}>${a}</option>`).join('')}</select></div>
       <div class="f"><label>Теги (через запятую)</label><input id="ml_ed_tags" value="${esc((sel.tags||[]).join(', '))}" placeholder="интерьер, завтрак, уход…"></div>
       <div style="font-size:11.5px;margin-bottom:8px"><b>Используется (${uList.length}):</b> ${uList.length?uList.map(u=>esc(u.label)).join(', '):'<span class="cnt">нигде не используется</span>'}</div>
       <div style="display:flex;flex-direction:column;gap:5px">
        ${onPick?`<button class="sm" data-ml-pick="${sel.mediaId}">✅ Использовать здесь</button>`:''}
        <button class="sm sec" id="ml_copy_uri">📋 Скопировать media:// ссылку</button>
        <button class="sm sec" id="ml_open_orig">🔍 Открыть оригинал</button>
        <button class="sm danger" id="ml_del_reg">🗑 Удалить из реестра</button>
        ${sel.fileId?`<button class="sm danger" id="ml_del_drv">⛔ Удалить также с Google Диска</button>`:''}
       </div>
      </div>`;
     })():''}
    </div>
   </div>
   <div class="bm-foot">
    <span class="cnt">Приватный доступ по умолчанию · Оригиналы не встраиваются в index.html</span>
    <button class="sm sec" data-v6close="1">Закрыть</button>
   </div>`;
   m.className='modal on';
   hydrateMediaNodes(APP_CFG);

   const drop=$('#ml_drop');
   if(drop){
    drop.ondragover=e=>{e.preventDefault();drop.style.borderColor='var(--brown)';};
    drop.ondragleave=()=>{drop.style.borderColor='var(--line-d)';};
    drop.ondrop=async e=>{
     e.preventDefault();drop.style.borderColor='var(--line-d)';
     const fs=Array.from(e.dataTransfer.files||[]);if(!fs.length)return;
     uploadingText='Загрузка 0 / '+fs.length+'…';draw();
     await uploadFiles(fs,curAlbum==='ALL'?'Other':curAlbum,API,(i,tot,nm,p)=>{uploadingText=`${i}/${tot}: ${nm} (${p}%)`;});
     uploadingText='';draw();toast('✅ Загрузка завершена','ok');
    };
   }
  }

  box.onclick=async e=>{
   const t=e.target;
   if(t.closest('[data-v6close]')){m.className='modal';return;}
   const pk=t.closest('[data-ml-pick]');
   if(pk&&onPick){onPick('media://'+pk.dataset.mlPick);m.className='modal';return;}
   const sc=t.closest('[data-ml-sel]');
   if(sc){selectedId=sc.dataset.mlSel;draw();return;}
   if(t.id==='ml_fav'){onlyFav=!onlyFav;draw();return;}
   if(t.id==='ml_up_btn'){$('#ml_file_inp').click();return;}
   if(t.id==='ml_cancel_up'){_activeUploads.forEach(c=>c.abort());_activeUploads.clear();uploadingText='';draw();return;}
   if(t.id==='ml_save_cfg'){
    APP_CFG.oauthClientId=($('#ml_cid').value||'').trim();
    APP_CFG.mediaCacheMB=Math.max(10,Math.min(300,Number($('#ml_cm').value)||50));
    saveAppMeta();toast('✅ Настройки медиатеки сохранены','ok');draw();return;
   }
   if(t.id==='ml_conn'||t.id==='ml_reconn'){
    const cid=APP_CFG.oauthClientId||($('#ml_cid')&&$('#ml_cid').value.trim())||'';
    if(!cid){toast('Сначала укажи Google OAuth Client ID в настройках выше','err');return;}
    APP_CFG.oauthClientId=cid;saveAppMeta();
    try{
     await connectOAuth(cid,t.id==='ml_reconn'?'select_account':'consent');
     await GoogleDriveOAuthAdapter.ensureFolderTree(APP_CFG,saveAppMeta);
     toast('☁️ Google Drive Media Library подключена!','ok');draw();
    }catch(err){toast(err.message,'err');draw();}
    return;
   }
   if(t.id==='ml_disconn'){disconnectOAuth(false);toast('Google Drive отключён (локальный кэш сохранён)','ok');draw();return;}
   if(t.id==='ml_tog_fav'&&selectedId){
    const it=await metaGet(selectedId);if(it){it.favorite=!it.favorite;it.updatedAt=Date.now();await metaPut(it);draw();}return;
   }
   if(t.id==='ml_copy_uri'&&selectedId){
    try{await navigator.clipboard.writeText('media://'+selectedId);toast('📋 Скопировано: media://'+selectedId,'ok');}catch(e){toast('media://'+selectedId,'ok');}
    return;
   }
   if(t.id==='ml_open_orig'&&selectedId){
    const u=await resolveMediaUrl(selectedId,'full',APP_CFG);
    if(u)window.open(u,'_blank');else toast('Подключи Google Drive для загрузки оригинала','err');
    return;
   }
   if((t.id==='ml_del_reg'||t.id==='ml_del_drv')&&selectedId){
    const it=await metaGet(selectedId);if(!it)return;
    const uList=scanUsages(C,PAGES)[selectedId]||[];
    if(uList.length){
     const okUsed=await root.V64PRO.UIDialog.confirm(`Файл «${it.filename}» используется в ${uList.length} местах (${uList.map(u=>u.label).slice(0,3).join(', ')}). Удалить всё равно?`,{title:'⚠️ Файл используется',okText:'Удалить',danger:true});
     if(!okUsed)return;
    }
    if(t.id==='ml_del_drv'){
     const okDrv=await root.V64PRO.UIDialog.confirm(`Переместить оригинал «${it.filename}» в корзину Google Диска?`,{title:'⛔ Удаление с Google Диска',okText:'В корзину Drive',danger:true});
     if(!okDrv)return;
     if(it.fileId&&isTokenValid())await GoogleDriveOAuthAdapter.trashFile(it.fileId);
    }
    await metaDel(selectedId);await cacheDel(selectedId);selectedId=null;
    toast('🗑 Файл удалён из реестра','ok');draw();return;
   }
   if(t.id==='ml_health'){
    const items=await metaGetAll();
    let okCnt=0,broken=0,localOnly=0;
    for(const it of items){
     if(!it.fileId){localOnly++;continue;}
     if(isTokenValid()){
      const chk=await GoogleDriveOAuthAdapter.checkExists(it.fileId);
      if(chk.exists)okCnt++;else broken++;
     }
    }
    healthReport=isTokenValid()
     ?`Проверено в Drive: OK ${okCnt}, не найдено/в корзине: ${broken}, только локально: ${localOnly}`
     :`Всего в реестре: ${items.length} (подключи Google Drive для проверки существования файлов по Drive ID)`;
    draw();return;
   }
   if(t.id==='ml_exp_reg'){
    const items=await metaGetAll();
    const clean=items.map(x=>Object.assign({},x,{thumbDataUrl:''}));
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify({version:'6.4',type:'lifeos_media_registry',exportedAt:new Date().toISOString(),items:clean},null,2)],{type:'application/json'}));
    a.download='lifeos-media-registry-'+new Date().toISOString().slice(0,10)+'.json';a.click();
    toast('⬇ Реестр медиатеки сохранён (отдельно от бинарных файлов)','ok');return;
   }
   if(t.id==='ml_imp_reg'){
    const inp=document.createElement('input');inp.type='file';inp.accept='.json';
    inp.onchange=async()=>{
     const f=inp.files[0];if(!f)return;
     try{
      const j=JSON.parse(await f.text());
      if(!Array.isArray(j.items))throw Error('Неверный формат реестра');
      const cnt=await importRegistryMerge(j.items);
      toast('✅ Восстановлено записей реестра: '+cnt,'ok');draw();
     }catch(err){toast('Ошибка импорта реестра: '+err.message,'err');}
    };
    inp.click();return;
   }
  };
  box.oninput=e=>{
   if(e.target.id==='ml_q'){
    q=e.target.value;
    const gal=$('#ml_gal');
    if(gal){gal.innerHTML=renderGridCards(filterItems(lastItems),lastUsages);hydrateMediaNodes(APP_CFG);}
   }
  };
  box.onchange=async e=>{
   if(e.target.id==='ml_alb'){curAlbum=e.target.value;draw();return;}
   if(e.target.id==='ml_file_inp'){
    const fs=Array.from(e.target.files||[]);e.target.value='';if(!fs.length)return;
    uploadingText='Загрузка 0 / '+fs.length+'…';draw();
    await uploadFiles(fs,curAlbum==='ALL'?'Other':curAlbum,API,(i,tot,nm,p)=>{uploadingText=`${i}/${tot}: ${nm} (${p}%)`;});
    uploadingText='';draw();toast('✅ Загружено файлов: '+fs.length,'ok');return;
   }
   if(e.target.id==='ml_ed_alb'&&selectedId){
    const it=await metaGet(selectedId);if(it){it.album=e.target.value;it.updatedAt=Date.now();await metaPut(it);draw();}return;
   }
   if(e.target.id==='ml_ed_tags'&&selectedId){
    const it=await metaGet(selectedId);if(it){it.tags=e.target.value.split(',').map(x=>x.trim()).filter(Boolean);it.updatedAt=Date.now();await metaPut(it);draw();}return;
   }
  };
  draw();
 }

 function parseCSVSimple(text){
  const rows=[];let row=[],cur='',inQ=false;
  for(let i=0;i<text.length;i++){
   const c=text[i],nx=text[i+1];
   if(inQ){
    if(c==='"'&&nx==='"'){cur+='"';i++;}
    else if(c==='"')inQ=false;
    else cur+=c;
   }else{
    if(c==='"')inQ=true;
    else if(c===','){row.push(cur);cur='';}
    else if(c==='\n'||(c==='\r'&&nx==='\n')){if(c==='\r')i++;row.push(cur);rows.push(row);row=[];cur='';}
    else if(c!=='\r')cur+=c;
   }
  }
  if(cur.length||row.length){row.push(cur);rows.push(row);}
  return rows.filter(r=>r.some(x=>String(x).trim()!==''));
 }

 function openNotionImportModal(API){
  const{esc,C,all,toast,save}=API;
  let parsedFiles=[],targetBase=1,fieldMap={},dupCount=0,previewRows=[],isImporting=false;
  const m=$('#v6modal'),box=$('#v6modal_box');if(!m||!box)return;
  box.style.maxWidth='840px';
  box.onkeydown=null;box.oninput=null;box.onchange=null;

  function computePreview(){
   previewRows=[];dupCount=0;fieldMap={};
   const b=C.base(targetBase);if(!b)return;
   const tp=b.props.find(p=>p.type==='title');
   const existingTitles=new Set(C.list(targetBase).map(r=>String(tp?r.v[tp.name]:'').trim().toLowerCase()).filter(Boolean));
   parsedFiles.forEach(pf=>{
    if(pf.kind==='csv'&&pf.rows.length>1){
     const hdr=pf.rows[0];
     hdr.forEach(h=>{
      const mProp=b.props.find(p=>p.name.toLowerCase()===h.trim().toLowerCase());
      fieldMap[h]=mProp?mProp.name:'';
     });
     for(let i=1;i<pf.rows.length;i++){
      const obj={};hdr.forEach((h,idx)=>obj[h]=pf.rows[i][idx]||'');
      const tVal=String(obj[hdr[0]]||'').trim();
      const isDup=tVal&&existingTitles.has(tVal.toLowerCase());
      if(isDup)dupCount++;
      previewRows.push({source:pf.name,title:tVal||'Без названия',data:obj,isDup,kind:'csv'});
     }
    }else if(pf.kind==='md'){
     const tVal=pf.name.replace(/\s+[0-9a-f]{32}\.md$/i,'').replace(/\.md$/i,'').trim();
     const isDup=tVal&&existingTitles.has(tVal.toLowerCase());
     if(isDup)dupCount++;
     previewRows.push({source:pf.name,title:tVal||'Заметка Notion',body:pf.text,isDup,kind:'md'});
    }
   });
  }

  function draw(){
   const bases=Object.values(window.SCHEMA).sort((a,b)=>a.num-b.num);
   const b=C.base(targetBase);
   box.innerHTML=`<div class="bm-head"><h2>📥 Подготовка миграции из Notion (CSV / Markdown)</h2><button class="sm sec" data-v6close="1">✕</button></div>
   <div class="bm-body">
    <div class="callout brown" style="font-size:12px">Безопасный импорт в существующие <b>67 баз</b> без создания дублей баз. Перед объединением автоматически создаётся точка отката Undo. Существующие записи не перезаписываются без подтверждения.</div>
    <div class="grid2" style="margin-bottom:10px">
     <div class="f"><label>1. Выбери целевую базу из 67 существующих</label>
      <select id="ni_base">${bases.map(x=>`<option value="${x.num}" ${x.num===targetBase?'selected':''}>№${x.num} · ${esc(x.name)}</option>`).join('')}</select>
     </div>
     <div class="f"><label>2. Выбери файлы экспорта Notion (.csv, .md)</label>
      <input id="ni_files" type="file" multiple accept=".csv,.md,.txt">
     </div>
    </div>
    ${previewRows.length?`<div class="bsec">
     <h4>Предпросмотр: найдено ${previewRows.length} объектов (потенциальных дублей: ${dupCount})</h4>
     ${Object.keys(fieldMap).length?`<div style="margin-bottom:8px;font-size:12px"><b>Сопоставление полей CSV → №${targetBase}:</b><div class="grid2" style="margin-top:4px">${Object.entries(fieldMap).map(([h,mp])=>`<div style="display:flex;gap:5px;align-items:center"><span style="flex:1;overflow:hidden;text-overflow:ellipsis">${esc(h)}</span>→<select data-ni-map="${esc(h)}" style="flex:1"><option value="">— пропустить —</option>${b.props.filter(p=>!['formula','rollup','button','created_time','last_edited_time'].includes(p.type)).map(p=>`<option value="${esc(p.name)}" ${mp===p.name?'selected':''}>${esc(p.name)}</option>`).join('')}</select></div>`).join('')}</div></div>`:''}
     <div style="max-height:200px;overflow-y:auto;border:1px solid var(--line);border-radius:8px;padding:6px">
      ${previewRows.slice(0,25).map(r=>`<div class="gr"><span>${r.kind==='md'?'📄':'📊'} ${esc(r.title)}</span><span class="chip ${r.isDup?'yellow':'green'}">${r.isDup?'⚠️ Дубль (пропустится)':'+ Новая'}</span></div>`).join('')}
      ${previewRows.length>25?`<div class="cnt" style="margin-top:4px">…и ещё ${previewRows.length-25} записей</div>`:''}
     </div>
    </div>`:'<div class="empty-box">Выбери один или несколько .csv / .md файлов из распакованного экспорта Notion.</div>'}
   </div>
   <div class="bm-foot">
    <span class="cnt">Дубли по названию пропускаются автоматически</span>
    <div style="display:flex;gap:6px">
     <button class="sm" id="ni_run" ${previewRows.length?'':'disabled'}>✅ Импортировать новые (${previewRows.filter(x=>!x.isDup).length})</button>
     <button class="sm sec" data-v6close="1">Закрыть</button>
    </div>
   </div>`;
   m.className='modal on';
  }

  box.onchange=async e=>{
   if(e.target.id==='ni_base'){targetBase=Number(e.target.value)||1;computePreview();draw();return;}
   if(e.target.dataset&&e.target.dataset.niMap){fieldMap[e.target.dataset.niMap]=e.target.value;return;}
   if(e.target.id==='ni_files'){
    parsedFiles=[];
    for(const f of Array.from(e.target.files||[])){
     const txt=await f.text();
     if(f.name.toLowerCase().endsWith('.csv'))parsedFiles.push({kind:'csv',name:f.name,rows:parseCSVSimple(txt)});
     else parsedFiles.push({kind:'md',name:f.name,text:txt});
    }
    computePreview();draw();
   }
  };
  box.onclick=async e=>{
   if(e.target.closest('[data-v6close]')){m.className='modal';return;}
   if(e.target.id==='ni_run'){
    if(isImporting)return;
    const btn=e.target;
    const toAdd=previewRows.filter(x=>!x.isDup);
    if(!toAdd.length){toast('Новых записей для импорта нет','err');return;}
    const ok=await root.V64PRO.UIDialog.confirm(`Импортировать ${toAdd.length} новых записей в базу №${targetBase}? Перед импортом будет создана точка отката Undo.`,{title:'📥 Подтверждение импорта из Notion',okText:'Импортировать'});
    if(!ok)return;
    isImporting=true;btn.disabled=true;
    try{
     C.snap('Импорт из Notion в №'+targetBase);
     const b=C.base(targetBase),tp=b.props.find(p=>p.type==='title');
     let added=0;
     toAdd.forEach(item=>{
      const vals={};
      if(item.kind==='md'){
       if(tp)vals[tp.name]=item.title;
       vals._body=item.body||'';
      }else{
       Object.entries(fieldMap).forEach(([csvH,propN])=>{
        if(!propN||!item.data[csvH])return;
        const pdef=b.props.find(p=>p.name===propN);if(!pdef)return;
        const raw=String(item.data[csvH]).trim();
        if(pdef.type==='number'){const n=parseFloat(raw.replace(/[\s\u00a0\u202f]+/g,'').replace(',','.'));vals[propN]=Number.isFinite(n)?n:0;}
        else if(pdef.type==='checkbox')vals[propN]=['true','yes','1','да','✓'].includes(raw.toLowerCase());
        else if(pdef.type==='multi_select')vals[propN]=raw.split(',').map(x=>x.trim()).filter(Boolean);
        else if(pdef.type==='date')vals[propN]={s:raw.slice(0,10),e:null};
        else vals[propN]=raw;
       });
       if(tp&&!vals[tp.name])vals[tp.name]=item.title;
      }
      C.create(targetBase,vals);added++;
     });
     all();save();m.className='modal';
     toast(`✅ Импортировано из Notion: ${added} записей в №${targetBase}`,'ok');
    }finally{
     isImporting=false;if(btn)btn.disabled=false;
    }
   }
  };
  draw();
 }

 async function exportRegistryCompact(){
  const items=await metaGetAll();
  return items.map(x=>_stripThumb(x));
 }
 async function importRegistryMerge(items,opts){
  opts=opts||{};
  if(!Array.isArray(items)||!items.length)return 0;
  let count=0;
  for(const it of items){
   if(!it||!it.mediaId)continue;
   const cur=await metaGet(it.mediaId);
   if(!cur||(Number(it.updatedAt)||0)>=(Number(cur.updatedAt)||0)){
    const merged=cur&&!it.thumbDataUrl&&cur.thumbDataUrl?Object.assign({},it,{thumbDataUrl:cur.thumbDataUrl}):it;
    await metaPut(merged,{skipHook:!!opts.skipHook});count++;
   }
  }
  return count;
 }
 async function applyRemoteMediaMeta(updates,deletedIds){
  let updated=0,deleted=0;
  if(Array.isArray(updates)&&updates.length){
   updated=await importRegistryMerge(updates,{skipHook:true});
  }
  if(Array.isArray(deletedIds)&&deletedIds.length){
   for(const mid of deletedIds){
    if(!mid)continue;
    await metaDel(mid,{skipHook:true});
    await cacheDel(mid);
    deleted++;
   }
  }
  return{updated,deleted};
 }

 async function registerClientId(cid){if(cid&&String(cid).trim())_auth.clientId=String(cid).trim();}
 function getAuthStatus(){return{status:_auth.status,email:_auth.email,expiresAt:_auth.expiresAt,hasClientId:!!_auth.clientId};}
 root.MEDIA_LIB={
  ALBUMS,GoogleDriveOAuthAdapter,
  connectOAuth,silentRefreshOAuth,ensureFreshToken,registerClientId,getAuthStatus,disconnectOAuth,isTokenValid,
  uploadFiles,resolveMediaUrl,hydrateMediaNodes,
  scanUsages,metaGetAll,metaGet,exportRegistryCompact,importRegistryMerge,
  setMetaSyncHook,applyRemoteMediaMeta,
  cacheStats,revokeAllObjectUrls,
  openMediaLibraryModal,openNotionImportModal
 };
})(window);
