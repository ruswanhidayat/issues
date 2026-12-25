/* ============ Master data: tab IKU ============ */
const gripSvg='<svg width="14" height="18" viewBox="0 0 14 18" aria-hidden="true"><g fill="currentColor"><circle cx="4" cy="4" r="1.6"/><circle cx="10" cy="4" r="1.6"/><circle cx="4" cy="9" r="1.6"/><circle cx="10" cy="9" r="1.6"/><circle cx="4" cy="14" r="1.6"/><circle cx="10" cy="14" r="1.6"/></g></svg>';
const FB={
 get(root,path){if(path==='')return root;let n=root;for(const i of path.split('.'))n=n.children[+i];return n},
 parent(root,path){const p=path.split('.');const last=+p.pop();return {g:FB.get(root,p.join('.')),i:last}},
 used(n,out){out=out||[];if(n.el)out.push(n.el);else n.children.forEach(c=>FB.used(c,out));return out},
 sum(g){return g.children.reduce((a,c)=>a+(+c.w||0),0)},
 groups(root,path,out,label){out=out||[];path=path||'';label=label||'Tingkat atas';out.push({p:path,l:label});let k=0;root.children&&root.children.forEach((c,i)=>{if(c.children){k++;FB.groups(c,(path===''?'':path+'.')+i,out,'Kelompok '+k)}});return out}
};
// FB.groups needs sub-trees with correct paths: build recursively from the real root
function fbGroups(root){const out=[{p:'',l:'Tingkat atas'}];let k=0;(function walk(n,path){n.children.forEach((c,i)=>{const p=path===''?String(i):path+'.'+i;if(c.children){k++;out.push({p,l:'Kelompok '+k});walk(c,p)}})})(root,'');return out}
function fbMove(fb,fromPath,toPath){ // leaf or group from path to group toPath
 if(fromPath===toPath||toPath.startsWith(fromPath+'.'))return;
 const {g,i}=FB.parent(fb,fromPath);const node=g.children.splice(i,1)[0];
 let tp=toPath;
 // paths after removal may shift when same parent and later sibling index
 const fp=fromPath.split('.'),tpp=toPath===''?[]:toPath.split('.');
 if(fp.length<=tpp.length&&fp.slice(0,-1).join('.')===tpp.slice(0,fp.length-1).join('.')&&+tpp[fp.length-1]>+fp[fp.length-1]){tpp[fp.length-1]=String(+tpp[fp.length-1]-1);tp=tpp.join('.')}
 const tg=FB.get(fb,tp);node.w=Math.max(0,100-FB.sum(tg));tg.children.push(node);
}
function fbLeafH(c,p,fb){
 const m=EL_META[c.el];const cls=c.el==='survey'?'bs':'bt';
 const gs=fbGroups(fb);
 return `<div class="blk ${cls}" draggable="true" data-drag="${p}">${gripSvg}<span class="t">${m.n}<small>${m.d}</small></span><input type="number" min="0" max="100" aria-label="Bobot ${m.n}" value="${c.w}" data-c="fw" data-p="${p}"><span>%</span><select aria-label="Pindahkan ${m.n}" data-c="fmove" data-p="${p}"><option value="">Pindahkan</option>${gs.map(g=>`<option value="g:${g.p}">${g.l}</option>`).join('')}<option value="pal">Lepas dari rumus</option></select></div>`;
}
function fbGroupH(g,p,fb,isRoot){
 const s=FB.sum(g),ok=g.children.length&&Math.abs(s-100)<.001;
 const inner=g.children.map((c,i)=>{const cp=p===''?String(i):p+'.'+i;return c.el?fbLeafH(c,cp,fb):fbGroupH(c,cp,fb,false)}).join('');
 const chip=`<span class="chip2${ok?'':' bad'}">${g.children.length?'Isi '+s+'%':'Kosong'}</span>`;
 const head=isRoot?`<div class="blk bg"><span class="t">Nilai kegiatan<small>Jumlah dari bobot × nilai di bawah</small></span>${chip}</div>`
  :`<div class="blk bg" draggable="true" data-drag="${p}">${gripSvg}<span class="t">Kelompok<small>Jumlah bobot di dalam</small></span><input type="number" min="0" max="100" aria-label="Bobot kelompok" value="${g.w}" data-c="fw" data-p="${p}"><span>%</span>${chip}${g.children.length?'':`<button class="btn" data-a="fdelg" data-p="${p}" style="min-height:30px">Hapus</button>`}</div>`;
 return `<div class="grp">${head}<div class="in" data-drop="${p}">${inner}<div class="drop" data-drop="${p}">Seret blok ke ${isRoot?'tingkat atas':'kelompok ini'}</div></div></div>`;
}
PAGES.masterKpi=()=>{
 const M=S.master;if(!M.year)M.year=defYear();const y=M.year;if(!DB.kpi[y])M.year=y;const c=kcfg(y);
 if(!M.fb||M.fbYear!==y){M.fb=JSON.parse(JSON.stringify(c.formula));M.fbYear=y}
 const fb=M.fb;const ok=formulaOk(fb);const used=FB.used(fb);const free=Object.keys(EL_META).filter(e=>!used.includes(e));
 const dirty=JSON.stringify(fb)!==JSON.stringify(c.formula);
 const sample={plan:.8,handover:1,test:1,survey:.85};const flat=formulaFlat(fb);const total=evalNode(fb,sample);
 const tq=(g,i)=>`<td${defQ(y)===i+1&&+today().slice(0,4)===y?' style="background:#EAF6FA"':''}><input class="ti" type="number" aria-label="Target ${g==='unit'?'Unit':'Organisasi'} triwulan ${i+1}" min="0" max="100" value="${c.targets[g][i]}" data-c="ktg" data-g="${g}" data-q="${i}" style="width:72px"> %</td>`;
 return `<div class="mst"><h1>Settings</h1><p class="sub">Aturan, target, dan rumus IKU. Semua pengaturan di tab ini berlaku per Tahun IKU.</p>${masterTabs()}
<div class="bar"><select id="ky" aria-label="Tahun IKU" data-c="kyear2" style="width:160px">${opts(yearOpts(y,true),y)}</select><label class="sw" title="Aktif"><input type="checkbox" data-c="kactive" aria-label="Tahun IKU aktif"${yActive(y)?' checked':''}><i></i><span>Aktif</span></label><span class="inf" tabindex="0" role="img" aria-label="Info" data-tip="Tahun yang dimatikan (arsip) tidak muncul di pilihan tahun IKU pada halaman Assignment. Tetap tampil di Settings dan Performance. Tiket yang sudah memegang tahun itu tidak berubah.">i</span><input id="ny" type="number" placeholder="Tahun baru" style="width:120px"><button class="btn" data-a="addyear">Tambah tahun IKU (salin dari tahun sebelumnya)</button></div>
<div class="row"><div class="card"><h2>Aturan Tahun IKU otomatis</h2><p class="sub">Tiket masuk hitungan Tahun IKU ${y} kalau memenuhi dua aturan ini. Kalau tidak memenuhi, Tahun IKU kosong dan kamu yang mengisi, misalnya sebagai pengecualian.</p>
<div class="bar" style="align-items:flex-end"><label class="f" style="margin:0;width:170px">Tanggal rekam tiket dari<input id="kr_from" type="date" value="${c.recFrom}" data-c="krule"></label><label class="f" style="margin:0;width:170px">sampai<input id="kr_to" type="date" value="${c.recTo}" data-c="krule"></label><label class="f" style="margin:0;width:170px">End date harus di tahun<input id="kr_end" type="number" value="${c.endYear}" data-c="krule"></label></div>
<p class="rule">Tahun IKU dihitung ulang kalau End date tiket berubah. Yang diisi manual tidak ikut berubah. Mengubah aturan ini tidak mengubah tiket yang sudah ada.</p>
<div class="bar" style="margin-top:12px"><button class="btn" data-a="fillyear">Isi Tahun IKU otomatis untuk tiket yang masih kosong</button></div></div>
<div class="card"><h2>Target triwulan ${y}</h2><p class="sub">Hanya dua jenis target. Target dibandingkan dengan capaian akumulatif sampai triwulan itu. Tiket masuk triwulan menurut ${qByParent(y)?'end date induk penilaiannya (Work Package atau Hotfix)':'end date tiketnya sendiri'}: Triwulan I juga memuat end date sebelum 1 Januari, Triwulan IV juga memuat end date sesudah 31 Desember, dan akumulatif adalah gabungan Triwulan I sampai triwulan itu. Disimpan otomatis.</p>
<label class="sw" style="margin:4px 0 10px"${qbyLocked()?' title="Terkunci. Hanya bisa diubah di aplikasi utama."':''}><input type="checkbox" data-c="kqby" aria-label="Triwulan ikut target induk"${qByParent(y)?' checked':''}${qbyLocked()?' disabled':''}><i></i><span>Triwulan ikut target induk${qbyLocked()?' (terkunci)':''}</span></label>
<p class="rule" style="margin:0 0 10px">${qByParent(y)?'Aktif: tiket Staff dan Specialist diakui di triwulan end date Work Package atau Hotfix induknya, jadi satu kegiatan diakui bersamaan. Skor tiket tetap dari tiketnya sendiri.':'Mati: tiket Staff dan Specialist diakui di triwulan end date tiketnya sendiri, tanpa melihat target Work Package. Skor tiket tidak berubah.'} ${qbyLocked()?'Pilihan ini dikunci dan mengikuti aplikasi utama. Berubah setelah Sync fork.':'Mengubah pilihan ini menghitung ulang seluruh angka Tahun IKU '+y+'.'}</p>
<table class="tgt"><tr><th>Target</th>${['I','II','III','IV'].map(r=>`<th><span class="twl">Triwulan ${r}</span><span class="tws">TW ${r}</span></th>`).join('')}</tr><tr><td>Unit</td>${[0,1,2,3].map(i=>tq('unit',i)).join('')}</tr><tr><td>Organisasi</td>${[0,1,2,3].map(i=>tq('org',i)).join('')}</tr></table></div></div>
<div class="card" style="margin-bottom:16px"><h2>Rumus penilaian Tahun IKU ${y}</h2><p class="sub fsub">Rumus ini hanya untuk Work Package. Seret blok ke dalam kelompok dan atur bobotnya, atau pakai menu Pindahkan di tiap blok. Total bobot di setiap kelompok harus 100%, kalau tidak rumus tidak bisa disimpan. Mengubah bobot menghitung ulang seluruh angka Tahun IKU ${y}.</p>
<div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap"><div class="pal" data-drop="pal"><h3 style="margin:0 0 4px">Blok elemen</h3><p class="sub" style="font-size:12px;margin:0 0 10px">Satu blok dipakai sekali. Seret blok kembali ke sini untuk menonaktifkannya.</p>
${free.length?free.map(e=>`<div class="blk ${e==='survey'?'bs':'bt'}" draggable="true" data-drag="pal:${e}" style="margin-bottom:8px">${gripSvg}<span class="t">${EL_META[e].n}<small>${EL_META[e].d}</small></span></div>`).join(''):'<p class="sub" style="font-size:12px">Semua blok sedang terpakai.</p>'}
<button class="btn" data-a="faddg" style="width:100%;margin-top:4px">Tambah kelompok</button></div>
<div class="fcol" style="flex:1;min-width:320px"><div class="rule fnote">Rumus hanya bisa diedit lewat desktop. Di HP rumus ditampilkan saja.</div>${fbGroupH(fb,'',fb,true)}
<div class="formula">Nilai kegiatan = ${esc(formulaOk(fb)?formulaText(fb):'rumus belum lengkap')}</div>
<div class="bar" style="margin-top:14px"><button class="btn pri" data-a="fsave"${ok&&dirty?'':' disabled'}>Simpan rumus ${y}</button><button class="btn" data-a="freset"${dirty?'':' disabled'}>Batalkan perubahan</button>${!ok?'<span class="chip2 bad">Total bobot belum 100% atau ada kelompok kosong</span>':''}</div></div></div></div>
<div class="row"><div class="card"><h2>Pratinjau dengan contoh nilai</h2><p class="sub">Perhitungan memakai rumus di atas dan contoh nilai: Perencanaan 0,80 (4 dari 5 User Requirement), Penyerahan 1, Pengujian 1, Survei 85.</p>
${ok?`<table class="prv"><tr><th>Elemen</th><th>Nilai contoh</th><th>Bobot efektif</th><th>Kontribusi</th></tr>${flat.map(f=>`<tr><td>${EL_META[f.el].n}</td><td>${num1(sample[f.el]*(f.el==='survey'?100:1)).replace(/,0$/,'')}${f.el==='survey'?' (nilai 85)':''}</td><td>${num1(f.w*100)}%</td><td>${num1(sample[f.el]*f.w*100)}</td></tr>`).join('')}<tr class="t"><td>Nilai kegiatan</td><td></td><td>${num1(flat.reduce((a,f)=>a+f.w,0)*100)}%</td><td>${num1(total*100)}</td></tr></table>`:'<p class="sub">Lengkapi rumus untuk melihat pratinjau.</p>'}</div>
<div class="card"><h2>Rumus 1 dan rumus 3</h2><p class="sub">Strukturnya tetap, hanya parameter yang ditampilkan.</p><h3 style="margin-top:6px">Rumus 1, per tiket</h3><p class="sub" style="margin:0 0 8px">Setiap tiket diberi skor <b>1</b> bila selesai paling lambat pada end date-nya, dan <b>0</b> bila selesai terlambat. Aturan ini berlaku untuk tiket staf, Hotfix, Infra Change Request, dan tiket mandiri. Nilai seseorang adalah rata-rata skor tiketnya.</p><p class="sub" style="margin:0 0 4px"><b>Pengecualian: specialist pada Hotfix.</b> Hotfix (H) dan tiket anaknya (HT) dinilai bersama, karena keterlambatan Hotfix ikut ditanggung pemegang tiket anak:</p><ul class="sub" style="margin:0;padding-left:20px;line-height:1.6"><li>Nilai tiap tiket anak = (skor H + skor tiket anak itu) ÷ 2.</li><li>Nilai Hotfix = rata-rata nilai semua tiket anaknya. Kalau Hotfix tidak punya anak, nilainya sama dengan skornya sendiri.</li></ul><div class="rule"><b>Contoh.</b> H terlambat (skor 0). Anaknya: HT1 tepat waktu (1), HT2 tepat waktu (1), HT3 terlambat (0).<br>HT1 = (0 + 1) ÷ 2 = 0,5 · HT2 = (0 + 1) ÷ 2 = 0,5 · HT3 = (0 + 0) ÷ 2 = 0<br>H = (0,5 + 0,5 + 0) ÷ 3 = 0,33</div>
<h3>Rumus 3, unit</h3><p class="sub" style="margin:0">Capaian unit = (jumlah staf ÷ total personil) × capaian staf + (jumlah specialist ÷ total personil) × capaian specialist. Capaian tiap level adalah rata-rata per orang, tiap orang berbobot sama.</p><div class="rule">Jumlah dan total personil hanya menghitung Staff dan Specialist yang punya tiket pada periode yang dihitung, sama dengan pembagi rata-rata per level. Level yang belum punya tiket tidak ikut dihitung, dan kalau belum ada yang punya tiket sama sekali, capaian unit tampil Belum ada data. Tidak masuk: Lead Specialist dan Manager, yang mengikuti capaian unit.</div></div></div></div>`;
};
CHG.kyear2=a=>{S.master.year=+a.value;S.master.fb=null;render()};
ACT.addyear=()=>{const y=+val('ny');if(!y||y<2000||y>2100||DB.kpi[y]){flash('','Isi tahun yang belum ada, misalnya 2028.');return}
 const prev=DB.kpi[y-1]||DB.kpi[Math.max(...Object.keys(DB.kpi).map(Number).filter(k=>k<y))]||defKpi(y);const c=JSON.parse(JSON.stringify(prev));c.recFrom=(y-1)+'-10-01';c.recTo=y+'-09-30';c.endYear=y;c.active=true;DB.kpi[y]=c;saveMeta();S.master.year=y;S.master.fb=null;flash('Tahun IKU '+y+' ditambahkan dengan pengaturan disalin dari tahun sebelumnya.')};
CHG.kactive=a=>{const y=S.master.year;kcfg(y).active=a.checked;saveMeta();flash(a.checked?'Tahun IKU '+y+' diaktifkan.':'Tahun IKU '+y+' diarsipkan. Tidak muncul di pilihan Assignment.')};
CHG.krule=()=>{const c=kcfg(S.master.year);const f=val('kr_from'),t=val('kr_to'),e=+val('kr_end');if(!isDate(f)||!isDate(t)||!e||t<f){flash('','Rentang tanggal rekam atau tahun end date tidak valid.');return}c.recFrom=f;c.recTo=t;c.endYear=e;saveMeta();flash('Aturan Tahun IKU disimpan. Berlaku untuk tiket baru dan tiket yang end date-nya berubah.')};
CHG.kqby=a=>{if(qbyLocked()){toast('Pilihan ini dikunci dan mengikuti aplikasi utama.');render();return}const y=S.master.year;const c=kcfg(y);if(a.checked)c.qBy='parent';else delete c.qBy;saveMeta();toast(a.checked?'Triwulan '+y+' ikut target induk.':'Triwulan '+y+' ikut end date tiket.');render()};
CHG.ktg=a=>{const c=kcfg(S.master.year);c.targets[a.dataset.g][+a.dataset.q]=Math.max(0,Math.min(100,+a.value||0));saveMeta();toast('Target disimpan.')};
ACT.fillyear=()=>{const y=S.master.year;let n=0;const ch=[];for(const t of DB.tickets){if(T(t.type).kpi&&(t.kpiYear===''||t.kpiYear==null)){const ay=autoYear(t);if(ay===y){t.kpiYear=ay;ch.push(t);n++}}}Store.many('tickets',ch);flash(n+' tiket diisi Tahun IKU '+y+' otomatis.')};
/* pembuat rumus */
CHG.fw=a=>{const n=FB.get(S.master.fb,a.dataset.p);n.w=Math.max(0,Math.min(100,+a.value||0));render()};
CHG.fmove=a=>{if(!a.value)return;const fb=S.master.fb,p=a.dataset.p;if(a.value==='pal'){const {g,i}=FB.parent(fb,p);g.children.splice(i,1)}else fbMove(fb,p,a.value.slice(2));render()};
ACT.faddg=()=>{const fb=S.master.fb;fb.children.push({w:Math.max(0,100-FB.sum(fb)),children:[]});render()};
ACT.fdelg=a=>{const {g,i}=FB.parent(S.master.fb,a.dataset.p);g.children.splice(i,1);render()};
ACT.fsave=()=>{const fb=S.master.fb;if(!formulaOk(fb))return;kcfg(S.master.year).formula=JSON.parse(JSON.stringify(fb));saveMeta();flash('Rumus Tahun IKU '+S.master.year+' disimpan. Angka capaian dihitung ulang.')};
ACT.freset=()=>{S.master.fb=null;render()};
function fbDrop(payload,toPath){const fb=S.master.fb;
 if(toPath==='pal'){if(payload.startsWith('pal:'))return;const {g,i}=FB.parent(fb,payload);g.children.splice(i,1);return}
 const tg=FB.get(fb,toPath);if(!tg||!tg.children)return;
 if(payload.startsWith('pal:')){const el=payload.slice(4);if(FB.used(fb).includes(el))return;tg.children.push({el,w:Math.max(0,100-FB.sum(tg))});return}
 fbMove(fb,payload,toPath);
}
