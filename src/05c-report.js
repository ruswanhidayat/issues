/* ============ Report: realisasi pekerjaan (desktop saja) ============ */
S.rep={q:'',sel:'',m:12,all:false};
const RPST={run:['Berjalan','#0077B6'],soon:['Belum mulai','#C98A00'],late:['Terlambat','#D92D20'],done:['Selesai','#2E9E5B'],cx:['Batal','#8794A3']};
const rpTr=(s,n)=>{s=String(s==null?'':s);return s.length>n?s.slice(0,n-1)+'…':s};
const rpNice=m=>{const q=Math.max(1,m/4);const b=Math.pow(10,Math.floor(Math.log10(q)));const st=[1,2,5,10].map(x=>x*b).find(x=>x>=q);return st*4};
const NOBP='(BP kosong)';
const RPSEG=[{c:'#0077B6',name:'Selesai'},{c:'#90E0EF',name:'Berjalan'},{c:'#D92D20',name:'Terlambat'},{c:'#B8C0CC',name:'Batal/Ditolak'}];
const RPLEG={mon:[['#90E0EF','Tiket masuk (rekam)'],['#0077B6','Selesai'],['#B8C0CC','Batal/Ditolak']],bp:RPSEG.map(x=>[x.c,x.name]),
 t1:[['#BFD9EA','Rencana (start sampai end)'],['#0077B6','Nyata (start sampai selesai)']],t2:[['#BFD9EA','Rencana (rekam sampai end)'],['#0077B6','Nyata (rekam sampai selesai)']]};

function rpMonths(){
 const cur=today().slice(0,7);let start;const n=S.rep.m;
 if(!n){let mn=cur;for(const t of DB.tickets)for(const d of [t.rec,t.done,t.cx]){if(d&&d.length>=7&&d.slice(0,7)<mn)mn=d.slice(0,7)}start=mn}
 else{const [y,m]=cur.split('-').map(Number);const d=new Date(y,m-n,1);start=d.getFullYear()+'-'+pad(d.getMonth()+1)}
 const L=[];let [y,m]=start.split('-').map(Number);const [cy,cm]=cur.split('-').map(Number);
 while((y<cy||(y===cy&&m<=cm))&&L.length<120){L.push(y+'-'+pad(m));m++;if(m>12){m=1;y++}}
 return L;
}
function rpPerf(list){
 const dn=list.filter(t=>t.done&&!t.cx);const ont=dn.filter(t=>t.done<=t.end).length;
 const late=dn.filter(t=>t.done>t.end).map(t=>workBetween(t.end,t.done));const cx=list.filter(t=>t.cx).length;
 return {n:list.length,done:dn.length,ont:dn.length?ont/dn.length:null,lateAvg:late.length?mean(late):null,cx,cxp:list.length?cx/list.length:0};
}
function rpData(){
 const A=DB.tickets.filter(counted);const mons=rpMonths();const ix=new Map(mons.map((m,i)=>[m,i]));
 const masuk=mons.map(()=>0),sel=mons.map(()=>0),bat=mons.map(()=>0);
 const tot={n:A.length,done:0,run:0,late:0,cx:0};
 const grp=(f,S0)=>{const m=new Map();for(const t of (S0||A)){const k=f(t);if(!m.has(k))m.set(k,[]);m.get(k).push(t)}return [...m].map(([k,l])=>Object.assign({k,l},rpPerf(l))).sort((a,b)=>b.n-a.n)};
 for(const t of A){
  let i=ix.get((t.rec||'').slice(0,7));if(i!=null)masuk[i]++;
  if(t.done&&!t.cx){i=ix.get(t.done.slice(0,7));if(i!=null)sel[i]++}
  if(t.cx){i=ix.get(String(t.cx).slice(0,7));if(i!=null)bat[i]++}
  const k=status(t).k;if(k==='done')tot.done++;else if(k==='cx')tot.cx++;else if(k==='late')tot.late++;else tot.run++;
 }
 const ty=DB.types.map(T1=>{
  const L=A.filter(t=>t.type===T1.name);
  const d=L.filter(t=>t.done&&!t.cx&&isDate(t.done)&&isDate(t.start)&&isDate(t.end)&&isDate(t.rec));
  return {name:T1.name,total:L.length,n:d.length,cx:L.filter(t=>t.cx).length,
   r1:mean(d.map(t=>workBetween(t.start,t.end))),a1:mean(d.map(t=>workBetween(t.start,t.done))),
   r2:mean(d.map(t=>workBetween(t.rec,t.end))),a2:mean(d.map(t=>workBetween(t.rec,t.done)))};
 }).filter(x=>x.total>0);
 const bp=grp(t=>t.bp||NOBP,A.filter(bpOk)).map(g=>{const c={done:0,run:0,late:0,cx:0};for(const t of g.l){const k=status(t).k;c[k==='soon'?'run':k]++}return Object.assign(g,{c})});
 return {mons,masuk,sel,bat,tot,ty,bp,pic:grp(t=>t.pic,A.filter(t=>{const p=personOf(t.pic);return !extP(t)&&!(p&&p.level==='Manager')})),unit:rpPerf(A)};
}

/* ----- grafik SVG ----- */
function rpVGroup(mons,series){
 const W=640,H=230,pl=30,pr=6,pt=14,pb=24,n=mons.length;
 const mx=rpNice(Math.max(1,...series.flatMap(s=>s.v)));const gw=(W-pl-pr)/n;const bw=Math.max(2,Math.min(18,(gw-4)/series.length));
 const y=v=>pt+(H-pt-pb)*(1-v/mx);let g='';
 for(let i=0;i<=4;i++){const v=mx*i/4,yy=y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}" stroke="#E3EAF1"/><text x="${pl-5}" y="${yy+3}" font-size="9.5" text-anchor="end" fill="#6B7A8C">${Math.round(v)}</text>`}
 const every=n>24?4:n>14?2:1;
 mons.forEach((m,i)=>{
  const x0=pl+gw*i+(gw-bw*series.length)/2;
  series.forEach((s,j)=>{const v=s.v[i],h=(H-pt-pb)*v/mx;if(v>0)g+=`<rect x="${x0+bw*j}" y="${y(v)}" width="${bw-1}" height="${h}" rx="2" fill="${s.c}"><title>${esc(rpMonLbl(m)+' · '+s.name+': '+v)}</title></rect>`+(n<=12?`<text x="${x0+bw*j+(bw-1)/2}" y="${y(v)-3}" font-size="9" text-anchor="middle" fill="#3A4A5E">${v}</text>`:'')});
  if(i%every===0)g+=`<text x="${pl+gw*i+gw/2}" y="${H-8}" font-size="10" text-anchor="middle" fill="#6B7A8C">${rpMonLbl(m)}</text>`;
 });
 return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" font-family="inherit" role="img" aria-label="Grafik per bulan">${g}</svg>`;
}
function rpMonLbl(m){return MON[+m.slice(5)-1]+(m.slice(5)==='01'?' '+m.slice(2,4):'')}
function rpHStack(rows,segs){
 const W=640,lw=150,rh=26,bwMax=W-lw-48;const mx=Math.max(1,...rows.map(r=>r.tot));let g='';
 rows.forEach((r,i)=>{const y=i*rh+3;let x=lw;
  g+=`<text x="${lw-8}" y="${y+14}" font-size="11.5" text-anchor="end" fill="#1B2A41">${esc(rpTr(r.label,22))}<title>${esc(r.label)}</title></text>`;
  segs.forEach((s,j)=>{const v=r.v[j],w=bwMax*v/mx;if(v>0){g+=`<rect x="${x}" y="${y}" width="${w}" height="18" fill="${s.c}"${j===0?' rx="3"':''}><title>${esc(r.label+' · '+s.name+': '+v)}</title></rect>`;x+=w}});
  g+=`<text x="${x+6}" y="${y+13}" font-size="11" font-weight="600" fill="#3A4A5E">${r.tot}</text>`});
 return `<svg viewBox="0 0 ${W} ${rows.length*rh+4}" style="width:100%;height:auto;display:block" font-family="inherit" role="img" aria-label="Sebaran per business process">${g}</svg>`;
}
function rpHPair(rows,la,lb){
 const W=640,lw=150,rh=38,bwMax=W-lw-118;const mx=Math.max(1,...rows.flatMap(r=>[r.a,r.b]));let g='';
 rows.forEach((r,i)=>{const y=i*rh+3,d=r.b-r.a;
  g+=`<text x="${lw-8}" y="${y+17}" font-size="11.5" text-anchor="end" fill="#1B2A41">${esc(rpTr(r.label,22))}<title>${esc(r.label)}</title></text>`;
  g+=`<rect x="${lw}" y="${y}" width="${Math.max(1,bwMax*r.a/mx)}" height="13" rx="3" fill="#BFD9EA"><title>${esc(la+': '+num1(r.a)+' Hari Kerja')}</title></rect><text x="${lw+bwMax*r.a/mx+5}" y="${y+10.5}" font-size="10.5" fill="#3A4A5E">${num1(r.a)} Hari Kerja</text>`;
  g+=`<rect x="${lw}" y="${y+16}" width="${Math.max(1,bwMax*r.b/mx)}" height="13" rx="3" fill="#0077B6"><title>${esc(lb+': '+num1(r.b)+' Hari Kerja')}</title></rect><text x="${lw+bwMax*r.b/mx+5}" y="${y+26.5}" font-size="10.5" fill="#3A4A5E">${num1(r.b)} Hari Kerja</text>`;
  g+=`<text x="${W-4}" y="${y+21}" font-size="11.5" font-weight="700" text-anchor="end" fill="${d>0.05?'#D92D20':d<-0.05?'#2E9E5B':'#6B7A8C'}">${d>0.05?'+':d<-0.05?'−':''}${num1(Math.abs(d))} Hari Kerja</text>`});
 return `<svg viewBox="0 0 ${W} ${rows.length*rh+4}" style="width:100%;height:auto;display:block" font-family="inherit" role="img" aria-label="Rencana dibanding nyata">${g}</svg>`;
}
const rpLeg=a=>`<div class="rlg">${a.map(([c,l])=>`<span><i style="background:${c}"></i>${esc(l)}</span>`).join('')}</div>`;

/* ----- tabel performa ----- */
function rpCells(r,nameFn){return {name:nameFn(r),n:r.n,done:r.done,ont:r.ont,ontTxt:r.ont==null?'–':pct(r.ont),late:r.lateAvg==null?'–':num1(r.lateAvg)+' Hari Kerja',cx:r.cx?r.cx+' ('+pct(r.cxp)+')':'0'}}
function rpTable(rows,nameFn,lim){
 const L=(lim?rows.slice(0,lim):rows).map(r=>rpCells(r,nameFn));
 return `<table class="rpt"><colgroup><col style="width:25%"><col style="width:9%"><col style="width:10%"><col style="width:25%"><col style="width:17%"><col style="width:14%"></colgroup><tr><th>Nama</th><th>Total</th><th>Selesai</th><th>Tepat waktu</th><th>Rata-rata terlambat</th><th>Batal</th></tr>${L.map(c=>`<tr><td title="${esc(c.name)}">${esc(c.name)}</td><td>${c.n}</td><td>${c.done}</td><td>${c.ont==null?'–':`<span class="rb"><i style="width:${Math.round(c.ont*100)}%"></i></span> ${c.ontTxt}`}</td><td>${c.late}</td><td>${c.cx}</td></tr>`).join('')}</table>`;
}

/* ----- ringkasan teks otomatis ----- */
function rpNotes(D){
 const N={},u=D.unit,ti=D.mons.length-1;
 N.tot=`Per ${dshow(today(),1)} ada ${D.tot.n} tiket: ${D.tot.done} selesai, ${D.tot.run} berjalan atau belum mulai, ${D.tot.late} terlambat, dan ${D.tot.cx} batal/ditolak. ${u.ont==null?'':`Dari tiket yang selesai, ${pct(u.ont)} selesai tepat waktu`}${u.lateAvg==null?'.':`, dan yang terlambat rata-rata lewat ${num1(u.lateAvg)} Hari Kerja.`}`;
 if(ti>=1){const a=D.sel[ti],b=D.sel[ti-1];const ch=b?Math.round((a-b)/b*100):null;
  N.mon=`Bulan ${rpMonLbl(D.mons[ti])} (berjalan) sudah ${a} tiket selesai dan ${D.masuk[ti]} tiket masuk, dengan ${D.bat[ti]} batal/ditolak. Bulan sebelumnya ${b} selesai${ch==null?'':ch===0?', sama dengan bulan ini':`, jadi bulan ini ${ch>0?'naik':'turun'} ${Math.abs(ch)}%`}. Tiket selesai dihitung dari tanggal selesai, tiket masuk dari tanggal rekam. Bulan berjalan belum lengkap.`}
 else N.mon='Data bulanan belum cukup.';
 const bp=D.bp[0];
 if(bp){
  N.bp=`${bp.k} memegang tiket terbanyak: ${bp.n} (${pct(bp.n/Math.max(1,D.tot.n))} dari seluruh tiket).${D.bp.find(g=>g.k===NOBP)?` Ada ${D.bp.find(g=>g.k===NOBP).n} tiket tanpa BP yang perlu dilengkapi.`:''} Tiket batal/ditolak tampil sebagai bagian abu-abu agar terlihat mana yang benar-benar dikerjakan.`}
 const ok=D.ty.filter(x=>x.n>0);
 if(ok.length){const dl=mean(ok.flatMap(x=>Array(x.n).fill(x.a1-x.r1)));const big=ok.slice().sort((a,b)=>Math.abs(b.a1-b.r1)-Math.abs(a.a1-a.r1))[0];
  N.t1=`Rata-rata tiket selesai ${Math.abs(dl)<0.05?'sesuai rencana':num1(Math.abs(dl))+' Hari Kerja '+(dl>0?'lebih lama':'lebih cepat')+' dari rencana'} (start sampai end). Selisih terbesar ada di ${big.name}: ${big.a1-big.r1>0?'+':'−'}${num1(Math.abs(big.a1-big.r1))} Hari Kerja (${big.n} tiket). Hanya tiket yang sudah punya tanggal selesai yang dihitung.`;
  const dl2=mean(ok.flatMap(x=>Array(x.n).fill(x.a2-x.r2)));
  N.t2=`Diukur dari tanggal rekam, rata-rata tiket selesai ${Math.abs(dl2)<0.05?'sesuai rencana':num1(Math.abs(dl2))+' Hari Kerja '+(dl2>0?'lebih lama':'lebih cepat')+' dari rekam sampai end'}. Tiket batal tidak dihitung karena tidak punya tanggal selesai.`}
 else N.t1=N.t2='Belum ada tiket selesai yang bisa dihitung.';
 const ps=D.pic.filter(g=>g.done>=3&&g.ont!=null).sort((a,b)=>b.ont-a.ont);
 N.pic=ps.length>=2?`Ketepatan waktu tertinggi: ${nm(ps[0].k)} (${pct(ps[0].ont)}), terendah: ${nm(ps[ps.length-1].k)} (${pct(ps[ps.length-1].ont)}). Hanya personil dengan minimal 3 tiket selesai yang dibandingkan.`:'Belum ada personil dengan minimal 3 tiket selesai untuk dibandingkan.';
 return N;
}

/* ----- halaman ----- */
PAGES.report=()=>{
 const D=rpData(),N=rpNotes(D),u=D.unit;

 const tile=(l,v,s,c)=>`<div class="rpk"><small>${l}</small><b${c?` style="color:${c}"`:''}>${v}</b>${s?`<em>${s}</em>`:''}</div>`;
 const bpRows=D.bp.slice(0,14).map(g=>({label:g.k,v:[g.c.done,g.c.run,g.c.late,g.c.cx],tot:g.n}));
 const BPS=RPSEG;
 const t1=D.ty.filter(x=>x.n>0).map(x=>({label:x.name+' ('+x.n+')',a:x.r1,b:x.a1}));
 const t2=D.ty.filter(x=>x.n>0).map(x=>({label:x.name+' ('+x.n+')',a:x.r2,b:x.a2}));
 const miss=D.ty.filter(x=>x.n===0).map(x=>x.name);
 const lim=S.rep.all?0:10;
 return `<div class="rptpg"><h1>Report</h1>
<p class="sub rpsub">Realisasi pekerjaan dari seluruh tiket, termasuk yang batal/ditolak. Tiket yang dihapus tidak dihitung. Ini bukan penilaian IKU.${(()=>{const x=DB.tickets.filter(t=>!counted(t)).length;return DB.tickets.some(isExt)?` Tiket yang PIC dan BP-nya sama-sama eksternal${x?' ('+x+')':''} tidak dihitung. Sebaran per BP hanya memuat BP milik unit dan performa personil hanya memuat personil unit.`:''})()}</p>
<div class="bar rpctl"><label class="f" style="margin:0;display:flex;align-items:center;gap:8px">Rentang grafik bulanan<select data-c="repm" style="width:130px">${opts([{v:6,l:'6 bulan'},{v:12,l:'12 bulan'},{v:24,l:'24 bulan'},{v:0,l:'Semua'}],S.rep.m)}</select></label><button class="btn pri" data-a="reppdf">Unduh PDF</button></div>
<div class="rpks">${tile('Total tiket',D.tot.n)}${tile('Selesai',D.tot.done,'',RPST.done[1])}${tile('Berjalan',D.tot.run,'',RPST.run[1])}${tile('Terlambat',D.tot.late,'',RPST.late[1])}${tile('Batal/Ditolak',D.tot.cx,u.n?pct(u.cxp):'',RPST.cx[1])}${tile('Tepat waktu',u.ont==null?'–':pct(u.ont),'dari tiket selesai')}${tile('Rata-rata terlambat',u.lateAvg==null?'–':num1(u.lateAvg)+' Hari Kerja','pada tiket yang terlambat')}</div>
<p class="rn" style="margin:10px 2px 14px">${esc(N.tot)}</p>
<div class="rpg">
<div class="card"><h2>Penyelesaian per bulan</h2>${rpLeg(RPLEG.mon)}${rpVGroup(D.mons,[{name:'Tiket masuk',c:'#90E0EF',v:D.masuk},{name:'Selesai',c:'#0077B6',v:D.sel},{name:'Batal/Ditolak',c:'#B8C0CC',v:D.bat}])}<p class="rn">${esc(N.mon)}</p></div>
<div class="card"><h2>Sebaran per business process</h2>${rpLeg(RPLEG.bp)}${rpHStack(bpRows,BPS)}<p class="rn">${esc(N.bp||'')}${D.bp.length>14?` Hanya 14 BP terbesar yang ditampilkan dari ${D.bp.length}.`:''}</p></div>
<div class="card"><h2>Performa per business process</h2>${rpTable(D.bp,r=>r.k,10)}<p class="rn">Tepat waktu dihitung dari tiket selesai (tanggal selesai tidak melewati end date). Batal ditampilkan sebagai jumlah dan persentase dari total tiket kelompok itu.${D.bp.length>10?` Menampilkan 10 BP terbesar dari ${D.bp.length}.`:''}</p></div>
<div class="card"><h2>Performa per personil</h2>${rpTable(D.pic,r=>nm(r.k),lim)}<p class="rn">${esc(N.pic)}${D.pic.length>10?` <button class="lnk rpctl" data-a="repall">${S.rep.all?'Tampilkan 10 teratas':'Tampilkan semua ('+D.pic.length+')'}</button>`:''}</p></div>
</div>
<div class="rpg" style="margin-top:16px">
<div class="card"><h2>Waktu penyelesaian: mulai sampai selesai</h2>${rpLeg(RPLEG.t1)}${t1.length?rpHPair(t1,'Rencana','Nyata'):'<p class="sub">Belum ada tiket selesai.</p>'}<p class="rn">${esc(N.t1)}</p></div>
<div class="card"><h2>Waktu penyelesaian: rekam sampai selesai</h2>${rpLeg(RPLEG.t2)}${t2.length?rpHPair(t2,'Rencana','Nyata'):'<p class="sub">Belum ada tiket selesai.</p>'}<p class="rn">${esc(N.t2)}${miss.length?' Belum ada tiket selesai untuk: '+esc(miss.join(', '))+'.':''}</p></div>
</div>
</div>`;
};
CHG.repm=a=>{S.rep.m=+a.value;render()};
ACT.repall=()=>{S.rep.all=!S.rep.all;render()};
