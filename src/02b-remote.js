/* ============ mode server (opsional): sinkronisasi ke /api, login 2 peran ============ */
const metaObj=()=>({bps:DB.bps,people:DB.people,types:DB.types,rules:DB.rules,kpi:DB.kpi,now:DB.now,impLog:DB.impLog||[],hol:DB.hol||{}});
function applyMeta(m){Object.assign(DB,{bps:m.bps||[],people:m.people||[],types:m.types||DB.types,rules:m.rules||DB.rules,kpi:m.kpi||{},now:m.now||'',impLog:m.impLog||[],hol:m.hol||{}});holFill();fixLv();ensureYears();NOW_OVERRIDE=DB.now||''}
const Remote={
 on:false,authed:false,role:'',main:false,cursor:'',busy:false,err:'',timer:null,
 pend:{t:new Map(),h:[],m:false,d:false,clr:{}},
 async api(path,body){
  const o=body===undefined?{credentials:'same-origin'}:{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Requested-With':'ticketops'},body:JSON.stringify(body)};
  const r=await fetch('/api/'+path,o);let j=null;try{j=await r.json()}catch(e){}
  return {status:r.status,j};
 },
 /* true hanya kalau /api/me menjawab dengan format aplikasi ini; selain itu pakai mode browser saja */
 async detect(){
  try{
   const r=await this.api('me');
   if(r.status===200&&r.j&&(r.j.role==='admin'||r.j.role==='user')){this.on=true;this.authed=true;this.role=r.j.role;return true}
   if(r.status===401&&r.j&&r.j.error==='Belum masuk.'){this.on=true;this.authed=false;return true}
  }catch(e){}
  return false;
 },
 up(s,arr,k){
  const p=this.pend;
  if(s==='tickets')arr.forEach(t=>p.t.set(t.id,t));else if(s==='history')p.h.push(...arr);else if(k==='meta')p.m=true;else if(k==='defaults')p.d=true;
  this.sched();return Promise.resolve();
 },
 clr(s){const p=this.pend;p.clr[s]=true;if(s==='tickets')p.t=new Map();else p.h=[];this.sched()},
 hasPending(){const p=this.pend;return p.t.size>0||p.h.length>0||p.m||p.d||Object.keys(p.clr).length>0},
 sched(ms){clearTimeout(this.timer);this.timer=setTimeout(()=>this.flush(),ms||400);setSync()},
 async flush(){
  if(this.busy||!this.hasPending()){setSync();return}
  this.busy=true;const p=this.pend;this.pend={t:new Map(),h:[],m:false,d:false,clr:{}};setSync();
  let retry=false;
  try{
   const send=async body=>{const r=await this.api('save',body);if(r.status===401){this.lost();const e=new Error('Your session has ended. Please sign in again.');e.fatal=true;throw e}
    if(r.status===400||r.status===403){const e=new Error((r.j&&r.j.error)||'Rejected by the server.');e.fatal=true;throw e}
    if(r.status!==200)throw new Error((r.j&&r.j.error)||'The server is not responding.')};
   const clear=Object.keys(p.clr),tix=[...p.t.values()],hist=p.h;
   if(clear.length)await send({clear});
   for(let i=0;i<tix.length;i+=800)await send({tickets:tix.slice(i,i+800)});
   for(let i=0;i<hist.length;i+=800)await send({history:hist.slice(i,i+800)});
   if(p.m)await send({meta:metaObj()});
   if(p.d)await send({defaults:DB.defs||null});
   this.err='';
  }catch(e){
   this.err=e.message||'Could not save.';
   if(!e.fatal){ // kembalikan ke antrean supaya dicoba lagi
    const n=this.pend;for(const t of p.t.values())if(!n.t.has(t.id))n.t.set(t.id,t);
    n.h=p.h.concat(n.h);n.m=n.m||p.m;n.d=n.d||p.d;Object.assign(n.clr,p.clr);retry=true;
   }else{toast(this.err)}
  }
  this.busy=false;
  if(retry)this.sched(5000);else if(this.hasPending())this.sched(100);
  setSync();
 },
 lost(){this.authed=false;this.role='';render()},
 async pull(full){
  const since=(!full&&this.cursor)?'?since='+encodeURIComponent(new Date(new Date(this.cursor).getTime()-5000).toISOString()):'';
  const r=await this.api('state'+since);
  if(r.status===401){this.lost();return false}
  if(r.status!==200||!r.j)return false;
  const j=r.j;this.cursor=j.at;this.main=j.main===true;let changed=false;const pt=this.pend.t;
  if(j.defaults!==undefined&&!this.pend.d)DB.defs=j.defaults||null;
  if(j.full){
   DB.tickets=j.tickets.filter(t=>!pt.has(t.id)&&!t.del).concat([...pt.values()].filter(t=>!t.del));
   DB.history=j.history.sort((a,b)=>a.ts<b.ts?1:-1);
   if(j.meta&&!this.pend.m)applyMeta(j.meta);else if(!j.meta){fixLv();ensureYears()}
   changed=true;
  }else{
   if(j.tickets.length){const m=new Map(DB.tickets.map(t=>[t.id,t]));for(const t of j.tickets)if(!pt.has(t.id)){if(t.del)m.delete(t.id);else m.set(t.id,t)}DB.tickets=[...m.values()];changed=true}
   if(j.history.length){const have=new Set(DB.history.map(h=>h.ts));const add=j.history.filter(h=>!have.has(h.ts));if(add.length){DB.history=add.concat(DB.history).sort((a,b)=>a.ts<b.ts?1:-1);changed=true}}
   if(j.meta&&!this.pend.m){applyMeta(j.meta);changed=true}
  }
  if(changed){reindex();if(!j.full)softRender()}
  if(j.full)capStdOnce();
  return true;
 },
 startPolling(){
  if(this._poll)return;
  this._poll=setInterval(()=>{if(this.authed&&!this.busy&&!document.hidden)this.pull(false)},45000);
  document.addEventListener('visibilitychange',()=>{if(this.authed&&!document.hidden&&!this.busy)this.pull(false)});
 }
};
/* Sekali saja, diminta pemilik aplikasi utama 25 Des 2026: kapasitas semua orang disamakan dengan bawaan levelnya.
   Tidak jalan di fork atau mode browser. Penandanya rules.capStd, nilai lama dan baru dicatat di History. */
const CAPSTD_END='2027-01-31';
function capStdOnce(){
 if(!Remote.main||Remote.role!=='admin'||DB.rules.capStd||fmtD(new Date())>CAPSTD_END)return;
 let n=0;for(const p of DB.people){const to=DEFCAP[p.level];if(!to||p.name===UNK||p.cap===to)continue;logExt('p',p.name,'Capacity',String(p.cap),String(to),'Matched to the level default');p.cap=to;n++}
 DB.rules.capStd=true;saveMeta();if(n)setTimeout(()=>toast('Capacity of '+n+(n===1?' person':' people')+' now matches their level. Old values are in History.','',8000),600)}
function softRender(){const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;if(S.tiket.mode||S.pen.draft)return;render()}
function syncText(){if(Remote.err)return 'Could not save. '+(Remote.busy?'':'Trying again...');return (Remote.busy||Remote.hasPending())?'Saving to server...':'Saved to server'}
function setSync(){const e=document.getElementById('sync');if(e){e.textContent=syncText();e.className=Remote.err?'bad':''}}
window.addEventListener('beforeunload',e=>{if(Remote.on&&(Remote.busy||Remote.hasPending())){e.preventDefault();e.returnValue=''}});

/* layar masuk */
const LOGO='<svg width="22" height="22" viewBox="0 0 64 64" aria-hidden="true"><path d="M12 24a4 4 0 0 1 4-4h32a4 4 0 0 1 4 4v4a4 4 0 0 0 0 8v4a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4v-4a4 4 0 0 0 0-8z" fill="none" stroke="#00B4D8" stroke-width="4" stroke-linejoin="round"/><path d="m24 32 6 6 11-12" fill="none" stroke="#CAF0F8" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function loginView(){
 return `<div class="login"><div class="lghd"><div class="lgt"><small>Ticket Ops</small><b>Sign in</b></div><i class="lgi">${LOGO}</i></div><form data-form="login" class="card" autocomplete="on"><h1 style="margin:0 0 4px">Ticket Ops</h1><p class="sub" style="margin:0 0 16px">Sign in to continue.</p>
<label class="f">Sign in as<select id="lg_user" name="username"><option value="user"${S.loginUser==='admin'?'':' selected'}>User</option><option value="admin"${S.loginUser==='admin'?' selected':''}>Admin</option></select></label>
<label class="f">Password<input id="lg_pass" name="password" type="password" autocomplete="current-password" required></label>
${S.loginErr?`<div class="err" role="alert">${esc(S.loginErr)}</div>`:''}
<button class="btn pri" type="submit" style="width:100%;margin-top:12px">Sign in</button><p class="lgv">Ticket Ops ${APP_VERSION}</p></form></div>`;
}
ACT.login=async()=>{
 const u=document.getElementById('lg_user'),p=document.getElementById('lg_pass');if(!u||!p)return;
 S.loginErr='';S.loginUser=u.value;let r;
 try{r=await Remote.api('login',{username:u.value,password:p.value})}catch(e){S.loginErr='Could not reach the server.';render();return}
 if(r.status!==200){S.loginErr=(r.j&&r.j.error)||'Sign in failed.';render();return}
 Remote.authed=true;Remote.role=r.j.role;Remote.cursor='';
 await Remote.pull(true);Remote.startPolling();setTimeout(checkUpd,300);S.page='ringkasan';render();tourAuto();
};
ACT.logout=async()=>{
 if(Remote.hasPending()||Remote.busy)await Remote.flush();
 try{await Remote.api('logout',{})}catch(e){}
 Remote.authed=false;Remote.role='';DB.tickets=[];DB.history=[];reindex();render();
};
