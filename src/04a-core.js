/* ============ UI core ============ */
const S={page:'ringkasan',toast:'',
 tiket:{q:'',status:'',bp:'',type:'',pic:'',card:'',page:1,mode:null,sel:null,errs:[],form:{},msg:''},
 imp:{text:'',hdr:null,rows:null,map:{},auto:true,update:true,res:null,name:''},
 cek:{from:'',to:'',dur:3,lv:{'Manager':false,'Lead Specialist':true,'Specialist':true,'Staff':true},bp:''},
 rw:{q:'',field:'',page:1},
 bp:{name:'',view:'gantt',from:'',span:28,f:'all',pic:'',page:1,month:''},
 master:{tab:'umum',year:0,confirm:'',fb:null,bk:'',bkmsg:'',refmsg:'',ok:'',err:''},
 pen:{year:0,bp:'',ys:'',p1:1,p2:1,p3:1,sel:null,draft:null,msg:''},
 cap:{tab:'unit',year:0,q:0,mode:'saja',pStaf:'',pSpec:'',pLead:'',pgS:1,pgP:1,pgL:1,pgO:1}};
const PAGES={},ACT={},CHG={},INP={};
const $=(s,r)=>(r||document).querySelector(s);
const val=id=>{const e=document.getElementById(id);return e?e.value.trim():''};
const chk=id=>{const e=document.getElementById(id);return !!(e&&e.checked)};
const opts=(list,sel,blank)=>(blank!=null?`<option value="">${esc(blank)}</option>`:'')+list.map(x=>{const v=typeof x==='object'?x.v:x,l=typeof x==='object'?x.l:x;return `<option value="${esc(v)}"${String(v)===String(sel)?' selected':''}>${esc(l)}</option>`}).join('');
function defYear(){const ys=Object.keys(DB.kpi).map(Number).sort();const td=today();for(const y of ys)if(td<=DB.kpi[y].recTo)return y;return ys[ys.length-1]||+td.slice(0,4)}
function defQ(y){const ty=+today().slice(0,4);return ty===+y?qOfDate(today()):(ty>y?4:1)}
const yearOpts=()=>Object.keys(DB.kpi).map(Number).sort().map(y=>({v:y,l:'Tahun KPI '+y}));
function pager(total,page,per,key){
 const pages=Math.max(1,Math.ceil(total/per));const a=(page-1)*per+1,b=Math.min(total,page*per);
 return `<div class="pg"><span>${total?`Menampilkan ${a}–${b} dari ${total}`:'Tidak ada data'}</span><button class="btn" data-a="pg" data-k="${key}" data-d="-1"${page<=1?' disabled':''}>Sebelumnya</button><span>Halaman ${page} dari ${pages}</span><button class="btn" data-a="pg" data-k="${key}" data-d="1"${page>=pages?' disabled':''}>Berikutnya</button></div>`;
}
const slice=(L,page,per)=>L.slice((page-1)*per,page*per);
function stTag(t){const s=status(t);const c={run:'ok',late:'bad',done:'done',soon:''}[s.k];return `<span class="tag ${c}">${esc(s.label)}</span>`}
function toast(m){S.toast=m;const old=$('.toast');if(old)old.remove();const d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=m;document.body.appendChild(d);setTimeout(()=>{d.remove();if(S.toast===m)S.toast=''},3200)}
function saveFile(name,text,mime){
 return (async()=>{
  try{if(window.claude&&claude.use){const d=await claude.use('downloads');if(d){await d.save({filename:name,data:new Blob([text],{type:mime||'text/plain'})});return true}}}catch(e){}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:mime||'text/plain'}));a.download=name;document.body.appendChild(a);a.click();a.remove();return true}catch(e){return false}
 })();
}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){return false}}

function shell(main,kpi){
 const on=k=>S.page===k||(k==='ringkasan'&&S.page==='bp');
 const adm=Remote.on?Remote.role==='admin':true;
 const nav=(k,l)=>`<a href="#${k}" class="${on(k)?'on':''}" data-a="nav" data-p="${k}">${l}</a>`;
 return `<div class="app"><nav class="sb" aria-label="Menu utama"><b>Ticket Ops</b>${nav('ringkasan','Ringkasan')}${nav('cek','Cek kepadatan')}${nav('tiket','Data tiket')}${nav('riwayat','Riwayat perubahan')}${adm?nav('master','Master data'):''}<small>KPI</small>${adm?nav('penandaan','Penandaan tiket'):''}${nav('capaian','Capaian')}${DB.now?`<div class="sim">Tanggal simulasi<br><b style="display:inline;padding:0;font-size:13px">${dshow(DB.now,1)}</b></div>`:''}${Remote.on?`<div class="sim">Masuk sebagai <b style="display:inline;padding:0;font-size:13px">${Remote.role==='admin'?'Admin':'User'}</b><br><span id="sync">${syncText()}</span><br><button class="btn" data-a="logout" style="min-height:30px;margin-top:8px">Keluar</button></div>`:''}${Store.ok||Remote.on?'':'<div class="sim warn">Penyimpanan browser tidak tersedia di tampilan ini. Data akan hilang saat ditutup. Buka file aplikasi langsung untuk menyimpan.</div>'}</nav><main class="mn${kpi?' k':''}" id="mn">${main}</main></div>`;
}
const KPIPAGES=['penandaan','capaian'];
function render(){
 if(Remote.on&&!Remote.authed){$('#app').innerHTML=loginView();return}
 if(Remote.on&&Remote.role!=='admin'&&(S.page==='master'||S.page==='penandaan'))S.page='ringkasan';
 const fn=PAGES[S.page]||PAGES.ringkasan;
 const sc=window.scrollY;const ae=document.activeElement;const aid=ae&&ae.id;let sel=null;try{sel=ae&&ae.selectionStart}catch(e){}
 $('#app').innerHTML=shell(fn(),KPIPAGES.includes(S.page)||(S.page==='master'&&S.master.tab==='kpi'));
 window.scrollTo(0,sc);
 if(aid){const e=document.getElementById(aid);if(e&&e.type!=='date'){e.focus();try{if(sel!=null)e.setSelectionRange(sel,sel)}catch(x){}}}
}
function go(p){S.page=p;if(location.hash!=='#'+p){try{location.hash=p}catch(e){}}window.scrollTo(0,0);render()}
ACT.nav=a=>go(a.dataset.p);
ACT.pg=a=>{const [o,k]=a.dataset.k.split('.');S[o][k]=Math.max(1,S[o][k]+(+a.dataset.d));render()};
const cardNames={late:'Terlambat',today:'Jatuh tempo hari ini',week:'Jatuh tempo minggu ini',run:'Berjalan',soon:'Akan datang'};
function weekRange(){const td=today();const dw=dow(td);if(dw===6||dw===0){const ws=addDays(td,dw===6?2:1);return {ws,we:addDays(ws,4),next:true}}return {ws:td,we:addDays(td,5-dw),next:false}}
function cardTest(t,k){const td=today();if(k==='late')return t.end<td;if(k==='today')return t.end===td;if(k==='week'){const w=weekRange();return t.end>=w.ws&&t.end<=w.we}if(k==='run')return t.start<=td&&t.end>=td;if(k==='soon')return t.start>td;return true}

/* ============ Ringkasan ============ */
PAGES.ringkasan=()=>{
 const td=today(),w=weekRange();
 const units=DB.tickets.filter(t=>!t.done&&T(t.type).dash);
 const c={late:0,today:0,week:0,run:0,soon:0};
 for(const t of units)for(const k in c)if(cardTest(t,k))c[k]++;
 const bpc=new Map();for(const t of units){const o=bpc.get(t.bp)||{n:0,late:0};o.n++;if(t.end<td)o.late++;bpc.set(t.bp,o)}
 const arr=[...bpc.entries()].sort((a,b)=>b[1].n-a[1].n);
 const cols=[[],[],[]],tot=[0,0,0];
 for(const e of arr){let i=tot.indexOf(Math.min(...tot));cols[i].push(e);tot[i]+=e[1].n}
 const tree=cols.map((cl,i)=>cl.length?`<div class="cl" style="flex:${tot[i]}">${cl.map(([n,o],j)=>`<button class="bx ${j%3===1?'b2':j%3===2?'b3':''}" style="flex:${o.n}" data-a="openbp" data-bp="${esc(n)}"><b>${o.n}</b><span>${esc(n)}</span>${o.late?`<br><span class="lt">${o.late} terlambat</span>`:''}</button>`).join('')}</div>`:'').join('');
 const od=DB.tickets.filter(t=>!t.done&&t.end<td).sort((a,b)=>a.end<b.end?1:-1);
 const ny=DB.tickets.filter(t=>T(t.type).kpi&&(t.kpiYear===''||t.kpiYear==null));
 const MAXL=1000;
 const odH=od.slice(0,MAXL).map(t=>`<div class="nl" data-a="open" data-id="${esc(t.id)}"><b>${esc(t.id)}</b> ${esc(t.title)}<small>${esc(nm(t.pic))}, ${esc(t.type)}, end date ${dshow(t.end)}</small><span class="lt">Terlambat ${diffDays(t.end,td)} hari</span></div>`).join('');
 const nyH=ny.slice(0,MAXL).map(t=>`<div class="nl" data-a="openpen" data-id="${esc(t.id)}"><b>${esc(t.id)}</b> ${esc(t.title)}<small>${esc(nm(t.pic))}, ${esc(t.type)}, rekam ${dshow(t.rec,1)}, end date ${dshow(t.end,1)}</small><span class="kp">${esc(whyNoYear(t))}</span></div>`).join('');
 return `<h1>Ringkasan</h1><p class="sub">Pekerjaan yang kamu tandai selesai tidak dihitung. Satuan hitung: ${DB.types.filter(t=>t.dash).map(t=>esc(t.name)).join(', ')||'belum ada tipe yang dipilih'}. Tiket anak ikut induknya. ${DB.tickets.length?'':'Belum ada data: tambahkan tiket di Data tiket, atau muat data contoh di Master data.'}</p>
<div class="cards">
<button class="cd r" data-a="card" data-k="late"><b>${c.late}</b><span>Terlambat</span></button>
<button class="cd" data-a="card" data-k="today"><b>${c.today}</b><span>Jatuh tempo hari ini</span></button>
<button class="cd" data-a="card" data-k="week"><b>${c.week}</b><span>${w.next?'Jatuh tempo minggu depan (Sen–Jum)':'Jatuh tempo minggu ini (Sen–Jum, mulai hari ini)'}</span></button>
<button class="cd" data-a="card" data-k="run"><b>${c.run}</b><span>Berjalan</span></button>
<button class="cd" data-a="card" data-k="soon"><b>${c.soon}</b><span>Akan datang</span></button>
</div>
<div class="row" style="align-items:stretch;flex-wrap:nowrap">
<div class="card" style="flex:2;min-width:0"><h2>${units.length} pekerjaan belum selesai per business process</h2><span class="sub">Ukuran kotak mengikuti jumlah pekerjaan. Klik untuk membuka Gantt atau Kalender.</span>
${units.length?`<div class="tree">${tree}</div>`:'<p class="sub">Belum ada pekerjaan yang berjalan.</p>'}
${w.next?'<p class="sub" style="margin-top:12px">Sabtu dan Minggu: kartu ketiga menghitung Senin sampai Jumat minggu depan.</p>':''}</div>
<div class="attw"><div class="card att"><h2>Perlu perhatian</h2><span class="sub">Semua tiket ditampilkan. Kalau banyak, daftar digulir di dalam kartu ini.</span>
<h3>Lewat end date, belum selesai (${od.length})</h3>${odH||'<p class="sub">Tidak ada.</p>'}${od.length>MAXL?`<p class="sub">Dan ${od.length-MAXL} lainnya. Pakai filter Terlambat di Data tiket.</p>`:''}
<p class="sub" style="margin-top:8px">Kalau sudah selesai, isi tanggal selesai di Data tiket.</p>
<h3 style="margin-top:20px">Tahun KPI belum ditentukan (${ny.length})</h3>${nyH||'<p class="sub">Tidak ada.</p>'}
<p class="sub" style="margin-top:8px">Buka Penandaan tiket untuk mengisi Tahun KPI, atau pilih Tidak diukur supaya tidak muncul lagi di sini.</p></div></div></div>`;
};
ACT.card=a=>{Object.assign(S.tiket,{card:a.dataset.k,q:'',status:'',bp:'',type:'',pic:'',page:1,mode:null,sel:null});go('tiket')};
ACT.open=a=>{Object.assign(S.tiket,{card:'',q:a.dataset.id,status:'',bp:'',type:'',pic:'',page:1,mode:'edit',sel:a.dataset.id,errs:[]});go('tiket')};
ACT.openpen=a=>{const o=owner(byId(a.dataset.id))||byId(a.dataset.id);S.pen.year=S.pen.year||defYear();S.pen.ys='blank';S.pen.sel=T(o.type).kpi==='wp'?o.id:null;S.pen.draft=null;go('penandaan')};
ACT.openbp=a=>{S.bp.name=a.dataset.bp;S.bp.page=1;S.bp.from='';go('bp')};

/* ============ Cek kepadatan ============ */
function workDays(from,to){const out=[];for(let d=from,g=0;d<=to&&g<62;d=addDays(d,1),g++){const w=dow(d);if(DB.rules.weekend||(w!==0&&w!==6))out.push(d)}return out}
PAGES.cek=()=>{
 const c=S.cek;if(!c.from)c.from=today();if(!c.to)c.to=addDays(c.from,13);
 if(c.to<c.from)c.to=c.from;if(diffDays(c.from,c.to)>30)c.to=addDays(c.from,30);
 const days=workDays(c.from,c.to);
 const ppl=DB.people.filter(p=>c.lv[p.level]&&(!c.bp||!(p.teams&&p.teams.length)||p.teams.includes(c.bp)));
 const load=new Map();
 for(const p of ppl){const arr=new Array(days.length).fill(0);for(const t of (BYPIC.get(p.name)||[])){if(t.done||t.type==='AD Request'||t.type==='RFC Request')continue;if(t.end<c.from||t.start>c.to)continue;for(let i=0;i<days.length;i++)if(days[i]>=t.start&&days[i]<=t.end)arr[i]++}load.set(p.name,arr)}
 const cls=r=>r>=1?'l3':r>=.8?'l2':r>=.5?'l1':'l0';
 const head=days.map(d=>`<th class="c" style="text-align:center;padding:8px 2px">${d.slice(8)}<small>${MON[+d.slice(5,7)-1]}</small></th>`).join('');
 const rowsH=ppl.map(p=>{const a=load.get(p.name);const cap=p.cap||1;const avg=a.length?mean(a)/cap:0;return `<tr><td><b>${esc(nm(p.name))}</b><small>${esc(p.level)}, kapasitas ${p.cap}</small></td>${a.map(x=>`<td class="c ${cls(x/cap)}" title="${x} tiket dari kapasitas ${cap}">${x}</td>`).join('')}<td style="white-space:nowrap">${Math.round(avg*100)}%</td></tr>`}).join('');
 const dur=Math.max(1,Math.min(+c.dur||1,days.length||1));
 const recs=[];for(const p of ppl){const a=load.get(p.name),cap=p.cap||1;for(let i=0;i+dur<=a.length;i++){const w=a.slice(i,i+dur);recs.push({p,from:days[i],to:days[i+dur-1],avg:mean(w)/cap,max:Math.max(...w)/cap,raw:mean(w)})}}
 recs.sort((x,y)=>x.avg-y.avg||x.max-y.max);
 const best=[];const used=new Set();for(const r of recs){const k=r.p.name;if(used.has(k))continue;used.add(k);best.push(r);if(best.length>=5)break}
 const over=days.map((d,i)=>({d,n:ppl.filter(p=>load.get(p.name)[i]/(p.cap||1)>=1).map(p=>nm(p.name))})).filter(x=>x.n.length).sort((a,b)=>b.n.length-a.n.length).slice(0,5);
 return `<h1>Cek kepadatan</h1><p class="sub">Dipakai sebelum kamu menentukan mulai dan selesai di aplikasi utama. Beban tiap orang dihitung dari tiket yang belum selesai pada setiap hari kerja (semua level tiket, kecuali AD dan RFC Request).</p>
<div class="card" style="margin-bottom:16px"><div class="bar" style="align-items:flex-end">
<label class="f" style="margin:0">Dari<input id="ck_from" type="date" value="${c.from}" data-c="ck" style="width:150px"></label>
<label class="f" style="margin:0">Sampai<input id="ck_to" type="date" value="${c.to}" data-c="ck" style="width:150px"></label>
<label class="f" style="margin:0">Durasi pekerjaan (hari kerja)<input id="ck_dur" type="number" min="1" max="30" value="${c.dur}" data-c="ck" style="width:120px"></label>
<label class="f" style="margin:0">Tim business process<select id="ck_bp" data-c="ck" style="width:180px">${opts(DB.bps.map(b=>b.name),c.bp,'Semua')}</select></label></div>
<div class="bar"><span class="sub" style="margin:0">Level PIC:</span>${LEVELS.map(l=>`<label class="chk"><input type="checkbox" data-c="cklv" data-l="${l}"${c.lv[l]?' checked':''}>${l}</label>`).join(' ')}</div></div>
${!ppl.length?'<div class="card"><p class="sub">Belum ada personil yang cocok. Tambahkan di Master data.</p></div>':`
<div class="card" style="margin-bottom:16px"><h2>Beban per orang per hari</h2><span class="sub">Angka adalah jumlah tiket aktif. Warna menunjukkan perbandingan dengan kapasitas per hari.</span>
<table class="hm"><tr><th>PIC</th>${head}<th>Rata-rata</th></tr>${rowsH}</table>
<p class="sub" style="margin-top:8px"><span class="tag l0">di bawah 50%</span> <span class="tag l1">50–79%</span> <span class="tag l2">80–99%</span> <span class="tag l3">100% atau lebih</span></p></div>
<div class="row"><div class="card"><h2>Rekomendasi untuk ${dur} hari kerja</h2><span class="sub">Periode paling longgar per PIC dalam rentang tanggal di atas.</span>
${best.length?best.map((r,i)=>`<div class="nl" style="cursor:default"><b>${i+1}. ${esc(nm(r.p.name))}</b>, ${dshow(r.from)} sampai ${dshow(r.to)}<small>${esc(r.p.level)}. Rata-rata ${num1(r.raw)} dari ${r.p.cap} tiket per hari (${Math.round(r.avg*100)}%)${r.max>=1?'. Ada hari yang penuh.':''}</small></div>`).join(''):'<p class="sub">Rentang tanggal terlalu pendek untuk durasi ini.</p>'}</div>
<div class="card"><h2>Hindari</h2><span class="sub">Hari dengan PIC yang sudah penuh.</span>
${over.length?over.map(o=>`<div class="nl" style="cursor:default"><b>${dshow(o.d)}</b><small>${o.n.length} PIC penuh: ${esc(o.n.slice(0,6).join(', '))}${o.n.length>6?' dan lainnya':''}</small></div>`).join(''):'<p class="sub">Tidak ada hari yang penuh di rentang ini.</p>'}</div></div>`}`;
};
CHG.ck=()=>{const c=S.cek;c.from=val('ck_from')||c.from;c.to=val('ck_to')||c.to;c.dur=+val('ck_dur')||1;c.bp=val('ck_bp');render()};
CHG.cklv=a=>{S.cek.lv[a.dataset.l]=a.checked;render()};
