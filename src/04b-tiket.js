/* ============ Data tiket ============ */
const PER=50;
const SORTV={ky:t=>t.kpiYear==='none'?9998:(t.kpiYear===''||t.kpiYear==null||!T(t.type).kpi)?9999:+t.kpiYear||9999,id:t=>t.id,title:t=>t.title.toLowerCase(),bp:t=>t.bp.toLowerCase(),type:t=>t.type.toLowerCase(),parent:t=>t.parent||'',pic:t=>nm(t.pic).toLowerCase(),rec:t=>t.rec,per:t=>t.start+t.end,st:t=>({od:0,ds:1,ip:2,ns:3,cl:4,cot:5,np:6})[status(t).k]};
const TCOLS=[['ky','Tahun IKU',7],['id','ID',8],['title','Judul',14],['bp','Business process',12],['type','Tipe',11],['parent','Induk',8],['pic','PIC',7],['rec','Rekam',6],['per','Periode',10],['st','Status',10]];
const YPAL=[['#CAF0F8','#03045E'],['#D4F0D8','#1E5B2C'],['#FFE8B8','#6B4300'],['#E4DBFA','#43287F'],['#FBD7EA','#7A1F55'],['#C9DEF7','#12356B']];
function yearBadge(t){const y=t.kpiYear;if(y==='none')return '<span class="yb" style="background:#E8ECF1;color:#5B6675" title="Tidak diukur">n/a</span>';if(y===''||y==null||!T(t.type).kpi)return '<span class="mut" title="Tahun IKU kosong">–</span>';const c=YPAL[((+y||0)%YPAL.length+YPAL.length)%YPAL.length];return `<span class="yb" style="background:${c[0]};color:${c[1]}">${esc(y)}</span>`}
const tper=()=>perOf('tiket');
function tiketFiltered(){
 const f=S.tiket,q=f.q.toLowerCase();let L=DB.tickets;
 if(f.card)L=L.filter(t=>counted(t)&&!t.done&&!t.cx&&T(t.type).dash&&cardTest(t,f.card));
 if(q)L=L.filter(t=>t.id.toLowerCase().includes(q)||t.title.toLowerCase().includes(q)||t.pic.toLowerCase().includes(q)||nm(t.pic).toLowerCase().includes(q));
 if(f.bp)L=L.filter(t=>f.bp==='__none'?!t.bp:f.bp==='__inc'?incomplete(t):t.bp===f.bp);if(f.type)L=L.filter(t=>t.type===f.type);if(f.pic)L=L.filter(t=>t.pic===f.pic);
 if(f.status)L=L.filter(t=>status(t).k===f.status);
 if(f.nokpi)L=L.filter(t=>!t.cx&&T(t.type).kpi&&(t.kpiYear===''||t.kpiYear==null));
 if(f.noext)L=L.filter(t=>!isExt(t));
 if(f.due)L=L.filter(t=>counted(t)&&!t.done&&!t.cx&&T(t.type).dash&&t.end===f.due);
 const s=f.sort||{k:'id',d:-1},g=SORTV[s.k]||SORTV.id;
 const cmp=(a,b)=>{const x=g(a),y=g(b);return typeof x==='number'?x-y:String(x).localeCompare(String(y),'id',{numeric:true})};
 return L.slice().sort((a,b)=>s.d*cmp(a,b)||b.id.localeCompare(a.id,'id',{numeric:true}));
}

const incomplete=t=>!t.cx&&(!t.bp||(T(t.type).req&&T(t.type).parents.length>0&&!t.parent));
const BPF=()=>[{v:'__inc',l:'(data belum lengkap)'},{v:'__none',l:'(BP belum diisi)'}].concat(bpList());
const BPE=ty=>(bpOpt(ty)?[{v:'',l:'(belum diisi)'}]:[]).concat(bpList());
const tfActive=()=>{const f=S.tiket;return tfCount()>0||!!f.q||!!f.card||!!f.due};
function tfCount(){const f=S.tiket;return [f.status,f.bp,f.type,f.pic].filter(Boolean).length+(f.nokpi?1:0)+(f.noext?1:0)}
function fsClose(){const e=document.querySelector('.msheet.fsheet');if(e)e.remove()}
ACT.tflt=()=>{fsClose();const f=S.tiket;const bd=document.createElement('div');bd.className='msheet fsheet';
 bd.innerHTML=`<div class="mbd" data-x></div><div class="mpn" role="dialog" aria-label="Filter tiket"><i class="mgr"></i><h2 style="margin:6px 0 10px">Filter</h2>
<label class="f">Status<select id="fs_status">${opts([{v:'ns',l:'Not Started'},{v:'ip',l:'In Progress'},{v:'ds',l:'Due Soon'},{v:'od',l:'Overdue'},{v:'cot',l:'Completed On Time'},{v:'cl',l:'Completed Late'},{v:'np',l:'Not Proceeded'}],f.status,'Semua status')}</select></label>
<label class="f">Business process<select id="fs_bp">${opts(BPF(),f.bp,'Semua process')}</select></label>
<label class="f">Tipe tiket<select id="fs_type">${opts(DB.types.map(t=>t.name),f.type,'Semua tipe')}</select></label>
<label class="f">PIC<select id="fs_pic">${opts(picOpts(),f.pic,'Semua PIC')}</select></label>
<label class="sw" style="margin:12px 0 4px"><input type="checkbox" id="fs_nokpi"${f.nokpi?' checked':''}><i></i><span>Tanpa Tahun IKU</span></label>
<label class="sw" style="margin:8px 0 4px"><input type="checkbox" id="fs_noext"${f.noext?' checked':''}><i></i><span>Sembunyikan eksternal</span></label>
<div class="fsb"><button class="btn" data-a="fsreset">Reset</button><button class="btn pri" data-a="fsapply">Terapkan</button></div></div>`;
 document.body.appendChild(bd);bd.addEventListener('click',e=>{if(e.target.closest('[data-x]'))fsClose()})};
ACT.fsapply=()=>{const g=id=>document.getElementById(id).value;Object.assign(S.tiket,{status:g('fs_status'),bp:g('fs_bp'),type:g('fs_type'),pic:g('fs_pic'),nokpi:document.getElementById('fs_nokpi').checked,noext:document.getElementById('fs_noext').checked,page:1});fsClose();render()};
ACT.tfreset=()=>{Object.assign(S.tiket,{q:'',status:'',bp:'',type:'',pic:'',nokpi:false,noext:false,card:'',due:'',page:1});render()};
ACT.fsreset=()=>{Object.assign(S.tiket,{status:'',bp:'',type:'',pic:'',nokpi:false,noext:false,page:1});fsClose();render()};
ACT.tsort=a=>{const f=S.tiket,k=a.dataset.k,s=f.sort||{k:'id',d:-1};f.sort=s.k===k?{k,d:-s.d}:{k,d:1};f.page=1;render()};
function tiketTable(){
 const L=tiketFiltered();const f=S.tiket;const per=tper();const pages=Math.max(1,Math.ceil(L.length/per));if(f.page>pages)f.page=pages;const s=f.sort||{k:'id',d:-1};
 const rin=new Set(DB.tickets.map(x=>x.related).filter(Boolean));
 const rows=slice(L,f.page,per).map(t=>`<tr class="${f.sel===t.id?'sel':''}" data-mo="edit" data-id="${esc(t.id)}"><td>${yearBadge(t)}</td><td title="${esc(t.id)}">${tkLink(t.id,1)}</td><td title="${esc(t.title)}">${esc(t.title)}</td><td title="${esc(t.bp)}">${t.bp?`<span class="exw"><span class="ext">${esc(t.bp)}</span>${exBp(t.bp)}</span>`:'<span class="tag warn">Belum diisi</span>'}</td><td title="${esc(t.type)}">${esc(t.type)}</td><td>${t.parent?tkLink(t.parent,1):(T(t.type).req&&T(t.type).parents.length?'<span class="tag warn">Belum diisi</span>':'–')}</td><td><span class="exw"><span class="ext">${esc(nm(t.pic))}</span>${exPic(t)}</span></td><td>${dshow(t.rec)}</td><td>${dshow(t.start)}–${dshow(t.end)}</td><td>${stTag(t)}</td><td><button class="ib2" data-a="edit" data-id="${esc(t.id)}" aria-label="Lihat tiket ${esc(t.id)}" title="Lihat">${EYE}</button>${chHas(t,rin)?`<button class="ib2 dkonly" data-a="chain" data-id="${esc(t.id)}" aria-label="Lihat rantai tiket ${esc(t.id)}" title="Lihat rantai tiket">${FLOW}</button>`:''}</td></tr>`).join('');
 const th=TCOLS.map(([k,l])=>`<th aria-sort="${s.k===k?(s.d>0?'ascending':'descending'):'none'}"><button class="srt${s.k===k?' on':''}" data-a="tsort" data-k="${k}">${l}<i class="ar ${s.k===k?(s.d>0?'asc':'desc'):''}"></i></button></th>`).join('')+'<th></th>';
 return `<div class="tkw"><table class="nw tk"><colgroup>${TCOLS.map(x=>`<col style="width:${x[2]}%">`).join('')}<col style="width:7%"></colgroup><tr>${th}</tr>${rows||'<tr><td colspan="11" class="mut">Tidak ada tiket yang cocok.</td></tr>'}</table></div>${pager(L.length,f.page,per,'tiket.page')}`;
}
function fitTk(){
 const isT=S.page==='tiket',isR=S.page==='riwayat';if(!(isT||isR)||!FIT())return;const w=$('.tkw');if(!w)return;
 const h0=w.querySelector('th'),r0=w.querySelector('tr:nth-child(2) td');if(!h0||!r0||r0.colSpan>1)return;
 if(fitRows(isT?'tiket':'riwayat',w,h0,r0.parentNode)){const el=$(isT?'#tlist':'#rlist');if(el)el.innerHTML=isT?tiketTable():rwTable()}
}
const IDP=['AKSI-','PMS-','RKTIK-'];
function getAgain(){if(S.tiket.again==null){try{S.tiket.again=localStorage.getItem('tops_again')==='1'}catch(e){S.tiket.again=false}}return S.tiket.again}
CHG.addagain=a=>{S.tiket.again=a.checked;try{localStorage.setItem('tops_again',a.checked?'1':'0')}catch(e){}};
function formDefaults(){const f=S.tiket.form;return Object.assign({id:'',title:'',type:'Task',parent:'',related:'',bp:(DB.bps[0]||{}).name||'',pic:(DB.people[0]||{}).name||'',rec:today(),start:today(),end:''},f)}
function addPanel(){
 const f=formDefaults();const ty=T(f.type);
 const cand=ty.parents.length?DB.tickets.filter(p=>ty.parents.includes(p.type)).sort((a,b)=>a.id<b.id?1:-1).slice(0,300):[];
 let kp='';
 if(ty.kpi&&isDate(f.rec)&&isDate(f.end)){const ay=autoYear({rec:f.rec,end:f.end});kp=ay!==''?`<span class="tag ok">${ay}</span> Memenuhi aturan, terisi otomatis.`:`<span class="tag warn">Kosong</span> Di luar aturan Tahun IKU. Isi atau tandai Tidak diukur di Assignment, tiketnya muncul di Perlu perhatian sampai itu dilakukan.`}
 return `<h2>Tambah tiket</h2><p class="sub">Isi dari aplikasi utama. Nomor tiket dan tanggal rekam diketik sendiri.</p>
${S.tiket.errs.length?`<div class="err">${S.tiket.errs.map(esc).join('<br>')}</div>`:''}
<div class="f idf"><span>ID tiket</span><div class="idr"><select id="a_idp" aria-label="Awalan ID">${opts(IDP,f.idp||IDP[0])}</select><input id="a_idn" data-num inputmode="numeric" autocomplete="off" aria-label="Nomor tiket" placeholder="Nomor, contoh: 35" value="${esc(f.idn||'')}"></div></div>
<label class="f">Judul<input id="a_title" value="${esc(f.title)}"></label>
<div class="r2"><label class="f">Tipe tiket<select id="a_type" data-c="atype">${opts(DB.types.map(t=>t.name),f.type)}</select></label>
<label class="f">Induk${ty.req?' (wajib)':''}<input id="a_parent" data-c="aparent" data-sg="parent" data-up autocomplete="off" value="${esc(f.parent)}" placeholder="${ty.parents.length?esc(ty.parents.join(' / ')):'Tidak memakai induk'}"${ty.parents.length?'':' disabled'}></label></div>
<p class="sub" style="font-size:12px;margin:4px 0 0">${ty.parents.length?'Induk yang diizinkan: '+esc(ty.parents.join(' atau '))+'.':'Tipe ini tidak punya induk.'}</p>
<label class="f">Tiket terkait (opsional, satu tiket, untuk Deploy Task)<input id="a_related" data-sg="related" data-up autocomplete="off" placeholder="Ketik ID atau judul tiket" value="${esc(f.related)}"></label>
<div class="r2"><label class="f">Business process<select id="a_bp" data-c="abp">${opts(bpList(),f.bp)}</select></label><label class="f">PIC<select id="a_pic">${opts(picOpts(),f.pic)}</select></label></div>
<div class="r2"><label class="f">Tanggal rekam di aplikasi utama<input id="a_rec" type="date" value="${f.rec}" data-c="afield"></label></div>
<div class="r2"><label class="f">Mulai<input id="a_start" type="date" value="${f.start}"></label><label class="f">End date<input id="a_end" type="date" value="${f.end}" data-c="afield"></label></div>
${ty.kpi?`<p class="sub" style="font-size:12px;margin:10px 0 0">Tahun IKU (pratinjau): ${kp||'isi tanggal rekam dan end date dulu.'}</p>`:''}
<div class="bar addbar" style="margin:14px 0 0"><button class="btn pri" data-a="addsave">Simpan tiket</button><label class="sw" title="Tambah lagi setelah simpan"><input type="checkbox" id="a_again" data-c="addagain" aria-label="Tambah lagi setelah simpan"${getAgain()?' checked':''}><i></i><span class="mo-only">Tambah lagi setelah simpan</span></label><span class="inf" tabindex="0" role="img" aria-label="Info" data-tip="Tambah lagi setelah simpan: form dikosongkan dan tetap terbuka untuk tiket berikutnya. Kalau mati, panel ditutup setelah simpan. Pilihan diingat di browser ini.">i</span><button class="btn" data-a="closepanel">Batal</button></div>`;
}
function captureAdd(){const g=id=>{const e=document.getElementById(id);return e?e.value.trim():''};S.tiket.form={bpTouched:!!S.tiket.form.bpTouched,idp:g('a_idp'),idn:g('a_idn').replace(/\D/g,''),id:g('a_idn').replace(/\D/g,'')?g('a_idp')+g('a_idn').replace(/\D/g,''):'',title:g('a_title'),type:g('a_type'),parent:g('a_parent'),related:g('a_related'),bp:g('a_bp'),pic:g('a_pic'),rec:g('a_rec'),start:g('a_start'),end:g('a_end')}}
const EYE='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const PEN='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg>';
const isUser=()=>Remote.on&&Remote.role!=='admin';
function editPanel(){
 const vw=S.tiket.mode!=='edit';
 const t=byId(S.tiket.sel);if(!t)return '<p class="sub">Tiket tidak ditemukan.</p>';
 const ty=T(t.type);const ay=ty.kpi?(t.kpiYear===''||t.kpiYear==null?'<span class="tag warn">Tahun IKU kosong</span>':t.kpiYear==='none'?'<span class="tag">Tidak diukur</span>':`<span class="tag ok">Tahun IKU ${t.kpiYear}</span>`):'';
 return `<h2 style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:nowrap"><span>${vw?'Detail':'Edit'} tiket ${esc(t.id)}</span><span style="display:flex;gap:2px;flex:none">${isUser()?'':vw?`<button class="ib2 pb" data-a="editmode" aria-label="Edit tiket" title="Edit">${PEN}</button>`:`<button class="ib2 pb" data-a="viewmode" aria-label="Kembali ke tampilan lihat" title="Lihat">${EYE}</button>`}</span></h2>${vw?'':'<p class="sub" style="font-size:12px;margin:0 0 8px">Yang bisa diedit: induk, tiket terkait, business process, PIC, tanggal mulai, dan end date.</p>'}
${S.tiket.errs.length?`<div class="err">${S.tiket.errs.map(esc).join('<br>')}</div>`:''}
<div class="rule" style="margin:0 0 4px"><div><b>Judul</b> ${esc(t.title)}</div><div><b>Tipe</b> ${esc(t.type)} ${ay}</div><div><b>Tanggal rekam</b> ${dshow(t.rec,1)}</div><div><b>Status</b> ${stTag(t)}</div></div>
<div class="r2"><label class="f">Induk${ty.req&&ty.parents.length?' (wajib)':''}<input id="e_parent" data-sg="parent" data-up data-type="${esc(t.type)}" data-self="${esc(t.id)}" autocomplete="off" value="${esc(t.parent||'')}" placeholder="${ty.parents.length?esc(ty.parents.join(' / ')):'Tidak memakai induk'}"${ty.parents.length?'':' disabled'}></label>
<label class="f">Tiket terkait<input id="e_related" data-sg="related" data-up data-self="${esc(t.id)}" autocomplete="off" value="${esc(t.related||'')}" placeholder="ID tiket"></label></div>
<label class="f">Business process${exBp(t.bp)}<select id="e_bp">${opts(bpOpt(t.type)&&!t.bp?BPE(t.type):bpList(),t.bp)}</select></label>
<label class="f">PIC${exPic(t)}<select id="e_pic">${opts(picOpts(),t.pic)}</select></label>
<div class="r2"><label class="f">Mulai<input id="e_start" type="date" value="${t.start}"></label><label class="f">End date<input id="e_end" type="date" value="${t.end}"></label></div>
${vw?'':`<label class="f">Alasan perubahan (opsional)<input id="e_reason" placeholder="Misalnya menunggu review"></label>`}
${vw?'<div class="bar" style="margin:12px 0 0"><button class="btn" data-a="closepanel">Tutup</button></div>':`<div class="bar" style="margin:12px 0 0"><button class="btn pri" data-a="editsave">Simpan perubahan</button><button class="btn" data-a="closepanel">Tutup</button></div>
<hr style="border:0;border-top:1px solid var(--line2);margin:14px 0 4px"><h3 style="margin-top:8px;display:flex;justify-content:space-between;align-items:center">Tandai selesai<span class="inf" tabindex="0" role="img" aria-label="Info" data-tip="Selesai hanya jika kamu tandai. Tanggalnya dipakai untuk penilaian IKU. Setiap perubahan dicatat di History. Kalau end date berubah, Tahun IKU dihitung ulang otomatis.">i</span></h3>
<div class="r2" style="align-items:flex-end"><label class="f" style="margin:0">Tanggal selesai<input id="e_done" type="date" value="${t.done||''}"></label><button class="btn" data-a="markdone">${t.done?'Ubah tanggal':'Tandai selesai'}</button></div>
${t.done&&!(Remote.on&&Remote.role!=='admin')?'<p style="margin:8px 0 0"><button class="lnk" data-a="undone">Batalkan tanda selesai</button></p>':''}
<hr style="border:0;border-top:1px solid var(--line2);margin:14px 0 4px"><h3 style="margin-top:8px;display:flex;justify-content:space-between;align-items:center">${t.cx?'Status: Batal/Ditolak':'Batal / ditolak'}<span class="inf" tabindex="0" role="img" aria-label="Info" data-tip="Tiket batal atau ditolak tidak dihitung di beban kerja, keterlambatan, dan IKU, tapi datanya tetap tersimpan. Anak-anak tiketnya ikut dibatalkan. Bisa diaktifkan kembali.">i</span></h3>
${t.cx?`<p class="sub" style="font-size:12px;margin:0 0 8px">Sejak ${dshow(t.cx,1)}${t.cxBy?', ikut induk '+esc(t.cxBy):''}.</p><button class="btn" data-a="cxundo">Aktifkan kembali</button>`:`<label class="f" style="margin:0 0 8px">Alasan (opsional)<input id="e_cxr" placeholder="Misalnya ditolak pemilik proses"></label><button class="btn" data-a="cxrun">Batalkan tiket</button>`}
<hr style="border:0;border-top:1px solid var(--line2);margin:14px 0 4px"><h3 style="margin-top:8px;display:flex;justify-content:space-between;align-items:center">Hapus tiket<span class="inf" tabindex="0" role="img" aria-label="Info" data-tip="Menghapus tiket ini dari data. Tidak bisa dibatalkan, tapi tercatat di History. Tiket yang masih punya anak atau tiket terkait tidak bisa dihapus.">i</span></h3>
<button class="btn" data-a="deltiket">Hapus tiket</button>
`}`;
}
const impAll=()=>{const m=S.imp;const ks=IMPCOLS.filter(k=>m.map[k]!=null&&m.map[k]>=0);return !!(m.update&&ks.length&&ks.every(k=>m.cols[k]))};
function importPanel(){
 const m=S.imp;const fields=[['id','ID tiket'],['title','Judul'],['type','Tipe'],['parent','Induk'],['related','Tiket terkait'],['bp','Business process'],['pic','PIC'],['rec','Tanggal rekam'],['start','Mulai'],['end','End date'],['done','Tanggal selesai']];
 return `<h2>Impor CSV</h2><p class="sub">Ekspor dari aplikasi utama lalu pilih filenya, atau tempel isinya. Tiket yang nomornya sudah ada hanya diperbarui kalau opsinya dicentang, dan hanya pada kolom yang kamu centang.<br>Pemisah kolom yang didukung: koma (,), titik koma (;), tab, dan garis tegak (|). Pemisah di baris header dan baris data harus sama.</p>
${fileBtn('imp_file','impfile','.csv,.txt,text/csv','Pilih file CSV')}
<label class="f">Atau tempel isi CSV<textarea id="imp_text" placeholder="ID;Judul;Tipe;Induk;Business Process;PIC;Rekam;Mulai;End">${esc(m.text)}</textarea></label>
<div class="bar" style="margin-top:8px"><button class="btn" data-a="impread">Baca kolom</button><button class="btn" data-a="closepanel">Tutup</button></div>
${m.hdr?`<h3>Cocokkan kolom (${m.rows.length} baris)</h3>${m.fx?`<p class="sub" style="font-size:12px;margin:0 0 6px">${m.fx} baris punya koma di judul, otomatis digabung ke kolom Judul.</p>`:''}<label class="chk" style="margin-top:12px"><input type="checkbox" id="imp_auto"${m.auto?' checked':''} data-c="impopt">Tambahkan business process dan personil baru otomatis (personil baru berlevel Staff)</label>
<label class="chk" style="margin-top:10px"><input type="checkbox" id="imp_upd"${m.update?' checked':''} data-c="impopt">Perbarui tiket yang nomornya sudah ada</label>
<label class="chk" style="margin-top:10px;margin-left:27px${m.update?'':';opacity:.5'}"><input type="checkbox" id="imp_all"${impAll()?' checked':''}${m.update?'':' disabled'} data-c="impall">Perbarui semua kolom</label>
<p class="sub" style="font-size:12px;margin:6px 0 0">Centang kolom yang boleh menimpa data tiket yang sudah ada. Kolom tanpa centang dibiarkan. Kalau kolom bercentang kosong di file sementara datanya di aplikasi terisi, baris itu gagal dan tidak diubah. Tiket baru selalu memakai semua kolom.</p>
${fields.map(([k,l])=>{const up=IMPCOLS.includes(k);const on=up&&m.update&&m.map[k]!=null&&m.map[k]>=0;return `<label class="f impf" style="margin-top:14px"><span class="imph">${up?`<input type="checkbox" data-c="impcol" data-f="${k}" aria-label="Perbarui kolom ${l}"${m.cols[k]&&on?' checked':''}${on?'':' disabled'}>`:''}${l}${k==='id'||k==='title'||k==='type'||k==='bp'||k==='pic'||k==='rec'||k==='start'||k==='end'?' (wajib)':''}</span><select data-c="impmap" data-f="${k}">${opts(m.hdr.map((h,i)=>({v:i,l:h})),m.map[k],'(tidak dipakai)')}</select></label>`}).join('')}
<div class="bar" style="margin-top:12px"><button class="btn pri" data-a="impgo">Impor sekarang</button></div>`:''}
${m.res?`<div class="${m.res.errors.length?'err':'okm'}" style="margin-top:12px"><b>Selesai.</b> ${m.res.added} tiket ditambahkan, ${m.res.updated} diperbarui, ${m.res.skipped} dilewati${m.res.failed?', '+m.res.failed+' gagal':''}${m.res.newBps||m.res.newPeople?`. Baru: ${m.res.newBps} business process, ${m.res.newPeople} personil`:''}.${m.res.errors.length?`<br>${m.res.errors.slice(0,12).map(esc).join('<br>')}${m.res.errors.length>12?`<br>Dan ${m.res.errors.length-12} masalah lain.`:''}`:''}</div>`:''}${m.res&&m.res.warns&&m.res.warns.length?`<div class="okm" style="margin-top:8px"><b>Perlu dilengkapi di aplikasi (${m.res.warns.length}).</b><br>${m.res.warns.slice(0,8).map(esc).join('<br>')}${m.res.warns.length>8?`<br>Dan ${m.res.warns.length-8} lainnya.`:''}</div>`:''}`;
}
PAGES.tiket=()=>{
 const f=S.tiket;
 let panel=f.mode==='add'?addPanel():(f.mode==='edit'||f.mode==='view')?editPanel():f.mode==='import'?importPanel():'';if(f.mode==='view')panel=panel.replace(/<(input|select|textarea)\b/g,'<$1 disabled');
 return `<div class="${FIT()?'fitpg tkpg':'tkpg'}"><h1>Issues</h1><p class="sub">Catat tiket yang sudah kamu distribusikan di aplikasi utama. Nomor tiket dan tanggal rekam diketik dari aplikasi utama. Berjalan, Belum mulai, dan Terlambat dihitung dari tanggal. Selesai hanya jika kamu tandai sendiri.</p>
<div class="row" style="flex-wrap:nowrap"><div class="tkl">
<div class="tb"><div class="bar b1"><input id="tq" data-i="tq" data-clr aria-label="Cari tiket" placeholder="Cari tiket" value="${esc(f.q)}" style="width:160px"><button class="btn pri" data-a="newtiket" style="margin-left:auto"${Remote.on&&Remote.role!=='admin'?' disabled title="Hanya Admin yang bisa menambah tiket"':''}>Tambah tiket</button><button class="btn flt" data-a="tflt">Filter${tfCount()?' ('+tfCount()+')':''}</button><button class="btn cm" data-a="csvmenu" aria-haspopup="menu">CSV</button></div>
<div class="bar"><select aria-label="Status" data-c="tf" data-f="status" style="width:170px">${opts([{v:'ns',l:'Not Started'},{v:'ip',l:'In Progress'},{v:'ds',l:'Due Soon'},{v:'od',l:'Overdue'},{v:'cot',l:'Completed On Time'},{v:'cl',l:'Completed Late'},{v:'np',l:'Not Proceeded'}],f.status,'Semua status')}</select>
<select aria-label="Business process" data-c="tf" data-f="bp" style="width:140px">${opts(BPF(),f.bp,'Semua process')}</select>
<select aria-label="Tipe tiket" data-c="tf" data-f="type" style="width:128px">${opts(DB.types.map(t=>t.name),f.type,'Semua tipe')}</select>
<select aria-label="PIC" data-c="tf" data-f="pic" style="width:100px">${opts(picOpts(),f.pic,'Semua PIC')}</select>
<span class="again" style="margin:0 0 0 4px"><label class="sw"><input type="checkbox" data-c="nokpi" aria-label="Tanpa Tahun IKU"${f.nokpi?' checked':''}><i></i><span>Tanpa Tahun IKU</span></label><span class="inf dn" tabindex="0" role="img" aria-label="Info" data-tip="Hanya tampilkan tiket yang Tahun IKU-nya belum ditentukan. Isi atau tandai Tidak diukur lewat Assignment.">i</span></span><span class="again" style="margin:0 0 0 4px"><label class="sw"><input type="checkbox" data-c="noext" aria-label="Sembunyikan eksternal"${f.noext?' checked':''}><i></i><span>Sembunyikan eksternal</span></label><span class="inf dn" tabindex="0" role="img" aria-label="Info" data-tip="Sembunyikan tiket yang PIC-nya atau BP-nya ditandai Eksternal (badge ex). Penandaan Eksternal diatur di Settings.">i</span></span>${tfActive()?'<button class="btn rst" data-a="tfreset">Reset filter</button>':''}</div></div>
${f.card||f.due?`<p class="sub">Filter kartu: <span class="tag">${f.due?'Due '+dshow(f.due,1):cardNames[f.card]}</span> <button class="lnk" data-a="clearcard">Hapus filter</button></p>`:''}
<div class="card" id="tlist">${tiketTable()}</div></div>
${panel?`<aside class="card pnl" style="width:${f.mode==='import'?380:340}px;flex:none"><div class="pnh"><button class="btn" data-a="closepanel">‹ Kembali</button></div>${panel}</aside>`:''}</div></div>`;
};
INP.tq=a=>{clearTimeout(INP._t);INP._t=setTimeout(()=>{S.tiket.q=a.value;S.tiket.page=1;const el=$('#tlist');if(el)el.innerHTML=tiketTable()},180)};
CHG.nokpi=a=>{S.tiket.nokpi=a.checked;S.tiket.page=1;render()};
CHG.noext=a=>{S.tiket.noext=a.checked;S.tiket.page=1;render()};
CHG.tf=a=>{S.tiket[a.dataset.f]=a.value;S.tiket.page=1;render()};
ACT.clearcard=()=>{S.tiket.card='';S.tiket.due='';S.tiket.page=1;render()};
ACT.newtiket=()=>{if(Remote.on&&Remote.role!=='admin')return;Object.assign(S.tiket,{mode:'add',errs:[],msg:'',sel:null,form:{}});render()};
ACT.csvmenu=b=>{if(DD&&DD.sel===b){ddClose();return}ddClose();
 const el=document.createElement('div');el.className='dd';el.setAttribute('role','menu');
 [['openimp','Impor CSV'],['expcsv','Ekspor CSV']].forEach(x=>{const d=document.createElement('div');d.textContent=x[1];d.dataset.m=x[0];if(x[0]==='openimp'&&Remote.on&&Remote.role!=='admin'){d.style.opacity='.45';d.style.cursor='not-allowed';d.title='Hanya Admin yang bisa impor'}el.appendChild(d)});
 document.body.appendChild(el);const r=b.getBoundingClientRect();el.style.minWidth=r.width+'px';el.style.top=(r.bottom+6)+'px';el.style.left=Math.max(8,r.right-el.offsetWidth)+'px';
 b.setAttribute('aria-expanded','true');DD={el,sel:b};
 el.addEventListener('mousedown',e=>e.preventDefault());
 el.addEventListener('click',e=>{const d=e.target.closest('[data-m]');if(!d)return;ddClose();ACT[d.dataset.m]()})};
ACT.openimp=()=>{if(Remote.on&&Remote.role!=='admin')return;FN.imp_file='';S.imp={text:'',hdr:null,rows:null,map:{},auto:true,update:false,cols:{},res:null,name:''};Object.assign(S.tiket,{mode:'import',errs:[],msg:'',sel:null});render()};
ACT.cxrun=a=>{if(Remote.on&&Remote.role!=='admin')return;const t=byId(S.tiket.sel);if(!t)return;
 const n=descOf(t.id).filter(x=>!x.cx&&!x.done).length;
 if(!delGuard(a,'cx:'+t.id,n?t.id+' dan '+n+' anaknya':t.id))return;
 const e=cancelTicket(t.id,val('e_cxr'));if(e.length){toast(e[0]);return}
 toast('Tiket '+t.id+(n?' dan '+n+' anaknya':'')+' dibatalkan, tercatat di History.');Object.assign(S.tiket,{mode:null,errs:[],sel:null,form:{}});render()};
ACT.cxundo=a=>{if(Remote.on&&Remote.role!=='admin')return;const t=byId(S.tiket.sel);if(!t)return;const e=restoreTicket(t.id,'');if(e.length){toast(e[0]);return}toast('Tiket '+t.id+' diaktifkan kembali.');Object.assign(S.tiket,{mode:null,errs:[],sel:null,form:{}});render()};
ACT.deltiket=async a=>{if(Remote.on&&Remote.role!=='admin')return;const t=byId(S.tiket.sel);if(!t)return;
 const ch=kids(t.id).length,rl=DB.tickets.filter(x=>x.related===t.id).length;
 if(ch||rl){S.master.cdel='';toast('Tiket '+t.id+' tidak bisa dihapus: masih ada '+(ch?ch+' tiket anak':'')+(ch&&rl?' dan ':'')+(rl?rl+' tiket yang terkait ke tiket ini':'')+'. Hapus atau ubah dulu tiket tersebut.');return}
 if(!delGuard(a,'tk:'+t.id,t.id))return;
 logChange(t.id,'Tiket','Ada','Dihapus','Tiket dihapus oleh admin');
 DB.tickets=DB.tickets.filter(x=>x.id!==t.id);reindex();await Store.del('tickets',t.id);
 toast('Tiket '+t.id+' dihapus dan dicatat di History.');Object.assign(S.tiket,{mode:null,errs:[],sel:null,form:{}});render()};
ACT.closepanel=()=>{Object.assign(S.tiket,{mode:null,errs:[],sel:null,form:{}});render()};
ACT.edit=a=>{Object.assign(S.tiket,{mode:'view',sel:a.dataset.id,errs:[],msg:''});render()};
ACT.editmode=()=>{if(isUser())return;S.tiket.mode='edit';S.tiket.errs=[];render()};
ACT.viewmode=()=>{S.tiket.mode='view';S.tiket.errs=[];render()};
function autoBp(){const f=S.tiket.form;if(f.bpTouched)return;
 if(f.type==='General Task'){ensureUmum();f.bp='Umum';return}
 const p=f.parent&&byId(String(f.parent).toUpperCase());if(p){f.bp=p.bp;return}
 if(f.bp==='Umum')delete f.bp}
CHG.atype=()=>{captureAdd();S.tiket.errs=[];autoBp();render()};
CHG.abp=()=>{captureAdd();S.tiket.form.bpTouched=true};
CHG.aparent=()=>{captureAdd();const f=S.tiket.form;if(f.bpTouched)return;const p=byId(String(f.parent||'').toUpperCase());const s=document.getElementById('a_bp');if(p&&s){s.value=p.bp;f.bp=p.bp}};
CHG.afield=()=>{captureAdd();render()};
ACT.addsave=()=>{if(Remote.on&&Remote.role!=='admin')return;captureAdd();const f=formDefaults();const up=s=>String(s||'').trim().toUpperCase();const t={id:up(f.id),title:f.title,type:f.type,parent:T(f.type).parents.length?up(f.parent):'',related:up(f.related),bp:f.bp,pic:f.pic,rec:f.rec,start:f.start,end:f.end};
 const e=addTicket(t);if(e.length){S.tiket.errs=e;render();return}
 const again=getAgain();S.tiket.errs=[];S.tiket.form={};toast('Tiket '+t.id+' disimpan.');
 if(again){render();setTimeout(()=>{const x=document.getElementById('a_idn');if(x)x.focus()},0)}else{S.tiket.mode=null;S.tiket.q=t.id;render()}};
ACT.editsave=()=>{if(Remote.on&&Remote.role!=='admin')return;const t=byId(S.tiket.sel);const e=applyEdit(t.id,{parent:val('e_parent'),related:val('e_related'),bp:val('e_bp'),pic:val('e_pic'),start:val('e_start'),end:val('e_end')},val('e_reason'));
 if(e.length){S.tiket.errs=e;render();return}S.tiket.errs=[];toast('Perubahan '+t.id+' disimpan dan dicatat di History.');Object.assign(S.tiket,{mode:null,errs:[],sel:null,form:{}});render()};
ACT.markdone=()=>{if(Remote.on&&Remote.role!=='admin')return;if(byId(S.tiket.sel)&&byId(S.tiket.sel).cx){toast('Tiket Batal/Ditolak tidak bisa ditandai selesai. Aktifkan kembali dulu.');return}const d=val('e_done')||today();if(!isDate(d)){S.tiket.errs=['Tanggal selesai tidak valid.'];render();return}markDone(S.tiket.sel,d);S.tiket.errs=[];toast('Tiket '+S.tiket.sel+' ditandai selesai '+dshow(d,1)+'.');Object.assign(S.tiket,{mode:null,errs:[],sel:null,form:{}});render()};
ACT.undone=()=>{if(Remote.on&&Remote.role!=='admin')return;markDone(S.tiket.sel,'');toast('Tanda selesai dibatalkan.');Object.assign(S.tiket,{mode:null,errs:[],sel:null,form:{}});render()};
ACT.expcsv=async()=>{const hdr=['ID','Judul','Tipe','Induk','Terkait','Business Process','PIC','Rekam','Mulai','End','Selesai'];const q=s=>'"'+String(s||'').replace(/"/g,'""')+'"';
 const L=tiketFiltered().map(t=>[t.id,t.title,t.type,t.parent,t.related,t.bp,nm(t.pic),t.rec,t.start,t.end,t.done].map(q).join(','));
 const ok=await saveFile('tiket.csv',[hdr.join(',')].concat(L).join('\n'),'text/csv');toast(ok?'File tiket.csv disiapkan ('+L.length+' tiket).':'Browser menolak mengunduh file.')};
/* impor */
CHG.impfile=a=>{const f=a.files&&a.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{S.imp.text=String(r.result||'');S.imp.name=f.name;ACT.impread();};r.readAsText(f)};
ACT.impread=()=>{const ta=document.getElementById('imp_text');if(ta&&ta.value.trim())S.imp.text=ta.value;const rows=parseCSV(S.imp.text||'');
 if(rows.length<2){S.imp.hdr=null;S.imp.res={added:0,updated:0,skipped:0,errors:['Isi CSV kosong atau tidak punya baris data.'],newBps:0,newPeople:0};render();return}
 S.imp.hdr=rows[0].map(h=>h.trim());S.imp.map=guessMap(S.imp.hdr);
 const H=S.imp.hdr.length,ti=S.imp.map.title;let fx=0;
 S.imp.rows=rows.slice(1).map(r=>{if(r.length>H&&ti>=0){const ex=r.length-H;fx++;return r.slice(0,ti).concat([r.slice(ti,ti+ex+1).join(CSVSEP)],r.slice(ti+ex+1))}return r});
 S.imp.fx=fx;S.imp.res=null;S.imp.cols={};render()};
CHG.impmap=a=>{S.imp.map[a.dataset.f]=a.value===''?-1:+a.value;if(S.imp.map[a.dataset.f]<0)delete S.imp.cols[a.dataset.f];render()};
CHG.impopt=()=>{S.imp.auto=chk('imp_auto');S.imp.update=chk('imp_upd');if(!S.imp.update)S.imp.cols={};render()};
CHG.impcol=a=>{S.imp.cols[a.dataset.f]=a.checked;render()};
CHG.impall=a=>{const on=a.checked;S.imp.cols={};if(on)for(const k of IMPCOLS)if(S.imp.map[k]!=null&&S.imp.map[k]>=0)S.imp.cols[k]=true;render()};
ACT.impgo=()=>{if(Remote.on&&Remote.role!=='admin')return;const m=S.imp.map;const miss=['id','title','type','bp','pic','rec','start','end'].filter(k=>m[k]==null||m[k]<0);
 if(miss.length){S.imp.res={added:0,updated:0,skipped:0,errors:['Kolom wajib belum dipilih: '+miss.join(', ')],newBps:0,newPeople:0};render();return}
 const cols=S.imp.update?IMPCOLS.filter(k=>S.imp.cols[k]&&m[k]!=null&&m[k]>=0):[];
 if(S.imp.update&&!cols.length){S.imp.res={added:0,updated:0,skipped:0,failed:0,errors:['Pilih minimal satu kolom untuk diperbarui, atau matikan opsi perbarui tiket.'],warns:[],newBps:0,newPeople:0};render();return}
 S.imp.res=importRows(S.imp.rows,m,{auto:S.imp.auto,update:S.imp.update,cols,name:S.imp.name});S.tiket.q='';render()};

/* ============ Riwayat perubahan ============ */
const rper=()=>perOf('riwayat');
const FLB=f=>f==='Tahun KPI'?'Tahun IKU':f;
const RCOLS=[['ts','Waktu',11],['id','Tiket',22],['field','Isian',14],['from','Sebelum',17],['to','Sesudah',17],['reason','Alasan',19]];
function rwList(){
 const f=S.rw;const q=f.q.toLowerCase();let L=DB.history.map((h,i)=>({h,i}));
 if(q)L=L.filter(x=>x.h.id.toLowerCase().includes(q));if(f.field)L=L.filter(x=>x.h.field===f.field);
 const s=f.sort||{k:'ts',d:-1};
 const shown=h=>{const v=k=>/^\d{4}-\d\d-\d\d$/.test(h[k])?h[k]:(h.field==='PIC'?nm(h[k]):h.field==='Status'?stLog(h[k]):String(h[k]||''));return {ts:String(h.ts||''),id:h.id,field:FLB(h.field),from:v('from'),to:v('to'),reason:h.reason||''}};
 if(f.sort){const g=x=>shown(x.h)[s.k];L.sort((a,b)=>s.d*String(g(a)).localeCompare(String(g(b)),'id',{numeric:true})||a.i-b.i)}
 return L.map(x=>x.h);
}
function rwTable(){
 const f=S.rw;const L=rwList();const per=rper();const pages=Math.max(1,Math.ceil(L.length/per));if(f.page>pages)f.page=pages;const s=f.sort||{k:'ts',d:-1};
 const fmtTs=ts=>{const s=ts.split('#')[0];const d=new Date(s);return isNaN(d)?s:pad(d.getDate())+' '+MON[d.getMonth()]+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
 const sh=(h,k)=>/^\d{4}-\d\d-\d\d$/.test(h[k])?dshow(h[k],1):(h.field==='PIC'?nm(h[k]):h.field==='Status'?stLog(h[k]):h[k]);
 const rows=slice(L,f.page,per).map(h=>{const t=byId(h.id);return `<tr><td>${fmtTs(h.ts)}</td><td><button class="lnk" data-a="open" data-id="${esc(h.id)}"><b>${esc(h.id)}</b></button><small title="${t?esc(t.title):''}">${t?esc(t.title):''}</small></td><td>${esc(FLB(h.field))}${h.sys?' <span class="tag">Sistem</span>':''}</td><td class="mut" style="text-decoration:line-through" title="${esc(sh(h,'from'))}">${esc(sh(h,'from'))}</td><td title="${esc(sh(h,'to'))}">${esc(sh(h,'to'))}</td><td${h.reason?'':' class="nor"'} title="${esc(h.reason||'')}">${esc(h.reason||'–')}</td></tr>`}).join('');
 const th=RCOLS.map(([k,l])=>`<th aria-sort="${f.sort&&s.k===k?(s.d>0?'ascending':'descending'):'none'}"><button class="srt${f.sort&&s.k===k?' on':''}" data-a="rsort" data-k="${k}">${l}<i class="ar ${f.sort&&s.k===k?(s.d>0?'asc':'desc'):''}"></i></button></th>`).join('');
 return `<div class="tkw"><table class="nw tk rw"><colgroup>${RCOLS.map(x=>`<col style="width:${x[2]}%">`).join('')}</colgroup><tr>${th}</tr>${rows||'<tr><td colspan="6" class="mut">Belum ada perubahan.</td></tr>'}</table></div>${pager(L.length,f.page,per,'rw.page')}`;
}
ACT.rsort=a=>{const f=S.rw,k=a.dataset.k,s=f.sort||{k:'ts',d:-1};f.sort=f.sort&&s.k===k?{k,d:-s.d}:{k,d:k==='ts'?-1:1};f.page=1;render()};
PAGES.riwayat=()=>{
 const f=S.rw;const ids=new Set(DB.history.map(h=>h.id));
 return `<div class="${FIT()?'fitpg tkpg':'tkpg'}"><h1>History</h1><p class="sub">Daftar tiket yang pernah diedit. Semua halaman memakai nilai terbaru, di sini kamu bisa melihat nilai sebelumnya.</p>
<div class="row" style="flex-wrap:nowrap"><div class="tkl"><div class="bar"><input id="rq" data-i="rq" data-clr aria-label="Cari tiket" placeholder="Cari ID tiket" value="${esc(f.q)}" style="width:160px"><select aria-label="Isian" data-c="rf" style="width:200px">${opts(['Business process','PIC','Tanggal mulai','End date',{v:'Tahun KPI',l:'Tahun IKU'}],f.field,'Semua isian')}</select>
<span class="sub" style="margin:0 0 0 auto;display:inline-flex;align-items:center;gap:8px;white-space:nowrap">${ids.size} tiket, ${DB.history.length} perubahan<span class="inf dn" tabindex="0" role="img" aria-label="Info" data-tip="Baris bertanda Sistem dibuat otomatis, misalnya saat Tahun IKU dihitung ulang karena end date berubah.">i</span></span></div>
<div class="card" id="rlist">${rwTable()}</div></div></div></div>`;
};
INP.rq=a=>{S.rw.q=a.value;S.rw.page=1;clearTimeout(INP._r);INP._r=setTimeout(render,200)};
CHG.rf=a=>{S.rw.field=a.value;S.rw.page=1;render()};

/* ============ Detail business process: Gantt dan Kalender ============ */
const ICX='<svg class="ex" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
function calChip(t,td,col){const late=t.end<td?' late':'',st=col&&!late?` style="background:${bpColor(t.bp)[0]};color:${bpColor(t.bp)[1]}"`:'',txt=esc(t.id)+' · '+esc(nm(t.pic))+exPic(t),h=tkUrl(t.id);
 return h?`<a class="ch${late}"${st} href="${esc(h)}" target="_blank" rel="noopener noreferrer" title="${esc(col?t.bp+' · '+t.title:t.title)}"><span>${txt}</span>${ICX}</a>`:`<span class="ch${late}"${st} title="${esc(col?t.bp+' · '+t.title:t.title)}"><span>${txt}</span></span>`}
const MONF=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
ACT.calmore=btn=>{if(DD&&DD.sel===btn){ddClose();return}ddClose();
 const ds=btn.dataset.d,td=today(),b=S.bp,allBp=b.name==='*';
 let L=DB.tickets.filter(t=>(allBp||t.bp===b.name)&&!t.done&&!t.cx&&t.end===ds);
 if(b.f==='late')L=L.filter(t=>t.end<td);else if(b.f==='week'){const w=weekRange();L=L.filter(t=>t.end>=w.ws&&t.end<=w.we)}
 if(b.pic)L=L.filter(t=>t.pic===b.pic);
 const el=document.createElement('div');el.className='cpop';el.setAttribute('role','dialog');
 el.innerHTML=`<header><b>${+ds.slice(8)} ${MONF[+ds.slice(5,7)-1]} ${ds.slice(0,4)}</b><button class="cx" aria-label="Tutup" data-x>✕</button></header><section>${L.map(t=>calChip(t,td,allBp)).join('')}</section>`;
 document.body.appendChild(el);const r=btn.getBoundingClientRect();
 el.style.left=Math.max(8,Math.min(innerWidth-el.offsetWidth-8,r.left-20))+'px';
 const below=innerHeight-r.bottom-12;el.style.maxHeight=Math.max(160,Math.min(380,below>200?below:r.top-12))+'px';
 if(below>=200||below>=r.top)el.style.top=(r.bottom+6)+'px';else el.style.bottom=(innerHeight-r.top+6)+'px';
 btn.setAttribute('aria-expanded','true');DD={el,sel:btn};
 el.addEventListener('click',e=>{if(e.target.closest('[data-x]'))ddClose()})};
PAGES.bp=()=>{
 const b=S.bp;if(!b.name||(b.name!=='*'&&!DB.bps.some(x=>x.name===b.name)))b.name='*';
 if(!b.from)b.from=addDays(today(),-7);
 const td=today();const allBp=b.name==='*';let L=DB.tickets.filter(t=>(allBp||t.bp===b.name)&&!t.done&&!t.cx);
 if(b.f==='late')L=L.filter(t=>t.end<td);else if(b.f==='week'){const w=weekRange();L=L.filter(t=>t.end>=w.ws&&t.end<=w.we)}
 if(b.pic)L=L.filter(t=>t.pic===b.pic);
 const MB=innerWidth<=1320;if(MB)b.view='kal';
 const head=`<h1>Detail BP</h1><p class="sub">Tiket yang belum selesai di satu business process.</p>
<div class="bar bpbar"><select aria-label="Business process" data-c="bpsel" style="width:220px">${opts([{v:'*',l:'Semua business process'},...bpList()],b.name)}</select><div class="seg bpseg"><button class="${b.view==='gantt'?'on':''}" data-a="bpview" data-v="gantt">Gantt</button><button class="${b.view==='kal'?'on':''}" data-a="bpview" data-v="kal">Kalender</button></div>
<select aria-label="Filter" data-c="bpf" style="width:200px">${opts([{v:'all',l:'Semua'},{v:'late',l:'Overdue'},{v:'week',l:'Due This Week'}],b.f)}</select><select aria-label="PIC" data-c="bppic" style="width:130px">${opts(picOpts(),b.pic,'Semua PIC')}</select><button class="btn rst" data-a="bpreset">Reset filter</button></div>`;
 if(b.view==='kal'){
  if(!b.month)b.month=td.slice(0,7);const [y,m]=b.month.split('-').map(Number);const first=new Date(y,m-1,1);const nd=new Date(y,m,0).getDate();const lead=(first.getDay()+6)%7;
  const byDay=new Map();for(const t of L){if(t.end.slice(0,7)===b.month){const k=+t.end.slice(8);if(!byDay.has(k))byDay.set(k,[]);byDay.get(k).push(t)}}
  let cells='';for(const h of ['Sen','Sel','Rab','Kam','Jum','Sab','Min'])cells+=`<div class="h">${h}</div>`;
  for(let i=0;i<lead;i++)cells+='<div class="x"></div>';
  for(let d=1;d<=nd;d++){const ds=b.month+'-'+pad(d);const a=byDay.get(d)||[];if(MB){const bs=[...new Set(a.map(t=>t.bp))];cells+=`<div class="${ds===td?'td ':''}${a.length?'hv ':''}${b.day===ds?'sel':''}"${a.length?` data-a="calday" data-d="${ds}" role="button" tabindex="0" aria-label="${d} ${MONF[m-1]}, ${a.length} tiket"`:''}><div class="dh"><b>${d}</b>${a.length?`<span class="tag">${a.length}</span>`:''}</div><div class="dots">${bs.map(n=>`<i style="background:${bpColor(n)[0]}"></i>`).join('')}</div></div>`}
  else cells+=`<div${ds===td?' class="td"':''}><div class="dh"><b>${d}</b>${a.length?`<span class="tag">${a.length}</span>`:''}</div>${a.slice(0,3).map(t=>calChip(t,td,allBp)).join('')}${a.length>3?`<button class="ch more" data-a="calmore" data-d="${ds}">+${a.length-3} lainnya</button>`:''}</div>`}
  return head+`<div class="card"><div class="bar"><button class="btn" data-a="bpmonth" data-d="-1" aria-label="Bulan sebelumnya"><span class="lgx">Bulan sebelumnya</span><span class="smx">‹</span></button><b>${MON[m-1]} ${y}</b><button class="btn" data-a="bpmonth" data-d="1" aria-label="Bulan berikutnya"><span class="lgx">Bulan berikutnya</span><span class="smx">›</span></button><span class="sub" style="margin:0">Menampilkan tiket menurut end date.</span></div><div class="cal">${cells}</div></div>${MB&&b.day?dayList(L,b.day,td,allBp):''}`;
 }
 const span=+b.span||28;const to=addDays(b.from,span-1);
 L=L.filter(t=>t.end>=b.from&&t.start<=to).sort((x,y)=>x.start<y.start?-1:x.start>y.start?1:0);
 const per=perOf('bp');const pages=Math.max(1,Math.ceil(L.length/per));if(b.page>pages)b.page=pages;const part=slice(L,b.page,per);
 const ticks=[];for(let i=0;i<span;i+=7)ticks.push(i);
 const pos=d=>Math.max(0,Math.min(100,diffDays(b.from,d)/span*100));
 const bars=part.map(t=>{const l=pos(t.start),r=pos(addDays(t.end,1));return `<div class="gt g2t"><div class="gb ${t.end<td?'late':''}" style="left:${l}%;width:${Math.max(r-l,.8)}%" title="${esc(t.id)} ${esc(dshow(t.start))} sampai ${esc(dshow(t.end))}"></div></div>`}).join('');
 const todayX=td>=b.from&&td<=to?pos(td):null;
 const gfit=FIT();return (gfit?'<div class="fitpg bpg">':'')+head+`<div class="card" id="bpg"><div class="bar"><label class="chk">Mulai<input type="date" value="${b.from}" data-c="bpfrom"></label><label class="chk">Rentang<select data-c="bpspan" style="width:110px">${opts([{v:14,l:'2 minggu'},{v:28,l:'4 minggu'},{v:56,l:'8 minggu'},{v:91,l:'3 bulan'}],span)}</select></label><span class="sub" style="margin:0">${L.length} tiket di rentang ini.</span></div>
${L.length?`<div class="gwrap" style="display:flex"><div style="width:500px;flex:none"><div class="gl" style="font-weight:500;color:var(--mute)">Tiket</div>${part.map(t=>`<div class="gl g2" title="${esc(t.id+' '+t.title+' | '+nm(t.pic)+' · '+t.type+(allBp?' · '+t.bp:''))}"><div class="g2a"><b>${tkLink(t.id,1)}</b><span class="gtt">${esc(t.title)}</span></div><div class="g2b">${esc(nm(t.pic))}${exPic(t)} · ${esc(t.type)}${allBp?' · '+esc(t.bp)+exBp(t.bp):''}</div></div>`).join('')}</div>
<div style="flex:1;min-width:300px;position:relative"><div class="gl" style="position:relative;color:var(--mute)">${ticks.map(i=>`<span style="position:absolute;left:${i/span*100}%">${dshow(addDays(b.from,i))}</span>`).join('')}</div>${bars}${todayX!=null?`<div style="position:absolute;top:0;bottom:0;left:${todayX}%;border-left:2px solid #E8604C;pointer-events:none"></div>`:''}</div></div>${pager(L.length,b.page,per,'bp.page')}`:'<p class="sub">Tidak ada tiket di rentang dan filter ini.</p>'}</div>`+(gfit?'</div>':'');
};
ACT.bpreset=()=>{Object.assign(S.bp,{name:'*',f:'all',pic:'',from:'',span:28,month:'',page:1});render()};
CHG.bpsel=a=>{S.bp.name=a.value;S.bp.page=1;render()};
ACT.bpview=a=>{S.bp.view=a.dataset.v;render()};
CHG.bpf=a=>{S.bp.f=a.value;S.bp.page=1;render()};CHG.bppic=a=>{S.bp.pic=a.value;S.bp.page=1;render()};
CHG.bpfrom=a=>{if(isDate(a.value)){S.bp.from=a.value;S.bp.page=1;render()}};CHG.bpspan=a=>{S.bp.span=+a.value;render()};
function dayList(L,ds,td,allBp){const a=L.filter(t=>t.end===ds);
 return `<div class="card daylist" id="daylist"><div class="dlh"><b>${+ds.slice(8)} ${MONF[+ds.slice(5,7)-1]} ${ds.slice(0,4)}</b><span class="tag">${a.length} tiket</span><button class="btn dlx" data-a="calclose" aria-label="Tutup daftar">Tutup</button></div>${a.length?a.map(t=>`<div class="dlr">${allBp&&t.bp?`<div><span class="bpb" style="background:${bpColor(t.bp)[0]};color:${bpColor(t.bp)[1]}">${esc(t.bp)}</span></div>`:''}<div><b>${tkLink(t.id)}</b> ${esc(t.title)}</div><small>${esc(nm(t.pic))} · ${esc(t.type)}</small></div>`).join(''):'<p class="sub">Tidak ada tiket di tanggal ini dengan filter yang dipilih.</p>'}</div>`}
ACT.calday=a=>{S.bp.day=a.dataset.d;render();const e=$('#daylist');if(e)e.scrollIntoView({block:'nearest',behavior:'smooth'})};
ACT.calclose=()=>{S.bp.day='';render()};
ACT.bpmonth=a=>{const [y,m]=S.bp.month.split('-').map(Number);const d=new Date(y,m-1+(+a.dataset.d),1);S.bp.month=d.getFullYear()+'-'+pad(d.getMonth()+1);S.bp.day='';render()};

function fitBp(){
 if(S.page!=='bp'||!FIT()||S.bp.view==='kal')return;const w=$('.gwrap');if(!w)return;
 const gl=w.querySelectorAll('.gl');if(gl.length<2)return;
 if(fitRows('bp',w,gl[0],gl[1])){const m=$('#app .fitpg');render()}
}
