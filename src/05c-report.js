/* ============ Report: realisasi pekerjaan ============ */
const RPHAT={bg:'#FDEEE2',ln:'#EE9A5C'},RPHATB={bg:'#EAF4FA',ln:'#86B4CF'}; // warna blok arsir: Outstanding (oranye) dan Rencana (biru)
S.rep={q:'',sel:'',m:12,p:0,y:0,cmp:false,all:false,allbp:false};
const RPST=Object.fromEntries(STK.map(k=>[k,[ST[k].n,ST[k].c]]));
const rpDonParts=D=>[{g:'cot',name:'Completed On Time',v:D.tot.cot,c:ST.cot.c,t:'#FFFFFF'},{g:'cl',name:'Completed Late',v:D.tot.cl,c:ST.cl.c,t:'#FFFFFF'},{g:'act',name:'Active',v:D.tot.act,c:'#90E0EF',t:'#1B2A41'},{g:'od',name:'Overdue',v:D.tot.od,c:ST.od.c,t:'#FFFFFF'},{g:'np',name:'Not Proceeded',v:D.tot.np,c:ST.np.c,t:'#1B2A41'}].concat(D.tot.cu?[{g:'cu',name:ST.cu.n,v:D.tot.cu,c:ST.cu.c,t:'#1B2A41'}]:[]);
const rpTileList=(D,u)=>[['Total tiket',D.tot.n,D.tot.cu?D.tot.cu+' selesai tanpa End date':'',null],['Completed On Time',D.tot.cot,'',ST.cot.c],['Completed Late',D.tot.cl,'',ST.cl.c],['Active',D.tot.act,'',ST.ip.c],['Overdue',D.tot.od,'',ST.od.c],['Not Proceeded',D.tot.np,u.n?pct(u.cxp):'',ST.np.c],['On-Time Rate',u.ont==null?'–':pct(u.ont),D.tot.cu?'dari tiket Completed ber-End date':'dari tiket Completed',null],['Average Delay',u.lateAvg==null?'–':num1(u.lateAvg)+' Hari Kerja','pada tiket Completed Late',null]];
const rpTr=(s,n)=>{s=String(s==null?'':s);return s.length>n?s.slice(0,n-1)+'…':s};
const rpNice=m=>{const q=Math.max(1,m/4);const b=Math.pow(10,Math.floor(Math.log10(q)));const st=[1,2,5,10].map(x=>x*b).find(x=>x>=q);return st*4};
const NOBP='(BP kosong)';
// bagian Report yang bisa disembunyikan (kartu angka selalu tampil); pilihan disimpan di browser dan menentukan isi PDF
const RPSEC=[['mon','Penyelesaian per bulan','Grafik'],['rate','Completion rate per bulan','Grafik'],['bp','Sebaran per business process','Grafik'],['don','Status tiket','Grafik'],['pbp','Performa per business process','Performa'],['ppic','Performa per personil','Performa'],['t1','Waktu penyelesaian: mulai sampai selesai','Waktu penyelesaian'],['t2','Waktu penyelesaian: rekam sampai selesai','Waktu penyelesaian']];
function rpHid(){if(!S.rep.hide){let a=[];try{a=JSON.parse(localStorage.getItem('tops_rphide')||'[]')}catch(e){}S.rep.hide=Array.isArray(a)?a.filter(k=>RPSEC.some(x=>x[0]===k)):[]}return S.rep.hide}
const rpOn=k=>!rpHid().includes(k);
const rpSecCnt=()=>RPSEC.filter(x=>rpOn(x[0])).length+'/'+RPSEC.length;
const RPSEG=[{c:ST.cot.c,name:'Completed On Time',g:'cot',t:'#FFFFFF'},{c:ST.cl.c,name:'Completed Late',g:'cl',t:'#FFFFFF'},{c:'#90E0EF',name:'Active',g:'act',t:'#1B2A41'},{c:ST.od.c,name:'Overdue',g:'od',t:'#FFFFFF'},{c:ST.np.c,name:'Not Proceeded',g:'np',t:'#1B2A41'}];
// kelompok Completed (tanpa End date) hanya tampil bila ada datanya (impor data tidak lengkap)
const rpSeg=D=>D.tot.cu?RPSEG.concat([{c:ST.cu.c,name:ST.cu.n,g:'cu',t:'#1B2A41'}]):RPSEG;
const rpSegV=(D,c)=>[c.cot,c.cl,c.act,c.od,c.np].concat(D.tot.cu?[c.cu]:[]);
const RPMONDEF=[['Recorded','tiket yang direkam di bulan itu (tanggal rekam)'],['Completed Within Period','selesai di bulan yang sama dengan bulan rekamnya'],['Completed Beyond Period','selesai di bulan itu, untuk tiket yang direkam di bulan sebelumnya'],['Not Proceeded','tiket yang ditolak atau dibatalkan, menurut tanggal keputusannya'],['Outstanding','tiket yang direkam di bulan itu dan belum selesai di akhir bulan'],['Cumulative Outstanding','semua tiket yang belum selesai dan belum Not Proceeded di akhir bulan, termasuk dari bulan sebelumnya']];
const RPLEG={mon:[['#90E0EF','Recorded'],['#03045E','Completed Within Period'],['#0077B6','Completed Beyond Period'],[ST.np.c,'Not Proceeded'],['#F4B183','Outstanding',RPHAT],['#E8761C','Cumulative Outstanding']].map(([c,l,h])=>[c,l,l+': '+RPMONDEF.find(d=>d[0]===l)[1]+'.',h]),bp:RPSEG.map(x=>[x.c,x.name]),
 t1:[['#BFD9EA','Rencana (start sampai end)','',RPHATB],['#0077B6','Nyata (start sampai selesai)']],t2:[['#BFD9EA','Rencana (rekam sampai end)','',RPHATB],['#0077B6','Nyata (rekam sampai selesai)']]};

function rpAllMonths(){
 const cur=today().slice(0,7);let mn=cur;for(const t of DB.tickets)for(const d of [t.rec,t.done]){if(d&&d.length>=7&&d.slice(0,7)<mn)mn=d.slice(0,7)}
 const L=[];let [y,m]=mn.split('-').map(Number);const [cy,cm]=cur.split('-').map(Number);
 while((y<cy||(y===cy&&m<=cm))&&L.length<240){L.push(y+'-'+pad(m));m++;if(m>12){m=1;y++}}
 return L;
}
const rpPerLbl=(m,p)=>MON[p*m]+'–'+MON[p*m+m-1];
function rpPeriods(m){const L=[];for(let p=0;p<12/m;p++)L.push({v:p,l:rpPerLbl(m,p)});return L}
function rpWin(){
 const cy=+today().slice(0,4),m=+S.rep.m;
 if(!m)return {all:true,months:rpAllMonths(),label:'Semua periode',yr:null};
 const yr=cy-(S.rep.y?1:0),p=Math.max(0,Math.min(+S.rep.p||0,12/m-1)),months=[];
 for(let i=0;i<m;i++)months.push(yr+'-'+pad(p*m+i+1));
 return {all:false,m,p,yr,months,label:rpPerLbl(m,p)+' '+yr,first:months[0],last:months[m-1]};
}
function rpPerf(list){
 const dn=list.filter(t=>t.done&&!t.cx),de=dn.filter(t=>t.end);const ont=de.filter(t=>t.done<=t.end).length;
 const late=de.filter(t=>t.done>t.end).map(t=>workBetween(t.end,t.done));const cx=list.filter(t=>t.cx).length;
 return {n:list.length,done:dn.length,ont:de.length?ont/de.length:null,lateAvg:late.length?mean(late):null,cx,cxp:list.length?cx/list.length:0};
}
const rpCut=m=>m===today().slice(0,7)?today():m+'-31'; // batas akhir bulan (perbandingan teks tanggal, -31 mencakup semua hari)
const rpOutAt=(t,c)=>isDate(t.rec)&&t.rec<=c&&!(t.done&&String(t.done)<=c)&&!(t.cx&&String(t.cx)<=c);
function rpData(){
 const W=rpWin(),AA=DB.tickets.filter(counted);const mons=W.months;const ix=new Map(mons.map((m,i)=>[m,i]));
 const A=W.all?AA:AA.filter(t=>{const r=String(t.rec||'').slice(0,7);return r>=W.first&&r<=W.last});
 const norec=W.all?0:AA.filter(t=>!isDate(t.rec)).length;
 const masuk=mons.map(()=>0),sel=mons.map(()=>0),same=mons.map(()=>0),npm=mons.map(()=>0);
 // Outstanding = tiket yang sudah direkam tetapi belum selesai dan belum Not Proceeded pada akhir bulan (bulan berjalan: per hari ini)
 const curM0=today().slice(0,7),cuts=mons.map(m=>m>curM0?null:rpCut(m)),out=cuts.map(c=>c?0:null);
 mons.forEach((m,i)=>{if(m>curM0)npm[i]=null});
 // bar Recorded dipecah: tuntas (selesai atau Not Proceeded sampai akhir bulan rekam) dan outstanding bulan itu (masih tersisa di akhir bulan rekam)
 const ro=mons.map(()=>0),rt=mons.map(()=>0),npo=mons.map(()=>0),outBy=mons.map(()=>new Map()); // npo: Not Proceeded dari tiket bulan sebelumnya; outBy: Cumulative Outstanding per bulan rekam
 for(const t of AA){if(t.cx){const i=ix.get(String(t.cx).slice(0,7));if(i!=null&&npm[i]!=null&&String(t.rec||'').slice(0,7)<mons[i])npo[i]++}
  if(isDate(t.rec))cuts.forEach((c,i)=>{if(c&&rpOutAt(t,c)){const k=t.rec.slice(0,7);outBy[i].set(k,(outBy[i].get(k)||0)+1)}})}
 for(const t of AA){if(!isDate(t.rec))continue;const i=ix.get(t.rec.slice(0,7));if(i==null)continue;if(rpOutAt(t,rpCut(mons[i])))ro[i]++;else rt[i]++}
 const tot={n:A.length,cot:0,cl:0,act:0,od:0,np:0,cu:0,done:0,run:0,late:0,cx:0};
 const grp=(f,S0)=>{const m=new Map();for(const t of (S0||A)){const k=f(t);if(!m.has(k))m.set(k,[]);m.get(k).push(t)}return [...m].map(([k,l])=>Object.assign({k,l},rpPerf(l))).sort((a,b)=>b.n-a.n)};
 for(const t of AA){if(t.cx){const i=ix.get(String(t.cx).slice(0,7));if(i!=null&&npm[i]!=null)npm[i]++}cuts.forEach((c,i)=>{if(c&&rpOutAt(t,c))out[i]++})}
 for(const t of AA){if(t.done&&!t.cx){const i=ix.get(String(t.done).slice(0,7));if(i!=null){sel[i]++;if(String(t.rec||'').slice(0,7)===String(t.done).slice(0,7))same[i]++}}}
 for(const t of A){
  let i=ix.get((t.rec||'').slice(0,7));if(i!=null)masuk[i]++;
  const k=status(t).k;if(k==='cot')tot.cot++;else if(k==='cl')tot.cl++;else if(k==='cu')tot.cu++;else if(k==='np')tot.np++;else if(k==='od')tot.od++;else tot.act++;
 }
 // waktu penyelesaian per tiket tidak pernah minus: selesai sebelum mulai/rekam dihitung 0 HK
 const wb0=(a,b)=>Math.max(0,workBetween(a,b));
 const ty=DB.types.map(T1=>{
  const L=A.filter(t=>t.type===T1.name);
  const d=L.filter(t=>t.done&&!t.cx&&isDate(t.done)&&isDate(t.start)&&isDate(t.end)&&isDate(t.rec));
  return {name:T1.name,total:L.length,n:d.length,cx:L.filter(t=>t.cx).length,
   r1:mean(d.map(t=>wb0(t.start,t.end))),a1:mean(d.map(t=>wb0(t.start,t.done))),
   r2:mean(d.map(t=>wb0(t.rec,t.end))),a2:mean(d.map(t=>wb0(t.rec,t.done)))};
 }).filter(x=>x.total>0);
 const bp=grp(t=>t.bp||NOBP,A.filter(bpOk)).map(g=>{const c={cot:0,cl:0,act:0,od:0,np:0,cu:0};for(const t of g.l){const k=status(t).k;c[k==='ns'||k==='ip'||k==='dt'||k==='ds'?'act':k]++}return Object.assign(g,{c})});
 const dn=new Map();for(const t of AA){if(t.cx||!isDate(t.end))continue;const k=t.end.slice(0,7);let c=dn.get(k);if(!c){c={d:0,o:0};dn.set(k,c)}c.d++;if(t.done&&t.done<=t.end)c.o++}
 const curM=today().slice(0,7),rate=m=>{const c=dn.get(m);return c&&m<=curM?{v:c.o/c.d,o:c.o,d:c.d}:null};
 const rc=mons.map(rate),rp=(!W.all&&S.rep.cmp)?mons.map(m=>rate((W.yr-1)+m.slice(4))):null;
 const avg=a=>{let o=0,d=0;for(const x of a)if(x){o+=x.o;d+=x.d}return d?o/d:null};
 return {W,norec,mons,masuk,sel,same,npm,npo,out,outBy,ro,rt,rc,rp,rAvg:avg(rc),rpAvg:rp?avg(rp):null,tot,ty,bp,pic:grp(t=>t.pic,A.filter(t=>{const p=personOf(t.pic);return !extP(t)&&!(p&&p.level==='Manager')})),unit:rpPerf(A)};
}

/* ----- grafik SVG ----- */
let RPDESK=0; // diset saat membuat PDF agar grafik selalu versi desktop
const rpMB=()=>!RPDESK&&innerWidth<=700; // layar kecil: grafik digambar selebar kartu agar teks tidak mengecil
const rpCW=()=>rpMB()?Math.max(280,Math.min(640,innerWidth-76)):640;
const _f=n=>Math.round(n*100)/100;
function rpRR(x,y,w,h,r,c){ // persegi panjang dengan sudut tertentu membulat: c=[kiri-atas,kanan-atas,kanan-bawah,kiri-bawah]
 r=Math.max(0,Math.min(r,w/2,h/2));const k=r*0.5523,[a,b,d,e]=c.map(v=>v?r:0),P=[];
 P.push(`M${_f(x+a)} ${_f(y)}`);P.push(`L${_f(x+w-b)} ${_f(y)}`);if(b)P.push(`C${_f(x+w-b+k)} ${_f(y)} ${_f(x+w)} ${_f(y+b-k)} ${_f(x+w)} ${_f(y+b)}`);
 P.push(`L${_f(x+w)} ${_f(y+h-d)}`);if(d)P.push(`C${_f(x+w)} ${_f(y+h-d+k)} ${_f(x+w-d+k)} ${_f(y+h)} ${_f(x+w-d)} ${_f(y+h)}`);
 P.push(`L${_f(x+e)} ${_f(y+h)}`);if(e)P.push(`C${_f(x+e-k)} ${_f(y+h)} ${_f(x)} ${_f(y+h-e+k)} ${_f(x)} ${_f(y+h-e)}`);
 P.push(`L${_f(x)} ${_f(y+a)}`);if(a)P.push(`C${_f(x)} ${_f(y+a-k)} ${_f(x+a-k)} ${_f(y)} ${_f(x+a)} ${_f(y)}`);
 return P.join(' ');
}
const rpMonSer=D=>[{name:'Recorded',c:'#90E0EF',v:D.masuk,k:'r'},{name:'Completed',c:'#0077B6',v:D.sel,k:'d'},{name:'Same-Month Completion',c:'#03045E',v:D.same,k:'s'}];
const rpMonLines=D=>[{name:'Outstanding',c:'#E8761C',v:D.out,k:'o',w:2.4,lbl:1,flip:1,tip:m=>m===today().slice(0,7)?' (per hari ini)':' (akhir bulan)'},{name:'Not Proceeded',c:'#5A6775',v:D.npm,k:'x',w:1.6,dash:'4 3',lbl:1,hide0:1}];
const rpWarr=()=>{const W=rpWin();return W.all?null:[W.first,W.last]};
const rpGo=j=>j?` data-a="rpgo" data-j="${esc(JSON.stringify(j))}"`:'';
const rpBar=(x,y,w,h,r,fill,c,tip,j)=>`<path d="${rpRR(x,y,w,h,r,c)}" fill="${fill}"${rpGo(j)}>${tip?`<title>${esc(tip)}</title>`:''}</path>`;
/* Tinggi blok dalam satu batang bertumpuk (px). Jumlah tinggi blok + celah selalu sama dengan T (tinggi sebenarnya), dan perbandingan antar blok mengikuti nilainya.
   Hanya blok yang nyaris tak terlihat dinaikkan sedikit (paling tinggi 1,6px), diambil dari blok terbesar supaya total batang tidak berubah */
function rpStackH(vals,T,G){
 const n=vals.length,sum=vals.reduce((a,b)=>a+b,0);if(!n||!sum)return {h:[],gap:0};
 const gap=n>1?Math.min(G||2,T*0.2/(n-1)):0,U=T-gap*(n-1),min=Math.min(1.6,U*0.08),h=vals.map(v=>U*v/sum);
 h.forEach((x,i)=>{if(x<min){h[h.indexOf(Math.max(...h))]-=min-x;h[i]=min}});
 return {h,gap};
}
// blok arsir: isi muda, garis tepi, dan garis miring yang dipotong mengikuti sudut bulat (tanpa <pattern>, supaya ikut tergambar di PDF)
function rpHatch(x,y,w,h,r,H){
 r=Math.max(0,Math.min(r,w/2,h/2));let d='';
 const ins=(a,b)=>{const dx=Math.max(x+r-a,0,a-(x+w-r)),dy=Math.max(y+r-b,0,b-(y+h-r));return dx*dx+dy*dy<=r*r+1e-6};
 for(let c=4;c<w+h;c+=4){const a0=Math.max(0,c-h),a1=Math.min(w,c),am=(a0+a1)/2,pt=a=>[x+a,y+c-a];
  if(!ins(...pt(am)))continue;
  const end=e=>{if(ins(...pt(e)))return e;let i=am,o=e;for(let k=0;k<10;k++){const q=(i+o)/2;if(ins(...pt(q)))i=q;else o=q}return i};
  const p=pt(end(a0)),q=pt(end(a1));d+=`M${_f(p[0])} ${_f(p[1])} L${_f(q[0])} ${_f(q[1])} `}
 return d?`<path d="${d.trim()}" fill="none" stroke="${H.ln}" stroke-width="0.9" pointer-events="none"/>`:'';
}
// satu blok bersudut bulat. Blok tipis diberi area kursor lebih besar (tidak terlihat) agar tetap mudah diarahkan dan diklik. hz: batang mendatar
function rpBlock(x,y,w,h,s,tip,j,hz){
 const r=Math.min(4.5,(hz?h:w)*0.26),all=[1,1,1,1],H=s.hat;let g;
 if(H&&w>=6&&h>=5)g=rpBar(x,y,w,h,r,H.bg,all,tip,j)+rpHatch(x,y,w,h,r,H)+`<path d="${rpRR(x+.45,y+.45,w-.9,h-.9,r-.45,all)}" fill="none" stroke="${H.ln}" stroke-width="0.9" pointer-events="none"/>`;
 else g=rpBar(x,y,w,h,r,s.c,all,tip,j);
 if((hz?w:h)<5){const hw=hz?5:w,hh=hz?h:5;g+=`<rect x="${_f(x+(w-hw)/2)}" y="${_f(y+(h-hh)/2)}" width="${_f(hw)}" height="${_f(hh)}" fill="none" pointer-events="all"${rpGo(j)}><title>${esc(tip)}</title></rect>`}
 return g;
}
/* Penyelesaian per bulan: di atas sumbu bar Recorded dan bar tumpuk Completed Within Period + Completed Beyond Period + Not Proceeded;
   di bawah sumbu bar Outstanding (tiket bulan itu yang tersisa di akhir bulan) dan Cumulative Outstanding, angka tanpa minus. pdf: tambah tabel angka di bawah grafik */
function rpMonChart(D,link,pdf){
 const z=v=>v||0,cm=today().slice(0,7);
 const s0=0;
 const cut=a=>a.slice(s0),mons=cut(D.mons),same=cut(D.same),sel=cut(D.sel),npm=cut(D.npm).map(z),npo=cut(D.npo),masuk=cut(D.masuk),ro=cut(D.ro),out=cut(D.out),outBy=cut(D.outBy);
 const beyond=sel.map((v,i)=>v-same[i]);
 const npTip=i=>npo[i]?` (${npm[i]-npo[i]} tiket ${rpMonLbl(mons[i])}, ${npo[i]} tiket bulan sebelumnya)`:'';
 const cumTip=i=>{const L=[...outBy[i]].sort((a,b)=>a[0]<b[0]?1:-1).map(([k,n])=>rpMonLbl(k)+' '+n);return L.length?' ('+L.join(', ')+')':''};
 const up=[[{name:'Recorded',c:'#90E0EF',v:masuk,k:'r'}],
  [{name:'Completed Within Period',c:'#03045E',t:'#FFFFFF',v:same,k:'s'},{name:'Completed Beyond Period',c:'#0077B6',t:'#FFFFFF',v:beyond,k:'dp'},{name:'Not Proceeded',c:ST.np.c,t:'#FFFFFF',v:npm,k:'x',tip:npTip}]];
 const dn=[{name:'Outstanding',c:'#F4B183',hat:RPHAT,v:ro,k:'ro'},{name:'Cumulative Outstanding',c:'#E8761C',v:out.map(z),k:'o',tip:i=>(mons[i]===cm?' (per hari ini)':'')+cumTip(i)}];
 const tot=up.map(b=>mons.map((m,i)=>b.reduce((a,s)=>a+z(s.v[i]),0)));
 const P=Math.max(1,...tot.flat()),N=Math.max(1,...dn.flatMap(s=>s.v));
 const raw=(P+N)/6,b10=Math.pow(10,Math.floor(Math.log10(raw))),step=[1,2,5,10].map(x=>x*b10).find(x=>x>=raw);
 const top=Math.ceil(P*1.08/step)*step,bot=Math.ceil(N*1.12/step)*step; // ruang untuk angka di ujung bar
 const W=pdf?760:rpCW(),pl=pdf?150:32,pr=6,pt=16,H0=rpMB()?200:230,rows=pdf?6:0,rh=15,n=mons.length;
 const gw=(W-pl-pr)/n,bw=Math.max(3,Math.min(28,(gw-6)/2)),bg=bw>=10?2.5:bw*0.2; // bg: celah antar batang
 const ax=1.5,ph=H0-pt-22-2*ax,zy=pt+ax+ph*top/(top+bot); // ax: jarak blok dari garis nol, skala atas dan bawah ikut bergeser jadi tetap pas dengan garis bantu
 const Y=v=>v===0?zy:zy-ph*v/(top+bot)-(v>0?ax:-ax),hh=v=>ph*v/(top+bot),H=H0+(rows?rows*rh+10:0);
 const fs=8.5,tw=v=>String(v).length*fs*0.56+2,vl=n<=12&&gw>=34;
 let g='',gt='';
 for(let v=-bot;v<=top+1e-9;v+=step){const yy=Y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${_f(yy)}" y2="${_f(yy)}" stroke="${v===0?'#B8C4D0':'#E3EAF1'}"/><text x="${pl-5}" y="${_f(yy+3)}" font-size="9.5" text-anchor="end" fill="#6B7A8C">${Math.abs(Math.round(v))}</text>`}
 let every=n>24?4:n>14?2:1;while(gw*every<30)every++;
 const bx=(i,j)=>pl+gw*i+(gw-bw*2)/2+bw*j,go=(s,m)=>link?{[s.k]:m,l:s.name+' · '+rpMonFull(m)}:null;
 mons.forEach((m,i)=>{
  up.forEach((b,j)=>{const vis=b.filter(s=>z(s.v[i])>0),x=bx(i,j),w=bw-bg,K=rpStackH(vis.map(s=>s.v[i]),Math.max(1,hh(tot[j][i])));let yb=zy-ax;
   vis.forEach((s,q)=>{const v=s.v[i],h=K.h[q],yy=yb-h;yb=yy-K.gap;
    g+=rpBlock(x,yy,w,h,s,rpMonLbl(m)+' · '+s.name+': '+v+(s.tip?s.tip(i):'')+(b.length>1?' · total '+tot[j][i]:''),go(s,m));
    if(vl&&vis.length>1&&h>=fs+3&&tw(v)<=w)gt+=`<text x="${_f(x+w/2)}" y="${_f(yy+h/2+fs*0.36)}" font-size="${fs}" text-anchor="middle" fill="${s.t}" pointer-events="none">${v}</text>`});
   if(vl&&tot[j][i]>0)gt+=`<text x="${_f(x+w/2)}" y="${_f(Y(tot[j][i])-3)}" font-size="9" font-weight="600" text-anchor="middle" fill="#3A4A5E">${tot[j][i]}</text>`});
  dn.forEach((s,j)=>{const v=s.v[i];if(!(v>0))return;const x=bx(i,j),w=bw-bg,h=Math.max(1,hh(v));
   g+=rpBlock(x,zy+ax,w,h,s,rpMonLbl(m)+' · '+s.name+': '+v+(s.tip?s.tip(i):''),go(s,m));
   if(vl)gt+=`<text x="${_f(x+w/2)}" y="${_f(zy+ax+h+10)}" font-size="9" font-weight="600" text-anchor="middle" fill="${j?'#B5530A':'#3A4A5E'}">${v}</text>`});
  if(i%every===0)gt+=`<text x="${_f(pl+gw*i+gw/2)}" y="${_f(H0-6)}" font-size="10" text-anchor="middle" fill="#6B7A8C">${rpMonLbl(m)}</text>`;
 });
 if(rows){const R=[['Recorded',masuk],['Completed Within Period',same],['Completed Beyond Period',beyond],['Not Proceeded',npm.map((v,i)=>npo[i]?v+'*':v)],['Outstanding',ro],['Cumulative Outstanding',out.map(v=>v==null?'–':v)]];
  const y0=H0+8;R.forEach(([lb,a],r)=>{const yy=y0+r*rh;if(r%2===0)g+=`<rect x="0" y="${_f(yy-10.5)}" width="${W-pr}" height="${rh}" fill="#F4F7FA"/>`;
   gt+=`<text x="4" y="${_f(yy)}" font-size="8.5" fill="#3A4A5E">${esc(lb)}</text>`;a.forEach((v,i)=>{gt+=`<text x="${_f(pl+gw*i+gw/2)}" y="${_f(yy)}" font-size="8.5" text-anchor="middle" fill="#1B2A41">${v}</text>`})})}
 return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" font-family="inherit" role="img" aria-label="Penyelesaian per bulan">${g}${gt}</svg>`;
}
function rpVGroup(mons,series,lines){
 lines=lines||[];const W=rpCW(),H=rpMB()?200:230,pl=30,pr=6,pt=14,pb=24,n=mons.length;
 const mx=rpNice(Math.max(1,...series.flatMap(s=>s.v),...lines.flatMap(s=>s.v.filter(v=>v!=null))));const gw=(W-pl-pr)/n;const bw=Math.max(2,Math.min(18,(gw-4)/series.length));
 const y=v=>pt+(H-pt-pb)*(1-v/mx);let g='';
 for(let i=0;i<=4;i++){const v=mx*i/4,yy=y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}" stroke="#E3EAF1"/><text x="${pl-5}" y="${yy+3}" font-size="9.5" text-anchor="end" fill="#6B7A8C">${Math.round(v)}</text>`}
 let every=n>24?4:n>14?2:1;while(gw*every<30)every++;const vl=n<=12&&gw>=40;
 mons.forEach((m,i)=>{
  const x0=pl+gw*i+(gw-bw*series.length)/2;
  series.forEach((s,j)=>{const v=s.v[i],h=(H-pt-pb)*v/mx;if(v>0)g+=rpBar(x0+bw*j,y(v),bw-1,h,3,s.c,[1,1,1,1],rpMonLbl(m)+' · '+s.name+': '+v,s.k?Object.assign({[s.k]:m,l:s.name+' · '+rpMonFull(m)}):null)+(vl?`<text x="${x0+bw*j+(bw-1)/2}" y="${y(v)-3}" font-size="9" text-anchor="middle" fill="#3A4A5E">${v}</text>`:'')});
  if(i%every===0)g+=`<text x="${pl+gw*i+gw/2}" y="${H-8}" font-size="10" text-anchor="middle" fill="#6B7A8C">${rpMonLbl(m)}</text>`;
 });
 // garis (Outstanding, Not Proceeded) di atas batang, titik di tengah kelompok bulan
 const X=i=>pl+gw*(i+0.5);
 for(const s of lines.slice().reverse()){if(s.hide0&&!s.v.some(v=>v>0))continue;let seg=[];const flush=()=>{if(seg.length>1)g+=`<path d="${seg.map((i,k)=>(k?'L':'M')+_f(X(i))+' '+_f(y(s.v[i]))).join(' ')}" fill="none" stroke="${s.c}" stroke-width="${s.w}"${s.dash?` stroke-dasharray="${s.dash}"`:''} stroke-linecap="round" stroke-linejoin="round"/>`;seg=[]};
  mons.forEach((m,i)=>{if(s.v[i]!=null)seg.push(i);else flush()});flush();
  mons.forEach((m,i)=>{const v=s.v[i];if(v==null||(s.hide0&&!v))return;const r=s.w>2?3.4:2.8;
   g+=`<rect x="${_f(X(i)-r)}" y="${_f(y(v)-r)}" width="${2*r}" height="${2*r}" rx="${r}" fill="#FFFFFF" stroke="${s.c}" stroke-width="2"${s.k&&v>0?rpGo({[s.k]:m,l:s.name+' · '+rpMonFull(m)}):''}><title>${esc(rpMonLbl(m)+' · '+s.name+(s.tip?s.tip(m):'')+': '+v)}</title></rect>`;
   if(s.lbl&&vl){const t=String(v),tw=t.length*5.6+6;let ly=y(v)-17;const x0=pl+gw*i+(gw-bw*series.length)/2;if(s.flip&&series.some((q,j)=>q.v[i]>0&&Math.abs(x0+bw*j+(bw-1)/2-X(i))<tw/2+8&&Math.abs((y(q.v[i])-3)-(ly+8))<12))ly=y(v)+6; // label pindah ke bawah titik bila menabrak angka batang
    g+=`<rect x="${_f(X(i)-tw/2)}" y="${_f(ly)}" width="${_f(tw)}" height="11" rx="3" fill="#FFFFFF" stroke="${s.c}" stroke-width="0.8"/><text x="${_f(X(i))}" y="${_f(ly+8.5)}" font-size="9" font-weight="600" text-anchor="middle" fill="${s.c}">${t}</text>`}})}
 return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" font-family="inherit" role="img" aria-label="Grafik per bulan">${g}</svg>`;
}
const rpMonFull=m=>MON[+m.slice(5)-1]+' '+m.slice(0,4);
function rpMonLbl(m){return MON[+m.slice(5)-1]+(m.slice(5)==='01'?' '+m.slice(2,4):'')}
function rpHStack(rows,segs,mx0){
 const W=rpCW(),mb=rpMB(),lw=mb?118:150,tr=mb?14:22,rh=26,bwMax=W-lw-(mb?34:48);const mx=mx0||Math.max(1,...rows.map(r=>r.tot));let g='';
 rows.forEach((r,i)=>{const y=i*rh+3;let x=lw;
  g+=`<text x="${lw-8}" y="${y+14}" font-size="${mb?11:11.5}" text-anchor="end" fill="#1B2A41"${r.j?rpGo(Object.assign({},r.j,{l:'BP '+r.label+(r.j.w?' · '+r.wl:'')})):''}>${esc(rpTr(r.label,tr))}<title>${esc(r.label)}</title></text>`;
  const vis=segs.map((s,j)=>j).filter(j=>r.v[j]>0),K=rpStackH(vis.map(j=>r.v[j]),Math.max(1,bwMax*r.tot/mx));
  vis.forEach((j,q)=>{const s=segs[j],v=r.v[j],w=K.h[q];
   g+=rpBlock(x,y,w,18,s,r.label+' · '+s.name+': '+v,r.j?Object.assign({},r.j,{g:s.g,l:'BP '+r.label+' · '+s.name+(r.j.w?' · '+r.wl:'')}):null,1);
   if(vis.length>1&&w>=String(v).length*5.2+7)g+=`<text x="${_f(x+w/2)}" y="${y+12.2}" font-size="9" text-anchor="middle" fill="${s.t}" pointer-events="none">${v}</text>`;
   x+=w+(q<vis.length-1?K.gap:0)});
  g+=`<text x="${_f(x+6)}" y="${y+13}" font-size="11" font-weight="600" fill="#3A4A5E">${r.tot}</text>`});
 return `<svg viewBox="0 0 ${W} ${rows.length*rh+4}" style="width:100%;height:auto;display:block" font-family="inherit" role="img" aria-label="Sebaran per business process">${g}</svg>`;
}
const RPPLAN={c:'#BFD9EA',hat:RPHATB},RPREAL={c:'#0077B6'};
function rpHPair(rows,la,lb){
 if(rpMB())return rpHPairM(rows,la,lb);
 const W=640,lw=150,rh=38,bwMax=W-lw-132;const mx=Math.max(1,...rows.flatMap(r=>[r.a,r.b]));let g='';
 rows.forEach((r,i)=>{const y=i*rh+3,d=r.b-r.a;
  g+=`<text x="${lw-8}" y="${y+17}" font-size="11.5" text-anchor="end" fill="#1B2A41">${esc(rpTr(r.label,22))}<title>${esc(r.label)}</title></text>`;
  g+=rpBlock(lw,y,Math.max(1,bwMax*r.a/mx),13,RPPLAN,r.label+' · '+la+': '+num1(r.a)+' Hari Kerja',null,1)+`<text x="${lw+bwMax*r.a/mx+5}" y="${y+10.5}" font-size="10.5" fill="#3A4A5E">${num1(r.a)}</text>`;
  g+=rpBlock(lw,y+16,Math.max(1,bwMax*r.b/mx),13,RPREAL,r.label+' · '+lb+': '+num1(r.b)+' Hari Kerja',null,1)+`<text x="${lw+bwMax*r.b/mx+5}" y="${y+26.5}" font-size="10.5" fill="#3A4A5E">${num1(r.b)}</text>`;
  g+=`<text x="${W-4}" y="${y+21}" font-size="11.5" font-weight="700" text-anchor="end" fill="${d>0.05?'#D92D20':d<-0.05?'#2E9E5B':'#6B7A8C'}">${d>0.05?'+':d<-0.05?'−':''}${num1(Math.abs(d))} Hari Kerja</text>`});
 return `<svg viewBox="0 0 ${W} ${rows.length*rh+4}" style="width:100%;height:auto;display:block" font-family="inherit" role="img" aria-label="Rencana dibanding nyata">${g}</svg>`;
}
function rpHPairM(rows,la,lb){ // versi layar kecil: nama dan selisih di atas, dua batang selebar kartu
 const W=rpCW(),rh=56,bwMax=W-40;const mx=Math.max(1,...rows.flatMap(r=>[r.a,r.b]));let g='';
 rows.forEach((r,i)=>{const y=i*rh+2,d=r.b-r.a;
  g+=`<text x="0" y="${y+12}" font-size="12" fill="#1B2A41">${esc(rpTr(r.label,Math.floor((W-110)/6.5)))}<title>${esc(r.label)}</title></text>`;
  g+=`<text x="${W}" y="${y+12}" font-size="11.5" font-weight="700" text-anchor="end" fill="${d>0.05?'#D92D20':d<-0.05?'#2E9E5B':'#6B7A8C'}">${d>0.05?'+':d<-0.05?'−':''}${num1(Math.abs(d))} HK</text>`;
  g+=rpBlock(0,y+19,Math.max(1,bwMax*r.a/mx),12,RPPLAN,r.label+' · '+la+': '+num1(r.a)+' Hari Kerja',null,1)+`<text x="${bwMax*r.a/mx+5}" y="${y+29}" font-size="10.5" fill="#3A4A5E">${num1(r.a)}</text>`;
  g+=rpBlock(0,y+34,Math.max(1,bwMax*r.b/mx),12,RPREAL,r.label+' · '+lb+': '+num1(r.b)+' Hari Kerja',null,1)+`<text x="${bwMax*r.b/mx+5}" y="${y+44}" font-size="10.5" fill="#3A4A5E">${num1(r.b)}</text>`});
 return `<svg viewBox="0 0 ${W} ${rows.length*rh}" style="width:100%;height:auto;display:block" font-family="inherit" role="img" aria-label="Rencana dibanding nyata">${g}</svg>`;
}
function rpArc(cx,cy,R,a0,a1){const n=Math.max(1,Math.ceil(Math.abs(a1-a0)/(Math.PI/2)-1e-9)),t=(a1-a0)/n,k=4/3*Math.tan(t/4);let o='';
 for(let i=0;i<n;i++){const s=a0+t*i,e=s+t;o+=`C${_f(cx+R*Math.cos(s)-k*R*Math.sin(s))} ${_f(cy+R*Math.sin(s)+k*R*Math.cos(s))} ${_f(cx+R*Math.cos(e)+k*R*Math.sin(e))} ${_f(cy+R*Math.sin(e)-k*R*Math.cos(e))} ${_f(cx+R*Math.cos(e))} ${_f(cy+R*Math.sin(e))} `}return o}
// potongan ring bersudut bulat dari sudut a0 sampai a1; g: celah sejajar antar potongan, q: radius sudut
function rpSector(cx,cy,R,r,a0,a1,g,q){
 const P=(d,a)=>[cx+d*Math.cos(a),cy+d*Math.sin(a)],F=p=>_f(p[0])+' '+_f(p[1]),off=d=>g/2/d;
 const wd=d=>Math.max(0.3,(a1-a0)*d-g),qo=Math.min(q,(R-r)/2,wd(R)/2),qi=Math.min(q,(R-r)/2,wd(r)/2);
 const co=(p,c,e)=>{const m=u=>[u[0]+(c[0]-u[0])*0.5523,u[1]+(c[1]-u[1])*0.5523];return `C${F(m(p))} ${F(m(e))} ${F(e)} `};
 const o0=a0+off(R),o1=a1-off(R),i0=a0+off(r),i1=a1-off(r),s0=o0+qo/R,s1=Math.max(s0,o1-qo/R),t1=i1-qi/r,t0=Math.min(t1,i0+qi/r);
 const A=P(R-qo,a1-off(R-qo)),B=P(r+qi,a1-off(r+qi)),C=P(r+qi,a0+off(r+qi)),D=P(R-qo,a0+off(R-qo));
 return `M${F(P(R,s0))} ${rpArc(cx,cy,R,s0,s1)}${co(P(R,s1),P(R,o1),A)}L${F(B)} ${co(B,P(r,i1),P(r,t1))}${rpArc(cx,cy,r,t1,t0)}${co(P(r,t0),P(r,i0),C)}L${F(D)} ${co(D,P(R,o0),P(R,s0))}`;
}
function rpDonut(parts,total,W0){
 const mb=rpMB(),W=mb?320:640,H=mb?440:330,cx=mb?160:170,cy=mb?150:165,R=mb?140:154,r=mb?92:100;let g='';
 if(total<=0)g+=`<path d="M${cx+R} ${cy} ${rpArc(cx,cy,R,0,Math.PI*2)}L${cx+r} ${cy} ${rpArc(cx,cy,r,Math.PI*2,0)}" fill="#E3EAF1"/>`;
 // panjang potongan dihitung di tengah ketebalan ring, celah sudah dikurangkan lebih dulu supaya perbandingannya tetap benar
 const vis=parts.filter(p=>p.v>0),Rm=(R+r)/2,G=vis.length>1?4:0,K=rpStackH(vis.map(p=>p.v),Math.PI*2*Rm-G,G);let a=-Math.PI/2;
 vis.forEach((p,i)=>{const a1=a+(K.h[i]+G)/Rm,mid=(a+a1)/2,at=(p.g&&W0?rpGo(Object.assign({g:p.g,l:'Status '+p.name+(W0.w?' · '+W0.l:'')},W0.w?{w:W0.w}:{})):''),tt=`<title>${esc(p.name+': '+p.v)}</title>`;
  g+=`<path d="${G?rpSector(cx,cy,R,r,a,a1,G,9):`M${cx+R} ${cy} ${rpArc(cx,cy,R,0,Math.PI*2)}L${cx+r} ${cy} ${rpArc(cx,cy,r,Math.PI*2,0)}`}" fill="${p.c}"${at}>${tt}</path>`;
  if(G&&K.h[i]<5)g+=`<path d="${rpSector(cx,cy,R,r,a,a1,0,0)}" fill="none" pointer-events="all"${at}>${tt}</path>`; // area kursor potongan tipis
  if(a1-a>0.3)g+=`<text x="${_f(cx+Rm*Math.cos(mid))}" y="${_f(cy+Rm*Math.sin(mid)+5)}" font-size="15" font-weight="700" text-anchor="middle" fill="${p.t}" pointer-events="none">${p.v}</text>`;a=a1});
 g+=`<text x="${cx}" y="${cy+11}" font-size="46" font-weight="700" text-anchor="middle" fill="#03045E">${total}</text><text x="${cx}" y="${cy+32}" font-size="13" text-anchor="middle" fill="#6B7A8C">tiket</text>`;
 parts.forEach((p,i)=>{if(mb){const lx=8+(i%2)*160,ly=316+Math.floor(i/2)*42;g+=`<rect x="${lx}" y="${ly}" width="11" height="11" rx="3" fill="${p.c}"/><text x="${lx+17}" y="${ly+10}" font-size="12.5" font-weight="600" fill="#1B2A41">${esc(p.name)}</text><text x="${lx+17}" y="${ly+26}" font-size="11.5" fill="#6B7A8C">${p.v} tiket · ${total?pct(p.v/total):'0,0%'}</text>`;return}const yy=72+i*40;g+=`<rect x="370" y="${yy}" width="12" height="12" rx="3" fill="${p.c}"/><text x="390" y="${yy+11}" font-size="14" font-weight="600" fill="#1B2A41">${esc(p.name)}</text><text x="390" y="${yy+28}" font-size="12" fill="#6B7A8C">${p.v} tiket · ${total?pct(p.v/total):'0,0%'}</text>`});
 return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;height:auto;display:block;margin:0 auto" font-family="inherit" role="img" aria-label="Status tiket">${g}</svg>`;
}
function rpLine(mons,series,labels){
 const W=rpCW(),H=rpMB()?200:230,pl=34,pr=10,pt=14,pb=24,n=mons.length,gw=(W-pl-pr)/n;let every=n>24?4:n>14?2:1;while(gw*every<30)every++;if(gw<36)labels=false;
 const X=i=>pl+gw*(i+0.5),Y=v=>pt+(H-pt-pb)*(1-v);let g='';
 for(let i=0;i<=4;i++){const yy=Y(i/4);g+=`<line x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}" stroke="#E3EAF1"/><text x="${pl-5}" y="${yy+3}" font-size="9.5" text-anchor="end" fill="#6B7A8C">${i*25}%</text>`}
 mons.forEach((m,i)=>{if(i%every===0)g+=`<text x="${X(i)}" y="${H-8}" font-size="10" text-anchor="middle" fill="#6B7A8C">${rpMonLbl(m)}</text>`});
 for(const s of series){let seg=[];const flush=()=>{if(seg.length>1){let d=`M${_f(X(seg[0]))} ${_f(Y(s.v[seg[0]].v))}`;for(let k=1;k<seg.length;k++){const x0=X(seg[k-1]),y0=Y(s.v[seg[k-1]].v),x1=X(seg[k]),y1=Y(s.v[seg[k]].v),mx=(x0+x1)/2;d+=` C${_f(mx)} ${_f(y0)} ${_f(mx)} ${_f(y1)} ${_f(x1)} ${_f(y1)}`}
   g+=`<path d="${d}" fill="none" stroke="${s.c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`}seg=[]};
  mons.forEach((m,i)=>{if(s.v[i])seg.push(i);else flush()});flush();
  mons.forEach((m,i)=>{const o=s.v[i];if(!o)return;g+=`<rect x="${_f(X(i)-3.2)}" y="${_f(Y(o.v)-3.2)}" width="6.4" height="6.4" rx="3.2" fill="#FFFFFF" stroke="${s.c}" stroke-width="2"${s.em?rpGo({e:s.em(m),l:'End date '+rpMonFull(s.em(m))+' · tidak batal'}):''}><title>${esc(rpMonLbl(m)+' '+s.name+': '+Math.round(o.v*100)+'% ('+o.o+' dari '+o.d+' tiket)')}</title></rect>`+(labels?`<text x="${_f(X(i))}" y="${_f(Y(o.v)-8)}" font-size="9" text-anchor="middle" fill="#3A4A5E">${Math.round(o.v*100)}%</text>`:'')})}
 return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" font-family="inherit" role="img" aria-label="Completion rate per bulan">${g}</svg>`;
}
const rpLeg=a=>`<div class="rlg">${a.map(([c,l,t,h])=>`<span${t?` title="${esc(t)}" style="cursor:help"`:''}><i${h?` class="hat" style="--hb:${h.bg};--hl:${h.ln}"`:` style="background:${c}"`}></i>${esc(l)}</span>`).join('')}</div>`;

/* ----- tabel performa ----- */
function rpCells(r,nameFn){return {name:nameFn(r),n:r.n,done:r.done,ont:r.ont,ontTxt:r.ont==null?'–':pct(r.ont),late:r.lateAvg==null?'–':num1(r.lateAvg)+' Hari Kerja',cx:r.cx?r.cx+' ('+pct(r.cxp)+')':'0'}}
function rpTable(rows,nameFn,lim,mk){
 const L=(lim?rows.slice(0,lim):rows).map(r=>({r,c:rpCells(r,nameFn)}));const rw=rpWarr(),wl=rpWin().label;
 const lk=(r,c,txt,g,what,all)=>{if(!mk||(!all&&!(+String(txt).split(' ')[0]>0)))return esc(txt);return `<button class="lnk rpl" data-a="rpgo" data-j="${esc(JSON.stringify(Object.assign({},mk(r),rw?{w:rw}:{},g?{g}:{},{l:c.name+(what?' · '+what:'')+(rw?' · '+wl:'')})))}">${esc(txt)}</button>`};
 return `<div class="rptw"><table class="rpt"><colgroup><col style="width:25%"><col style="width:9%"><col style="width:10%"><col style="width:25%"><col style="width:17%"><col style="width:14%"></colgroup><tr><th>Nama</th><th>Total</th><th>Completed</th><th>On-Time Rate</th><th>Average Delay</th><th>Not Proceeded</th></tr>${L.map(({r,c})=>`<tr><td class="rpn" title="${esc(c.name)}">${lk(r,c,c.name,'','',1)}</td><td data-l="Total">${lk(r,c,c.n,'','Total')}</td><td data-l="Completed">${lk(r,c,c.done,'done','Completed')}</td><td data-l="On-Time Rate">${c.ont==null?'–':`<span class="rb"><i style="width:${Math.round(c.ont*100)}%"></i></span> ${c.ontTxt}`}</td><td data-l="Average Delay">${c.late}</td><td data-l="Not Proceeded">${r.cx?lk(r,c,c.cx,'np','Not Proceeded'):c.cx}</td></tr>`).join('')}</table></div>`;
}

/* ----- ringkasan teks otomatis ----- */
function rpNotes(D){
 const N={},u=D.unit,ti=D.mons.indexOf(today().slice(0,7));
 N.tot=`${D.W.all?'Per '+dshow(today(),1):'Periode '+D.W.label+', dari tiket yang direkam pada periode ini'} ada ${D.tot.n} tiket: ${D.tot.cot} Completed On Time, ${D.tot.cl} Completed Late, ${D.tot.act} Active, ${D.tot.od} Overdue, dan ${D.tot.np} Not Proceeded${D.tot.cu?`, ditambah ${D.tot.cu} selesai tanpa End date (tidak ikut On-Time Rate dan Average Delay)`:''}. ${u.ont==null?'':`Dari tiket Completed, ${pct(u.ont)} selesai tepat waktu`}${u.lateAvg==null?'.':`, dan yang terlambat rata-rata lewat ${num1(u.lateAvg)} Hari Kerja.`}${D.norec?` ${D.norec} tiket tanpa tanggal rekam tidak ikut dihitung.`:''}`;
 const sm=a=>a.reduce((x,y)=>x+y,0);
 if(ti>=0){const o=D.out[ti],ob=ti?D.out[ti-1]:null,od=ob==null?null:o-ob;
  N.mon=`${rpMonLbl(D.mons[ti])} (berjalan): ${D.masuk[ti]} Recorded, ${D.sel[ti]} Completed (${D.same[ti]} Within, ${D.sel[ti]-D.same[ti]} Beyond), ${D.npm[ti]||0} Not Proceeded, ${D.ro[ti]} Outstanding. Cumulative Outstanding ${o}${od==null?'':od===0?', sama dengan akhir bulan lalu':`, ${od>0?'naik':'turun'} ${Math.abs(od)} dari akhir bulan lalu`}. Arahkan kursor ke legenda atau bar untuk penjelasan dan rincian.`}
 else{const L=D.out.map((v,i)=>[v,i]).filter(x=>x[0]!=null),last=L.length?L[L.length-1]:null;
  N.mon=`${D.W.label}: ${sm(D.masuk)} Recorded, ${sm(D.sel)} Completed (${sm(D.same)} Within, ${sm(D.sel)-sm(D.same)} Beyond), ${sm(D.npm.map(v=>v||0))} Not Proceeded.${last?` Cumulative Outstanding di akhir ${rpMonFull(D.mons[last[1]])} ${last[0]}.`:''} Arahkan kursor ke legenda atau bar untuk penjelasan dan rincian.`}
 const tn=Math.max(1,D.tot.n),pc=x=>pct(x/tn);
 N.don=D.tot.n?`Dari ${D.tot.n} tiket, ${D.tot.cot} Completed On Time (${pc(D.tot.cot)}), ${D.tot.cl} Completed Late (${pc(D.tot.cl)}), ${D.tot.act} Active (${pc(D.tot.act)}), ${D.tot.od} Overdue (${pc(D.tot.od)}), dan ${D.tot.np} Not Proceeded (${pc(D.tot.np)})${D.tot.cu?`, serta ${D.tot.cu} Completed tanpa End date (${pc(D.tot.cu)})`:''}. Active mencakup Not Started, In Progress, Due Today, dan Due Soon.`:'Belum ada tiket pada periode ini.';
 N.rate=D.rAvg==null?'Belum ada tiket dengan end date pada periode ini.':`Rata-rata completion rate ${D.W.all?'seluruh periode':D.W.label} adalah ${pct(D.rAvg)}${D.rp?(D.rpAvg==null?', tahun sebelumnya belum punya data pembanding':`, dibanding ${pct(D.rpAvg)} pada ${D.W.yr-1}`):''}. Dihitung dari tiket yang end date-nya jatuh di bulan itu (tidak termasuk batal), dianggap berhasil bila selesai tidak melewati end date. Bulan tanpa tiket jatuh tempo dibiarkan kosong. Bulan berjalan belum lengkap.`;
 const bp=D.bp[0];
 if(bp){
  N.bp=`${bp.k} memegang tiket terbanyak: ${bp.n} (${pct(bp.n/Math.max(1,D.tot.n))} dari seluruh tiket).${D.bp.find(g=>g.k===NOBP)?` Ada ${D.bp.find(g=>g.k===NOBP).n} tiket tanpa BP yang perlu dilengkapi.`:''} Not Proceeded tampil sebagai bagian abu-abu agar terlihat mana yang benar-benar dikerjakan.`}
 const ok=D.ty.filter(x=>x.n>0);
 if(ok.length){const dl=mean(ok.flatMap(x=>Array(x.n).fill(x.a1-x.r1)));const big=ok.slice().sort((a,b)=>Math.abs(b.a1-b.r1)-Math.abs(a.a1-a.r1))[0];
  N.t1=`Rata-rata tiket selesai ${Math.abs(dl)<0.05?'sesuai rencana':num1(Math.abs(dl))+' Hari Kerja '+(dl>0?'lebih lama':'lebih cepat')+' dari rencana'} (start sampai end). Selisih terbesar ada di ${big.name}: ${big.a1-big.r1>0?'+':'−'}${num1(Math.abs(big.a1-big.r1))} Hari Kerja (${big.n} tiket). Total ${ok.reduce((a,x)=>a+x.n,0)} tiket terhitung (angka di kurung adalah jumlah per tipe). Hanya tiket Completed yang punya tanggal rekam, mulai, end, dan selesai yang dihitung. Tiket yang selesai sebelum tanggal mulai dihitung 0 Hari Kerja.`;
  const dl2=mean(ok.flatMap(x=>Array(x.n).fill(x.a2-x.r2)));
  N.t2=`Diukur dari tanggal rekam, rata-rata tiket selesai ${Math.abs(dl2)<0.05?'sesuai rencana':num1(Math.abs(dl2))+' Hari Kerja '+(dl2>0?'lebih lama':'lebih cepat')+' dari rekam sampai end'}. Total ${ok.reduce((a,x)=>a+x.n,0)} tiket terhitung. Tiket batal tidak dihitung karena tidak punya tanggal selesai.`}
 else N.t1=N.t2='Belum ada tiket selesai yang bisa dihitung.';
 const ps=D.pic.filter(g=>g.done>=3&&g.ont!=null).sort((a,b)=>b.ont-a.ont);
 N.pic=ps.length>=2?`Ketepatan waktu tertinggi: ${nm(ps[0].k)} (${pct(ps[0].ont)}), terendah: ${nm(ps[ps.length-1].k)} (${pct(ps[ps.length-1].ont)}). Hanya personil dengan minimal 3 tiket selesai yang dibandingkan.`:'Belum ada personil dengan minimal 3 tiket selesai untuk dibandingkan.';
 return N;
}

/* ----- halaman ----- */
PAGES.report=()=>{
 const D=rpData(),N=rpNotes(D),u=D.unit;

 const tile=(l,v,s,c)=>`<div class="rpk"><small>${l}</small><b${c?` style="color:${c}"`:''}>${v}</b>${s?`<em>${s}</em>`:''}</div>`;
 const rw=rpWarr(),bpRows=D.bp.slice(0,14).map(g=>({label:g.k,v:rpSegV(D,g.c),tot:g.n,j:Object.assign({b:g.k},rw?{w:rw}:{}),wl:D.W.label}));
 const BPS=rpSeg(D);
 const t1=D.ty.filter(x=>x.n>0).map(x=>({label:x.name+' ('+x.n+')',a:x.r1,b:x.a1}));
 const t2=D.ty.filter(x=>x.n>0).map(x=>({label:x.name+' ('+x.n+')',a:x.r2,b:x.a2}));
 const miss=D.ty.filter(x=>x.n===0).map(x=>x.name);
 const lim=S.rep.all?0:10;const W=D.W,cy=+today().slice(0,4);
 const donut=rpDonut(rpDonParts(D),D.tot.n,{w:rpWarr(),l:D.W.label});
 const rateSer=[{name:String(W.all?'Semua':W.yr),c:'#0077B6',v:D.rc,em:m=>m}].concat(D.rp?[{name:String(W.yr-1),c:'#8794A3',v:D.rp,em:m=>(W.yr-1)+m.slice(4)}]:[]);
 const rateLeg=rateSer.map(x=>[x.c,x.name]);
 return `<div class="rptpg"><h1>Report</h1>
<p class="sub rpsub">Realisasi pekerjaan dari tiket pada periode yang dipilih, termasuk yang batal/ditolak. Tiket yang dihapus tidak dihitung. Ini bukan penilaian IKU.${(()=>{const x=DB.tickets.filter(t=>!counted(t)).length;return DB.tickets.some(isExt)?` Tiket yang PIC dan BP-nya sama-sama eksternal${x?' ('+x+')':''} tidak dihitung. Sebaran per BP hanya memuat BP milik unit dan performa personil hanya memuat personil unit.`:''})()}</p>
<div class="bar rpctl rpflt"><label class="f">Rentang<select data-c="repm">${opts([{v:3,l:'3 bulan'},{v:6,l:'6 bulan'},{v:12,l:'12 bulan'},{v:0,l:'Semua'}],S.rep.m)}</select></label><label class="f">Periode<select data-c="repp"${W.all?' disabled':''}>${W.all?'<option>Semua</option>':opts(rpPeriods(W.m),W.p)}</select></label><label class="f">Tahun<select data-c="repy"${W.all?' disabled':''}>${W.all?'<option>Semua</option>':opts([{v:0,l:String(cy)},{v:1,l:String(cy-1)}],S.rep.y?1:0)}</select></label><label class="sw${W.all?' off':''}" title="${W.all?'Tidak tersedia untuk rentang Semua':'Tampilkan garis tahun sebelumnya di grafik completion rate'}"><input type="checkbox" data-c="repcmp"${S.rep.cmp&&!W.all?' checked':''}${W.all?' disabled':''}><i></i>Bandingkan dengan tahun sebelumnya</label><button class="btn rpsecb" data-a="repsec" aria-haspopup="dialog" title="Pilih bagian yang tampil di halaman dan di PDF">Tampilkan <b class="rpsc">${rpSecCnt()}</b></button><button class="btn pri" data-a="reppdf">Unduh PDF</button></div>
<div class="rpks">${rpTileList(D,u).map(x=>tile(x[0],x[1],x[2],x[3])).join('')}</div>
<p class="rn" style="margin:10px 2px 14px">${esc(N.tot)}</p>
<div class="rpg rpst rpcards">
<div class="card" data-sec="mon"${rpOn('mon')?'':' hidden'}><h2>Penyelesaian per bulan</h2>${rpLeg(RPLEG.mon)}${rpMonChart(D,1)}<p class="rn">${esc(N.mon)}</p></div>
<div class="card" data-sec="rate"${rpOn('rate')?'':' hidden'}><h2>Completion rate per bulan</h2>${rpLeg(rateLeg)}${rpLine(D.mons,rateSer,!D.rp&&D.mons.length<=12)}<p class="rn">${esc(N.rate)}</p></div>
<div class="card" data-sec="bp"${rpOn('bp')?'':' hidden'}><h2>Sebaran per business process</h2>${rpLeg(BPS.map(x=>[x.c,x.name]))}${rpHStack(bpRows,BPS)}<p class="rn">${esc(N.bp||'')}${D.bp.length>14?` Hanya 14 BP terbesar yang ditampilkan dari ${D.bp.length}. PDF memuat semua BP.`:''}</p></div>
<div class="card" data-sec="don"${rpOn('don')?'':' hidden'} style="display:flex;flex-direction:column"><h2>Status tiket</h2><div style="flex:1;display:flex;align-items:center">${donut}</div><p class="rn">${esc(N.don)}</p></div>
<div class="card" data-sec="pbp"${rpOn('pbp')?'':' hidden'}><h2>Performa per business process</h2>${rpTable(D.bp,r=>r.k,S.rep.allbp?0:10,r=>({b:r.k}))}<p class="rn">On-Time Rate dihitung dari tiket Completed (tanggal selesai tidak melewati end date). Batal ditampilkan sebagai jumlah dan persentase dari total tiket kelompok itu.${D.bp.length>10?` <button class="lnk rpctl" data-a="repallbp">${S.rep.allbp?'Tampilkan 10 teratas':'Tampilkan semua ('+D.bp.length+')'}</button>`:''}</p></div>
<div class="card" data-sec="ppic"${rpOn('ppic')?'':' hidden'}><h2>Performa per personil</h2>${rpTable(D.pic,r=>nm(r.k),lim,r=>({p:r.k}))}<p class="rn">${esc(N.pic)}${D.pic.length>10?` <button class="lnk rpctl" data-a="repall">${S.rep.all?'Tampilkan 10 teratas':'Tampilkan semua ('+D.pic.length+')'}</button>`:''}</p></div>
<div class="card" data-sec="t1"${rpOn('t1')?'':' hidden'}><h2>Waktu penyelesaian: mulai sampai selesai</h2>${rpLeg(RPLEG.t1)}${t1.length?rpHPair(t1,'Rencana','Nyata'):'<p class="sub">Belum ada tiket selesai.</p>'}<p class="rn">${esc(N.t1)}</p></div>
<div class="card" data-sec="t2"${rpOn('t2')?'':' hidden'}><h2>Waktu penyelesaian: rekam sampai selesai</h2>${rpLeg(RPLEG.t2)}${t2.length?rpHPair(t2,'Rencana','Nyata'):'<p class="sub">Belum ada tiket selesai.</p>'}<p class="rn">${esc(N.t2)}${miss.length?' Belum ada tiket selesai untuk: '+esc(miss.join(', '))+'.':''}</p></div>
</div>
</div>`;
};
CHG.repm=a=>{S.rep.m=+a.value;const m=S.rep.m;S.rep.p=m&&!S.rep.y?Math.floor((+today().slice(5,7)-1)/m):0;render()};
CHG.repp=a=>{S.rep.p=+a.value;render()};
CHG.repy=a=>{S.rep.y=+a.value;const m=S.rep.m;if(m)S.rep.p=Math.min(S.rep.p,12/m-1);render()};
CHG.repcmp=a=>{S.rep.cmp=a.checked;render()};
ACT.repsec=btn=>{if(DD&&DD.sel===btn){ddClose();return}ddClose();
 const grp=[...new Set(RPSEC.map(x=>x[2]))];
 const el=document.createElement('div');el.className='cpop rpsp';el.setAttribute('role','dialog');el.setAttribute('aria-label','Bagian yang tampil');
 el.innerHTML=`<header><b>Bagian yang tampil</b><button class="cx" aria-label="Tutup" data-x>✕</button></header><p class="rpsn">Berlaku untuk halaman ini dan PDF. Kartu angka (ringkasan) selalu tampil.</p><div class="rpsa"><button class="lnk" data-a="repsecall" data-v="1">Pilih semua</button><button class="lnk" data-a="repsecall" data-v="0">Kosongkan</button></div>${grp.map(g=>`<section><small>${esc(g)}</small>${RPSEC.filter(x=>x[2]===g).map(x=>`<label class="chk"><input type="checkbox" data-c="repsec" data-k="${x[0]}"${rpOn(x[0])?' checked':''}>${esc(x[1])}</label>`).join('')}</section>`).join('')}`;
 document.body.appendChild(el);const r=btn.getBoundingClientRect();
 el.style.left=Math.max(8,Math.min(innerWidth-el.offsetWidth-8,r.right-el.offsetWidth))+'px';
 const below=innerHeight-r.bottom-12;el.style.maxHeight=Math.max(200,below>260?below:r.top-12)+'px';
 if(below>=260||below>=r.top)el.style.top=(r.bottom+6)+'px';else el.style.bottom=(innerHeight-r.top+6)+'px';
 btn.setAttribute('aria-expanded','true');DD={el,sel:btn};
 el.addEventListener('click',e=>{if(e.target.closest('[data-x]'))ddClose()})};
function rpSecApply(){ // tanpa render ulang agar panel pilihan tetap terbuka
 try{localStorage.setItem('tops_rphide',JSON.stringify(rpHid()))}catch(e){}
 document.querySelectorAll('#app .rpcards>[data-sec]').forEach(c=>{c.hidden=!rpOn(c.dataset.sec)});
 document.querySelectorAll('#app .rpsc').forEach(b=>b.textContent=rpSecCnt());
 if(DD&&DD.el.classList.contains('rpsp'))DD.el.querySelectorAll('input[data-k]').forEach(i=>{i.checked=rpOn(i.dataset.k)});
}
CHG.repsec=a=>{const k=a.dataset.k,h=rpHid().filter(x=>x!==k);if(!a.checked)h.push(k);S.rep.hide=h;rpSecApply()};
ACT.repsecall=a=>{S.rep.hide=a.dataset.v==='1'?[]:RPSEC.map(x=>x[0]);rpSecApply()};
ACT.repall=()=>{S.rep.all=!S.rep.all;render()};
ACT.repallbp=()=>{S.rep.allbp=!S.rep.allbp;render()};

/* ----- klik grafik Report membuka Issues dengan filter ----- */
function rpMatch(t,p){
 if(!counted(t))return false;
 const ym=x=>String(x||'').slice(0,7);
 if(p.r&&ym(t.rec)!==p.r)return false;
 if(p.d&&!(t.done&&!t.cx&&ym(t.done)===p.d))return false;
 if(p.s&&!(t.done&&!t.cx&&ym(t.done)===p.s&&ym(t.rec)===p.s))return false;
 if(p.rt&&!(isDate(t.rec)&&ym(t.rec)===p.rt&&!rpOutAt(t,rpCut(p.rt))))return false;
 if(p.ro&&!(isDate(t.rec)&&ym(t.rec)===p.ro&&rpOutAt(t,rpCut(p.ro))))return false;
 if(p.dp&&!(t.done&&!t.cx&&ym(t.done)===p.dp&&ym(t.rec)!==p.dp))return false;
 if(p.x&&!(t.cx&&ym(t.cx)===p.x))return false;
 if(p.o&&!rpOutAt(t,rpCut(p.o)))return false;
 if(p.e&&!(!t.cx&&isDate(t.end)&&ym(t.end)===p.e))return false;
 if(p.w){const r=ym(t.rec);if(r<p.w[0]||r>p.w[1])return false}
 if(p.g){const k=status(t).k;if(p.g==='done'){if(k!=='cot'&&k!=='cl'&&k!=='cu')return false}else if(p.g==='act'){if(k!=='ns'&&k!=='ip'&&k!=='dt'&&k!=='ds')return false}else if(k!==p.g)return false}
 if(p.b!==undefined){if(!bpOk(t)||(t.bp||NOBP)!==p.b)return false}
 if(p.p!==undefined){const q=personOf(t.pic);if(t.pic!==p.p||extP(t)||(q&&q.level==='Manager'))return false}
 return true;
}
ACT.rpgo=a=>{let j;try{j=JSON.parse(a.dataset.j)}catch(e){return}Object.assign(S.tiket,{rp:j,q:'',status:'',bp:'',type:'',pic:'',page:1,mode:null,sel:null,nokpi:false,noext:false,card:'',due:'',ld:''});go('tiket')};
ACT.rpback=()=>go('report');
