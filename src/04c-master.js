/* ============ Master data (umum) ============ */
function bpCount(n){return DB.tickets.reduce((a,t)=>a+(t.bp===n?1:0),0)}
const MTAB=[['umum','People'],['tik','Tickets'],['data','Data'],['kpi','IKU']];
function masterTabs(){return `<div class="bar"><div class="seg">${MTAB.map(([k,l])=>`<button class="${S.master.tab===k?'on':''}" data-a="mtab" data-t="${k}">${l}${k==='data'&&updAvail()?'<i class="udot" title="Update available"></i>':''}</button>`).join('')}</div></div>`}
ACT.mtab=a=>{S.master.tab=a.dataset.t;S.master.ed=null;S.master.ok='';S.master.err='';render()};
PAGES.master=()=>S.master.tab==='kpi'?PAGES.masterKpi():masterUmum();
function vcmp(a,b){const k=v=>{const m=/^rel\.(\d{8})(?:\.(\d+))?$/.exec(String(v));return m?[+m[1],+m[2]||1]:[0,0]};const x=k(a),y=k(b);for(let i=0;i<2;i++){if(x[i]!==y[i])return x[i]>y[i]?1:-1}return 0}
const updAvail=()=>!!(Remote.on&&Remote.role==='admin'&&S.upd&&S.upd.v&&vcmp(S.upd.v,APP_VERSION)>0);
async function checkUpd(){if(!(Remote.on&&Remote.role==='admin')||S.upd.busy)return;S.upd.busy='cek';S.upd.msg='';if(S.page==='master')render();
 try{const r=await Remote.api('update');if(r.status===200&&r.j){const j=r.j;Object.assign(S.upd,{v:j.version||'',notes:j.notes||[],rels:j.releases||[],repo:j.repo||'',canSync:!!j.canSync,hasToken:!!j.hasToken,isUp:!!j.isUpstream,err:j.error||'',at:Date.now()})}
  else S.upd.err=(r.j&&r.j.error)||'Could not check for updates.'}catch(e){S.upd.err='Could not reach the server.'}
 S.upd.busy='';if(S.page==='master'||updAvail())render()}
ACT.updcheck=()=>{S.upd.confirm=false;checkUpd()};
ACT.updsync=async()=>{if(S.upd.busy)return;if(!S.upd.confirm){S.upd.confirm=true;render();return}
 S.upd.confirm=false;S.upd.busy='sync';S.upd.msg='';render();
 try{const r=await Remote.api('sync',{});S.upd.msg=r.status===200?'ok':'';S.upd.err=r.status===200?'':((r.j&&r.j.error)||'Sync failed.');if(r.status===200)updWatch(S.upd.v,Date.now())}catch(e){S.upd.err='Could not reach the server.'}
 S.upd.busy='';render()};
/* Setelah sync: pantau /version.json milik situs ini sampai deploy baru aktif, lalu segarkan cache halaman dan muat ulang.
   Data di browser (nama petugas, alias, mode browser) tidak disentuh. Status disimpan di sessionStorage supaya pantauan lanjut kalau halaman dimuat ulang manual. */
const UPDKEY='ticketops-upd',UPDMAX=10*60000,UPDINT=5000;
function updStore(v){try{if(v)sessionStorage.setItem(UPDKEY,JSON.stringify(v));else sessionStorage.removeItem(UPDKEY)}catch(e){}}
function updWatch(want,at){Object.assign(S.upd,{synced:true,ready:false,want,since:at,err:''});updStore({want,at});clearTimeout(S.upd.timer);S.upd.timer=setTimeout(updTick,UPDINT)}
/* true kalau muat ulang sekarang bisa menghilangkan isian yang belum disimpan */
function updHold(){const a=document.activeElement,typing=a&&(a.tagName==='TEXTAREA'||(a.tagName==='INPUT'&&!/^(checkbox|radio|file|button)$/.test(a.type)))&&a.value;
 const M=S.master,yc=M.fb&&DB.kpi[M.fbYear],fbDirty=!!yc&&JSON.stringify(M.fb)!==JSON.stringify(yc.formula);
 return !!(typing||S.tiket.mode==='add'||S.tiket.mode==='edit'||S.pen.draft||fbDirty||S.imp.hdr||Remote.busy||Remote.hasPending())}
async function updLive(){
 const g=async u=>{const r=await fetch(u,{cache:'reload',credentials:'same-origin'});return r.ok?r.text():''};
 const ok=v=>vcmp(v,S.upd.want)>=0;
 if(!ok(JSON.parse(await g('/version.json')||'{}').version))return false;
 /* cache:'reload' mengambil halaman dari server dan menimpa salinan lama di cache browser */
 const m=/const APP_VERSION='([^']+)'/.exec(await g(location.pathname));return !!m&&ok(m[1])}
async function updTick(){
 const u=S.upd;if(!u.synced)return;
 if(!u.ready){let live=false;try{live=await updLive()}catch(e){}
  if(live)u.ready=true;
  else if(Date.now()-u.since>UPDMAX){u.synced=false;u.err='The new version is not live after 10 minutes. Check Deployments in Vercel, then reload this page.';updStore(null);if(S.page==='master')softRender();return}}
 if(u.ready){
  if(!updHold()){location.reload();return}
  if(!u.told){u.told=true;toast('The new version is ready. The page reloads once your open form is saved or closed.','',8000);if(S.page==='master')softRender()}}
 u.timer=setTimeout(updTick,u.ready?2000:UPDINT)}
ACT.updreload=()=>location.reload();
/* dipanggil saat boot: beri tahu kalau update sudah terpasang, atau lanjutkan pantauan */
function updResume(){let p=null;try{p=JSON.parse(sessionStorage.getItem(UPDKEY)||'null')}catch(e){}
 if(!p||!p.want)return;
 if(vcmp(APP_VERSION,p.want)>=0){updStore(null);toast('App updated to '+APP_VERSION+'.','',6000)}
 else if(Date.now()-p.at<UPDMAX)updWatch(p.want,p.at);else updStore(null)}
/* catatan versi di antara yang terpasang dan yang terbaru; notes hanya cadangan kalau repo asli belum punya releases */
function updNotes(u){
 const ul=L=>`<ul style="margin:4px 0 0 18px;padding:0">${L.map(n=>'<li>'+esc(n)+'</li>').join('')}</ul>`,rs=u.rels||[];
 const L=rs.filter(r=>r.notes.length&&vcmp(r.version,APP_VERSION)>0&&vcmp(r.version,u.v)<=0);
 const h=L.length?L.map(r=>`<div style="margin-top:10px"><b>${esc(r.version)}</b>${ul(r.notes)}</div>`).join(''):!rs.length&&u.notes&&u.notes.length?ul(u.notes):'';
 return h&&`<div tabindex="0" role="region" aria-label="Update notes" style="font-size:13px;max-height:320px;overflow-y:auto">${h}</div>`}
function verCard(){
 const u=S.upd,adm=Remote.on&&Remote.role==='admin';
 let st='',bt='';
 if(!Remote.on)st='<p class="sub">Updates can only be checked when connected to the server.</p>';
 else if(u.busy==='cek')st='<p class="sub">Checking for updates...</p>';
 else if(u.busy==='sync')st='<p class="sub">Syncing from the main app...</p>';
 else if(u.synced)st=u.ready?'<div class="okm">The new version is ready. The page reloads once your open form is saved or closed.</div>':'<div class="okm">Synced. The new version is being built, usually 1 to 2 minutes. Keep this page open and it reloads by itself.</div>';
 else if(u.err&&!u.v)st=`<div class="err">${esc(u.err)}</div>`;
 else if(u.v&&vcmp(u.v,APP_VERSION)>0)st=`<p class="sub" style="color:var(--ink)"><span class="tag warn">Update available</span> <b>${esc(u.v)}</b></p>${updNotes(u)}`;
 else if(u.v)st=`<p class="sub"><span class="tag ok">Up to date</span> Latest is ${esc(u.v)}.</p>`;
 else st='<p class="sub">Not checked yet.</p>';
 if(u.err&&u.v&&!u.synced)st+=`<div class="err" style="margin-top:8px">${esc(u.err)}</div>`;
 if(Remote.on&&adm){
  if(u.synced)bt=u.ready?'<button class="btn" data-a="updreload">Reload now</button>':'';
  else bt=`<button class="btn" data-a="updcheck"${u.busy?' disabled':''}>Check for updates</button>`;
  if(updAvail()&&!u.synced){
   if(u.isUp)bt+='';
   else if(u.canSync)bt+=` <button class="btn${u.confirm?' pri':''}" data-a="updsync"${u.busy?' disabled':''}>${u.confirm?'Click again to sync now':'Sync from the main app'}</button>`;
   else bt+=u.repo?` <a class="btn" href="https://github.com/${esc(u.repo)}" target="_blank" rel="noopener">Open repo on GitHub</a>`:'';
  }
  if(updAvail()&&!u.synced&&!u.canSync&&!u.isUp)st+=`<p class="sub" style="font-size:12px;margin-top:8px">${u.hasToken?'Repo name is unknown. Set SYNC_REPO (owner/repo) in Vercel.':'To sync from here, set GITHUB_TOKEN in Vercel (see README). Otherwise open your fork and choose Sync fork > Update branch.'}</p>`;
  if(u.isUp)st+='<p class="sub" style="font-size:12px;margin-top:8px">This is the main app, so there is nothing to sync.</p>';
 }
 return `<div class="card vc"><div class="vl"><h2>App version</h2><p class="sub">Installed: <b>${esc(APP_VERSION)}</b></p></div><div class="vr">${st}${bt?`<div class="bar" style="margin-top:10px">${bt}</div>`:''}</div></div>`}
function impLogCard(){
 const L=DB.impLog||[];const fm=ts=>{const d=new Date(ts);return isNaN(d)?ts:pad(d.getDate())+' '+DMON[d.getMonth()]+' '+d.getFullYear()+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
 const M=S.master,PP=10,pages=Math.max(1,Math.ceil(L.length/PP));if(!(M.lpage>=1))M.lpage=1;if(M.lpage>pages)M.lpage=pages;
 const rows=L.slice((M.lpage-1)*PP,M.lpage*PP).map(e=>`<details class="il"><summary><span class="ilt">${esc(fm(e.ts))}</span><span class="ilf" title="${esc(e.file)}">${esc(e.file)}</span><span class="ils"><span class="tag ok">${e.added} added</span> <span class="tag">${e.updated} updated</span> <span class="tag">${e.skipped} skipped</span>${e.failed?` <span class="tag warn">${e.failed} failed</span>`:''}</span></summary>
<div class="ild"><p>${e.update?'New tickets added, existing tickets updated in: '+(e.cols&&e.cols.length?esc(e.cols.join(', ')):'–'):'New tickets only, existing tickets skipped'}.</p>
${e.colCount&&Object.keys(e.colCount).length?`<p><b>Tickets changed per column:</b> ${Object.keys(e.colCount).map(k=>esc(IMPLB[k]||k)+' '+e.colCount[k]).join(', ')}.</p>`:''}
${(e.newBps&&e.newBps.length)||(e.newPeople&&e.newPeople.length)?`<p><b>Created from this file:</b> ${e.newBps&&e.newBps.length?'business process '+e.newBps.map(esc).join(', '):''}${e.newBps&&e.newBps.length&&e.newPeople&&e.newPeople.length?'; ':''}${e.newPeople&&e.newPeople.length?'people '+e.newPeople.map(esc).join(', '):''}. Mark them as external in People if they belong to another unit.</p>`:''}
${e.errors&&e.errors.length?`<p style="margin-bottom:2px"><b>Errors (${e.errors.length}${e.errors.length>=100?'+':''}):</b></p><div class="err" style="margin:0 0 8px">${e.errors.slice(0,30).map(esc).join('<br>')}${e.errors.length>30?`<br>And ${e.errors.length-30} more.`:''}</div>`:''}
${e.warns&&e.warns.length?`<p style="margin-bottom:2px"><b>To complete (${e.warns.length}):</b></p><div class="okm" style="margin:0">${e.warns.slice(0,20).map(esc).join('<br>')}${e.warns.length>20?`<br>And ${e.warns.length-20} more.`:''}</div>`:''}</div></details>`).join('');
 return `<div class="card"><h2>Import log</h2><p class="sub">The last 50 imports. Select one to see what changed.</p>${rows||'<p class="sub">No imports yet.</p>'}${L.length>PP?pager(L.length,M.lpage,PP,'master.lpage',1):''}</div>`}
const chipDel=(n,c,a,i)=>`<span class="chp" style="--bg:${c[0]};--fg:${c[1]}"><span class="ct">${esc(n)}</span><button type="button" aria-label="Remove ${esc(n)}" data-a="${a}" data-i2="${i}" data-bp="${esc(n)}">×</button></span>`;
/* Pilihan yang daftarnya pendek. Desktop: kotak ketik dengan saran. HP dan tablet: tombol seperti dropdown supaya keyboard tidak muncul */
const pickInp=(k,i,label,ph)=>innerWidth<=1320?`<button type="button" class="mpk" id="mpk" data-a="mpick" data-k="${k}" data-i2="${i}" aria-haspopup="listbox">${ph}</button>`:`<input class="chin" data-sg="${k}" data-i2="${i}" aria-label="${label}" autocomplete="off" placeholder="${ph}">`;
const chipsBox=(L,inp)=>`<div class="chx">${L?`<div class="chl">${L}</div>`:''}${inp}</div>`;
function chipsHtml(i){return chipsBox((DB.people[i].teams||[]).map(n=>chipDel(n,bpColor(n),'chipdel',i)).join(''),pickInp('team',i,'Add a business process','Add a business process'))}
function tColor(n){const k=DB.types.findIndex(t=>t.name===n);return BDGP[(k<0?0:k)%BDGP.length]}
function tchipsHtml(i){return chipsBox(DB.types[i].parents.map(n=>chipDel(n,tColor(n),'parchip',i)).join(''),pickInp('ptype',i,'Add an allowed parent type','Add a parent type'))}
/* gambar ulang panel dan daftarnya, lalu kembali ke kotak saran */
function chipsRefresh(i,focus){render();if(focus){const n=document.querySelector('.edp .chin');if(n){n.focus();sgOpen(n)}}}
const tchipsRefresh=chipsRefresh;
function parSet(i,L,focus){const t=DB.types[i];t.parents=L;if(!L.length)t.req=false;reindex();saveMeta();tchipsRefresh(i,focus);toast('Parent rule updated.')}
function parAdd(i,name){const t=DB.types[i];if(!t||!DB.types.some(x=>x.name===name))return;if(t.parents.includes(name)){tchipsRefresh(i,true);return}parSet(i,t.parents.concat(name),true)}
ACT.parchip=a=>{const i=+a.dataset.i2,t=DB.types[i];if(!t)return;parSet(i,t.parents.filter(n=>n!==a.dataset.bp),false)};
function teamAdd(i,name){const p=DB.people[i];if(!p||!DB.bps.some(b=>b.name===name))return;p.teams=p.teams||[];if(p.teams.includes(name)){chipsRefresh(i,true);return}p.teams.push(name);saveMeta();chipsRefresh(i,true);toast('Business processes updated.')}
ACT.chipdel=a=>{const i=+a.dataset.i2,p=DB.people[i];if(!p)return;p.teams=(p.teams||[]).filter(n=>n!==a.dataset.bp);saveMeta();chipsRefresh(i,false);toast('Business processes updated.')};
/* Daftar pilihan ganda untuk HP: tetap terbuka saat memilih, tap di luar daftar untuk menutup */
function mpOpen(btn,top){
 ddClose();const team=btn.dataset.k==='team',i=+btn.dataset.i2,o=team?DB.people[i]:DB.types[i];if(!o)return;
 const L=(team?DB.bps:DB.types.filter(t=>t!==o)).map(x=>x.name),have=(team?o.teams:o.parents)||[],col=team?bpColor:tColor;
 if(!L.length){toast(team?'No business processes yet.':'No other ticket types yet.');return}
 const el=document.createElement('div');el.className='dd mp';el.setAttribute('role','listbox');el.setAttribute('aria-multiselectable','true');el.setAttribute('aria-label',btn.textContent);
 el.innerHTML=L.map(n=>{const on=have.includes(n);return `<div role="option" aria-selected="${on}"${on?' class="on"':''} data-n="${esc(n)}"><i class="dot" style="background:${col(n)[0]}"></i>${esc(n)}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>`}).join('');
 document.body.appendChild(el);
 const r=btn.getBoundingClientRect(),bar=document.querySelector('aside.pnl .pnh'),end=bar?bar.getBoundingClientRect().top:innerHeight,below=end-r.bottom-12,above=r.top-12,h=Math.min(340,el.scrollHeight+2);
 el.style.left=r.left+'px';el.style.width=r.width+'px';
 if(below<h&&above>below){el.style.maxHeight=Math.min(340,above)+'px';el.style.bottom=(innerHeight-r.top+6)+'px'}else{el.style.maxHeight=Math.min(340,below)+'px';el.style.top=(r.bottom+6)+'px'}
 el.scrollTop=top||0;btn.setAttribute('aria-expanded','true');DD={el,sel:btn};
 el.addEventListener('click',e=>{const d=e.target.closest('[data-n]');if(!d)return;
  const n=d.dataset.n,st=el.scrollTop,y=btn.getBoundingClientRect().top,L2=have.includes(n)?have.filter(x=>x!==n):have.concat(n);
  if(team){o.teams=L2;saveMeta();render()}else parSet(i,L2,false);
  const t=$('.toast');if(t)t.remove(); // tanda centang sudah cukup, toast di atas layar menutupi daftar
  // panel digambar ulang: tombol dikembalikan ke tempat semula supaya daftarnya tidak melompat saat memilih beberapa
  const b=document.getElementById('mpk'),a=b&&b.closest('aside');if(!b)return;a.scrollTop+=b.getBoundingClientRect().top-y;mpOpen(b,st);DD.hold=performance.now()+300})}
ACT.mpick=btn=>{if(DD&&DD.sel===btn)ddClose();else mpOpen(btn)};
const HARI=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function holYears(){const cy=+today().slice(0,4);return [cy+1,cy,cy-1]}
function holCard(){
 const M=S.master,ys=holYears();if(!ys.includes(+M.hy))M.hy=ys[1];const y=+M.hy;
 const L=((DB.hol&&DB.hol[y])||[]).slice().sort((a,b)=>a.d<b.d?-1:1);
 const rows=L.map(h=>`<tr><td>${esc(dshowE(h.d))}</td><td class="mut">${HARI[dow(h.d)]}</td><td>${esc(h.n)}</td><td><button class="lnk" data-a="holdel" data-d="${esc(h.d)}" aria-label="Delete ${esc(h.n)}">Delete</button></td></tr>`).join('');
 return `<div class="card"><div class="edh"><h2>Holidays</h2><select aria-label="Holiday year" data-c="holyear" style="width:110px">${opts(ys,y)}</select></div>
<p class="sub">Not counted as working days, and marked in Workload. Weekends are already excluded.</p>
<div class="sc hsc" tabindex="0" role="region" aria-label="Holidays in ${y}"><h3 hidden>Holidays</h3><table class="mt hlt"><colgroup><col style="width:70px"><col style="width:50px"><col><col style="width:62px"></colgroup>${rows||'<tr><td colspan="4" class="mut">No holidays in '+y+' yet.</td></tr>'}</table></div>
<div class="bar adb"><input id="hol_d" type="date" aria-label="Holiday date" min="${y}-01-01" max="${y}-12-31"><input id="hol_n" aria-label="Holiday name" placeholder="Name"><button class="btn pri" data-a="holadd">Add</button></div></div>`}
/* ============ Status eksternal per periode (lihat extAt di 02-logic) ============ */
const extSt=on=>on?'External':'Internal';
function extPeriods(o){const h=o.exh||[];if(!h.length)return o.ext?'External from the start':'Internal';
 return [extSt(!h[0].on)+' until '+dshowE(addDays(h[0].from,-1),1)].concat(h.map((x,i)=>extSt(x.on)+' from '+dshowE(x.from,1)+(h[i+1]?' until '+dshowE(addDays(h[i+1].from,-1),1):''))).join('\n')}
function extDateIn(o,c,i){const h=o.exh||[];if(!h.length&&!o.ext)return '';const v=h.length?h[h.length-1].from:'';
 return `<input type="date" class="exd" aria-label="${esc(h.length?extSt(h[h.length-1].on):'External')} from" title="${esc(extPeriods(o))}" value="${v}" data-c="${c}" data-i2="${i}">`}
function extFix(o,base){if(o.exh&&o.exh.length){if(extAt(o))o.ext=true;else delete o.ext}else{delete o.exh;if(base)o.ext=true;else delete o.ext}}
function logExt(kind,id,field,from,to,reason){const h={ts:new Date().toISOString()+'#'+(HIST_SEQ++)+'-'+Math.random().toString(36).slice(2,6),id,field,from:from||'',to:to||'',reason:reason||'',sys:false,kind};DB.history.unshift(h);Store.put('history',h)}
const extName=(o,k)=>(k==='p'?'Person ':'Business process ')+(k==='p'?nm(o.name):o.name);
function extToggle(o,k,on){const d=today(),h=o.exh?o.exh.slice():[],base=h.length?!h[0].on:!!o.ext,was=extAt(o);
 while(h.length&&h[h.length-1].from>=d)h.pop();
 if((h.length?h[h.length-1].on:base)!==on)h.push({on,from:d});
 o.exh=h;extFix(o,base);saveMeta();
 if(was!==extAt(o))logExt(k,o.name,'External',extSt(was),extSt(extAt(o)),'From '+dshowE(d,1));
 flash(extName(o,k)+(on?' is external from '+dshowE(d,1)+'. Change the date in the panel if needed.':' is internal again from '+dshowE(d,1)+'.'))}
function extDateSet(o,k,v){const h=(o.exh||[]).slice();let old='';
 if(!v){if(!h.length){render();return}
  if(h.length>1){flash('','Only the first change can apply from the start.');return}
  old=h[0].from;const x=h.shift();o.exh=h;extFix(o,x.on)}
 else{if(!isDate(v)){flash('','Invalid date.');return}
  if(!h.length){if(!o.ext){render();return}o.exh=[{on:true,from:v}];extFix(o,false)}
  else{const prev=h[h.length-2];if(prev&&v<=prev.from){flash('','The date must be after the previous change ('+dshowE(prev.from,1)+').');return}
   old=h[h.length-1].from;h[h.length-1]={on:h[h.length-1].on,from:v};o.exh=h;extFix(o,!h[0].on)}}
 saveMeta();logExt(k,o.name,'External date',old,v,'');
 flash(extName(o,k)+': '+extPeriods(o).split('\n').pop()+'.')}
/* ============ Daftar ringkas + panel edit (orang, business process, tipe tiket) ============
   Baris hanya teks. Klik baris membuka panel; semua isian di panel langsung tersimpan lewat handler yang sama. */
const ED={p:()=>DB.people,b:()=>DB.bps,t:()=>DB.types};
ACT.edopen=a=>{S.master.ed={k:a.dataset.k,i:+a.dataset.i2};render()};
ACT.edclose=()=>{S.master.ed=null;render()};
const edSel=(k,i)=>{const e=S.master.ed;return e&&e.k===k&&e.i===i?' sel':''};
const chipT=(n,c)=>`<span class="chp ro" style="--bg:${c[0]};--fg:${c[1]}"><span class="ct">${esc(n)}</span></span>`;
const chipRow=(L,col,none,m=2)=>L.length?`<span class="cr1" title="${esc(L.join(', '))}">${L.slice(0,m).map(n=>chipT(n,col(n))).join('')}${L.length>m?`<b>+${L.length-m}</b>`:''}</span>`:`<span class="no">${none}</span>`;
/* badge ex yang sama dengan Issues, sebaris dengan nama. Perubahan yang masih akan datang memakai garis tepi dan tanggal, supaya tidak terbaca sudah external */
function extBadge(o){if(extAt(o))return exMark(extPeriods(o));const nx=(o.exh||[]).find(x=>x.on&&x.from>today());
 return nx?`<span class="exn" title="${esc(extPeriods(o))}">ex from ${dshowE(nx.from,nx.from.slice(0,4)!==today().slice(0,4))}</span>`:''}
const nmCell=(n,code,o)=>`<div class="exw"><b class="ext" title="${esc(n)}">${esc(n)}</b>${code?`<small>${esc(code)}</small>`:''}${extBadge(o)}</div>`;
const edBtn=(k,i,l)=>`<button class="ib2 pb" data-a="edopen" data-k="${k}" data-i2="${i}" aria-label="Edit ${esc(l)}" title="Edit">${PEN}</button>`;
const edTr=(k,i)=>`<tr class="clk${edSel(k,i)}" data-a="edopen" data-k="${k}" data-i2="${i}">`;
function extField(o,k,i){const h=o.exh||[],last=h.length?h[h.length-1].on:!!o.ext,has=h.length||o.ext;
 return `<h3>External</h3><label class="chk"><input type="checkbox" data-c="${k==='p'?'pext':'bpext'}" data-i2="${i}"${extAt(o)?' checked':''}>${k==='p'?'Belongs to another unit':'Owned by another unit'}</label>
<p class="hlp">${k==='p'?'Leaves this person out of Workload, Performance, and the People report. Their tickets stay visible.':'Leaves its tickets out of your business process results.'}</p>
${has?`<label class="f">${extSt(last)} from${extDateIn(o,k==='p'?'pextd':'bpextd',i)}</label><p class="hlp">Leave the date empty if this was always the case.</p>${more('ext','Example','<p>External from 1 Mar: tickets completed in February still count, tickets completed from 1 March on do not. Open tickets follow the status today.</p>')}`:''}`}
function edPanel(){const e=S.master.ed,o=e&&ED[e.k]()[e.i];if(!o){S.master.ed=null;return ''}const i=e.i;
 const wrap=(t,b,del)=>`<aside class="card pnl edp"><div class="pnh"><button class="btn" data-a="edclose">‹ Back</button></div><div class="edh"><h2>${esc(t)}</h2><button class="ib2" data-a="edclose" aria-label="Close" title="Close"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><p class="hlp">Changes are saved right away.</p>${b}<div class="edf">${del}</div></aside>`;
 if(e.k==='b'){const n=bpCount(o.name);return wrap(o.name,`<label class="f">Name<input value="${esc(o.name)}" data-c="bpname" data-i2="${i}"></label><p class="hlp">Renaming also updates its ${nTk(n)}.</p>${extField(o,'b',i)}`,
  `${n?'':`<button class="lnk" data-a="bpdel" data-i2="${i}">Delete</button>`}${n?`<span class="hlp">In use by ${nTk(n)}, so it cannot be deleted.</span>`:''}`)}
 if(e.k==='p'){const n=DB.tickets.filter(t=>t.pic===o.name).length;
  return wrap(nm(o.name),`<div class="r2"><label class="f">Code<input value="${esc(o.name)}" data-c="pname" data-i2="${i}"></label><label class="f">Capacity<input type="number" min="1" value="${o.cap}" data-c="pcap" data-i2="${i}"></label></div><p class="hlp">Capacity is the number of tickets per day that counts as 100% in Workload. Changing the level sets it to that level\'s default.</p>
<label class="f">Name<input value="${esc(REF[o.name]||'')}" placeholder="No name yet" data-c="pnm" data-i2="${i}"></label><label class="f">Alias<input value="${esc((ALIAS[o.name]||[]).join('; '))}" placeholder="No alias" data-c="palias" data-i2="${i}"></label><p class="hlp">Name and alias stay in this browser. An alias is another name used for this person in import files, separated by ; if there are several.</p>
<label class="f">Level<select data-c="plevel" data-i2="${i}">${opts(LEVELS,o.level)}</select></label><p class="hlp">${{Staff:'IKU result comes from their own tickets.',Specialist:'IKU result comes from the Work Packages and Hotfixes their tickets belong to.','Lead Specialist':'IKU result is shown for information and not counted in the unit.',Manager:'IKU result is the same as the unit result.'}[o.level]||''}</p>
<h3>Business processes</h3>${chipsHtml(i)}<p class="hlp">Only used to filter Workload.</p>${extField(o,'p',i)}`,
  `${n?'':`<button class="lnk" data-a="pdel" data-i2="${i}">Delete</button>`}${n?`<span class="hlp">Holds ${nTk(n)}, so this person cannot be deleted.</span>`:''}`)}
 const n=DB.tickets.filter(t=>t.type===o.name).length;
 return wrap(o.name,`<h3>Allowed parents</h3>${tchipsHtml(i)}<p class="hlp">A ticket of this type can only be placed under these types.</p>
<label class="chk"><input type="checkbox" data-c="treq" data-i2="${i}"${o.req?' checked':''}${o.parents.length?'':' disabled'}>Parent required</label><p class="hlp">A ticket cannot be saved without a parent.</p>
<label class="chk"><input type="checkbox" data-c="tdash" data-i2="${i}"${o.dash?' checked':''}>Count on Dashboard</label><p class="hlp">Includes this type in the Dashboard numbers.</p>
<label class="f">IKU scoring<select data-c="tkpi" data-i2="${i}">${opts([{v:'',l:KPIL['']},{v:'wp',l:KPIL.wp},{v:'ticket',l:KPIL.ticket}],o.kpi)}</select></label><p class="hlp">${{wp:'Scored with the stages marked in Assignment.',ticket:'100% when completed by the end date, otherwise 0%.'}[o.kpi]||'Has no score of its own. It belongs to the ticket above it.'}</p>
<h3>PIC when importing</h3><div class="r2"><label class="f">File column<input data-c="tpic" data-i2="${i}" value="${esc(o.pic||'')}" placeholder="None"></label><label class="f">If empty, use<input data-c="tpica" data-i2="${i}" value="${esc(o.picAlt||'')}" placeholder="None"></label></div><p class="hlp">Write the column names exactly as in the file. Used when Import takes the PIC by ticket type.</p>`,
 `${n?'':`<button class="lnk" data-a="tdel" data-i2="${i}">Delete</button>`}${n?`<span class="hlp">In use by ${nTk(n)}, so it cannot be deleted.</span>`:''}`)}
const KPIL={'':'No own score',wp:'By stages',ticket:'On time or late'};
/* halaman daftar */
const mpg=(k,n,per)=>{const M=S.master,P=Math.max(1,Math.ceil(n/per));if(!(M[k]>=1))M[k]=1;if(M[k]>P)M[k]=P;return M[k]};
function peopleCard(){const pg=mpg('ppage',DB.people.length,10);
 const rows=slice(DB.people.map((p,i)=>({p,i})),pg,10).map(({p,i})=>`${edTr('p',i)}<td>${nmCell(nm(p.name),nm(p.name)!==p.name?p.name:'',p)}</td><td>${esc(p.level)}</td><td data-l="Capacity ">${p.cap}</td><td>${chipRow(p.teams||[],bpColor,'–',innerWidth<=1320?1:2)}</td><td>${edBtn('p',i,nm(p.name))}</td></tr>`).join('');
 return `<div class="card"><h2>People</h2><p class="sub">Select a person to edit their level, capacity, or external status.</p><table class="mt lst lp"><tr><th>Name</th><th>Level</th><th>Capacity</th><th>Business processes</th><th></th></tr>${rows||'<tr><td colspan="5" class="mut">No people yet.</td></tr>'}</table>${DB.people.length>10?pager(DB.people.length,pg,10,'master.ppage',1):''}
<div class="bar adb"><input id="new_pn" placeholder="New person" aria-label="Name of the new person"><select id="new_pl" aria-label="Level of the new person">${opts(LEVELS,'Staff')}</select><button class="btn pri" data-a="padd">Add</button></div></div>`}
function bpCard(){const pg=mpg('bpage',DB.bps.length,10);
 const rows=slice(DB.bps.map((b,i)=>({b,i})),pg,10).map(({b,i})=>`${edTr('b',i)}<td>${nmCell(b.name,'',b)}</td><td data-l="Tickets ">${bpCount(b.name)}</td><td>${edBtn('b',i,b.name)}</td></tr>`).join('');
 return `<div class="card"><h2>Business processes</h2><p class="sub">Select one to rename it or mark it as external.</p><table class="mt lst lb"><tr><th>Name</th><th>Tickets</th><th></th></tr>${rows||'<tr><td colspan="3" class="mut">No business processes yet.</td></tr>'}</table>${DB.bps.length>10?pager(DB.bps.length,pg,10,'master.bpage',1):''}
<div class="bar adb"><input id="new_bp" placeholder="New business process" aria-label="Name of the new business process"><button class="btn pri" data-a="bpadd">Add</button></div></div>`}
function typeCard(){const yn=v=>v?'<span class="ck1" role="img" aria-label="Yes">✓</span>':'<span class="no">–</span>';
 const rows=DB.types.map((t,i)=>`${edTr('t',i)}<td><b>${esc(t.name)}</b></td><td>${chipRow(t.parents,tColor,'–')}</td><td data-l="Parent required ">${yn(t.req)}</td><td data-l="On Dashboard ">${yn(t.dash)}</td><td>${KPIL[t.kpi]||KPIL['']}</td><td data-l="PIC from ">${t.pic?esc(t.pic)+(t.picAlt?`<small>or ${esc(t.picAlt)}</small>`:''):'<span class="no">–</span>'}</td><td>${edBtn('t',i,t.name)}</td></tr>`).join('');
 return `<div class="card"><h2>Ticket types</h2><p class="sub">Keep these the same as in the main app. Select a type to edit it.</p><table class="mt lst lty"><tr><th>Type</th><th>Allowed parents</th><th>Parent required</th><th>On Dashboard</th><th>IKU scoring</th><th>PIC column in file</th><th></th></tr>${rows}</table>
<div class="bar adb"><input id="new_tn" placeholder="New ticket type" aria-label="Name of the new ticket type"><button class="btn pri" data-a="tadd">Add</button></div></div>`}
function refCard(){const M=S.master;
 return `<div class="card"><h2>Names</h2><p class="sub">Real names stay in this browser only. Tickets and backups use codes such as P01, so load this file again in a new browser.</p>
<p class="sub"><b>${DB.people.filter(p=>REF[p.name]).length} of ${DB.people.length}</b> people have a name here.</p>
${fileBtn('ref_file','reffile','.csv,.txt,text/csv','Load names (CSV)')}
${M.refmsg?`<p class="sub" style="margin-top:8px">${esc(M.refmsg)}</p>`:''}<div class="bar" style="margin-top:12px"><button class="btn" data-a="refdl">Download names</button></div>
${more('ref','What the file contains','<p>Columns: code and name. Alias, level, and capacity are optional.</p><p>The file holds real names. Keep it somewhere safe.</p>')}</div>`}
function ruleCard(){const R=DB.rules;
 return `<div class="card"><h2>Monitoring</h2><label class="chk" style="margin-top:10px">Due Soon starts<input type="number" min="0" value="${R.soon}" data-c="rsoon" aria-label="Due Soon, working days before the end date" style="width:64px">working days before the end date</label>
<label class="chk" style="margin-top:12px"><input type="checkbox" data-c="rweek"${R.weekend?' checked':''}>Count weekends as working days</label>
<label class="chk" style="margin-top:12px"><input type="checkbox" data-c="rloose"${R.loose?' checked':''}>Import incomplete tickets</label><p class="hlp">Accepts new tickets with a missing start date, end date, BP, or PIC. Without an end date, a ticket is left out of the on-time rate.</p>
<hr class="dv"><h3>Ticket links</h3><p class="sub">Turns ticket numbers in Issues into links to the main app. On other pages, ticket numbers open Issues. Leave empty for no links to the main app.</p><input aria-label="Link pattern" data-c="rlink" value="${esc(R.link||'')}" placeholder="https://app.example/browse/{nomor_tiket}" style="width:100%"><p class="hlp">Use {nomor_tiket} where the ticket number goes.</p></div>`}
function sysCard(){return `<div class="card"><h2>Test date</h2><p class="sub">The app acts as if today is this date. Leave empty to use the real date.</p><div class="bar"><input id="now_in" type="date" aria-label="Test date" value="${DB.now}" style="width:160px"><button class="btn" data-a="nowset">Apply</button></div>
<hr class="dv"><h3>Sample data</h3>${Remote.on?'<p class="sub">Not available here, so your real data cannot be replaced.</p>':'<p class="sub">Replaces all data with sample tickets and sets the test date to 15 Jun 2027.</p><div class="bar"><button class="btn" data-a="seed" data-n="12">Small, about 200 tickets</button><button class="btn" data-a="seed" data-n="215">Large, 3,200 tickets</button></div>'}</div>`}
function bkCard(){const M=S.master;
 return `<div class="card"><h2>Backup and restore</h2><p class="sub">${Remote.on?'Data is stored on the server.':'Data is stored in this browser only, so back it up regularly.'} Backups contain codes, not names.${Store.ok||Remote.on?'':' <b>This view cannot use browser storage.</b>'}</p>
<div class="bar"><button class="btn pri" data-a="bkdl">Download backup</button><button class="btn" data-a="bkcopy">Copy to clipboard</button></div>${autoBkHtml()}
<hr class="dv"><h3>Restore</h3><p class="sub">Replaces all current data with the backup.</p>
${fileBtn('bk_file','bkfile','.json,application/json','Restore from a file')}
${more('bk','Paste a backup instead',`<textarea id="bk_text" aria-label="Backup text" placeholder="Paste the backup text here">${esc(M.bk)}</textarea><div class="bar" style="margin-top:8px"><button class="btn" data-a="bkrestore">Restore</button></div>`)}${M.bkmsg?`<p class="sub" style="margin-top:8px">${esc(M.bkmsg)}</p>`:''}</div>`}
function delCard(){const M=S.master,D=DB.defs;
 return `<div class="card"><h2>Delete data</h2><p class="sub">Deletes only what you tick. This cannot be undone, so download a backup first.</p>${delTree()}
<div class="bar" style="margin-top:12px"><button class="btn${M.confirm==='del'?' pri':''}" data-a="delrun">${M.confirm==='del'?'Click again to delete':'Delete selected'}</button></div>
<hr class="dv"><h3>Start over</h3><p class="sub">Deletes all data and resets every setting, like a new app.</p><div class="bar"><button class="btn${M.confirm==='wipe'?' pri':''}" data-a="wipe">${M.confirm==='wipe'?'Click again to reset everything':'Reset everything'}</button></div>
${more('def','Ticket types and holidays after a reset',`<p>${D?'Uses the ones you saved on '+esc(dshowE(String(D.at||'').slice(0,10),1))+': '+(D.types||[]).length+' ticket types and '+defHolN(D.hol)+' holidays.':'Uses the ones built into the app: '+DEFAULT_TYPES.length+' ticket types and '+defHolN(DEFAULT_HOL)+' holidays.'}</p><div class="bar"><button class="btn" data-a="defsave">Use the current ones</button>${D?'<button class="btn" data-a="defclear">Use the built-in ones</button>':''}</div>`)}</div>`}
function masterUmum(){const t=S.master.tab,h=(sub,b)=>`<div class="mst"><h1>Settings</h1><p class="sub">${sub}</p>${masterTabs()}${b}${edPanel()}</div>`;
 if(t==='tik')return h('Ticket rules, holidays, and links. Changes are saved right away.',`${typeCard()}<div class="mg2">${holCard()}${ruleCard()}</div>`);
 if(t==='data')return h('Backup, import history, app version, and clean-up.',`<div class="mg2"><div class="gcol">${bkCard()}${verCard()}</div><div class="gcol">${impLogCard()}${delCard()}${sysCard()}</div></div>`);
 return h('People and business processes used across the app. Changes are saved right away.',`<div class="mgp"><div class="gcol">${peopleCard()}${refCard()}</div><div class="gcol">${bpCard()}</div></div>`);
}
const flash=(ok,err)=>{S.master.ok=ok||'';S.master.err=err||'';render()};
async function renameAll(field,from,to){const ch=[];for(const t of DB.tickets)if(t[field]===from){t[field]=to;ch.push(t)}reindex();await Store.many('tickets',ch)}
CHG.bpext=a=>{const b=DB.bps[+a.dataset.i2];if(!b)return;extToggle(b,'b',a.checked)};
CHG.bpextd=a=>{const b=DB.bps[+a.dataset.i2];if(b)extDateSet(b,'b',a.value)};
CHG.bpname=async a=>{const i=+a.dataset.i2,old=DB.bps[i].name,n=a.value.trim();if(!n||DB.bps.some((b,j)=>j!==i&&b.name===n)){flash('','The name is empty or already used.');return}DB.bps[i].name=n;DB.people.forEach(p=>{p.teams=(p.teams||[]).map(x=>x===old?n:x)});await renameAll('bp',old,n);saveMeta();flash('Business process renamed.')};
function delGuard(a,key,label){if(S.master.cdel===key){S.master.cdel='';return true}
 S.master.cdel=key;const old=a.textContent;a.textContent='Sure?';a.classList.add('dng');toast('Click again to confirm for '+label+'.');
 setTimeout(()=>{if(S.master.cdel===key){S.master.cdel='';if(a.isConnected){a.textContent=old;a.classList.remove('dng')}}},5000);return false}
ACT.bpdel=a=>{const i=+a.dataset.i2,n=DB.bps[i].name;const u=DB.tickets.filter(t=>t.bp===n).length;if(u){S.master.cdel='';flash('',n+' is in use by '+nTk(u)+' and cannot be deleted.');return}if(!delGuard(a,'bp:'+n,n))return;DB.people.forEach(p=>{p.teams=(p.teams||[]).filter(x=>x!==n)});DB.bps.splice(i,1);S.master.ed=null;saveMeta();flash('Business process deleted.')};
ACT.bpadd=()=>{const n=val('new_bp');if(!n||DB.bps.some(b=>b.name===n)){flash('','Enter a name that is not used yet.');return}DB.bps.push({name:n});S.master.bpage=1e9;saveMeta();flash('Business process added.')};
CHG.pname=async a=>{const i=+a.dataset.i2,old=DB.people[i].name,n=a.value.trim();if(!n||DB.people.some((p,j)=>j!==i&&p.name===n)){flash('','The code is empty or already used.');return}DB.people[i].name=n;if(REF[old]!=null){REF[n]=REF[old];delete REF[old];saveRef()}if(ALIAS[old]){ALIAS[n]=ALIAS[old];delete ALIAS[old];saveAlias()}await renameAll('pic',old,n);saveMeta();flash('Code changed, including on their tickets.')};
CHG.palias=a=>{const c=DB.people[+a.dataset.i2].name;const L=a.value.split(/[;|]/).map(x=>x.trim()).filter(Boolean);for(const o in ALIAS)if(o!==c&&(ALIAS[o]||[]).some(x=>L.some(y=>y.toLowerCase()===x.toLowerCase()))){flash('','Alias '+L.find(y=>ALIAS[o].some(x=>x.toLowerCase()===y.toLowerCase()))+' is already used by '+o+'.');render();return}if(L.length)ALIAS[c]=L;else delete ALIAS[c];saveAlias();flash('Alias saved in this browser.')};
CHG.pnm=a=>{const c=DB.people[+a.dataset.i2].name,v=a.value.trim();if(v)REF[c]=v;else delete REF[c];saveRef();flash('Name saved in this browser.')};
CHG.pext=a=>{const p=DB.people[+a.dataset.i2];if(!p)return;extToggle(p,'p',a.checked)};
CHG.pextd=a=>{const p=DB.people[+a.dataset.i2];if(p)extDateSet(p,'p',a.value)};
/* ganti level = kapasitas kembali ke bawaan level itu, setelah itu boleh diubah manual */
CHG.plevel=a=>{const p=DB.people[+a.dataset.i2];p.level=a.value;if(p.name!==UNK)p.cap=defCap(p.level);saveMeta();flash('Level updated, capacity set to '+p.cap+'.')};
CHG.pcap=a=>{DB.people[+a.dataset.i2].cap=Math.max(1,+a.value||1);saveMeta();flash('Capacity updated.')};
ACT.pdel=a=>{const i=+a.dataset.i2,n=DB.people[i].name;const u=DB.tickets.filter(t=>t.pic===n).length;if(u){S.master.cdel='';flash('',nm(n)+' still holds '+nTk(u)+'. Move them first.');return}if(!delGuard(a,'p:'+n,n))return;DB.people.splice(i,1);S.master.ed=null;delete REF[n];saveRef();delete ALIAS[n];saveAlias();saveMeta();flash('Person deleted.')};
ACT.padd=()=>{const n=val('new_pn');if(!n||resolvePic(n)){flash('','Enter a name that is not used yet.');return}const c=newCode();DB.people.push({name:c,level:val('new_pl')||'Staff',cap:defCap(val('new_pl')||'Staff'),teams:[]});S.master.ppage=1e9;REF[c]=n;saveRef();saveMeta();flash('Person added.')};
CHG.tpar=a=>{const i=+a.dataset.i2;const L=a.value.split(',').map(s=>s.trim()).filter(Boolean);const bad=L.filter(x=>!DB.types.some(t=>t.name===x));if(bad.length){flash('','Unknown type: '+bad.join(', '));return}DB.types[i].parents=L;if(!L.length)DB.types[i].req=false;reindex();saveMeta();flash('Parent rule updated.')};
CHG.treq=a=>{const t=DB.types[+a.dataset.i2];if(a.checked&&!t.parents.length){flash('','Add an allowed parent first.');return}t.req=a.checked;saveMeta();flash('Parent rule updated.')};
CHG.tpic=a=>{DB.types[+a.dataset.i2].pic=a.value.trim();saveMeta();flash('PIC column updated.')};
CHG.tpica=a=>{DB.types[+a.dataset.i2].picAlt=a.value.trim();saveMeta();flash('PIC column updated.')};
CHG.tdash=a=>{DB.types[+a.dataset.i2].dash=a.checked;saveMeta();flash('Dashboard count updated.')};
CHG.tkpi=a=>{DB.types[+a.dataset.i2].kpi=a.value;reindex();saveMeta();flash('IKU scoring updated.')};
ACT.tdel=a=>{const i=+a.dataset.i2,n=DB.types[i].name;const u=DB.tickets.filter(t=>t.type===n).length;if(u){S.master.cdel='';flash('',n+' is in use by '+nTk(u)+' and cannot be deleted.');return}if(!delGuard(a,'t:'+n,n))return;DB.types.splice(i,1);S.master.ed=null;DB.types.forEach(t=>{t.parents=t.parents.filter(p=>p!==n)});reindex();saveMeta();flash('Ticket type deleted.')};
ACT.tadd=()=>{const n=val('new_tn');if(!n||DB.types.some(t=>t.name===n)){flash('','Enter a name that is not used yet.');return}DB.types.push({name:n,parents:[],req:false,dash:false,kpi:''});reindex();saveMeta();flash('Ticket type added.')};
CHG.rlink=a=>{const v=a.value.trim();if(v&&(!/^https?:\/\//i.test(v)||!v.includes('{nomor_tiket}'))){flash('','The link must start with http:// or https:// and contain {nomor_tiket}.');return}DB.rules.link=v;saveMeta();flash(v?'Ticket links saved.':'Ticket links turned off.')};
CHG.holyear=a=>{S.master.hy=+a.value;render()};
ACT.holadd=()=>{const y=+S.master.hy,d=val('hol_d'),n=(val('hol_n')||'').trim();
 if(!isDate(d)){flash('','Enter a date.');return}
 if(+d.slice(0,4)!==y){flash('','The date must be in '+y+'. Change the year above for other years.');return}
 DB.hol=DB.hol||{};const L=DB.hol[y]=DB.hol[y]||[];
 if(L.some(h=>h.d===d)){flash('',dshowE(d,1)+' is already in the list.');return}
 L.push({d,n:n||'Libur'});L.sort((a,b)=>a.d<b.d?-1:1);holDirty();saveMeta();flash('Holiday added.')};
ACT.holdel=a=>{const y=+S.master.hy,L=(DB.hol&&DB.hol[y])||[];const i=L.findIndex(h=>h.d===a.dataset.d);if(i<0)return;L.splice(i,1);holDirty();saveMeta();flash('Holiday deleted.')};
CHG.rsoon=a=>{DB.rules.soon=Math.max(0,+a.value||0);saveMeta();toast('Saved.')};
CHG.rloose=a=>{DB.rules.loose=a.checked;saveMeta();toast(a.checked?'Incomplete tickets can now be imported.':'Incomplete tickets are no longer imported.')};
CHG.rweek=a=>{DB.rules.weekend=a.checked;saveMeta();toast('Saved.')};
ACT.nowset=()=>{const v=val('now_in');if(v&&!isDate(v)){flash('','Invalid date.');return}DB.now=v;NOW_OVERRIDE=v;saveMeta();flash(v?'Test date set to '+dshowE(v,1)+'.':'Using the real date.')};
function backupText(){return JSON.stringify({v:1,at:new Date().toISOString(),meta:{bps:DB.bps,people:DB.people,types:DB.types,rules:DB.rules,kpi:DB.kpi,now:DB.now,hol:DB.hol||{}},tickets:DB.tickets,history:DB.history})}
ACT.bkdl=async()=>{const ok=await saveFile('cadangan-ticket-ops-'+fmtD(new Date())+'.json',backupText(),'application/json');S.master.bkmsg=ok?'Backup ready ('+nTk(DB.tickets.length)+').':'The browser blocked the download. Use Copy to clipboard.';render()};
ACT.bkcopy=async()=>{const ok=await copyText(backupText());S.master.bkmsg=ok?'Backup copied. Paste it into a text file and save it.':'The browser blocked the clipboard. Use Download backup.';render()};
/* cadangan otomatis harian (mode server, Admin): disimpan di Vercel Blob, dijalankan Vercel Cron */
const ABK={loaded:false,busy:'',err:'',d:null,confirm:''};
async function loadAutoBk(){if(ABK.busy==='load')return;ABK.busy='load';ABK.err='';
 try{const r=await Remote.api('backup');if(r.status===200&&r.j)ABK.d=r.j;else ABK.err=(r.j&&r.j.error)||'Could not load the backups.'}catch(e){ABK.err='Could not reach the server.'}
 ABK.loaded=true;ABK.busy='';if(S.page==='master')render()}
const kb=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const wib=(iso,y)=>{const d=new Date(iso);if(isNaN(d))return '–';const o={timeZone:'Asia/Jakarta',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'};if(y)o.year='numeric';return d.toLocaleString('en-GB',o)};
function autoBkHtml(){
 if(!(Remote.on&&Remote.role==='admin'))return '';
 if(!ABK.loaded&&!ABK.busy)setTimeout(loadAutoBk,0);
 const d=ABK.d,st=d&&d.status;let h='<hr class="dv"><h3>Daily backup</h3><p class="sub">Made by the server every day around 02:00 WIB.</p>';
 if(!d){h+=`<p class="sub">${ABK.err?'<span class="err">'+esc(ABK.err)+'</span>':'Loading...'}</p>`;return h}
 if(!d.blob)h+='<p class="rule">Blob storage is not connected. In Vercel, open Storage, create a private Blob store, connect it to this project, and redeploy.</p>';
 if(!d.cron)h+='<p class="rule">The daily schedule is off. Set CRON_SECRET in the Vercel environment variables.</p>';
 if(st)h+=st.ok?`<p class="sub"><span class="tag ok">Last backup</span> ${esc(wib(st.at,1))} WIB, ${nTk(st.tickets)}${st.by==='manual'?' (manual)':''}.</p>`:`<p class="sub"><span class="tag warn">Last backup failed</span> ${esc(wib(st.at,1))} WIB: ${esc(st.error||'')}${st.lastOk?' Last good backup: '+esc(wib(st.lastOk.at))+'.':''}</p>`;
 else if(d.blob)h+='<p class="sub">No daily backups yet.</p>';
 if(d.items&&d.items.length)h+=`<p class="sub" style="margin-top:6px">Keeps the last ${d.keep} backups, ${d.items.length} so far.</p><table class="mt bkt" style="margin-top:6px"><tr><th>Time (WIB)</th><th>Tickets</th><th>Size</th><th></th></tr>${d.items.map((x,i)=>`<tr><td style="white-space:nowrap">${esc(wib(x.at))}</td><td>${x.tickets==null?'–':x.tickets}</td><td style="white-space:nowrap">${kb(x.size)}</td><td style="white-space:nowrap"><button class="lnk" data-a="abkdl" data-i2="${i}"${ABK.busy?' disabled':''}>Download</button> <button class="lnk${ABK.confirm===x.file?' dng':''}" data-a="abkrs" data-i2="${i}"${ABK.busy?' disabled':''}>${ABK.confirm===x.file?'Click again to restore':'Restore'}</button></td></tr>`).join('')}</table>`;
 if(ABK.err)h+=`<div class="err" style="margin-top:8px">${esc(ABK.err)}</div>`;
 h+=`<div class="bar" style="margin-top:8px"><button class="btn" data-a="abknow"${ABK.busy||!d.blob?' disabled':''}>${ABK.busy==='run'?'Backing up...':'Back up now'}</button><button class="btn" data-a="abkload"${ABK.busy?' disabled':''}>Refresh list</button></div>`;
 return h}
async function abkFetch(file){const r=await fetch('/api/backup?file='+encodeURIComponent(file),{credentials:'same-origin'});if(!r.ok){let j=null;try{j=await r.json()}catch(e){}throw new Error((j&&j.error)||'Could not download the backup.')}return r.text()}
ACT.abkload=()=>{ABK.confirm='';loadAutoBk()};
ACT.abknow=async()=>{if(ABK.busy)return;if(Remote.hasPending()||Remote.busy)await Remote.flush();ABK.busy='run';ABK.err='';render();
 try{const r=await Remote.api('backup',{});if(r.status===200)toast('Backup made: '+nTk(r.j.tickets)+'.');else ABK.err=(r.j&&r.j.error)||'Backup failed.'}catch(e){ABK.err='Could not reach the server.'}
 ABK.busy='';ABK.loaded=false;loadAutoBk()};
ACT.abkdl=async a=>{const x=ABK.d&&ABK.d.items[+a.dataset.i2];if(!x||ABK.busy)return;ABK.busy='dl';render();
 try{const t=await abkFetch(x.file);const ok=await saveFile(x.file.replace(/^backup\//,''),t,'application/json');if(!ok)ABK.err='The browser blocked the download.'}catch(e){ABK.err=e.message}
 ABK.busy='';render()};
ACT.abkrs=async a=>{const x=ABK.d&&ABK.d.items[+a.dataset.i2];if(!x||ABK.busy)return;
 if(ABK.confirm!==x.file){ABK.confirm=x.file;render();setTimeout(()=>{if(ABK.confirm===x.file){ABK.confirm='';if(S.page==='master')render()}},5000);return}
 ABK.confirm='';ABK.busy='rs';render();
 try{const t=await abkFetch(x.file);ABK.busy='';await restoreFrom(t);toast(S.master.bkmsg||'Data restored.')}catch(e){ABK.busy='';ABK.err=e.message;render()}};
async function restoreFrom(text){
 let d;try{d=JSON.parse(text)}catch(e){S.master.bkmsg='This is not a valid backup.';render();return}
 if(!d||!d.meta||!Array.isArray(d.tickets)){S.master.bkmsg='This is not a Ticket Ops backup.';render();return}
 Object.assign(DB,{bps:d.meta.bps||[],people:d.meta.people||[],types:d.meta.types||DB.types,rules:d.meta.rules||DB.rules,kpi:d.meta.kpi||{},now:d.meta.now||'',hol:d.meta.hol||{}});DB.rules.capStd=true;holFill();
 DB.tickets=d.tickets;DB.history=d.history||[];fixLv();ensureYears();NOW_OVERRIDE=DB.now;reindex();
 await Store.clear('tickets');await Store.clear('history');await Store.many('tickets',DB.tickets);await Store.many('history',DB.history.slice().reverse());await saveMeta();
 S.master.bk='';S.master.bkmsg='Data restored: '+nTk(DB.tickets.length)+'.';render();
}
CHG.bkfile=a=>{const f=a.files&&a.files[0];if(!f)return;const r=new FileReader();r.onload=()=>restoreFrom(String(r.result||''));r.readAsText(f)};
ACT.bkrestore=()=>{const t=val('bk_text');if(!t){S.master.bkmsg='Paste a backup first.';render();return}restoreFrom(t)};
ACT.seed=async a=>{S.master.ok='Loading sample data...';render();await seedData(+a.dataset.n);S.pen.year=0;S.cap.year=0;S.master.ok='Sample data loaded: '+nTk(DB.tickets.length)+'. Test date is 15 Jun 2027.';render()};
const DELG=[['Tickets',[['tik','All tickets',()=>nTk(DB.tickets.length)],['riw','History',()=>DB.history.length+' entries']]],['Settings',[['pers','People',()=>DB.people.length+' people, including names in this browser'],['bp','Business processes',()=>DB.bps.length+' items'],['tipe','Ticket types and monitoring',()=>DB.defs?'back to your saved defaults':'back to the built-in ones'],['kpi','IKU settings',()=>'targets, formulas, and years back to the built-in ones'],['sim','Test date',()=>DB.now?dshowE(DB.now,1):'not used']]]];
function delTree(){const D=S.master.del||(S.master.del={});
 return '<div class="tree2">'+DELG.map(([g,items])=>{const all=items.every(([k])=>D[k]);return `<div class="tg"><label class="chk"><input type="checkbox" data-c="delgrp" data-g="${esc(g)}"${all?' checked':''}><b>${esc(g)}</b></label>${items.map(([k,l,n])=>`<label class="chk tk"><input type="checkbox" data-c="delck" data-k="${k}"${D[k]?' checked':''}><span>${esc(l)}<small>${esc(n())}</small></span></label>`).join('')}</div>`}).join('')+'</div>'}
CHG.delck=a=>{S.master.del=S.master.del||{};S.master.del[a.dataset.k]=a.checked;S.master.confirm='';render()};
CHG.delgrp=a=>{const g=DELG.find(x=>x[0]===a.dataset.g);S.master.del=S.master.del||{};g[1].forEach(([k])=>S.master.del[k]=a.checked);S.master.confirm='';render()};
ACT.delrun=async()=>{const D=S.master.del||{};const sel=Object.keys(D).filter(k=>D[k]);
 if(!sel.length){flash('','Tick at least one item first.');return}
 if((D.pers||D.bp)&&!D.tik&&DB.tickets.length){flash('','People and business processes are used by tickets. Tick Tickets too, or delete the tickets first.');return}
 if(S.master.confirm!=='del'){S.master.confirm='del';render();setTimeout(()=>{if(S.master.confirm==='del'){S.master.confirm='';if(S.page==='master')render()}},5000);return}
 S.master.confirm='';
 if(D.tik){DB.tickets=[];reindex();await Store.clear('tickets');S.tiket.sel=null;S.tiket.mode=null}
 if(D.riw){DB.history=[];await Store.clear('history')}
 if(D.pers){DB.people=[];REF={};saveRef();ALIAS={};saveAlias()}
 if(D.bp)DB.bps=[];
 if(D.tipe){DB.types=defTypes();DB.rules={soon:2,weekend:false,capStd:DB.rules.capStd};reindex()}
 if(D.kpi){DB.kpi={};ensureYears()}
 if(D.sim){DB.now='';NOW_OVERRIDE=''}
 saveMeta();S.master.del={};flash('Selected data deleted.')};
ACT.defsave=()=>{DB.defs={at:new Date().toISOString(),types:clone(DB.types),hol:clone(DB.hol||{})};saveDefs();flash('Saved. A reset now keeps the current ticket types ('+DB.defs.types.length+') and holidays ('+defHolN(DB.defs.hol)+').')};
ACT.defclear=()=>{DB.defs=null;saveDefs();flash('A reset now uses the built-in ticket types and holidays.')};
ACT.wipe=async()=>{if(S.master.confirm!=='wipe'){S.master.confirm='wipe';render();setTimeout(()=>{S.master.confirm='';if(S.page==='master')render()},4000);return}S.master.confirm='';await clearAll();S.master.ok='Everything was reset.';render()};

ACT.refdl=async()=>{const q=s=>'"'+String(s||'').replace(/"/g,'""')+'"';const L=['kode,alias,nama,level,kapasitas'].concat(DB.people.map(p=>[p.name,(ALIAS[p.name]||[]).join('; '),REF[p.name]||'',p.level,p.cap||''].map(q).join(',')));const ok=await saveFile('referensi-petugas.csv',L.join('\n'),'text/csv');S.master.refmsg=ok?'Names file ready. Keep it somewhere safe.':'The browser blocked the download.';render()};
CHG.reffile=a=>{const f=a.files&&a.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const rows=parseCSV(String(r.result||''));if(rows.length<2){S.master.refmsg='The file is empty or has no data rows.';render();return}
 const h=rows[0].map(x=>x.trim().toLowerCase());const ic=h.findIndex(x=>/^(kode|code|id)$/.test(x)),inm=h.findIndex(x=>/^(nama|name)$/.test(x)),il=h.findIndex(x=>/^(level|jabatan)$/.test(x)),ik=h.findIndex(x=>/^(kapasitas|capacity|cap)$/.test(x)),ia=h.findIndex(x=>/^(alias|alias jira|jira)$/.test(x));
 if(ic<0||inm<0){S.master.refmsg='No code and name columns found in the first row.';render();return}
 const lvN=x=>{const k=String(x||'').trim().toLowerCase().replace(/\s+/g,' ');if(/^staf(f| general)?$/.test(k))return 'Staff';return LEVELS.find(l=>l.toLowerCase()===k)||''};
 let n=0,add=0,upd=0,capn=0,aln=0;const bad=new Set();for(const r2 of rows.slice(1)){const c=(r2[ic]||'').trim(),v=(r2[inm]||'').trim();if(!c||!v)continue;REF[c]=v;n++;if(ia>=0){const L=(r2[ia]||'').split(/[;|]/).map(x=>x.trim()).filter(Boolean);if(L.length)ALIAS[c]=L;else delete ALIAS[c];aln+=L.length}const raw=il>=0?(r2[il]||'').trim():'';const lv=lvN(raw);if(il>=0&&raw&&!lv)bad.add(raw);const kv=ik>=0?Math.round(+String(r2[ik]||'').replace(',','.')):NaN;let p=personOf(c);if(!p){p={name:c,level:lv||'Staff',cap:defCap(lv||'Staff'),teams:[]};DB.people.push(p);add++}else if(lv&&p.level!==lv){p.level=lv;upd++}if(ik>=0&&kv>=1&&p.cap!==kv){p.cap=kv;capn++}}
 saveRef();if(ia>=0)saveAlias();saveMeta();S.master.refmsg=n+' names loaded'+(aln?', '+aln+' aliases':'')+(add?', '+add+' people added':'')+(upd?', '+upd+' levels updated':'')+(capn?', '+capn+' capacities updated':'')+'.'+(il<0?' No level column, so levels stay the same.':'')+(bad.size?' Unknown levels: '+[...bad].join(', ')+'. Use '+LEVELS.join(', ')+'.':'');render()};r.readAsText(f)};

/* akun User: muat nama petugas dari header (hanya kode dan nama, disimpan di browser ini) */
CHG.reffileu=a=>{const f=a.files&&a.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{a.value='';const rows=parseCSV(String(r.result||''));
 if(rows.length<2){toast('The file is empty or has no data rows.','err');return}
 const h=rows[0].map(x=>x.trim().toLowerCase());const ic=h.findIndex(x=>/^(kode|code|id)$/.test(x)),inm=h.findIndex(x=>/^(nama|name)$/.test(x));
 if(ic<0||inm<0){toast('No code and name columns found in the first row.','err');return}
 const ia=h.findIndex(x=>/^(alias|alias pengguna|user alias)$/.test(x));let n=0,aln=0;for(const r2 of rows.slice(1)){const c=(r2[ic]||'').trim(),v=(r2[inm]||'').trim();if(!c||!v||!personOf(c))continue;REF[c]=v;n++;if(ia>=0){const L=(r2[ia]||'').split(/[;|]/).map(x=>x.trim()).filter(Boolean);if(L.length)ALIAS[c]=L;else delete ALIAS[c];aln+=L.length}}
 saveRef();if(ia>=0)saveAlias();render();toast(n+' names loaded'+(aln?', '+aln+' alias':'')+'. '+DB.people.filter(p=>REF[p.name]).length+' of '+DB.people.length+' codes now have a name.',n?'':'err')};r.readAsText(f)};
