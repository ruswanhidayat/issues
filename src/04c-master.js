/* ============ Master data (umum) ============ */
function bpCount(n){return DB.tickets.reduce((a,t)=>a+(t.bp===n?1:0),0)}
function masterTabs(){return `<div class="bar"><div class="seg"><button class="${S.master.tab==='umum'?'on':''}" data-a="mtab" data-t="umum">Umum</button><button class="${S.master.tab==='kpi'?'on':''}" data-a="mtab" data-t="kpi">IKU</button></div></div>`}
ACT.mtab=a=>{S.master.tab=a.dataset.t;S.master.ok='';S.master.err='';render()};
PAGES.master=()=>S.master.tab==='kpi'?PAGES.masterKpi():masterUmum();
function vcmp(a,b){const k=v=>{const m=/^rel\.(\d{8})(?:\.(\d+))?$/.exec(String(v));return m?[+m[1],+m[2]||1]:[0,0]};const x=k(a),y=k(b);for(let i=0;i<2;i++){if(x[i]!==y[i])return x[i]>y[i]?1:-1}return 0}
const updAvail=()=>!!(Remote.on&&Remote.role==='admin'&&S.upd&&S.upd.v&&vcmp(S.upd.v,APP_VERSION)>0);
async function checkUpd(){if(!(Remote.on&&Remote.role==='admin')||S.upd.busy)return;S.upd.busy='cek';S.upd.msg='';if(S.page==='master')render();
 try{const r=await Remote.api('update');if(r.status===200&&r.j){const j=r.j;Object.assign(S.upd,{v:j.version||'',notes:j.notes||[],rels:j.releases||[],repo:j.repo||'',canSync:!!j.canSync,hasToken:!!j.hasToken,isUp:!!j.isUpstream,err:j.error||'',at:Date.now()})}
  else S.upd.err=(r.j&&r.j.error)||'Tidak bisa memeriksa update.'}catch(e){S.upd.err='Tidak bisa menghubungi server.'}
 S.upd.busy='';if(S.page==='master'||updAvail())render()}
ACT.updcheck=()=>{S.upd.confirm=false;checkUpd()};
ACT.updsync=async()=>{if(S.upd.busy)return;if(!S.upd.confirm){S.upd.confirm=true;render();return}
 S.upd.confirm=false;S.upd.busy='sync';S.upd.msg='';render();
 try{const r=await Remote.api('sync',{});S.upd.msg=r.status===200?'ok':'';S.upd.err=r.status===200?'':((r.j&&r.j.error)||'Sync gagal.');if(r.status===200)updWatch(S.upd.v,Date.now())}catch(e){S.upd.err='Tidak bisa menghubungi server.'}
 S.upd.busy='';render()};
/* Setelah sync: pantau /version.json milik situs ini sampai deploy baru aktif, lalu segarkan cache halaman dan muat ulang.
   Data di browser (nama petugas, alias, mode browser) tidak disentuh. Status disimpan di sessionStorage supaya pantauan lanjut kalau halaman dimuat ulang manual. */
const UPDKEY='ticketops-upd',UPDMAX=10*60000,UPDINT=5000;
function updStore(v){try{if(v)sessionStorage.setItem(UPDKEY,JSON.stringify(v));else sessionStorage.removeItem(UPDKEY)}catch(e){}}
function updWatch(want,at){Object.assign(S.upd,{synced:true,ready:false,want,since:at,err:''});updStore({want,at});clearTimeout(S.upd.timer);S.upd.timer=setTimeout(updTick,UPDINT)}
/* true kalau muat ulang sekarang bisa menghilangkan isian yang belum disimpan */
function updHold(){const a=document.activeElement,typing=a&&(a.tagName==='TEXTAREA'||(a.tagName==='INPUT'&&!/^(checkbox|radio|file|button)$/.test(a.type)))&&a.value;
 const M=S.master,yc=M.fb&&DB.kpi[M.fbYear],fbDirty=!!yc&&JSON.stringify(M.fb)!==JSON.stringify(yc.formula);
 return !!(typing||S.tiket.mode==='add'||S.tiket.mode==='edit'||S.pen.draft||fbDirty||(S.imp.hdr&&!S.imp.res)||Remote.busy||Remote.hasPending())}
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
  else if(Date.now()-u.since>UPDMAX){u.synced=false;u.err='Versi baru belum aktif setelah 10 menit. Cek menu Deployments di Vercel, lalu muat ulang halaman ini.';updStore(null);if(S.page==='master')softRender();return}}
 if(u.ready){
  if(!updHold()){location.reload();return}
  if(!u.told){u.told=true;toast('Versi baru sudah siap. Halaman dimuat ulang otomatis setelah isian selesai disimpan atau ditutup.','',8000);if(S.page==='master')softRender()}}
 u.timer=setTimeout(updTick,u.ready?2000:UPDINT)}
ACT.updreload=()=>location.reload();
/* dipanggil saat boot: beri tahu kalau update sudah terpasang, atau lanjutkan pantauan */
function updResume(){let p=null;try{p=JSON.parse(sessionStorage.getItem(UPDKEY)||'null')}catch(e){}
 if(!p||!p.want)return;
 if(vcmp(APP_VERSION,p.want)>=0){updStore(null);toast('Aplikasi sudah diperbarui ke '+APP_VERSION+'.','',6000)}
 else if(Date.now()-p.at<UPDMAX)updWatch(p.want,p.at);else updStore(null)}
/* catatan versi di antara yang terpasang dan yang terbaru; notes hanya cadangan kalau repo asli belum punya releases */
function updNotes(u){
 const ul=L=>`<ul style="margin:4px 0 0 18px;padding:0">${L.map(n=>'<li>'+esc(n)+'</li>').join('')}</ul>`,rs=u.rels||[];
 const L=rs.filter(r=>r.notes.length&&vcmp(r.version,APP_VERSION)>0&&vcmp(r.version,u.v)<=0);
 const h=L.length?L.map(r=>`<div style="margin-top:10px"><b>${esc(r.version)}</b>${ul(r.notes)}</div>`).join(''):!rs.length&&u.notes&&u.notes.length?ul(u.notes):'';
 return h&&`<div tabindex="0" role="region" aria-label="Catatan pembaruan" style="font-size:13px;max-height:320px;overflow-y:auto">${h}</div>`}
function verCard(){
 const u=S.upd,adm=Remote.on&&Remote.role==='admin';
 let st='',bt='';
 if(!Remote.on)st='<p class="sub">Mode browser: pemeriksaan pembaruan hanya tersedia saat terhubung ke server.</p>';
 else if(u.busy==='cek')st='<p class="sub">Memeriksa repo asli...</p>';
 else if(u.busy==='sync')st='<p class="sub">Menyinkronkan dari repo asli...</p>';
 else if(u.synced)st=u.ready?'<div class="okm">Versi baru sudah siap. Halaman dimuat ulang otomatis setelah isian yang terbuka disimpan atau ditutup.</div>':'<div class="okm">Sinkron berhasil. Vercel sedang membangun ulang, biasanya 1 sampai 2 menit. Biarkan halaman ini terbuka, nanti dimuat ulang otomatis ke versi baru.</div>';
 else if(u.err&&!u.v)st=`<div class="err">${esc(u.err)}</div>`;
 else if(u.v&&vcmp(u.v,APP_VERSION)>0)st=`<p class="sub" style="color:var(--ink)"><span class="tag warn">Update tersedia</span> <b>${esc(u.v)}</b></p>${updNotes(u)}`;
 else if(u.v)st=`<p class="sub"><span class="tag ok">Sudah terbaru</span> Repo asli ada di ${esc(u.v)}.</p>`;
 else st='<p class="sub">Belum diperiksa.</p>';
 if(u.err&&u.v&&!u.synced)st+=`<div class="err" style="margin-top:8px">${esc(u.err)}</div>`;
 if(Remote.on&&adm){
  if(u.synced)bt=u.ready?'<button class="btn" data-a="updreload">Muat ulang sekarang</button>':'';
  else bt=`<button class="btn" data-a="updcheck"${u.busy?' disabled':''}>Cek update</button>`;
  if(updAvail()&&!u.synced){
   if(u.isUp)bt+='';
   else if(u.canSync)bt+=` <button class="btn${u.confirm?' pri':''}" data-a="updsync"${u.busy?' disabled':''}>${u.confirm?'Klik lagi untuk sinkron sekarang':'Sync dari repo asli'}</button>`;
   else bt+=u.repo?` <a class="btn" href="https://github.com/${esc(u.repo)}" target="_blank" rel="noopener">Buka repo di GitHub</a>`:'';
  }
  if(updAvail()&&!u.synced&&!u.canSync&&!u.isUp)st+=`<p class="sub" style="font-size:12px;margin-top:8px">${u.hasToken?'Nama repo belum dikenali, isi SYNC_REPO (owner/repo) di Vercel.':'Sync dari aplikasi butuh GITHUB_TOKEN di Vercel (lihat README). Tanpa itu, buka repo fork lalu pilih Sync fork > Update branch.'}</p>`;
  if(u.isUp)st+='<p class="sub" style="font-size:12px;margin-top:8px">Ini repo utama, jadi tidak ada yang perlu disinkronkan.</p>';
 }
 return `<div class="card vc"><div class="vl"><h2>Versi aplikasi</h2><p class="sub">Terpasang: <b>${esc(APP_VERSION)}</b></p></div><div class="vr">${st}${bt?`<div class="bar" style="margin-top:10px">${bt}</div>`:''}</div></div>`}
function impLogCard(){
 const L=DB.impLog||[];const fm=ts=>{const d=new Date(ts);return isNaN(d)?ts:pad(d.getDate())+' '+MON[d.getMonth()]+' '+d.getFullYear()+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
 const M=S.master,PP=10,pages=Math.max(1,Math.ceil(L.length/PP));if(!(M.lpage>=1))M.lpage=1;if(M.lpage>pages)M.lpage=pages;
 const rows=L.slice((M.lpage-1)*PP,M.lpage*PP).map(e=>`<details class="il"><summary><span class="ilt">${esc(fm(e.ts))}</span><span class="ilf" title="${esc(e.file)}">${esc(e.file)}</span><span class="ils"><span class="tag ok">${e.added} baru</span> <span class="tag">${e.updated} diperbarui</span> <span class="tag">${e.skipped} dilewati</span>${e.failed?` <span class="tag warn">${e.failed} gagal</span>`:''}</span></summary>
<div class="ild"><p><b>Mode:</b> ${e.update?'Tiket baru ditambahkan dan tiket lama diperbarui pada kolom: '+(e.cols&&e.cols.length?esc(e.cols.join(', ')):'-'):'Hanya tiket baru, tiket lama dilewati'}.</p>
${e.colCount&&Object.keys(e.colCount).length?`<p><b>Jumlah tiket berubah per kolom:</b> ${Object.keys(e.colCount).map(k=>esc(IMPLB[k]||k)+' '+e.colCount[k]).join(', ')}.</p>`:''}
${(e.newBps&&e.newBps.length)||(e.newPeople&&e.newPeople.length)?`<p><b>Baru dibuat dari file ini:</b> ${e.newBps&&e.newBps.length?'business process '+e.newBps.map(esc).join(', '):''}${e.newBps&&e.newBps.length&&e.newPeople&&e.newPeople.length?'; ':''}${e.newPeople&&e.newPeople.length?'personil '+e.newPeople.map(esc).join(', '):''}. Tandai Eksternal di Settings kalau bukan milik unitmu.</p>`:''}
${e.errors&&e.errors.length?`<p style="margin-bottom:2px"><b>Error (${e.errors.length}${e.errors.length>=100?'+':''}):</b></p><div class="err" style="margin:0 0 8px">${e.errors.slice(0,30).map(esc).join('<br>')}${e.errors.length>30?`<br>Dan ${e.errors.length-30} lainnya.`:''}</div>`:''}
${e.warns&&e.warns.length?`<p style="margin-bottom:2px"><b>Perlu dilengkapi (${e.warns.length}):</b></p><div class="okm" style="margin:0">${e.warns.slice(0,20).map(esc).join('<br>')}${e.warns.length>20?`<br>Dan ${e.warns.length-20} lainnya.`:''}</div>`:''}</div></details>`).join('');
 return `<div class="card" style="grid-column:span 2"><h2>Log impor</h2><p class="sub">50 impor CSV terakhir. Perubahan per tiket juga tercatat di History dengan alasan "Via impor CSV". Log baru mulai terisi dari impor berikutnya.</p>${rows||'<p class="sub">Belum ada impor.</p>'}${L.length>PP?pager(L.length,M.lpage,PP,'master.lpage',1):''}</div>`}
function chipsHtml(i){const p=DB.people[i];const cs=(p.teams||[]).map(n=>{const c=bpColor(n);return `<span class="chp" style="--bg:${c[0]};--fg:${c[1]}"><span class="ct">${esc(n)}</span><button type="button" aria-label="Hapus ${esc(n)}" data-a="chipdel" data-i2="${i}" data-bp="${esc(n)}">×</button></span>`}).join('');
 return `<div class="chips" data-i2="${i}">${cs}<input class="chin" data-sg="team" data-i2="${i}" aria-label="Tambah tim business process" autocomplete="off" placeholder="${cs?'':'Tidak terikat'}"></div>`}
function tColor(n){const k=DB.types.findIndex(t=>t.name===n);return BDGP[(k<0?0:k)%BDGP.length]}
function tchipsHtml(i){const t=DB.types[i];const cs=t.parents.map(n=>{const c=tColor(n);return `<span class="chp" style="--bg:${c[0]};--fg:${c[1]}"><span class="ct">${esc(n)}</span><button type="button" aria-label="Hapus ${esc(n)}" data-a="parchip" data-i2="${i}" data-bp="${esc(n)}">×</button></span>`}).join('');
 return `<div class="chips tp" data-i2="${i}">${cs}<input class="chin" data-sg="ptype" data-i2="${i}" aria-label="Tambah induk yang diizinkan untuk ${esc(t.name)}" autocomplete="off" placeholder="${cs?'':'Tidak ada'}"></div>`}
function tchipsRefresh(i,focus){const el=document.querySelector('.chips.tp[data-i2="'+i+'"]');if(!el)return;const w=document.createElement('div');w.innerHTML=tchipsHtml(i);el.replaceWith(w.firstChild);if(focus){const n=document.querySelector('.chips.tp[data-i2="'+i+'"] .chin');if(n){n.focus();sgOpen(n)}}}
function parSet(i,L,focus){const t=DB.types[i];t.parents=L;if(!L.length)t.req=false;reindex();saveMeta();if(!L.length){const c=document.querySelector('input[data-c="treq"][data-i2="'+i+'"]');if(c)c.checked=false}tchipsRefresh(i,focus);toast('Aturan induk diubah.')}
function parAdd(i,name){const t=DB.types[i];if(!t||!DB.types.some(x=>x.name===name))return;if(t.parents.includes(name)){tchipsRefresh(i,true);return}parSet(i,t.parents.concat(name),true)}
ACT.parchip=a=>{const i=+a.dataset.i2,t=DB.types[i];if(!t)return;parSet(i,t.parents.filter(n=>n!==a.dataset.bp),false)};
function chipsRefresh(i,focus){const el=document.querySelector('.chips[data-i2="'+i+'"]');if(!el)return;const w=document.createElement('div');w.innerHTML=chipsHtml(i);el.replaceWith(w.firstChild);if(focus){const n=document.querySelector('.chips[data-i2="'+i+'"] .chin');if(n){n.focus();sgOpen(n)}}}
function teamAdd(i,name){const p=DB.people[i];if(!p||!DB.bps.some(b=>b.name===name))return;p.teams=p.teams||[];if(p.teams.includes(name)){chipsRefresh(i,true);return}p.teams.push(name);saveMeta();chipsRefresh(i,true);toast('Tim diubah.')}
ACT.chipdel=a=>{const i=+a.dataset.i2,p=DB.people[i];if(!p)return;p.teams=(p.teams||[]).filter(n=>n!==a.dataset.bp);saveMeta();chipsRefresh(i,false);toast('Tim diubah.')};
const HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
function holYears(){const cy=+today().slice(0,4);return [cy+1,cy,cy-1]}
function holCard(){
 const M=S.master,ys=holYears();if(!ys.includes(+M.hy))M.hy=ys[1];const y=+M.hy;
 const L=((DB.hol&&DB.hol[y])||[]).slice().sort((a,b)=>a.d<b.d?-1:1);
 const rows=L.map(h=>`<tr><td style="white-space:nowrap">${esc(dshow(h.d,1))}</td><td class="mut" style="white-space:nowrap">${HARI[dow(h.d)]}</td><td>${esc(h.n)}</td><td class="cc"><button class="lnk" data-a="holdel" data-d="${esc(h.d)}">Hapus</button></td></tr>`).join('');
 return `<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 style="margin:0">Hari libur</h2><select aria-label="Tahun hari libur" data-c="holyear" style="width:110px">${opts(ys,y)}</select></div>
<p class="sub" style="margin:14px 0 18px">Dipakai untuk menghitung hari kerja pada keterlambatan dan waktu penyelesaian, dan untuk menandai kolom libur di Workload. Sabtu dan Minggu sudah otomatis bukan hari kerja. Tahun yang belum diisi dianggap tidak ada libur.</p>
<table class="mt hlt"><colgroup><col style="width:112px"><col style="width:84px"><col><col style="width:62px"></colgroup><tr><th>Tanggal</th><th>Hari</th><th>Keterangan</th><th class="cc">Aksi</th></tr>${rows||'<tr><td colspan="4" class="mut">Belum ada hari libur di '+y+'.</td></tr>'}</table>
<div class="bar" style="margin-top:16px;align-items:flex-end"><input id="hol_d" type="date" aria-label="Tanggal libur" min="${y}-01-01" max="${y}-12-31" style="width:160px"><input id="hol_n" aria-label="Keterangan libur" placeholder="Keterangan" style="flex:1;min-width:140px"><button class="btn pri" data-a="holadd">Tambah</button></div></div>`}
/* ============ Status eksternal per periode (lihat extAt di 02-logic) ============ */
const EXT_HELP='External applies from the date under the checkbox: today by default, can be changed, or cleared to apply from the start. Tickets follow the status on their completion date, or today if still open.';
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
 flash(extName(o,k)+(on?' is external from '+dshowE(d,1)+'. Change the date below the checkbox if needed.':' is internal again from '+dshowE(d,1)+'.'))}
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
function masterUmum(){
 const M=S.master;
 const bPages=Math.max(1,Math.ceil(DB.bps.length/10));if(!(M.bpage>=1))M.bpage=1;if(M.bpage>bPages)M.bpage=bPages;
 const bpRows=DB.bps.map((b,i)=>({b,i})).slice((M.bpage-1)*10,M.bpage*10).map(({b,i})=>`<tr><td><input aria-label="Nama business process" value="${esc(b.name)}" data-c="bpname" data-i2="${i}" style="width:100%">${(b.exh&&b.exh.length)||b.ext?`<label class="exdl">${b.exh&&b.exh.length?extSt(b.exh[b.exh.length-1].on):'External'} from${extDateIn(b,'bpextd',i)}</label>`:''}</td><td class="cc"><label class="chk" style="justify-content:center"><input type="checkbox" aria-label="Eksternal ${esc(b.name)}" data-c="bpext" data-i2="${i}"${extAt(b)?' checked':''}><span class="exl">Eksternal</span></label></td><td class="cc"><span class="cnt">${bpCount(b.name)}</span></td><td class="cc"><button class="lnk" data-a="bpdel" data-i2="${i}">Hapus</button></td></tr>`).join('');
 const PP=10,pPages=Math.max(1,Math.ceil(DB.people.length/PP));if(!(M.ppage>=1))M.ppage=1;if(M.ppage>pPages)M.ppage=pPages;
 const pRows=DB.people.map((p,i)=>({p,i})).slice((M.ppage-1)*PP,M.ppage*PP).map(({p,i})=>`<tr><td><input aria-label="Kode personil" value="${esc(p.name)}" data-c="pname" data-i2="${i}" style="width:100%"></td><td><input aria-label="Alias kode pengguna (lokal)" value="${esc((ALIAS[p.name]||[]).join('; '))}" placeholder="Tanpa alias" data-c="palias" data-i2="${i}" style="width:100%"></td><td><input aria-label="Nama asli (lokal)" value="${esc(REF[p.name]||'')}" placeholder="Belum ada nama" data-c="pnm" data-i2="${i}" style="width:100%"></td><td><select aria-label="Level" data-c="plevel" data-i2="${i}">${opts(LEVELS,p.level)}</select></td><td class="cc"><label class="chk" style="justify-content:center"><input type="checkbox" aria-label="Eksternal ${esc(p.name)}" data-c="pext" data-i2="${i}"${extAt(p)?' checked':''}><span class="exl">Eksternal</span></label>${extDateIn(p,'pextd',i)}</td><td><input aria-label="Kapasitas per hari" type="number" min="1" value="${p.cap}" data-c="pcap" data-i2="${i}" style="width:100%"></td><td>${chipsHtml(i)}</td><td class="cc"><button class="lnk" data-a="pdel" data-i2="${i}">Hapus</button></td></tr>`).join('');
 const kpiSel=v=>opts([{v:'',l:'Tidak dinilai sendiri'},{v:'wp',l:'Kegiatan (rumus 2)'},{v:'ticket',l:'Per tiket (rumus 1)'}],v);
 const tRows=DB.types.map((t,i)=>`<tr><td>${esc(t.name)}</td><td>${tchipsHtml(i)}</td><td style="text-align:center"><input type="checkbox" aria-label="Induk wajib ${esc(t.name)}" data-c="treq" data-i2="${i}"${t.req?' checked':''}></td><td style="text-align:center"><input type="checkbox" aria-label="Satuan hitung Dashboard ${esc(t.name)}" data-c="tdash" data-i2="${i}"${t.dash?' checked':''}></td><td><select aria-label="Dinilai di IKU ${esc(t.name)}" data-c="tkpi" data-i2="${i}">${kpiSel(t.kpi)}</select></td><td class="pc"><input aria-label="PIC kolom utama ${esc(t.name)}" data-c="tpic" data-i2="${i}" value="${esc(t.pic||'')}" placeholder="(tidak ada)"></td><td class="pc"><input aria-label="PIC kolom cadangan ${esc(t.name)}" data-c="tpica" data-i2="${i}" value="${esc(t.picAlt||'')}" placeholder="(tidak ada)"></td><td><button class="lnk" data-a="tdel" data-i2="${i}">Hapus</button></td></tr>`).join('');
 return `<div class="mst"><h1>Settings</h1><p class="sub">Daftar business process, personil, dan tipe tiket yang dipakai di semua menu. Perubahan tersimpan otomatis.</p>${masterTabs()}
<div class="g4"><div class="card"><h2>Business process</h2><p class="sub">Dipilih saat mengisi tiket. Mengubah nama ikut mengubah tiketnya. Centang Eksternal untuk BP unit lain, supaya tiketnya tidak dihitung di capaian BP.</p><p class="sub">External applies from the date under the name: today by default, can be changed, or cleared to apply from the start.</p><table class="mt bpt"><colgroup><col><col style="width:74px"><col style="width:70px"><col style="width:62px"></colgroup><tr><th>Nama</th><th class="cc">Eksternal</th><th class="cc">Total tiket</th><th class="cc">Aksi</th></tr>${bpRows}</table>${DB.bps.length>10?pager(DB.bps.length,M.bpage,10,'master.bpage',1):''}<div class="bar" style="margin-top:12px"><input id="new_bp" placeholder="Nama baru" style="width:170px"><button class="btn pri" data-a="bpadd">Tambah</button></div></div>
<div class="card" style="grid-column:span 3"><h2>Personil</h2><p class="sub">Level menentukan cara penilaian IKU: Staff per tiket, Specialist per kegiatan, Lead Specialist hanya informasi, Manager mengikuti capaian unit. Centang Eksternal untuk orang dari unit lain: tidak dihitung di Workload, capaian, maupun Report personil, tapi tiketnya tetap terlihat. ${EXT_HELP} Tim bersifat opsional dan hanya dipakai sebagai filter di Workload. Ketik untuk memilih business process yang sudah ada.</p><table class="mt pt"><colgroup><col style="width:64px"><col style="width:140px"><col style="width:150px"><col style="width:160px"><col style="width:128px"><col style="width:70px"><col><col style="width:68px"></colgroup><tr><th>Kode</th><th>Alias (hanya di browser ini)</th><th>Nama (hanya di browser ini)</th><th>Level</th><th class="cc">Eksternal</th><th>Kapasitas</th><th>Tim (business process)</th><th class="cc">Aksi</th></tr>${pRows}</table>${DB.people.length>PP?pager(DB.people.length,M.ppage,PP,'master.ppage',1):''}
<div class="bar" style="margin-top:12px"><input id="new_pn" placeholder="Nama baru (kode dibuat otomatis)" style="width:230px"><select id="new_pl" aria-label="Level baru" style="width:150px">${opts(LEVELS,'Staff')}</select><button class="btn pri" data-a="padd">Tambah personil</button></div></div></div>
<div class="card" style="margin-bottom:16px"><h2>Tipe tiket</h2><p class="sub">Satu baris per tipe. <b>Aturan tiket</b>: samakan dengan aturan di aplikasi utama. Saat tiket disimpan, tipe anak ditolak kalau tidak punya induk dengan tipe yang diizinkan. Relasi boleh melompati level. Kolom Dashboard menentukan satuan hitungnya, kolom IKU menentukan cara penilaiannya. <b>Aturan PIC untuk impor</b>: PIC diambil dari kolom file menurut tipe tiket. Tulis nama kolom persis seperti header file. Kalau kolom utama kosong (atau berisi None atau -), dipakai kolom cadangan. Tipe tanpa kolom utama tidak bisa diimpor dengan mode ini.</p>
<table class="mt tt"><tr class="tgrp"><th rowspan="2">Tipe tiket</th><th colspan="4">Aturan tiket</th><th colspan="2">Aturan PIC untuk impor</th><th rowspan="2"></th></tr><tr><th>Induk yang diizinkan</th><th>Induk wajib</th><th>Satuan hitung di Dashboard</th><th>Dinilai di IKU</th><th>Kolom utama</th><th>Kolom cadangan</th></tr>${tRows}</table>
<div class="bar" style="margin-top:12px"><input id="new_tn" placeholder="Nama tipe baru" style="width:200px"><button class="btn pri" data-a="tadd">Tambah tipe tiket</button></div></div>
<div class="g4s"><div class="gcol">${holCard()}
${verCard()}
</div><div class="gsub">${impLogCard()}
<div class="card"><h2>Aturan pemantauan</h2><label class="chk" style="margin-top:8px">Due Soon<input type="number" min="0" value="${DB.rules.soon}" data-c="rsoon" style="width:64px">Hari Kerja sebelum end date</label><label class="chk" style="margin-top:8px"><input type="checkbox" data-c="rweek"${DB.rules.weekend?' checked':''}>Akhir pekan dihitung sebagai hari kerja (Workload)</label><label class="chk" style="margin-top:8px"><input type="checkbox" data-c="rloose"${DB.rules.loose?' checked':''}>Impor data tidak lengkap (untuk statistik)</label><p class="sub" style="font-size:12px;margin:4px 0 0">Saat aktif, impor menerima tiket baru tanpa Mulai, End date, BP, atau PIC. Mulai diisi dari tanggal rekam, PIC kosong jadi Tidak diketahui, dan tiket tanpa End date tidak ikut On-Time Rate. Input manual tetap wajib lengkap.</p>
<hr class="dv"><h3>Tautan tiket</h3><p class="sub">Nomor tiket di halaman Assignment jadi tautan ke aplikasi utama. Kosongkan untuk mematikan tautan.</p><div class="bar" style="align-items:center"><input aria-label="Pola tautan tiket" data-c="rlink" value="${esc(DB.rules.link||'')}" placeholder="https://aplikasi.contoh/browse/{nomor_tiket}" style="flex:1;min-width:0"><span class="inf" tabindex="0" role="img" aria-label="Info" data-tip="Tulis alamat lengkap dan pakai {nomor_tiket} di tempat nomor tiket, misalnya https://aplikasi.contoh/browse/{nomor_tiket}. Tautan terbuka di tab baru.">i</span></div>
<hr class="dv"><h3>Tanggal simulasi</h3><p class="sub">Untuk uji. Kosongkan untuk memakai tanggal hari ini.</p><div class="bar"><input id="now_in" type="date" value="${DB.now}" style="width:160px"><button class="btn" data-a="nowset">Terapkan</button></div></div>
<div class="card"><h2>Referensi nama petugas</h2><p class="sub">Tiket, riwayat, dan cadangan hanya menyimpan kode petugas (P01, P02, dan seterusnya). Nama asli ada di tabel referensi yang hanya tersimpan di browser ini. Kalau referensi belum dimuat, layar menampilkan kode.</p>
<p class="sub"><b>${DB.people.filter(p=>REF[p.name]).length} dari ${DB.people.length}</b> kode sudah punya nama.</p>
<div class="bar"><button class="btn pri" data-a="refdl">Unduh referensi (CSV)</button></div>
<hr class="dv"><h3>Muat referensi</h3>
${fileBtn('ref_file','reffile','.csv,.txt,text/csv','Unggah referensi (kolom: kode, nama; alias, level, dan kapasitas opsional)')}
${M.refmsg?`<p class="sub" style="margin-top:8px">${esc(M.refmsg)}</p>`:''}
<p class="rule">File referensi berisi nama asli. Simpan di tempat yang aman dan jangan dikirim ke repo atau server. Cadangan data tidak memuat nama, jadi referensi harus dimuat ulang setelah pulihkan atau hapus cache.</p></div>
<div class="card"><h2>Cadangan dan pulihkan data</h2><p class="sub">${Remote.on?'Data tersimpan di server. Cadangan hanya berisi kode petugas, bukan nama.':'Data tersimpan hanya di browser ini, tidak dikirim ke mana pun. Cadangan hanya berisi kode petugas, bukan nama. Simpan cadangan secara berkala.'} ${Store.ok||Remote.on?'':'<b>Penyimpanan browser tidak tersedia di tampilan ini.</b>'}</p>
<h3>Cadangan</h3><div class="bar"><button class="btn pri" data-a="bkdl">Unduh cadangan</button><button class="btn" data-a="bkcopy">Salin ke clipboard</button></div>${autoBkHtml()}
<hr class="dv"><h3 class="h3i">Pulihkan<span class="inf onm" tabindex="0" role="img" aria-label="Info" data-tip="Memulihkan data mengganti semua data yang ada di browser ini. Unduh cadangan dulu kalau ragu.">i</span></h3>
${fileBtn('bk_file','bkfile','.json,application/json','Pulihkan dari file cadangan')}
<label class="f">Atau tempel isi cadangan<textarea id="bk_text" placeholder="Tempel JSON cadangan di sini">${esc(M.bk)}</textarea></label>
${M.bkmsg?`<p class="sub" style="margin-top:8px">${esc(M.bkmsg)}</p>`:''}<div class="bar" style="margin-top:8px"><button class="btn" data-a="bkrestore">Pulihkan data</button><span class="inf ond" tabindex="0" role="img" aria-label="Info" data-tip="Memulihkan data mengganti semua data yang ada di browser ini. Unduh cadangan dulu kalau ragu.">i</span></div></div>
<div class="gcol"><div class="card"><h2>Hapus data per jenis</h2><p class="sub">Centang jenis data yang mau dibersihkan. Jenis lain tidak disentuh. Unduh cadangan dulu kalau ragu.</p>${delTree()}
<div class="bar" style="margin-top:12px"><button class="btn${M.confirm==='del'?' pri':''}" data-a="delrun">${M.confirm==='del'?'Klik lagi untuk menghapus yang dicentang':'Hapus yang dicentang'}</button></div></div>
<div class="card"><h2>Data contoh</h2><p class="sub">Data contoh dipakai untuk mencoba aplikasi dan mengganti semua data yang ada. Tanggal simulasi diatur ke 15 Jun 2027 supaya capaian Triwulan II 2027 terlihat.</p>${Remote.on?'<p class="rule">Data contoh dimatikan di mode server supaya data asli tidak tertimpa.</p>':'<div class="bar"><button class="btn" data-a="seed" data-n="12">Muat contoh kecil (sekitar 200 tiket)</button><button class="btn" data-a="seed" data-n="215">Muat contoh besar (3.200 tiket)</button></div>'}
</div>
<div class="card"><h2>Reset ke setelan awal</h2><p class="sub">Mengosongkan semua data dan mengembalikan semua pengaturan ke setelan awal, seperti aplikasi baru. Dilakukan sekaligus untuk semua jenis data di atas.</p>
<div class="bar"><button class="btn${M.confirm==='wipe'?' pri':''}" data-a="wipe">${M.confirm==='wipe'?'Klik lagi untuk reset ke setelan awal':'Reset ke setelan awal'}</button></div>
<hr class="dv"><h3>Setelan awal tipe tiket dan hari libur</h3><p class="sub">Tipe tiket dan aturannya (termasuk aturan PIC untuk impor) serta hari libur yang dipakai saat reset ke setelan awal atau saat Tipe tiket dihapus.</p>
<p class="sub" style="margin-top:6px">${DB.defs?'Memakai pengaturan yang disimpan '+esc(dshow(String(DB.defs.at||'').slice(0,10),1))+': '+(DB.defs.types||[]).length+' tipe tiket, '+defHolN(DB.defs.hol)+' hari libur.':'Memakai bawaan aplikasi ('+DEFAULT_TYPES.length+' tipe tiket, '+defHolN(DEFAULT_HOL)+' hari libur).'}</p>
<div class="bar"><button class="btn" data-a="defsave">Jadikan setelan awal</button>${DB.defs?'<button class="btn" data-a="defclear">Kembali ke bawaan aplikasi</button>':''}</div></div>
</div></div></div></div>`;
}
const flash=(ok,err)=>{S.master.ok=ok||'';S.master.err=err||'';render()};
async function renameAll(field,from,to){const ch=[];for(const t of DB.tickets)if(t[field]===from){t[field]=to;ch.push(t)}reindex();await Store.many('tickets',ch)}
CHG.bpext=a=>{const b=DB.bps[+a.dataset.i2];if(!b)return;extToggle(b,'b',a.checked)};
CHG.bpextd=a=>{const b=DB.bps[+a.dataset.i2];if(b)extDateSet(b,'b',a.value)};
CHG.bpname=async a=>{const i=+a.dataset.i2,old=DB.bps[i].name,n=a.value.trim();if(!n||DB.bps.some((b,j)=>j!==i&&b.name===n)){flash('','Nama business process kosong atau sudah dipakai.');return}DB.bps[i].name=n;DB.people.forEach(p=>{p.teams=(p.teams||[]).map(x=>x===old?n:x)});await renameAll('bp',old,n);saveMeta();flash('Business process diubah.')};
function delGuard(a,key,label){if(S.master.cdel===key){S.master.cdel='';return true}
 S.master.cdel=key;const old=a.textContent;a.textContent='Sure?';a.classList.add('dng');toast('Click again to confirm for '+label+'.');
 setTimeout(()=>{if(S.master.cdel===key){S.master.cdel='';if(a.isConnected){a.textContent=old;a.classList.remove('dng')}}},5000);return false}
ACT.bpdel=a=>{const i=+a.dataset.i2,n=DB.bps[i].name;const u=DB.tickets.filter(t=>t.bp===n).length;if(u){S.master.cdel='';flash('','Business process '+n+' masih dipakai '+u+' tiket, tidak bisa dihapus.');return}if(!delGuard(a,'bp:'+n,n))return;DB.people.forEach(p=>{p.teams=(p.teams||[]).filter(x=>x!==n)});DB.bps.splice(i,1);saveMeta();flash('Business process dihapus.')};
ACT.bpadd=()=>{const n=val('new_bp');if(!n||DB.bps.some(b=>b.name===n)){flash('','Isi nama yang belum dipakai.');return}DB.bps.push({name:n});S.master.bpage=1e9;saveMeta();flash('Business process ditambahkan.')};
CHG.pname=async a=>{const i=+a.dataset.i2,old=DB.people[i].name,n=a.value.trim();if(!n||DB.people.some((p,j)=>j!==i&&p.name===n)){flash('','Kode kosong atau sudah dipakai.');return}DB.people[i].name=n;if(REF[old]!=null){REF[n]=REF[old];delete REF[old];saveRef()}if(ALIAS[old]){ALIAS[n]=ALIAS[old];delete ALIAS[old];saveAlias()}await renameAll('pic',old,n);saveMeta();flash('Kode personil diubah dan ikut diterapkan ke tiketnya.')};
CHG.palias=a=>{const c=DB.people[+a.dataset.i2].name;const L=a.value.split(/[;|]/).map(x=>x.trim()).filter(Boolean);for(const o in ALIAS)if(o!==c&&(ALIAS[o]||[]).some(x=>L.some(y=>y.toLowerCase()===x.toLowerCase()))){flash('','Alias '+L.find(y=>ALIAS[o].some(x=>x.toLowerCase()===y.toLowerCase()))+' sudah dipakai kode '+o+'.');render();return}if(L.length)ALIAS[c]=L;else delete ALIAS[c];saveAlias();flash('Alias disimpan di browser ini saja.')};
CHG.pnm=a=>{const c=DB.people[+a.dataset.i2].name,v=a.value.trim();if(v)REF[c]=v;else delete REF[c];saveRef();flash('Nama disimpan di browser ini saja.')};
CHG.pext=a=>{const p=DB.people[+a.dataset.i2];if(!p)return;extToggle(p,'p',a.checked)};
CHG.pextd=a=>{const p=DB.people[+a.dataset.i2];if(p)extDateSet(p,'p',a.value)};
CHG.plevel=a=>{DB.people[+a.dataset.i2].level=a.value;saveMeta();flash('Level diubah.')};
CHG.pcap=a=>{DB.people[+a.dataset.i2].cap=Math.max(1,+a.value||1);saveMeta();flash('Kapasitas diubah.')};
ACT.pdel=a=>{const i=+a.dataset.i2,n=DB.people[i].name;const u=DB.tickets.filter(t=>t.pic===n).length;if(u){S.master.cdel='';flash('','Personil '+n+' masih memegang '+u+' tiket, tidak bisa dihapus. Pindahkan tiketnya dulu.');return}if(!delGuard(a,'p:'+n,n))return;DB.people.splice(i,1);delete REF[n];saveRef();delete ALIAS[n];saveAlias();saveMeta();flash('Personil dihapus.')};
ACT.padd=()=>{const n=val('new_pn');if(!n||resolvePic(n)){flash('','Isi nama yang belum dipakai.');return}const c=newCode();DB.people.push({name:c,level:val('new_pl')||'Staff',cap:defCap(val('new_pl')||'Staff'),teams:[]});S.master.ppage=1e9;REF[c]=n;saveRef();saveMeta();flash('Personil ditambahkan.')};
CHG.tpar=a=>{const i=+a.dataset.i2;const L=a.value.split(',').map(s=>s.trim()).filter(Boolean);const bad=L.filter(x=>!DB.types.some(t=>t.name===x));if(bad.length){flash('','Tipe tidak dikenal: '+bad.join(', '));return}DB.types[i].parents=L;if(!L.length)DB.types[i].req=false;reindex();saveMeta();flash('Aturan induk diubah.')};
CHG.treq=a=>{const t=DB.types[+a.dataset.i2];if(a.checked&&!t.parents.length){flash('','Isi induk yang diizinkan dulu sebelum mewajibkan induk.');return}t.req=a.checked;saveMeta();flash('Aturan induk diubah.')};
CHG.tpic=a=>{DB.types[+a.dataset.i2].pic=a.value.trim();saveMeta();flash('Aturan PIC diubah.')};
CHG.tpica=a=>{DB.types[+a.dataset.i2].picAlt=a.value.trim();saveMeta();flash('Aturan PIC diubah.')};
CHG.tdash=a=>{DB.types[+a.dataset.i2].dash=a.checked;saveMeta();flash('Satuan hitung diubah.')};
CHG.tkpi=a=>{DB.types[+a.dataset.i2].kpi=a.value;reindex();saveMeta();flash('Cara penilaian diubah.')};
ACT.tdel=a=>{const i=+a.dataset.i2,n=DB.types[i].name;const u=DB.tickets.filter(t=>t.type===n).length;if(u){S.master.cdel='';flash('','Tipe '+n+' masih dipakai '+u+' tiket, tidak bisa dihapus.');return}if(!delGuard(a,'t:'+n,n))return;DB.types.splice(i,1);DB.types.forEach(t=>{t.parents=t.parents.filter(p=>p!==n)});reindex();saveMeta();flash('Tipe dihapus.')};
ACT.tadd=()=>{const n=val('new_tn');if(!n||DB.types.some(t=>t.name===n)){flash('','Isi nama tipe yang belum dipakai.');return}DB.types.push({name:n,parents:[],req:false,dash:false,kpi:''});reindex();saveMeta();flash('Tipe ditambahkan.')};
CHG.rlink=a=>{const v=a.value.trim();if(v&&(!/^https?:\/\//i.test(v)||!v.includes('{nomor_tiket}'))){flash('','Pola tautan harus diawali http:// atau https:// dan memuat {nomor_tiket}.');return}DB.rules.link=v;saveMeta();flash(v?'Tautan tiket disimpan.':'Tautan tiket dimatikan.')};
CHG.holyear=a=>{S.master.hy=+a.value;render()};
ACT.holadd=()=>{const y=+S.master.hy,d=val('hol_d'),n=(val('hol_n')||'').trim();
 if(!isDate(d)){flash('','Isi tanggal libur.');return}
 if(+d.slice(0,4)!==y){flash('','Tanggal harus di tahun '+y+'. Ganti tahun di pilihan atas untuk tahun lain.');return}
 DB.hol=DB.hol||{};const L=DB.hol[y]=DB.hol[y]||[];
 if(L.some(h=>h.d===d)){flash('','Tanggal '+dshow(d,1)+' sudah ada di daftar libur.');return}
 L.push({d,n:n||'Libur'});L.sort((a,b)=>a.d<b.d?-1:1);holDirty();saveMeta();flash('Hari libur ditambahkan.')};
ACT.holdel=a=>{const y=+S.master.hy,L=(DB.hol&&DB.hol[y])||[];const i=L.findIndex(h=>h.d===a.dataset.d);if(i<0)return;L.splice(i,1);holDirty();saveMeta();flash('Hari libur dihapus.')};
CHG.rsoon=a=>{DB.rules.soon=Math.max(0,+a.value||0);saveMeta();toast('Disimpan.')};
CHG.rloose=a=>{DB.rules.loose=a.checked;saveMeta();toast(a.checked?'Impor data tidak lengkap aktif.':'Impor data tidak lengkap dimatikan.')};
CHG.rweek=a=>{DB.rules.weekend=a.checked;saveMeta();toast('Disimpan.')};
ACT.nowset=()=>{const v=val('now_in');if(v&&!isDate(v)){flash('','Tanggal tidak valid.');return}DB.now=v;NOW_OVERRIDE=v;saveMeta();flash(v?'Tanggal simulasi diatur ke '+dshow(v,1)+'.':'Memakai tanggal hari ini.')};
function backupText(){return JSON.stringify({v:1,at:new Date().toISOString(),meta:{bps:DB.bps,people:DB.people,types:DB.types,rules:DB.rules,kpi:DB.kpi,now:DB.now,hol:DB.hol||{}},tickets:DB.tickets,history:DB.history})}
ACT.bkdl=async()=>{const ok=await saveFile('cadangan-ticket-ops-'+fmtD(new Date())+'.json',backupText(),'application/json');S.master.bkmsg=ok?'Cadangan disiapkan ('+DB.tickets.length+' tiket).':'Browser menolak mengunduh. Pakai Salin ke clipboard.';render()};
ACT.bkcopy=async()=>{const ok=await copyText(backupText());S.master.bkmsg=ok?'Cadangan disalin ke clipboard. Tempel ke file teks dan simpan.':'Clipboard ditolak browser. Pakai Unduh cadangan.';render()};
/* cadangan otomatis harian (mode server, Admin): disimpan di Vercel Blob, dijalankan Vercel Cron */
const ABK={loaded:false,busy:'',err:'',d:null,confirm:''};
async function loadAutoBk(){if(ABK.busy==='load')return;ABK.busy='load';ABK.err='';
 try{const r=await Remote.api('backup');if(r.status===200&&r.j)ABK.d=r.j;else ABK.err=(r.j&&r.j.error)||'Daftar cadangan tidak bisa dimuat.'}catch(e){ABK.err='Tidak bisa menghubungi server.'}
 ABK.loaded=true;ABK.busy='';if(S.page==='master')render()}
const kb=n=>n>=1048576?(n/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(n/1024))+' KB';
const wib=(iso,y)=>{const d=new Date(iso);if(isNaN(d))return '–';const o={timeZone:'Asia/Jakarta',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'};if(y)o.year='numeric';return d.toLocaleString('id-ID',o).replace(/\s*pukul\s*/,', ')};
function autoBkHtml(){
 if(!(Remote.on&&Remote.role==='admin'))return '';
 if(!ABK.loaded&&!ABK.busy)setTimeout(loadAutoBk,0);
 const d=ABK.d,st=d&&d.status;let h='<hr class="dv"><h3>Cadangan otomatis harian</h3><p class="sub">Dibuat server setiap hari sekitar pukul 02.00 WIB ke Vercel Blob (private). Cadangan lama baru dihapus setelah cadangan baru berhasil disimpan dan diperiksa.</p>';
 if(!d){h+=`<p class="sub">${ABK.err?'<span class="err">'+esc(ABK.err)+'</span>':'Memuat...'}</p>`;return h}
 if(!d.blob)h+='<p class="rule">Blob store belum terhubung. Di Vercel buka Storage, buat Blob store (private), lalu Connect ke project ini dan Redeploy.</p>';
 if(!d.cron)h+='<p class="rule">CRON_SECRET belum diatur di Environment Variables Vercel, jadi jadwal harian belum berjalan.</p>';
 if(st)h+=st.ok?`<p class="sub"><span class="tag ok">Terakhir berhasil</span> ${esc(wib(st.at,1))} WIB, ${st.tickets} tiket${st.by==='manual'?' (manual)':''}.</p>`:`<p class="sub"><span class="tag warn">Terakhir gagal</span> ${esc(wib(st.at,1))} WIB: ${esc(st.error||'')}${st.lastOk?' Cadangan berhasil terakhir: '+esc(wib(st.lastOk.at))+'.':''}</p>`;
 else if(d.blob)h+='<p class="sub">Belum ada cadangan otomatis.</p>';
 if(d.items&&d.items.length)h+=`<p class="sub" style="margin-top:6px">Disimpan ${d.items.length} dari maksimal ${d.keep} cadangan terakhir.</p><table class="mt" style="margin-top:6px"><tr><th>Waktu (WIB)</th><th>Tiket</th><th>Ukuran</th><th></th></tr>${d.items.map((x,i)=>`<tr><td style="white-space:nowrap">${esc(wib(x.at))}</td><td>${x.tickets==null?'–':x.tickets}</td><td style="white-space:nowrap">${kb(x.size)}</td><td style="white-space:nowrap"><button class="lnk" data-a="abkdl" data-i2="${i}"${ABK.busy?' disabled':''}>Unduh</button> <button class="lnk${ABK.confirm===x.file?' dng':''}" data-a="abkrs" data-i2="${i}"${ABK.busy?' disabled':''}>${ABK.confirm===x.file?'Klik lagi untuk memulihkan':'Pulihkan'}</button></td></tr>`).join('')}</table>`;
 if(ABK.err)h+=`<div class="err" style="margin-top:8px">${esc(ABK.err)}</div>`;
 h+=`<div class="bar" style="margin-top:8px"><button class="btn" data-a="abknow"${ABK.busy||!d.blob?' disabled':''}>${ABK.busy==='run'?'Membuat cadangan...':'Cadangkan sekarang'}</button><button class="btn" data-a="abkload"${ABK.busy?' disabled':''}>Muat ulang daftar</button></div>`;
 return h}
async function abkFetch(file){const r=await fetch('/api/backup?file='+encodeURIComponent(file),{credentials:'same-origin'});if(!r.ok){let j=null;try{j=await r.json()}catch(e){}throw new Error((j&&j.error)||'Cadangan tidak bisa diunduh.')}return r.text()}
ACT.abkload=()=>{ABK.confirm='';loadAutoBk()};
ACT.abknow=async()=>{if(ABK.busy)return;if(Remote.hasPending()||Remote.busy)await Remote.flush();ABK.busy='run';ABK.err='';render();
 try{const r=await Remote.api('backup',{});if(r.status===200)toast('Cadangan dibuat: '+r.j.tickets+' tiket.');else ABK.err=(r.j&&r.j.error)||'Cadangan gagal.'}catch(e){ABK.err='Tidak bisa menghubungi server.'}
 ABK.busy='';ABK.loaded=false;loadAutoBk()};
ACT.abkdl=async a=>{const x=ABK.d&&ABK.d.items[+a.dataset.i2];if(!x||ABK.busy)return;ABK.busy='dl';render();
 try{const t=await abkFetch(x.file);const ok=await saveFile(x.file.replace(/^backup\//,''),t,'application/json');if(!ok)ABK.err='Browser menolak mengunduh.'}catch(e){ABK.err=e.message}
 ABK.busy='';render()};
ACT.abkrs=async a=>{const x=ABK.d&&ABK.d.items[+a.dataset.i2];if(!x||ABK.busy)return;
 if(ABK.confirm!==x.file){ABK.confirm=x.file;render();setTimeout(()=>{if(ABK.confirm===x.file){ABK.confirm='';if(S.page==='master')render()}},5000);return}
 ABK.confirm='';ABK.busy='rs';render();
 try{const t=await abkFetch(x.file);ABK.busy='';await restoreFrom(t);toast(S.master.bkmsg||'Data dipulihkan.')}catch(e){ABK.busy='';ABK.err=e.message;render()}};
async function restoreFrom(text){
 let d;try{d=JSON.parse(text)}catch(e){S.master.bkmsg='Isi bukan JSON yang valid.';render();return}
 if(!d||!d.meta||!Array.isArray(d.tickets)){S.master.bkmsg='Format cadangan tidak dikenali.';render();return}
 Object.assign(DB,{bps:d.meta.bps||[],people:d.meta.people||[],types:d.meta.types||DB.types,rules:d.meta.rules||DB.rules,kpi:d.meta.kpi||{},now:d.meta.now||'',hol:d.meta.hol||{}});holFill();
 DB.tickets=d.tickets;DB.history=d.history||[];fixLv();ensureYears();NOW_OVERRIDE=DB.now;reindex();
 await Store.clear('tickets');await Store.clear('history');await Store.many('tickets',DB.tickets);await Store.many('history',DB.history.slice().reverse());await saveMeta();
 S.master.bk='';S.master.bkmsg='Data dipulihkan: '+DB.tickets.length+' tiket.';render();
}
CHG.bkfile=a=>{const f=a.files&&a.files[0];if(!f)return;const r=new FileReader();r.onload=()=>restoreFrom(String(r.result||''));r.readAsText(f)};
ACT.bkrestore=()=>{const t=val('bk_text');if(!t){S.master.bkmsg='Pilih file atau tempel isi cadangan dulu.';render();return}restoreFrom(t)};
ACT.seed=async a=>{S.master.ok='Memuat data contoh...';render();await seedData(+a.dataset.n);S.pen.year=0;S.cap.year=0;S.master.ok='Data contoh dimuat: '+DB.tickets.length+' tiket. Tanggal simulasi 15 Jun 2027.';render()};
const DELG=[['Data tiket',[['tik','Tiket',()=>DB.tickets.length+' tiket'],['riw','Riwayat perubahan',()=>DB.history.length+' catatan']]],['Master data',[['pers','Personil',()=>DB.people.length+' orang, nama asli ikut terhapus'],['bp','Business process',()=>DB.bps.length+' item'],['tipe','Tipe tiket dan aturan jatuh tempo',()=>DB.defs?'dikembalikan ke setelan awal yang disimpan':'dikembalikan ke bawaan'],['kpi','Pengaturan IKU',()=>'target, rumus, dan tahun IKU dikembalikan ke bawaan']]],['Lainnya',[['sim','Tanggal simulasi',()=>DB.now?dshow(DB.now,1):'tidak dipakai']]]];
function delTree(){const D=S.master.del||(S.master.del={});
 return '<div class="tree2">'+DELG.map(([g,items])=>{const all=items.every(([k])=>D[k]);return `<div class="tg"><label class="chk"><input type="checkbox" data-c="delgrp" data-g="${esc(g)}"${all?' checked':''}><b>${esc(g)}</b></label>${items.map(([k,l,n])=>`<label class="chk tk"><input type="checkbox" data-c="delck" data-k="${k}"${D[k]?' checked':''}><span>${esc(l)}<small>${esc(n())}</small></span></label>`).join('')}</div>`}).join('')+'</div>'}
CHG.delck=a=>{S.master.del=S.master.del||{};S.master.del[a.dataset.k]=a.checked;S.master.confirm='';render()};
CHG.delgrp=a=>{const g=DELG.find(x=>x[0]===a.dataset.g);S.master.del=S.master.del||{};g[1].forEach(([k])=>S.master.del[k]=a.checked);S.master.confirm='';render()};
ACT.delrun=async()=>{const D=S.master.del||{};const sel=Object.keys(D).filter(k=>D[k]);
 if(!sel.length){flash('','Belum ada jenis data yang dicentang.');return}
 if((D.pers||D.bp)&&!D.tik&&DB.tickets.length){flash('','Personil dan business process dipakai oleh tiket. Centang Tiket juga, atau hapus tiketnya dulu.');return}
 if(S.master.confirm!=='del'){S.master.confirm='del';render();setTimeout(()=>{if(S.master.confirm==='del'){S.master.confirm='';if(S.page==='master')render()}},5000);return}
 S.master.confirm='';
 if(D.tik){DB.tickets=[];reindex();await Store.clear('tickets');S.tiket.sel=null;S.tiket.mode=null}
 if(D.riw){DB.history=[];await Store.clear('history')}
 if(D.pers){DB.people=[];REF={};saveRef();ALIAS={};saveAlias()}
 if(D.bp)DB.bps=[];
 if(D.tipe){DB.types=defTypes();DB.rules={soon:2,weekend:false};reindex()}
 if(D.kpi){DB.kpi={};ensureYears()}
 if(D.sim){DB.now='';NOW_OVERRIDE=''}
 saveMeta();S.master.del={};flash('Data yang dicentang sudah dihapus.')};
ACT.defsave=()=>{DB.defs={at:new Date().toISOString(),types:clone(DB.types),hol:clone(DB.hol||{})};saveDefs();flash('Tipe tiket ('+DB.defs.types.length+') dan hari libur ('+defHolN(DB.defs.hol)+') sekarang dijadikan setelan awal.')};
ACT.defclear=()=>{DB.defs=null;saveDefs();flash('Setelan awal tipe tiket dan hari libur kembali ke bawaan aplikasi.')};
ACT.wipe=async()=>{if(S.master.confirm!=='wipe'){S.master.confirm='wipe';render();setTimeout(()=>{S.master.confirm='';if(S.page==='master')render()},4000);return}S.master.confirm='';await clearAll();S.master.ok='Aplikasi dikembalikan ke setelan awal.';render()};

ACT.refdl=async()=>{const q=s=>'"'+String(s||'').replace(/"/g,'""')+'"';const L=['kode,alias,nama,level,kapasitas'].concat(DB.people.map(p=>[p.name,(ALIAS[p.name]||[]).join('; '),REF[p.name]||'',p.level,p.cap||''].map(q).join(',')));const ok=await saveFile('referensi-petugas.csv',L.join('\n'),'text/csv');S.master.refmsg=ok?'File referensi disiapkan. Simpan di tempat aman.':'Browser menolak mengunduh file.';render()};
CHG.reffile=a=>{const f=a.files&&a.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const rows=parseCSV(String(r.result||''));if(rows.length<2){S.master.refmsg='File kosong atau tidak ada baris data.';render();return}
 const h=rows[0].map(x=>x.trim().toLowerCase());const ic=h.findIndex(x=>/^(kode|code|id)$/.test(x)),inm=h.findIndex(x=>/^(nama|name)$/.test(x)),il=h.findIndex(x=>/^(level|jabatan)$/.test(x)),ik=h.findIndex(x=>/^(kapasitas|capacity|cap)$/.test(x)),ia=h.findIndex(x=>/^(alias|alias jira|jira)$/.test(x));
 if(ic<0||inm<0){S.master.refmsg='Kolom kode dan nama tidak ditemukan di baris pertama.';render();return}
 const lvN=x=>{const k=String(x||'').trim().toLowerCase().replace(/\s+/g,' ');if(/^staf(f| general)?$/.test(k))return 'Staff';return LEVELS.find(l=>l.toLowerCase()===k)||''};
 let n=0,add=0,upd=0,capn=0,aln=0;const bad=new Set();for(const r2 of rows.slice(1)){const c=(r2[ic]||'').trim(),v=(r2[inm]||'').trim();if(!c||!v)continue;REF[c]=v;n++;if(ia>=0){const L=(r2[ia]||'').split(/[;|]/).map(x=>x.trim()).filter(Boolean);if(L.length)ALIAS[c]=L;else delete ALIAS[c];aln+=L.length}const raw=il>=0?(r2[il]||'').trim():'';const lv=lvN(raw);if(il>=0&&raw&&!lv)bad.add(raw);const kv=ik>=0?Math.round(+String(r2[ik]||'').replace(',','.')):NaN;let p=personOf(c);if(!p){p={name:c,level:lv||'Staff',cap:defCap(lv||'Staff'),teams:[]};DB.people.push(p);add++}else if(lv&&p.level!==lv){p.level=lv;upd++}if(ik>=0&&kv>=1&&p.cap!==kv){p.cap=kv;capn++}}
 saveRef();if(ia>=0)saveAlias();saveMeta();S.master.refmsg=n+' nama dimuat'+(aln?', '+aln+' alias':'')+(add?', '+add+' kode baru ditambahkan':'')+(upd?', '+upd+' level diperbarui':'')+(capn?', '+capn+' kapasitas diperbarui':'')+'.'+(il<0?' Kolom level tidak ditemukan, level tidak diubah.':'')+(bad.size?' Level tidak dikenali: '+[...bad].join(', ')+' (yang valid: '+LEVELS.join(', ')+').':'');render()};r.readAsText(f)};

/* akun User: muat nama petugas dari header (hanya kode dan nama, disimpan di browser ini) */
CHG.reffileu=a=>{const f=a.files&&a.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{a.value='';const rows=parseCSV(String(r.result||''));
 if(rows.length<2){toast('The file is empty or has no data rows.','err');return}
 const h=rows[0].map(x=>x.trim().toLowerCase());const ic=h.findIndex(x=>/^(kode|code|id)$/.test(x)),inm=h.findIndex(x=>/^(nama|name)$/.test(x));
 if(ic<0||inm<0){toast('No code and name columns found in the first row.','err');return}
 const ia=h.findIndex(x=>/^(alias|alias pengguna|user alias)$/.test(x));let n=0,aln=0;for(const r2 of rows.slice(1)){const c=(r2[ic]||'').trim(),v=(r2[inm]||'').trim();if(!c||!v||!personOf(c))continue;REF[c]=v;n++;if(ia>=0){const L=(r2[ia]||'').split(/[;|]/).map(x=>x.trim()).filter(Boolean);if(L.length)ALIAS[c]=L;else delete ALIAS[c];aln+=L.length}}
 saveRef();if(ia>=0)saveAlias();render();toast(n+' names loaded'+(aln?', '+aln+' alias':'')+'. '+DB.people.filter(p=>REF[p.name]).length+' of '+DB.people.length+' codes now have a name.',n?'':'err')};r.readAsText(f)};
