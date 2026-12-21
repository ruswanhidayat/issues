/* ============ Import ============ */
const IMPF=[['id','ID tiket'],['title','Judul'],['type','Tipe'],['parent','Induk'],['related','Tiket terkait'],['related2','Tiket terkait (kolom ke-2)'],['bp','Business process'],['pic','PIC'],['rec','Tanggal rekam'],['start','Mulai'],['end','End date'],['done','Tanggal selesai'],['resolution','Resolution (Done / Won\'t Do / Rejected)']];
const IMPREQ0=['id','title','type','bp','pic','rec','start','end'];
const impReq=()=>looseOn()?['id','title','type']:S.imp.picRule?IMPREQ0.filter(k=>k!=='pic'):IMPREQ0;
function impPicFn(){const m=S.imp;if(!m.picRule||!m.hdr)return null;const hdr=m.hdr.map(h=>h.trim().toLowerCase());const col=n=>{n=String(n||'').trim().toLowerCase();return n?hdr.indexOf(n):-1};
 return (r,type)=>{const ty=DB.types.find(t=>t.name.toLowerCase()===String(type||'').toLowerCase());if(!ty)return '';for(const n of [ty.pic,ty.picAlt]){const i=col(n);if(i<0)continue;const v=(r[i]||'').trim();if(!picEmpty(v))return v}return ''}}
Object.assign(S.imp,{anchor:null,anchorOn:true,tab:'all',q:'',page:1,selOv:{},picRule:true,sk:'',sd:1});
const IMPSRT=[['line','Baris'],['st','Status'],['id','ID'],['title','Judul'],['type','Tipe'],['fin','Status akhir'],['bp','BP'],['pic','PIC'],['parent','Induk'],['related','Terkait'],['note','Catatan']];
function impDiffTxt(d){return IMPLB[d.k]+': '+(d.o||'(kosong)')+' → '+d.n}
function impNotes(x){return x.diff.map(impDiffTxt).concat(x.bad,x.skip?[x.skip]:[],x.warn).join(' | ')}
const IMPKEY={line:x=>x.line,st:x=>(IMPST[x.st]||[x.st])[0],id:x=>x.t.id,title:x=>x.t.title,type:x=>x.t.type,fin:x=>x.fin||'',bp:x=>x.t.bp,pic:x=>x.t.pc?nm(x.t.pc):x.t.pic,parent:x=>x.t.parent,related:x=>x.t.related,note:impNotes};
function impSort(L){const m=S.imp,f=IMPKEY[m.sk];if(!f)return L;const num=m.sk==='line';return L.slice().sort((a,b)=>{let u=f(a),v=f(b);if(!num){u=String(u||'').toLowerCase();v=String(v||'').toLowerCase();if(!u!==!v)return u?-1:1;const c=u.localeCompare(v,undefined,{numeric:true});return c?c*m.sd:a.line-b.line}return u===v?a.line-b.line:(u-v)*m.sd})}
ACT.impsort=a=>{const m=S.imp,k=a.dataset.k;if(m.sk===k)m.sd=-m.sd;else{m.sk=k;m.sd=1}m.page=1;render()};
const impAdmin=()=>!(Remote.on&&Remote.role!=='admin');
function impAll(){const m=S.imp;return IMPCOLS.every(k=>!impHas(m.map,k)||m.cols[k])&&IMPCOLS.some(k=>impHas(m.map,k))}
/* pratinjau: menilai tiap baris tanpa mengubah data */
function impFin(t,ex){if(t.rs===null)return '';if(t.rs==='done'){if(!t.done)return '';const e=t.end||(ex&&ex.end)||'';return e&&t.done>e?ST.cl.n:ST.cot.n}if(t.rs==='np')return ST.np.n;if(t.rs==='')return 'Belum selesai';return ''}
function impFinCls(f){return f===ST.cot.n?'st-cot':f===ST.cl.n?'st-cl':f===ST.np.n?'st-np':'st-ns'}
function impPreview(){
 const m=S.imp,map=m.map,get=(r,f)=>map[f]>=0?(r[map[f]]||'').trim():'';
 const tmap=new Map(DB.types.map(t=>[t.name.toLowerCase(),t.name]));const pfn=impPicFn();
 const recs=m.rows.map((r,i)=>{const t={id:get(r,'id'),title:get(r,'title'),type:get(r,'type'),parent:bpNorm(get(r,'parent')),related:bpNorm(get(r,'related')||get(r,'related2')),bp:bpNorm(get(r,'bp')),pic:get(r,'pic'),rec:normDate(get(r,'rec')),start:normDate(get(r,'start')),end:normDate(get(r,'end')),done:normDate(get(r,'done'))};
  t.rs=map.resolution>=0?resCls(get(r,'resolution')):null;t.rraw=get(r,'resolution');t.npr=t.rs==='np'?t.done:'';if(t.rs!==null&&t.rs!=='done')t.done='';
  if(t.type&&tmap.has(t.type.toLowerCase()))t.type=tmap.get(t.type.toLowerCase());
  if(pfn)t.pic=pfn(r,t.type);
  t.pc=t.pic?resolvePic(t.pic):'';
  return {i,line:i+2,t,bad:[],warn:[],diff:[],skip:'',st:'new'}});
 const inFile=new Map();for(const x of recs)if(x.t.id&&!inFile.has(x.t.id))inFile.set(x.t.id,x);
 const cols=m.update?IMPCOLS.filter(k=>m.cols[k]&&impHas(map,k)):[];
 const seen=new Set();
 for(const x of recs){const t=x.t;
  if(!t.id)x.bad.push('ID kosong');else if(seen.has(t.id))x.bad.push('ID dobel di file');seen.add(t.id);
  const ex=t.id?byId(t.id):null;
  if(ex){
   for(const k of IMPCOLS){if(!impHas(map,k))continue;
    if(k==='cx'){if(t.rs==='np'&&!ex.cx){const on=cols.includes('cx');if(on&&ex.done)x.bad.push('Tiket sudah selesai di aplikasi, tidak bisa diubah jadi Not Proceeded');else x.diff.push({k,o:'Aktif',n:'Not Proceeded'+(t.npr?' ('+dshow(t.npr,1)+')':''),on})}else if(t.rs==='np'&&ex.cx&&t.npr&&t.npr!==ex.cx)x.diff.push({k,o:'Not Proceeded ('+dshow(ex.cx,1)+')',n:'Not Proceeded ('+dshow(t.npr,1)+')',on:cols.includes('cx')});continue}
    const v=k==='pic'?(t.pc||t.pic):(t[k]||'');if(!v){if(cols.includes(k)&&ex[k])x.bad.push(IMPLB[k]+' dicentang tapi kosong di file');continue}
    const old=ex[k]||'';if(v!==old)x.diff.push({k,o:old,n:v,on:cols.includes(k)})}
   if(t.rs==='bad'&&(cols.includes('cx')||cols.includes('done')))x.bad.push('Resolution "'+t.rraw+'" tidak dikenali');
   if(ex.cx&&t.rs==='done'&&cols.includes('done'))x.bad.push('Tiket Not Proceeded di aplikasi tidak bisa ditandai selesai');
   x.fin=impFin(t,ex);
   x.st=x.bad.length?'bad':x.diff.length?'diff':'same';
   x.can=m.update&&!x.bad.length&&x.diff.some(d=>d.on);
   continue}
  const ty=TYPEMAP.has(t.type)?T(t.type):null;
  x.lz=looseFill(t);if(t.pic===UNK)t.pc=UNK;
  if(!t.title)x.bad.push('Judul kosong');
  if(t.rs==='bad')x.bad.push('Resolution "'+t.rraw+'" tidak dikenali (dikenali: Done, Won\'t Do, Rejected, Reject, Cancel, Cancelled, Unresolved)');
  else if(t.rs==='done'&&!t.done)x.bad.push('Resolution Done tapi tanggal Resolved kosong');
  x.fin=impFin(t);
  if(!ty)x.bad.push('Tipe "'+(t.type||'')+'" tidak dikenal');
  let bp=t.bp;if(!bp){if(t.type==='General Task')bp='Umum';else if(t.parent){const pr=byId(t.parent)||(inFile.get(t.parent)&&inFile.get(t.parent).t);if(pr&&pr.bp)bp=pr.bp}}
  if(!bp&&!(ty&&bpOpt(t.type))){if(x.lz.length||looseOn())x.lz.push('Tanpa BP');else x.skip='Tanpa business process'}
  else if(bp&&!DB.bps.some(b=>b.name===bp)){if(m.auto)x.warn.push('BP baru "'+bp+'" akan dibuat');else x.bad.push('Business process "'+bp+'" belum ada di Settings')}
  if(!t.pic){const tt=TYPEMAP.has(t.type)?T(t.type):null;x.bad.push(m.picRule?(tt&&tt.pic?'PIC kosong di kolom '+tt.pic+(tt.picAlt?' dan '+tt.picAlt:''):'Tipe '+t.type+' belum punya aturan PIC (Settings)'):'PIC kosong')}else if(!t.pc){if(m.auto)x.warn.push('PIC baru "'+t.pic+'" akan dibuat (Staff)');else x.bad.push('PIC "'+t.pic+'" belum ada di Settings')}
  for(const k of ['rec','start','end'])if(!(k==='end'&&looseOn()&&!t.end)&&!isDate(t[k]))x.bad.push((k==='rec'?'Tanggal rekam':k==='start'?'Tanggal mulai':'End date')+' tidak valid');
  if(isDate(t.start)&&isDate(t.end)&&t.end<t.start)x.bad.push('End date sebelum tanggal mulai');
  if(ty){
   if(ty.parents.length){
    if(t.parent){const pr=byId(t.parent),pf=inFile.get(t.parent),pt=pr?pr.type:pf?pf.t.type:'';
     if(t.parent===t.id)x.bad.push('Tiket tidak boleh menjadi induk dirinya sendiri');
     else if(!pt)x.warn.push('Induk '+t.parent+' tidak ada, dikosongkan');
     else if(!ty.parents.includes(pt))x.bad.push('Induk '+t.parent+' bertipe '+pt+', seharusnya '+ty.parents.join(' atau '))}
   }else if(t.parent)x.bad.push('Tipe '+t.type+' tidak memakai induk');
  }
  if(t.related&&!byId(t.related)&&!inFile.has(t.related))x.warn.push('Terkait '+t.related+' tidak ada, dikosongkan');
  if(x.lz.length)x.warn.unshift(...x.lz.map(n=>'Data tidak lengkap: '+n));
  x.st=x.bad.length?'bad':x.skip?'skip':x.lz.length?'lz':'new';x.can=x.st==='new'||x.st==='lz';
 }
 for(const x of recs){x.def=!!x.can;x.sel=!!x.can&&(m.selOv[x.i]!=null?m.selOv[x.i]:x.def)}
 return recs}
const IMPST={new:['Baru','ok'],lz:['Baru, data tidak lengkap','warn'],same:['Sudah ada','st-np'],diff:['Berbeda','warn'],bad:['Bermasalah','bad'],skip:['Dilewati','st-ns']};
const IMPTABS=[['all','Semua'],['new','Baru'],['lz','Data tidak lengkap'],['same','Sudah ada'],['diff','Berbeda'],['bad','Bermasalah'],['skip','Dilewati']];
function impRows(pv){const m=S.imp,q=(m.q||'').toLowerCase();return pv.filter(x=>(m.tab==='all'||x.st===m.tab)&&(!q||(x.t.id+' '+x.t.title+' '+x.t.bp).toLowerCase().includes(q)))}
const IMPPER=50;
function impSum(r){return r.added+' tiket ditambahkan, '+r.updated+' diperbarui, '+r.skipped+' dilewati'+(r.failed?', '+r.failed+' gagal':'')+(r.loose?' ('+r.loose+' dengan data tidak lengkap)':'')+((r.newBps||r.newPeople)?'. Baru: '+r.newBps+' business process, '+r.newPeople+' personil':'')+'.'}
function impToast(r){const E=r.errors||[],W=r.warns||[];let m=impSum(r);if(E.length)m+=' Tidak diproses: '+E.slice(0,2).map(x=>String(x).replace(/\.$/,'')).join('; ')+(E.length>2?' (+'+(E.length-2)+' lainnya)':'')+'.';if(W.length)m+=' '+W.length+' tiket perlu dilengkapi di aplikasi.';toast(m,E.length?'err':'',E.length||W.length?10000:5000)}
function impResHtml(r){return ''}
PAGES.impor=()=>{
 const m=S.imp,adm=impAdmin();
 const dis=adm?'':' disabled';
 const nAll=DB.tickets.length,nF=tiketFiltered().length;
 const expC=`<div class="card"><h2>Ekspor CSV</h2><p class="sub">Unduh daftar tiket sebagai file CSV.</p><div class="bar" style="margin:0"><button class="btn" data-a="expall">Semua tiket (${nAll})</button><button class="btn" data-a="expcsv">Sesuai filter di Issues (${nF})</button></div></div>`;
 const fileC=`<div class="card"><h2>Impor CSV</h2><p class="sub">Pilih file lalu cek pratinjaunya. Belum ada yang tersimpan sampai kamu menekan Impor. Pemisah kolom yang didukung: koma (,), titik koma (;), tab, dan garis tegak (|). Tanggal d.m.yyyy ikut terbaca.</p>
${fileBtn('imp_file','impfile','.csv,.txt,text/csv','Pilih file CSV')}
<label class="f">Atau tempel isi CSV<textarea id="imp_text" placeholder="Key,Summary,T,Domain / Probis yang Diubah,...">${esc(m.text)}</textarea></label>
<div class="bar" style="margin-top:8px"><button class="btn" data-a="impread">Baca file</button></div></div>`;
 if(!m.hdr)return `<h1>Import</h1><p class="sub">Impor tiket dari file CSV dengan pratinjau dan pilihan per tiket, serta ekspor daftar tiket.</p>${impResHtml(m.res)}<div class="imp2" style="margin-top:14px">${fileC}${expC}</div>`;
 const pv=impPreview(),cnt={all:pv.length};for(const k of Object.keys(IMPST))cnt[k]=pv.filter(x=>x.st===k).length;
 const L=impSort(impRows(pv)),pages=Math.max(1,Math.ceil(L.length/IMPPER));if(m.page>pages)m.page=pages;const pg=L.slice((m.page-1)*IMPPER,m.page*IMPPER);
 const selable=L.filter(x=>x.can),selAll=selable.length>0&&selable.every(x=>x.sel);
 const selN=pv.filter(x=>x.sel),nNew=selN.filter(x=>x.st==='new'||x.st==='lz').length,nUpd=selN.filter(x=>x.st==='diff').length;
 const miss=impReq().filter(k=>!(m.map[k]>=0));
 const hl=m.hdr.map(h=>h.trim().toLowerCase());const noCol=m.picRule?[...new Set(DB.types.filter(t=>pv.some(x=>x.t.type===t.name)).flatMap(t=>[t.pic,t.picAlt]).filter(n=>n&&!hl.includes(String(n).trim().toLowerCase())))]:[];
 const mapC=`<div class="card"><h2>Cocokkan kolom</h2><p class="sub">${m.rows.length} baris dari ${esc(m.name||'tempelan')}.${m.fx?` ${m.fx} baris punya koma di judul, otomatis digabung ke kolom Judul.`:''} Pilih kolom file untuk tiap isian. Tanda * wajib.</p>
<label class="chk" style="margin:0 0 12px"><input type="checkbox" id="imp_pr"${m.picRule?' checked':''} data-c="impopt">PIC mengikuti aturan tipe tiket (diatur di Settings &gt; Tipe tiket, bagian Aturan PIC untuk impor)</label>
${noCol.length?`<div class="err" style="margin:0 0 12px">Kolom aturan PIC tidak ada di file: ${noCol.map(esc).join(', ')}. Tiket yang memakainya akan bermasalah.</div>`:''}
<div class="imm">${IMPF.map(([k,l])=>`<label class="f"><span>${l}${impReq().includes(k)?' *':''}${k==='pic'&&m.picRule?' (ikut aturan tipe)':''}</span><select data-c="impmap" data-f="${k}"${k==='pic'&&m.picRule?' disabled':''}>${k==='pic'&&m.picRule?'<option>(ikut aturan tipe tiket)</option>':opts(m.hdr.map((h,i)=>({v:i,l:h})),m.map[k],'(tidak dipakai)')}</select></label>`).join('')}</div>
${miss.length?`<div class="err" style="margin-top:10px">Kolom wajib belum dipilih: ${miss.join(', ')}</div>`:''}
<label class="chk" style="margin-top:14px"><input type="checkbox" id="imp_auto"${m.auto?' checked':''} data-c="impopt">Tambahkan business process dan personil baru otomatis (personil baru berlevel Staff)</label>
<label class="chk" style="margin-top:10px"><input type="checkbox" id="imp_upd"${m.update?' checked':''} data-c="impopt">Perbarui tiket yang nomornya sudah ada</label>
<div class="impc" style="${m.update?'':'opacity:.5'}"><label class="chk"><input type="checkbox" id="imp_all"${impAll()?' checked':''}${m.update?'':' disabled'} data-c="impall">Perbarui semua kolom</label>${IMPCOLS.filter(k=>impHas(m.map,k)).map(k=>`<label class="chk"><input type="checkbox" data-c="impcol" data-f="${k}"${m.cols[k]?' checked':''}${m.update?'':' disabled'}>${IMPLB[k]}</label>`).join('')}</div>
<p class="sub" style="font-size:12px;margin:6px 0 0">Kolom bercentang boleh menimpa data tiket yang sudah ada. Kalau kolom bercentang kosong di file sementara datanya di aplikasi terisi, baris itu bermasalah dan tidak diubah. Tiket baru memakai semua kolom.</p></div>`;
 const rowsH=pg.map(x=>{const t=x.t,s=IMPST[x.st];const notes=x.bad.concat(x.skip?[x.skip]:[],x.warn).map(esc);
  const dh=x.diff.map(d=>`<div class="imd${d.on?'':' off'}"><b>${IMPLB[d.k]}</b>: ${esc(d.k==='pic'?nm(d.o)||'(kosong)':d.o||'(kosong)')} → ${esc(d.k==='pic'?(resolvePic(d.n)?nm(d.n):d.n):d.n)}${d.on?'':' <i>(tidak diperbarui)</i>'}</div>`).join('');
  return `<tr class="${x.sel?'':'imo'}"${x.can?` data-a="improw" data-i="${x.i}"`:''}><td><input type="checkbox" data-i="${x.i}" aria-label="Pilih ${esc(t.id)}"${x.sel?' checked':''}${x.can?'':' disabled'}></td><td>${x.line}</td><td><span class="tag ${s[1]}">${s[0]}</span></td><td><b>${esc(t.id)}</b></td><td class="imt">${esc(t.title)}</td><td>${esc(t.type)}</td><td>${x.fin?`<span class="tag ${impFinCls(x.fin)}">${esc(x.fin)}</span>`:''}</td><td>${esc(t.bp)}</td><td>${esc(t.pc?nm(t.pc):t.pic)}</td><td>${esc(t.parent)}</td><td>${esc(t.related)}</td><td class="imn">${dh}${notes.map((n,i)=>`<div class="${i<x.bad.length?'imb':''}">${n}</div>`).join('')}</td></tr>`}).join('');
 const prevC=`<div class="card"><h2>Pratinjau</h2>
<div class="bar"><div class="seg imtabs" role="tablist">${IMPTABS.map(([k,l])=>`<button type="button" data-a="imptab" data-k="${k}"${m.tab===k?' class="on"':''}>${l} (${cnt[k]||0})</button>`).join('')}</div><input id="imp_q" data-i="impq" data-clr aria-label="Cari" placeholder="Cari ID, judul, BP" value="${esc(m.q)}" style="width:200px"></div>
<div class="bar"><span class="sub" style="margin:0">Centang kotak di judul tabel untuk memilih atau mengosongkan semua baris yang tampil (semua halaman).</span><span class="sub" style="margin:0 0 0 auto">${selN.length} dipilih: ${nNew} baru${m.update?', '+nUpd+' diperbarui':''}</span></div>
<div class="imw"><table class="imtb"><tr><th><input type="checkbox" data-c="impselall" aria-label="Pilih atau kosongkan semua baris yang tampil" title="Pilih atau kosongkan semua baris yang tampil"${selAll?' checked':''}${selable.length?'':' disabled'}></th>${IMPSRT.map(([k,l])=>`<th aria-sort="${m.sk===k?(m.sd>0?'ascending':'descending'):'none'}"><button class="srt${m.sk===k?' on':''}" data-a="impsort" data-k="${k}">${l}<i class="ar ${m.sk===k?(m.sd>0?'asc':'desc'):''}"></i></button></th>`).join('')}</tr>${rowsH||'<tr><td colspan="12" class="mut">Tidak ada baris.</td></tr>'}</table></div>
${pager(L.length,m.page,IMPPER,'imp.page')}
<div class="bar" style="margin:14px 0 0"><button class="btn pri" data-a="impgo"${selN.length&&!miss.length&&adm?'':' disabled'}>Impor ${selN.length} tiket</button><button class="btn" data-a="impreset">Pilih file lain</button></div></div>`;
 return `<h1>Import</h1><p class="sub">Impor tiket dari file CSV dengan pratinjau dan pilihan per tiket, serta ekspor daftar tiket.</p>${impResHtml(m.res)}<div style="display:flex;flex-direction:column;gap:14px;margin-top:14px">${mapC}${prevC}${expC}</div>`;
};
CHG.impfile=a=>{const f=a.files&&a.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{S.imp.text=String(r.result||'');S.imp.name=f.name;ACT.impread()};r.readAsText(f)};
ACT.impread=()=>{const ta=document.getElementById('imp_text');if(ta&&ta.value.trim())S.imp.text=ta.value;const rows=parseCSV(S.imp.text||'');
 if(rows.length<2){S.imp.hdr=null;S.imp.res=null;render();toast('Isi CSV kosong atau tidak punya baris data.','err');return}
 S.imp.hdr=rows[0].map(h=>h.trim());S.imp.map=guessMap(S.imp.hdr);
 const H=S.imp.hdr.length,ti=S.imp.map.title;let fx=0;
 S.imp.rows=rows.slice(1).map(r=>{if(r.length>H&&ti>=0){const ex=r.length-H;fx++;return r.slice(0,ti).concat([r.slice(ti,ti+ex+1).join(CSVSEP)],r.slice(ti+ex+1))}return r});
 Object.assign(S.imp,{fx,res:null,cols:{},selOv:{},tab:'all',q:'',page:1});render()};
ACT.impreset=()=>{FN.imp_file='';S.imp={text:'',hdr:null,rows:null,map:{},auto:true,update:false,cols:{},res:null,name:'',tab:'all',q:'',page:1,selOv:{},anchor:null,anchorOn:true,picRule:true,sk:'',sd:1};render()};
CHG.impmap=a=>{S.imp.map[a.dataset.f]=a.value===''?-1:+a.value;if(S.imp.map[a.dataset.f]<0)delete S.imp.cols[a.dataset.f];S.imp.selOv={};render()};
CHG.impopt=()=>{S.imp.auto=chk('imp_auto');S.imp.picRule=chk('imp_pr');S.imp.update=chk('imp_upd');if(!S.imp.update)S.imp.cols={};S.imp.selOv={};render()};
CHG.impcol=a=>{S.imp.cols[a.dataset.f]=a.checked;S.imp.selOv={};render()};
CHG.impall=a=>{const on=a.checked;S.imp.cols={};if(on)for(const k of IMPCOLS)if(impHas(S.imp.map,k))S.imp.cols[k]=true;S.imp.selOv={};render()};
ACT.improw=(a,e)=>{const m=S.imp,i=+a.dataset.i;const pv=impPreview(),L=impSort(impRows(pv));const cur=pv[i];if(!cur||!cur.can)return;
 if(e&&e.shiftKey&&m.anchor!=null&&m.anchor!==i){const p=L.findIndex(x=>x.i===m.anchor),q=L.findIndex(x=>x.i===i);if(p>=0&&q>=0){for(let k=Math.min(p,q);k<=Math.max(p,q);k++)if(L[k].can)m.selOv[L[k].i]=m.anchorOn;m.anchor=i;render();return}}
 const on=!cur.sel;m.selOv[i]=on;m.anchor=i;m.anchorOn=on;render()};
document.addEventListener('mousedown',e=>{if(e.shiftKey&&e.target.closest&&e.target.closest('.imtb'))e.preventDefault()});
ACT.imptab=a=>{S.imp.tab=a.dataset.k;S.imp.page=1;render()};
CHG.impselall=a=>{const pv=impPreview();for(const x of impRows(pv))if(x.can)S.imp.selOv[x.i]=a.checked;render()};
ACT.expall=async()=>{const hdr=['ID','Judul','Tipe','Induk','Terkait','Business Process','PIC','Rekam','Mulai','End','Selesai'];const q=s=>'"'+String(s||'').replace(/"/g,'""')+'"';
 const L=DB.tickets.map(t=>[t.id,t.title,t.type,t.parent,t.related,t.bp,nm(t.pic),t.rec,t.start,t.end,t.done].map(q).join(','));
 const ok=await saveFile('tiket.csv',[hdr.join(',')].concat(L).join('\n'),'text/csv');toast(ok?'File tiket.csv disiapkan ('+L.length+' tiket).':'Browser menolak mengunduh file.')};
ACT.impgo=()=>{if(!impAdmin())return;const m=S.imp,map=m.map;
 const miss=impReq().filter(k=>!(map[k]>=0));if(miss.length)return;
 const pv=impPreview(),sel=pv.filter(x=>x.sel);if(!sel.length)return;
 const cols=m.update?IMPCOLS.filter(k=>m.cols[k]&&impHas(map,k)):[];
 const rows=sel.map(x=>m.rows[x.i]);
 m.res=importRows(rows,map,{picFn:impPicFn(),auto:m.auto,update:m.update,cols,name:m.name,lines:sel.map(x=>x.line)});S.tiket.q='';m.selOv={};render();impToast(m.res)};
INP.impq=a=>{clearTimeout(INP._i);INP._i=setTimeout(()=>{S.imp.q=a.value;S.imp.page=1;render();const e=document.getElementById('imp_q');if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}},250)};
