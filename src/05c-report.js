/* ============ Report: realisasi pekerjaan ============ */
const RPHATB={bg:'#EAF4FA',ln:'#86B4CF'}; // warna blok arsir Plan
const numE=x=>(Math.round(x*10)/10).toFixed(1); // Report berbahasa Inggris: desimal pakai titik
S.rep={q:'',sel:'',m:12,p:0,y:0,cmp:false,all:false,allbp:false,u:'m',dm:''}; // u: satuan grafik Completion (m bulan, w minggu, d hari); dm: bulan yang tampil di Daily
const RPST=Object.fromEntries(STK.map(k=>[k,[ST[k].n,ST[k].c]]));
const rpDonParts=D=>[{g:'cot',name:'Completed On Time',v:D.tot.cot,c:ST.cot.c,t:'#FFFFFF'},{g:'cl',name:'Completed Late',v:D.tot.cl,c:ST.cl.c,t:'#FFFFFF'},{g:'act',name:'Active',v:D.tot.act,c:'#90E0EF',t:'#1B2A41'},{g:'od',name:'Overdue',v:D.tot.od,c:ST.od.c,t:'#FFFFFF'},{g:'np',name:'Not Proceeded',v:D.tot.np,c:ST.np.c,t:'#1B2A41'}].concat(D.tot.cu?[{g:'cu',name:ST.cu.n,v:D.tot.cu,c:ST.cu.c,t:'#1B2A41'}]:[]);
const rpTileList=(D,u)=>[['Total tickets',D.tot.n,D.tot.cu?D.tot.cu+' completed without an end date':'',null],['Completed On Time',D.tot.cot,'',ST.cot.c],['Completed Late',D.tot.cl,'',ST.cl.c],['Active',D.tot.act,'',ST.ip.c],['Overdue',D.tot.od,'',ST.od.c],['Not Proceeded',D.tot.np,u.n?pctE(u.cxp):'',ST.np.c],['On-Time Rate',u.ont==null?'–':pctE(u.ont),'of completed tickets',null],['Average Delay',u.lateAvg==null?'–':numE(u.lateAvg),'workdays, late tickets',null]];
const rpTr=(s,n)=>{s=String(s==null?'':s);return s.length>n?s.slice(0,n-1)+'…':s};
/* Skala grafik jumlah. Jarak antar garis (step) menurut nilai tertinggi: sampai 200 per 20, sampai 500 per 50, sampai 1000 per 100; di atasnya 200, 500, 1000, dst.
   Nilai kecil per 1 (sampai 10) atau per 2 (sampai 20). Garis teratas: kelipatan step terdekat di atas nilai tertinggi, paling banyak 10 garis di atas nol */
const rpNice=m=>{m=Math.max(1,Math.ceil(m));let step=m<=10?1:m<=20?2:m<=200?20:m<=500?50:100;for(let b=100;m>step*10;b*=10)step=[1,2,5,10].map(x=>x*b).find(x=>m<=x*10)||step;return {top:Math.ceil(m/step)*step,step}};
const NOBP='(No BP)';
// bagian Report yang bisa disembunyikan (kartu angka selalu tampil); pilihan disimpan di browser dan menentukan isi PDF
const RPSEC=[['mon','Completion','Charts'],['rate','Monthly rate','Charts'],['blg','Backlog','Charts'],['bp','Tickets by business process','Charts'],['don','Ticket status','Charts'],['pbp','Performance by business process','Performance'],['ppic','Performance by person','Performance'],['t1','Time to complete, from start date','Time to complete'],['t2','Time to complete, from recorded date','Time to complete']];
function rpHid(){if(!S.rep.hide){let a=[];try{a=JSON.parse(localStorage.getItem('tops_rphide')||'[]')}catch(e){}S.rep.hide=Array.isArray(a)?a.filter(k=>RPSEC.some(x=>x[0]===k)):[]}return S.rep.hide}
const rpOn=k=>!rpHid().includes(k);
const rpSecCnt=()=>RPSEC.filter(x=>rpOn(x[0])).length+'/'+RPSEC.length;
const RPSEG=[{c:ST.cot.c,name:'Completed On Time',g:'cot',t:'#FFFFFF'},{c:ST.cl.c,name:'Completed Late',g:'cl',t:'#FFFFFF'},{c:'#90E0EF',name:'Active',g:'act',t:'#1B2A41'},{c:ST.od.c,name:'Overdue',g:'od',t:'#FFFFFF'},{c:ST.np.c,name:'Not Proceeded',g:'np',t:'#1B2A41'}];
// kelompok Completed (tanpa End date) hanya tampil bila ada datanya (impor data tidak lengkap)
const rpSeg=D=>D.tot.cu?RPSEG.concat([{c:ST.cu.c,name:ST.cu.n,g:'cu',t:'#1B2A41'}]):RPSEG;
const rpSegV=(D,c)=>[c.cot,c.cl,c.act,c.od,c.np].concat(D.tot.cu?[c.cu]:[]);
/* Umur tiket terhadap bulan batang, menurut bulan rekam: 0 bulan itu, 1 M-1, 2 M-2, 3 M-3 atau lebih lama (juga yang tanggal rekamnya kosong) */
const RPAGE=['This month','M-1','M-2','M-3+'];
const rpMonAdd=(m,k)=>{const n=+m.slice(0,4)*12+ +m.slice(5,7)-1+k;return Math.floor(n/12)+'-'+pad(n%12+1)};
const rpAge=(rec,m)=>{if(!isDate(rec))return 3;const k=(+m.slice(0,4)-rec.slice(0,4))*12+(+m.slice(5,7)-rec.slice(5,7));return Math.max(0,Math.min(3,k))};
const RPSH={d:[['#03045E','#FFFFFF'],['#0077B6','#FFFFFF'],['#4FA3D1','#FFFFFF'],['#A9CFE6','#1B2A41']],x:[['#4A5665','#FFFFFF'],['#8794A3','#FFFFFF'],['#B3BCC7','#1B2A41'],['#D9DEE4','#1B2A41']],o:[['#B5530A','#FFFFFF'],['#E8761C','#FFFFFF'],['#F4B183','#1B2A41'],['#FADCC4','#1B2A41']]};
const RPDEF={mon:'Completed: has a completion date, late tickets included. Shades run dark to light by the month the ticket was recorded: this month, M-1, M-2, M-3 or earlier.',
 rate:'Same month: tickets completed in the month they were recorded, out of all tickets recorded that month. On-time rate: tickets completed by their end date, out of all tickets due that month. Not Proceeded is excluded.',
 blg:'Tickets still open at the end of the month. Shades run dark to light by the month the ticket was recorded: this month, M-1, M-2, M-3 or earlier.'};
const RPLEG={mon:[['#90E0EF','Recorded','Tickets recorded that month.'],[RPSH.d.map(x=>x[0]),'Completed',RPDEF.mon],[RPSH.x.map(x=>x[0]),'Not Proceeded','By decision date, same shades.']],
 blg:[[RPSH.o.map(x=>x[0]),'Backlog',RPDEF.blg]],
 t1:[['#BFD9EA','Plan (start to end)','',RPHATB],['#0077B6','Actual (start to completion)']],t2:[['#BFD9EA','Plan (recorded to end)','',RPHATB],['#0077B6','Actual (recorded to completion)']]};

function rpAllMonths(){
 const cur=today().slice(0,7);let mn=cur;for(const t of DB.tickets)for(const d of [t.rec,t.done]){if(d&&d.length>=7&&d.slice(0,7)<mn)mn=d.slice(0,7)}
 const L=[];let [y,m]=mn.split('-').map(Number);const [cy,cm]=cur.split('-').map(Number);
 while((y<cy||(y===cy&&m<=cm))&&L.length<240){L.push(y+'-'+pad(m));m++;if(m>12){m=1;y++}}
 return L;
}
const rpPerLbl=(m,p)=>DMON[p*m]+'–'+DMON[p*m+m-1];
function rpPeriods(m){const L=[];for(let p=0;p<12/m;p++)L.push({v:p,l:rpPerLbl(m,p)});return L}
function rpWin(){
 const cy=+today().slice(0,4),m=+S.rep.m;
 if(!m)return {all:true,months:rpAllMonths(),label:'All periods',yr:null};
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
 // masuk: Recorded; sel dan npm: Completed dan Not Proceeded; out: Backlog. Ketiganya [bulan][umur], umur dari rpAge. Bulan yang belum berjalan: null
 const curM0=today().slice(0,7),cuts=mons.map(m=>m>curM0?null:rpCut(m)),four=()=>[0,0,0,0];
 const masuk=mons.map(()=>0),sel=mons.map(four),npm=cuts.map(c=>c?four():null),out=cuts.map(c=>c?four():null),sr=new Map();
 for(const t of AA){const rm=isDate(t.rec)?t.rec.slice(0,7):'';
  if(t.cx){const m=String(t.cx).slice(0,7),i=ix.get(m);if(i!=null&&npm[i])npm[i][rpAge(t.rec,m)]++}
  else if(t.done){const m=String(t.done).slice(0,7),i=ix.get(m);if(i!=null)sel[i][rpAge(t.rec,m)]++}
  if(rm){let c=sr.get(rm);if(!c){c={d:0,o:0,r:0};sr.set(rm,c)}c.r++;if(!t.cx)c.d++;if(!t.cx&&t.done&&String(t.done).slice(0,7)===rm)c.o++}
  if(rm)cuts.forEach((c,i)=>{if(c&&rpOutAt(t,c))out[i][rpAge(t.rec,mons[i])]++})}
 const tot={n:A.length,cot:0,cl:0,act:0,od:0,np:0,cu:0,done:0,run:0,late:0,cx:0};
 const grp=(f,S0)=>{const m=new Map();for(const t of (S0||A)){const k=f(t);if(!m.has(k))m.set(k,[]);m.get(k).push(t)}return [...m].map(([k,l])=>Object.assign({k,l},rpPerf(l))).sort((a,b)=>b.n-a.n)};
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
 const rate=M=>m=>{const c=M.get(m);return c&&c.d&&m<=curM0?{v:c.d?c.o/c.d:0,o:c.o,d:c.d,r:c.r}:null},prev=m=>(W.yr-1)+m.slice(4),cmp=!W.all&&S.rep.cmp;
 const rc=mons.map(rate(dn)),rp=cmp?mons.map(prev).map(rate(dn)):null; // On-time rate
 const sc=mons.map(rate(sr)),sp=cmp?mons.map(prev).map(rate(sr)):null; // Same month
 const avg=a=>{let o=0,d=0;for(const x of a)if(x){o+=x.o;d+=x.d}return d?o/d:null};
 return {W,norec,mons,masuk,sel,npm,out,rc,rp,sc,sp,rAvg:avg(rc),rpAvg:rp?avg(rp):null,sAvg:avg(sc),spAvg:sp?avg(sp):null,tot,ty,bp,pic:grp(t=>t.pic,A.filter(t=>{const p=personOf(t.pic);return !extP(t)&&!(p&&p.level==='Manager')})),unit:rpPerf(A)};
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
 if((hz?w:h)<5){const hw=hz?5:w,hh=hz?h:5;g+=`<rect x="${_f(x+(w-hw)/2)}" y="${_f(y+(h-hh)/2)}" width="${_f(hw)}" height="${_f(hh)}" fill="none" pointer-events="all"${rpGo(j)}>${tip?`<title>${esc(tip)}</title>`:''}</rect>`}
 return g;
}
const rpSum=a=>a.reduce((x,y)=>x+y,0);
const rpFrom=(m,a)=>a===3?DMON[+rpMonAdd(m,-3).slice(5)-1]+' or earlier':DMON[+rpMonAdd(m,-a).slice(5)-1]; // asal tiket: 'Nov' atau 'Sep or earlier'
// lebar grafik satu baris penuh (kartu Completion): mengikuti lebar kartu supaya teksnya tidak mengecil
const rpCWW=()=>RPDESK||innerWidth<=900?rpCW():Math.max(640,Math.min(1300,innerWidth-130));
const rpYear=D=>String(D.W.all?'All':D.W.yr);
/* Kerangka grafik bulanan: garis bantu, nama bulan, dan (PDF) tabel angka di bawah grafik. rows: [nama, nilai per bulan, tebal].
   lb, lw, off: hanya untuk Weekly dan Daily (label kolom, jarak minimum antar label, dan kolom yang diberi latar karena libur) */
function rpMonFrame(mons,o){
 const n=mons.length,pdf=!!o.rows,W=pdf?760:o.W,H0=(rpMB()?200:230)*(o.tall||1),pl=pdf?150:o.pct?34:32,pr=6,pt=16,rh=15,H=H0+(pdf?o.rows.length*rh+10:0),gw=(W-pl-pr)/n,ph=H0-pt-24;
 const Y=v=>pt+ph*(1-v/o.top);let g='',gt='';
 const st=o.step||o.top/4;for(let i=0;i<=Math.round(o.top/st);i++){const v=st*i,yy=Y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${_f(yy)}" y2="${_f(yy)}" stroke="${i?'#E3EAF1':'#B8C4D0'}"/><text x="${pl-5}" y="${_f(yy+3)}" font-size="9.5" text-anchor="end" fill="#6B7A8C">${o.pct?Math.round(v*100)+'%':Math.round(v)}</text>`}
 let every=o.lb?1:n>24?4:n>14?2:1;while(gw*every<(o.lb?o.lw:30))every++;
 if(o.off)g=o.off.map((b,i)=>b?`<rect x="${_f(pl+gw*i)}" y="${pt}" width="${_f(gw)}" height="${_f(ph)}" fill="#F0F5F9"/>`:'').join('')+g;
 mons.forEach((m,i)=>{if(i%every===0)gt+=`<text x="${_f(pl+gw*(i+.5))}" y="${H0-8}" font-size="10" text-anchor="middle" fill="#6B7A8C">${o.lb?o.lb[i]:rpMonLbl(m)}</text>`});
 if(pdf)o.rows.forEach(([lb,a,b],r)=>{const yy=H0+8+r*rh;if(b)g+=`<rect x="0" y="${_f(yy-10.5)}" width="${W-pr}" height="${rh}" fill="#F0F5F9"/>`;
  gt+=`<text x="${b?4:12}" y="${_f(yy)}" font-size="8.5"${b?' font-weight="600"':''} fill="${b?'#1B2A41':'#6B7A8C'}">${esc(lb)}</text>`;
  a.forEach((v,i)=>{gt+=`<text x="${_f(pl+gw*(i+.5))}" y="${_f(yy)}" font-size="${n>14?7.5:8.5}"${b?' font-weight="600"':''} text-anchor="middle" fill="#1B2A41">${esc(v)}</text>`})});
 return {W,H,pl,gw,ph,y0:pt+ph,Y,g,gt,wrap:(body,lbl,at)=>`<svg${at?` data-ch="${at}" data-g="${_f(pl)},${_f(gw)},${pt}"`:''} viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" font-family="inherit" role="img" aria-label="${lbl}">${body}</svg>`};
}
/* Batang bulanan bertumpuk (Completion dan Backlog). G: kelompok batang {name,k,c:[[warna,warna teks]..],v:[bulan][bagian]}. Batang dengan 4 bagian dipecah menurut umur (rpAge).
   o.rg: potongan bulan [awal,akhir] untuk PDF; skala tetap dihitung dari semua bulan */
const rpBL=(b,m,q)=>b.name+' · '+rpMonFull(m)+(q<0?'':' · recorded '+(q===3?rpMonFull(rpMonAdd(m,-3))+' or earlier':rpMonFull(rpMonAdd(m,-q)))); // keterangan filter di Issues; q -1: tanpa bagian
function rpBars(D,G,o){
 const [s0,s1]=o.rg||[0,D.mons.length],mons=D.mons.slice(s0,s1),val=(b,i)=>b.v[s0+i]||[],n=mons.length;
 const {top,step}=rpNice(Math.max(1,...G.flatMap(b=>b.v.map(a=>a?rpSum(a):0))));
 const rows=o.pdf?G.flatMap(b=>[[b.name,mons.map((m,i)=>b.v[s0+i]?rpSum(val(b,i)):'–'),1]].concat(b.c.length>1?RPAGE.map((l,a)=>[l,mons.map((m,i)=>b.v[s0+i]?val(b,i)[a]:'–')]):[])):null;
 const F=rpMonFrame(mons,{W:o.W||rpCW(),top,step,rows,lb:o.lb,lw:o.lw,off:o.off,tall:o.link&&G.length>1?1.25:1}),bw=Math.max(3,Math.min(G.length>1?32:36,(F.gw-(rows?3:6))/G.length)),bg=bw>=10?2.5:bw*0.2,w=bw-bg,fs=8.5,tw=v=>String(v).length*fs*0.56+2,lab=Math.max(...G.flatMap(b=>b.v.map(a=>a?tw(rpSum(a)):0)))<=bw+1;let g='',gt='',gw=''; // lab: angka total tampil hanya kalau semuanya muat. gw: alas putih di belakang batang supaya garis bantu tidak memotong angka
 mons.forEach((m,i)=>G.forEach((b,j)=>{const a=val(b,i),tot=rpSum(a);if(!tot)return;
  const x=F.pl+F.gw*i+(F.gw-bw*G.length)/2+bw*j+bg/2,vis=a.map((v,q)=>q).filter(q=>a[q]>0),K=rpStackH(vis.map(q=>a[q]),Math.max(1,F.ph*tot/top));let yb=F.y0-1;
  vis.forEach((q,z)=>{const v=a[q],h=K.h[z],yy=yb-h,one=b.c.length<2;yb=yy-K.gap;
   g+=rpBlock(x,yy,w,h,{c:b.c[q][0]},'',o.link?(o.jf?o.jf(b,i,one?-1:q):Object.assign({[b.k]:m,l:rpBL(b,m,one?-1:q)},one?{}:{a:q})):null);
   if(vis.length>1&&h>=fs+3&&tw(v)<=w)gt+=`<text x="${_f(x+w/2)}" y="${_f(yy+h/2+fs*0.36)}" font-size="${fs}" text-anchor="middle" fill="${b.c[q][1]}" pointer-events="none">${v}</text>`});
  if(lab)gw+=`<rect x="${_f(x+w/2-tw(tot)/2)}" y="${_f(yb+K.gap-11.5)}" width="${_f(tw(tot))}" height="10" fill="#FFFFFF"/>`,gt+=`<text x="${_f(x+w/2)}" y="${_f(yb+K.gap-3.5)}" font-size="9" font-weight="600" text-anchor="middle" fill="#3A4A5E">${tot}</text>`}));
 return F.wrap(F.g+gw+g+F.gt+gt,o.lbl,o.link?(G.length>1?(o.ch||'mon')+','+_f(bw):'blg,'+_f(bw)):'');
}
const rpMonG=D=>[{name:'Recorded',k:'r',c:[['#90E0EF','#1B2A41']],v:D.masuk.map(v=>[v])},{name:'Completed',k:'d',c:RPSH.d,v:D.sel},{name:'Not Proceeded',k:'x',c:RPSH.x,v:D.npm}],rpBlgG=D=>[{name:'Backlog',k:'o',c:RPSH.o,v:D.out}];
const rpMonChart=(D,o)=>rpBars(D,rpMonG(D),Object.assign({lbl:'Completion',W:rpCWW()},o));
const rpBlgChart=(D,o)=>rpBars(D,rpBlgG(D),Object.assign({lbl:'Backlog'},o));
/* Completion per minggu (Senin sampai Minggu, dipotong di ujung periode) atau per tanggal (satu bulan). Hanya untuk Range 3 bulan, selain itu selalu per bulan.
   Umur tiket tetap menurut bulan rekam terhadap bulan selesainya, jadi jumlah tiap warna sama dengan grafik bulanan. Tautan ke Issues memakai z: [jenis batang, dari, sampai] */
const RPU=[['m','Monthly'],['w','Weekly'],['d','Daily']];
const rpU=()=>+S.rep.m===3?S.rep.u:'m';
const rpDays=D=>{const c=today().slice(0,7),L=D.mons.filter(m=>m<=c);return L.length?L:D.mons}; // bulan yang bisa dipilih di Daily
const rpDM=D=>{const L=rpDays(D);return L.includes(S.rep.dm)?S.rep.dm:L[L.length-1]};
const rpSpan=([a,b])=>{const A=+a.slice(8),B=+b.slice(8),M=x=>DMON[+x.slice(5,7)-1];return (a===b?A+' ':a.slice(0,7)===b.slice(0,7)?A+'–'+B+' ':A+' '+M(a)+' – '+B+' ')+M(b)}; // '7–13 Dec' atau '30 Nov – 6 Dec'
const rpAgeL=(L,q)=>L[0].slice(0,7)===L[1].slice(0,7)?rpFrom(L[0].slice(0,7),q):RPAGE[q]; // minggu lintas bulan memakai M-1 dst.
function rpFine(D){
 const u=rpU(),ms=u==='d'?[rpDM(D)]:D.mons,z=ms[ms.length-1],L=[],ix=new Map(),ym=x=>String(x).slice(0,7);
 for(let d=ms[0]+'-01';ym(d)<=z;d=addDays(d,1)){if(u==='d'||!L.length||dow(d)===1)L.push([d,d]);L[L.length-1][1]=d;ix.set(d,L.length-1)}
 const four=()=>[0,0,0,0],R=L.map(()=>[0]),C=L.map(four),X=L.map(four),G=rpMonG(D);
 for(const t of DB.tickets){if(!counted(t))continue;let i=ix.get(t.rec);if(i!=null)R[i][0]++;
  const e=t.cx||t.done;i=ix.get(e);if(i!=null)(t.cx?X:C)[i][rpAge(t.rec,ym(e))]++}
 [R,C,X].forEach((v,j)=>{G[j].v=v});
 const jf=(b,i,q)=>Object.assign({z:[b.k,L[i][0],L[i][1]],l:b.name+' · '+rpSpan(L[i])+' '+L[i][1].slice(0,4)+(q<0?'':' · recorded '+rpAgeL(L[i],q))},q<0?{}:{a:q});
 return {u,L,G,jf,now:ix.get(today()),lb:L.map(([a])=>u==='d'?String(+a.slice(8)):+a.slice(8)+' '+DMON[+a.slice(5,7)-1]),off:u==='d'?L.map(([d])=>dow(d)%6===0||!!holName(d)):null};
}
// di HP grafiknya lebih lebar dari kartu dan digeser ke samping (.rpsx); awalnya langsung ke minggu atau tanggal hari ini
function rpFineChart(F){
 const n=F.L.length,mb=innerWidth<=700,W=mb?Math.max(rpCW(),n*30+40):rpCWW();
 return `<div class="rpsx" data-k="${F.u+F.L[0][0]}" data-x="${F.now==null?0:_f((F.now+1)/n)}"><div${mb?` style="width:${W}px"`:''}>${rpBars({mons:F.L.map(x=>x[0])},F.G,{lbl:'Completion',W,link:1,ch:'fine',jf:F.jf,lb:F.lb,lw:F.u==='d'?18:42,off:F.off})}</div></div>`;
}
function rpSx(o){const e=document.querySelector('#app .rpsx');if(e)e.scrollLeft=o&&o.k===e.dataset.k?o.l:e.dataset.x*e.scrollWidth-e.clientWidth+15}
function rpFineNote(F){
 const s=(b,i)=>i==null?F.G[b].v.reduce((r,a)=>r.map((v,q)=>v+(a[q]||0)),[0,0,0,0]):F.G[b].v[i],w=F.u==='w',i=w?F.now:null,c=s(1,i),old=rpSum(c)-c[0];
 const lb=w?(i==null?rpWin().label:'This week so far ('+rpSpan(F.L[i])+')'):rpMonFull(F.L[0][0].slice(0,7))+(F.now==null?'':' so far');
 return `${lb}: ${rpSum(s(0,i))} recorded, ${rpSum(c)} completed${old?` (${old} from earlier months)`:''}, ${rpSum(s(2,i))} not proceeded.${w?' Weeks run Monday to Sunday.':' Weekends and holidays are shaded.'}`;
}
// tombol pilihan ditaruh di luar alur (di HP: di bawah legenda) supaya judul dan legenda tidak bergeser saat tombolnya muncul
function rpMonCard(D,N){
 const u=rpU(),F=u==='m'?null:rpFine(D);
 const ctl=+S.rep.m!==3?'':`<div class="rpu">${F&&u==='d'?`<select data-c="repdm" aria-label="Month">${opts(rpDays(D).map(m=>({v:m,l:rpMonFull(m)})),rpDM(D))}</select>`:''}<div class="seg">${RPU.map(([k,l])=>`<button type="button" class="${u===k?'on':''}" aria-pressed="${u===k}" data-a="repu" data-u="${k}">${l}</button>`).join('')}</div></div>`;
 const leg=F?[[RPLEG.mon[0][0],'Recorded',u==='w'?'Tickets recorded that week.':'Tickets recorded that day.']].concat(RPLEG.mon.slice(1)):RPLEG.mon;
 return `<div class="rpuh"><h2>Completion</h2>${rpLeg(leg)}${ctl}</div>${F?rpFineChart(F):rpMonChart(D,{link:1})}<p class="rn">${esc(F?rpFineNote(F):N.mon)} Dark to light, by month recorded: this month, M-1, M-2, M-3 or earlier.</p>`;
}
/* Monthly rate: batang Same month dan garis On-time rate pada satu skala 0-100%. Saat perbandingan menyala, tahun lalu lebih pucat dan garisnya putus-putus */
const rpRateSer=D=>[{y:rpYear(D),bar:D.sc,line:D.rc,bc:'#90E0EF',lc:'#03045E',m:m=>m}].concat(D.rp?[{y:String(D.W.yr-1),bar:D.sp,line:D.rp,bc:'#DCE3EA',lc:'#8794A3',dash:'5 4',m:m=>(D.W.yr-1)+m.slice(4)}]:[]);
const rpRateLeg=D=>{const L=rpRateSer(D),y=x=>L.length>1?' '+x.y:'';return L.map(x=>[x.bc,'Same month'+y(x),'Tickets completed in the month they were recorded, out of all tickets recorded that month.']).concat(L.map(x=>[x.lc,'On-time rate'+y(x),'Tickets completed by their end date, out of all tickets due that month.',null,x.dash?2:1]))};
/* Garis lurus antar titik. Tiap titik tengah dibandingkan dengan titik sebelum dan sesudahnya, lalu dihaluskan kalau arahnya berbalik atau beloknya tajam (selisih naik turunnya >= bend).
   Kemiringan tepat di titik itu: mendatar kalau berbalik arah, atau ikut sisi yang lebih landai kalau searah, jadi garis tidak pernah melewati nilai aslinya. r: jarak lengkung dari titik */
function rpPath(P,r,bend){
 const T=P.map((p,i)=>{if(!i||i===P.length-1)return null;const a=p[1]-P[i-1][1],b=P[i+1][1]-p[1];
  if(a*b<0)return 0;if(Math.abs(b-a)<bend)return null;const sa=a/(p[0]-P[i-1][0]),sb=b/(P[i+1][0]-p[0]);return Math.abs(sa)<Math.abs(sb)?sa:sb});
 const F=(...a)=>a.map(_f).join(' ');let d=`M${F(...P[0])}`;
 for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],ta=T[i-1],tb=T[i],A=ta==null?a:[a[0]+r,a[1]+ta*r],B=tb==null?b:[b[0]-r,b[1]-tb*r],t=r/(B[0]-A[0]),on=k=>[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k];
  const q=(p,c,e)=>` C${F(p[0]+(c[0]-p[0])*2/3,p[1]+(c[1]-p[1])*2/3,e[0]+(c[0]-e[0])*2/3,e[1]+(c[1]-e[1])*2/3,...e)}`;
  if(ta!=null)d+=q(a,A,on(t));
  if(tb!=null){const s=on(1-t);d+=` L${F(...s)}`+q(s,B,b)}else d+=` L${F(...b)}`}
 return d;
}
function rpRateChart(D,o){
 o=o||{};const [s0,s1]=o.rg||[0,D.mons.length],mons=D.mons.slice(s0,s1),L=rpRateSer(D).map(s=>Object.assign({},s,{bar:s.bar.slice(s0,s1),line:s.line.slice(s0,s1)})),two=L.length>1,P=x=>x?Math.round(x.v*100)+'%':'–',Q=x=>x?x.o+'/'+x.d:'–';
 const rows=o.pdf?L.flatMap(s=>{const y=two?' '+s.y:'';return [['Same month'+y,s.bar.map(P),1],['completed / recorded',s.bar.map(Q)],['On-time rate'+y,s.line.map(P),1],['on time / due',s.line.map(Q)]]}):null;
 const F=rpMonFrame(mons,{W:rpCW(),top:1,rows,pct:1}),bw=Math.max(3,Math.min(two?20:30,(F.gw-6)/L.length)),X=i=>F.pl+F.gw*(i+.5),lab=!two&&mons.length<=12&&F.gw>=30;let g='',gl='',gt='';
 mons.forEach((m,i)=>L.slice().reverse().forEach((s,j)=>{const x=s.bar[i];if(!x)return;const h=Math.max(0,F.ph*x.v-1),bx=X(i)-bw*L.length/2+bw*j+.75,w=bw-1.5; // tahun lalu di kiri
  if(x.v>0)g+=rpBlock(bx,F.y0-1-h,w,h,{c:s.bc},'',o.link?{s:s.m(m),l:'Completed in the month recorded · '+rpMonFull(s.m(m))}:null);
  if(lab)gt+=`<text x="${_f(bx+w/2)}" y="${_f(F.y0-5)}" font-size="9" text-anchor="middle" fill="#1B2A41" pointer-events="none">${P(x)}</text>`}));
 for(const s of L.slice().reverse()){let seg=[];const y=i=>F.Y(s.line[i].v),flush=()=>{if(seg.length>1){const d=rpPath(seg.map(k=>[X(k),y(k)]),F.gw*.24,F.ph*.1);
   gl+=`<path d="${d}" fill="none" stroke="${s.lc}" stroke-width="${s.dash?1.8:2.4}"${s.dash?` stroke-dasharray="${s.dash}"`:''} stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>`}seg=[]};
  mons.forEach((m,i)=>{if(s.line[i])seg.push(i);else flush()});flush();
  mons.forEach((m,i)=>{const x=s.line[i];if(!x)return;gl+=`<rect x="${_f(X(i)-3.2)}" y="${_f(y(i)-3.2)}" width="6.4" height="6.4" rx="3.2" fill="#FFFFFF" stroke="${s.lc}" stroke-width="2"${o.link?rpGo({e:s.m(m),l:'Due in '+rpMonFull(s.m(m))+' · without Not Proceeded'}):''}/>`;
   if(lab){const nb=[i-1,i+1].filter(k=>s.line[k]).map(k=>s.line[k].v),low=nb.length&&rpSum(nb)/nb.length>x.v+.04&&y(i)+15<F.y0-14,yy=low?y(i)+15:y(i)-8; /* angka di bawah titik kalau garisnya datang dari atas */gl+=`<text x="${_f(X(i))}" y="${_f(yy<9?y(i)+15:yy)}" font-size="9" font-weight="600" text-anchor="middle" fill="${s.lc}" pointer-events="none" stroke="#FFFFFF" stroke-width="3" paint-order="stroke" stroke-linejoin="round">${P(x)}</text>`}})}
 return F.wrap(F.g+g+F.gt+gt+gl,'Monthly rate',o.link?'rate,0':'');
}
const rpMonFull=m=>DMON[+m.slice(5)-1]+' '+m.slice(0,4);
function rpMonLbl(m){return DMON[+m.slice(5)-1]+(m.slice(5)==='01'?' '+m.slice(2,4):'')}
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
 return `<svg viewBox="0 0 ${W} ${rows.length*rh+4}" style="width:100%;height:auto;display:block" font-family="inherit" role="img" aria-label="Tickets by business process">${g}</svg>`;
}
const RPPLAN={c:'#BFD9EA',hat:RPHATB},RPREAL={c:'#0077B6'};
function rpHPair(rows,la,lb){
 if(rpMB())return rpHPairM(rows,la,lb);
 const W=640,lw=150,rh=38,bwMax=W-lw-132;const mx=Math.max(1,...rows.flatMap(r=>[r.a,r.b]));let g='';
 rows.forEach((r,i)=>{const y=i*rh+3,d=r.b-r.a;
  g+=`<text x="${lw-8}" y="${y+17}" font-size="11.5" text-anchor="end" fill="#1B2A41">${esc(rpTr(r.label,22))}<title>${esc(r.label)}</title></text>`;
  g+=rpBlock(lw,y,Math.max(1,bwMax*r.a/mx),13,RPPLAN,r.label+' · '+la+': '+numE(r.a)+' workdays',null,1)+`<text x="${lw+bwMax*r.a/mx+5}" y="${y+10.5}" font-size="10.5" fill="#3A4A5E">${numE(r.a)}</text>`;
  g+=rpBlock(lw,y+16,Math.max(1,bwMax*r.b/mx),13,RPREAL,r.label+' · '+lb+': '+numE(r.b)+' workdays',null,1)+`<text x="${lw+bwMax*r.b/mx+5}" y="${y+26.5}" font-size="10.5" fill="#3A4A5E">${numE(r.b)}</text>`;
  g+=`<text x="${W-4}" y="${y+21}" font-size="11.5" font-weight="700" text-anchor="end" fill="${d>0.05?'#D92D20':d<-0.05?'#2E9E5B':'#6B7A8C'}">${d>0.05?'+':d<-0.05?'−':''}${numE(Math.abs(d))} workdays</text>`});
 return `<svg viewBox="0 0 ${W} ${rows.length*rh+4}" style="width:100%;height:auto;display:block" font-family="inherit" role="img" aria-label="Plan versus actual">${g}</svg>`;
}
function rpHPairM(rows,la,lb){ // versi layar kecil: nama dan selisih di atas, dua batang selebar kartu
 const W=rpCW(),rh=56,bwMax=W-40;const mx=Math.max(1,...rows.flatMap(r=>[r.a,r.b]));let g='';
 rows.forEach((r,i)=>{const y=i*rh+2,d=r.b-r.a;
  g+=`<text x="0" y="${y+12}" font-size="12" fill="#1B2A41">${esc(rpTr(r.label,Math.floor((W-110)/6.5)))}<title>${esc(r.label)}</title></text>`;
  g+=`<text x="${W}" y="${y+12}" font-size="11.5" font-weight="700" text-anchor="end" fill="${d>0.05?'#D92D20':d<-0.05?'#2E9E5B':'#6B7A8C'}">${d>0.05?'+':d<-0.05?'−':''}${numE(Math.abs(d))} workdays</text>`;
  g+=rpBlock(0,y+19,Math.max(1,bwMax*r.a/mx),12,RPPLAN,r.label+' · '+la+': '+numE(r.a)+' workdays',null,1)+`<text x="${bwMax*r.a/mx+5}" y="${y+29}" font-size="10.5" fill="#3A4A5E">${numE(r.a)}</text>`;
  g+=rpBlock(0,y+34,Math.max(1,bwMax*r.b/mx),12,RPREAL,r.label+' · '+lb+': '+numE(r.b)+' workdays',null,1)+`<text x="${bwMax*r.b/mx+5}" y="${y+44}" font-size="10.5" fill="#3A4A5E">${numE(r.b)}</text>`});
 return `<svg viewBox="0 0 ${W} ${rows.length*rh}" style="width:100%;height:auto;display:block" font-family="inherit" role="img" aria-label="Plan versus actual">${g}</svg>`;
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
 g+=`<text x="${cx}" y="${cy+11}" font-size="46" font-weight="700" text-anchor="middle" fill="#03045E">${total}</text><text x="${cx}" y="${cy+32}" font-size="13" text-anchor="middle" fill="#6B7A8C">${total===1?'ticket':'tickets'}</text>`;
 parts.forEach((p,i)=>{if(mb){const lx=8+(i%2)*160,ly=316+Math.floor(i/2)*42;g+=`<rect x="${lx}" y="${ly}" width="11" height="11" rx="3" fill="${p.c}"/><text x="${lx+17}" y="${ly+10}" font-size="12.5" font-weight="600" fill="#1B2A41">${esc(p.name)}</text><text x="${lx+17}" y="${ly+26}" font-size="11.5" fill="#6B7A8C">${nTk(p.v)} · ${total?pctE(p.v/total):'0.0%'}</text>`;return}const yy=72+i*40;g+=`<rect x="370" y="${yy}" width="12" height="12" rx="3" fill="${p.c}"/><text x="390" y="${yy+11}" font-size="14" font-weight="600" fill="#1B2A41">${esc(p.name)}</text><text x="390" y="${yy+28}" font-size="12" fill="#6B7A8C">${nTk(p.v)} · ${total?pctE(p.v/total):'0.0%'}</text>`});
 return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;height:auto;display:block;margin:0 auto" font-family="inherit" role="img" aria-label="Ticket status">${g}</svg>`;
}
const rpLeg=a=>`<div class="rlg">${a.map(([c,l,t,h,ln])=>`<span${t?` title="${esc(t)}" style="cursor:help"`:''}>${Array.isArray(c)?`<i class="mix">${c.map(x=>`<u style="background:${x}"></u>`).join('')}</i>`:`<i${h?` class="hat" style="--hb:${h.bg};--hl:${h.ln}"`:` ${ln?'class="ln" ':''}style="background:${ln===2?`repeating-linear-gradient(90deg,${c} 0 4px,transparent 4px 6px)`:c}"`}></i>`}${esc(l)}</span>`).join('')}</div>`;

/* ----- tabel performa ----- */
function rpCells(r,nameFn){return {name:nameFn(r),n:r.n,done:r.done,ont:r.ont,ontTxt:r.ont==null?'–':pctE(r.ont),late:r.lateAvg==null?'–':numE(r.lateAvg)+' workdays',cx:r.cx?r.cx+' ('+pctE(r.cxp)+')':'0'}}
function rpTable(rows,nameFn,lim,mk){
 const L=(lim?rows.slice(0,lim):rows).map(r=>({r,c:rpCells(r,nameFn)}));const rw=rpWarr(),wl=rpWin().label;
 const lk=(r,c,txt,g,what,all)=>{if(!mk||(!all&&!(+String(txt).split(' ')[0]>0)))return esc(txt);return `<button class="lnk rpl" data-a="rpgo" data-j="${esc(JSON.stringify(Object.assign({},mk(r),rw?{w:rw}:{},g?{g}:{},{l:c.name+(what?' · '+what:'')+(rw?' · '+wl:'')})))}">${esc(txt)}</button>`};
 return `<div class="rptw"><table class="rpt"><colgroup><col style="width:25%"><col style="width:9%"><col style="width:13%"><col style="width:22%"><col style="width:17%"><col style="width:14%"></colgroup><tr><th>Name</th><th>Total</th><th>Completed</th><th>On-Time Rate</th><th>Average Delay</th><th>Not Proceeded</th></tr>${L.map(({r,c})=>`<tr><td class="rpn" title="${esc(c.name)}">${lk(r,c,c.name,'','',1)}</td><td data-l="Total">${lk(r,c,c.n,'','Total')}</td><td data-l="Completed">${lk(r,c,c.done,'done','Completed')}</td><td data-l="On-Time Rate">${c.ont==null?'–':`<span class="rb"><i style="width:${Math.round(c.ont*100)}%"></i></span> ${c.ontTxt}`}</td><td data-l="Average Delay">${c.late}</td><td data-l="Not Proceeded">${r.cx?lk(r,c,c.cx,'np','Not Proceeded'):c.cx}</td></tr>`).join('')}</table></div>`;
}

/* ----- ringkasan teks otomatis ----- */
function rpNotes(D){
 const N={},u=D.unit,ti=D.mons.indexOf(today().slice(0,7)),per=D.W.all?'All periods':D.W.label;
 N.tot=[u.ont==null?'':`${pctE(u.ont)} of completed tickets were on time.`,u.lateAvg==null?'':`Late ones took ${numE(u.lateAvg)} more workdays on average.`,D.tot.cu?`${D.tot.cu} completed without an end date, not part of On-Time Rate or Average Delay.`:'',D.norec?`${nTk(D.norec)} without a recorded date not counted.`:''].filter(Boolean).join(' ');
 const add=L=>{const r=[0,0,0,0];for(const a of L)if(a)a.forEach((v,i)=>{r[i]+=v});return r};
 const mt=(l,r,c,x)=>`${l}: ${r} recorded, ${rpSum(c)} completed${rpSum(c)-c[0]?` (${rpSum(c)-c[0]} from earlier months)`:''}, ${rpSum(x)} not proceeded.`;
 N.mon=ti>=0?mt(rpMonLbl(D.mons[ti])+' so far',D.masuk[ti],D.sel[ti],D.npm[ti]):mt(per,rpSum(D.masuk),add(D.sel),add(D.npm));
 const L=D.out.map((v,i)=>i).filter(i=>D.out[i]),li=L[L.length-1];
 if(li==null)N.blg='No data for this period yet.';
 else{const o=rpSum(D.out[li]),d=li?o-rpSum(D.out[li-1]):null;
  N.blg=`${o} open ${li===ti?'today':'at the end of '+rpMonFull(D.mons[li])}${d==null?'':d===0?`, same as at the end of ${rpMonLbl(D.mons[li-1])}`:`, ${Math.abs(d)} ${d>0?'more':'fewer'} than at the end of ${rpMonLbl(D.mons[li-1])}`}.${D.out[li][3]?` ${D.out[li][3]} recorded in ${rpMonFull(rpMonAdd(D.mons[li],-3))} or earlier.`:''}`}
 N.don=D.tot.n?'Active: Not Started, In Progress, Due Today, and Due Soon.':'No tickets in this period.';
 const av=(l,a,b)=>a==null?'':`${l} ${pctE(a)}${b==null?'':` (${pctE(b)} in ${D.W.yr-1})`}`;
 N.rate=[av('same month',D.sAvg,D.spAvg),av('on time',D.rAvg,D.rpAvg)].filter(Boolean).join(', ');N.rate=N.rate?`${per}: ${N.rate}.${ti>=0?` ${rpMonLbl(D.mons[ti])} is still running.`:''}`:'No tickets in this period.';
 const bp=D.bp[0],nb=D.bp.find(g=>g.k===NOBP);
 N.bp=bp?`${bp.k} has the most: ${nTk(bp.n)} (${pctE(bp.n/Math.max(1,D.tot.n))}).${nb&&nb!==bp?` ${nTk(nb.n)} without a business process.`:''}`:'';
 const ok=D.ty.filter(x=>x.n>0),vs=dl=>Math.abs(dl)<0.05?'as planned':`${numE(Math.abs(dl))} workdays ${dl>0?'longer':'shorter'} than planned`;
 if(ok.length){const all=f=>mean(ok.flatMap(x=>Array(x.n).fill(f(x)))),big=ok.slice().sort((a,b)=>Math.abs(b.a1-b.r1)-Math.abs(a.a1-a.r1))[0],bd=big.a1-big.r1;
  N.t1=`On average ${vs(all(x=>x.a1-x.r1))}.${Math.abs(bd)<0.05?'':` Biggest gap: ${big.name} (${bd>0?'+':'−'}${numE(Math.abs(bd))}).`} Number of completed tickets in brackets.`;
  N.t2=`On average ${vs(all(x=>x.a2-x.r2))}.`}
 else N.t1=N.t2='No completed tickets yet.';
 const ps=D.pic.filter(g=>g.done>=3&&g.ont!=null).sort((a,b)=>b.ont-a.ont);
 N.pic=ps.length>=2?`Highest on-time rate: ${nm(ps[0].k)} (${pctE(ps[0].ont)}). Lowest: ${nm(ps[ps.length-1].k)} (${pctE(ps[ps.length-1].ont)}). Only people with 3 or more completed tickets.`:'';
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
 return `<div class="rptpg"><h1>Report</h1>
<p class="sub rpsub">Tickets recorded in the selected period. This is not an IKU score.${(()=>{const x=DB.tickets.filter(t=>!counted(t)).length;return x?` ${x} ticket${x===1?'':'s'} with both an external PIC and an external BP not counted.`:''})()}</p>
<div class="bar rpctl rpflt"><label class="f">Range<select data-c="repm">${opts([{v:3,l:'3 months'},{v:6,l:'6 months'},{v:12,l:'12 months'},{v:0,l:'All'}],S.rep.m)}</select></label><label class="f">Period<select data-c="repp"${W.all?' disabled':''}>${W.all?'<option>All</option>':opts(rpPeriods(W.m),W.p)}</select></label><label class="f">Year<select data-c="repy"${W.all?' disabled':''}>${W.all?'<option>All</option>':opts([{v:0,l:String(cy)},{v:1,l:String(cy-1)}],S.rep.y?1:0)}</select></label><label class="sw${W.all?' off':''}" title="${W.all?'Not available for All':'Shown in Monthly rate'}"><input type="checkbox" data-c="repcmp"${S.rep.cmp&&!W.all?' checked':''}${W.all?' disabled':''}><i></i>Compare with last year</label><button class="btn rpsecb" data-a="repsec" aria-haspopup="dialog" title="Choose the sections shown here and in the PDF">Sections <b class="rpsc">${rpSecCnt()}</b></button><button class="btn pri" data-a="reppdf">Download PDF</button></div>
<div class="rpks">${rpTileList(D,u).map(x=>tile(x[0],x[1],x[2],x[3])).join('')}</div>
<p class="rn" style="margin:10px 2px 14px">${esc(N.tot)}</p>
<div class="rpg rpst rpcards">
<div class="card rpwide" data-sec="mon"${rpOn('mon')?'':' hidden'}>${rpMonCard(D,N)}</div>
<div class="card" data-sec="rate"${rpOn('rate')?'':' hidden'}><h2>Monthly rate</h2>${rpLeg(rpRateLeg(D))}${rpRateChart(D,{link:1})}<p class="rn">${esc(N.rate)}</p></div>
<div class="card" data-sec="blg"${rpOn('blg')?'':' hidden'}><h2>Backlog</h2>${rpLeg(RPLEG.blg)}${rpBlgChart(D,{link:1})}<p class="rn">${esc(N.blg)}${D.out.some(Boolean)?' Dark to light, by month recorded: this month, M-1, M-2, M-3 or earlier.':''}</p></div>
<div class="card" data-sec="bp"${rpOn('bp')?'':' hidden'}><h2>Tickets by business process</h2>${rpLeg(BPS.map(x=>[x.c,x.name]))}${rpHStack(bpRows,BPS)}<p class="rn">${esc(N.bp||'')}${D.bp.length>14?` Top 14 of ${D.bp.length} shown, the PDF has all.`:''}</p></div>
<div class="card" data-sec="don"${rpOn('don')?'':' hidden'} style="display:flex;flex-direction:column"><h2>Ticket status</h2><div style="flex:1;display:flex;align-items:center">${donut}</div><p class="rn">${esc(N.don)}</p></div>
<div class="card" data-sec="pbp"${rpOn('pbp')?'':' hidden'}><h2>Performance by business process</h2>${rpTable(D.bp,r=>r.k,S.rep.allbp?0:10,r=>({b:r.k}))}${D.bp.length>10?`<p class="rn"><button class="lnk rpctl" data-a="repallbp">${S.rep.allbp?'Show top 10':'Show all ('+D.bp.length+')'}</button></p>`:''}</div>
<div class="card" data-sec="ppic"${rpOn('ppic')?'':' hidden'}><h2>Performance by person</h2>${rpTable(D.pic,r=>nm(r.k),lim,r=>({p:r.k}))}<p class="rn">${esc(N.pic)}${D.pic.length>10?` <button class="lnk rpctl" data-a="repall">${S.rep.all?'Show top 10':'Show all ('+D.pic.length+')'}</button>`:''}</p></div>
<div class="card" data-sec="t1"${rpOn('t1')?'':' hidden'}><h2>Time to complete, from start date</h2>${rpLeg(RPLEG.t1)}${t1.length?rpHPair(t1,'Plan','Actual'):''}<p class="rn">${esc(N.t1)}</p></div>
<div class="card" data-sec="t2"${rpOn('t2')?'':' hidden'}><h2>Time to complete, from recorded date</h2>${rpLeg(RPLEG.t2)}${t2.length?rpHPair(t2,'Plan','Actual'):''}<p class="rn">${esc(N.t2)}${miss.length&&t2.length?' No completed tickets yet: '+esc(miss.join(', '))+'.':''}</p></div>
</div>
</div>`;
};
CHG.repm=a=>{S.rep.m=+a.value;const m=S.rep.m;S.rep.p=m&&!S.rep.y?Math.floor((+today().slice(5,7)-1)/m):0;render()};
CHG.repp=a=>{S.rep.p=+a.value;render()};
CHG.repy=a=>{S.rep.y=+a.value;const m=S.rep.m;if(m)S.rep.p=Math.min(S.rep.p,12/m-1);render()};
ACT.repu=a=>{S.rep.u=a.dataset.u;render()};
CHG.repdm=a=>{S.rep.dm=a.value;render()};
CHG.repcmp=a=>{S.rep.cmp=a.checked;render()};
ACT.repsec=btn=>{if(DD&&DD.sel===btn){ddClose();return}ddClose();
 const grp=[...new Set(RPSEC.map(x=>x[2]))];
 const el=document.createElement('div');el.className='cpop rpsp';el.setAttribute('role','dialog');el.setAttribute('aria-label','Sections');
 el.innerHTML=`<header><b>Sections</b><button class="cx" aria-label="Close" data-x>✕</button></header><p class="rpsn">Applies to this page and the PDF.</p><div class="rpsa"><button class="lnk" data-a="repsecall" data-v="1">Select all</button><button class="lnk" data-a="repsecall" data-v="0">Clear</button></div>${grp.map(g=>`<section><small>${esc(g)}</small>${RPSEC.filter(x=>x[2]===g).map(x=>`<label class="chk"><input type="checkbox" data-c="repsec" data-k="${x[0]}"${rpOn(x[0])?' checked':''}>${esc(x[1])}</label>`).join('')}</section>`).join('')}`;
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
 if(p.x&&!(t.cx&&ym(t.cx)===p.x))return false;
 if(p.z){const v=p.z[0]==='r'?t.rec:p.z[0]==='x'?t.cx:t.cx?'':t.done;if(!isDate(v)||v<p.z[1]||v>p.z[2]||(p.a!==undefined&&rpAge(t.rec,ym(v))!==p.a))return false}
 if(p.o&&!rpOutAt(t,rpCut(p.o)))return false;
 if(!p.z&&p.a!==undefined&&rpAge(t.rec,p.d||p.x||p.o)!==p.a)return false; // bagian batang menurut bulan rekam
 if(p.e&&!(!t.cx&&isDate(t.end)&&ym(t.end)===p.e))return false;
 if(p.w){const r=ym(t.rec);if(r<p.w[0]||r>p.w[1])return false}
 if(p.g){const k=status(t).k;if(p.g==='done'){if(k!=='cot'&&k!=='cl'&&k!=='cu')return false}else if(p.g==='act'){if(k!=='ns'&&k!=='ip'&&k!=='dt'&&k!=='ds')return false}else if(k!==p.g)return false}
 if(p.b!==undefined){if(!bpOk(t)||(t.bp||NOBP)!==p.b)return false}
 if(p.p!==undefined){const q=personOf(t.pic);if(t.pic!==p.p||extP(t)||(q&&q.level==='Manager'))return false}
 return true;
}
ACT.rpgo=a=>{let j;try{j=JSON.parse(a.dataset.j)}catch(e){return}Object.assign(S.tiket,{rp:j,cf:'',ct:'',q:'',status:'',bp:'',type:'',pic:'',page:1,mode:null,sel:null,nokpi:false,noext:false,card:'',due:'',ld:''});go('tiket')};
/* Kotak info grafik bulanan (hover di desktop, tap di layar sentuh): judul, lalu satu baris per poin dengan kotak warna yang sama dengan legenda. Setelah tap, angkanya membuka Issues; saat hover kotaknya hanya info (tidak menghalangi batang di bawahnya) dan batangnya yang diklik.
   Di layar sentuh seluruh kolom bulan bisa di-tap, karena batangnya terlalu tipis untuk jari */
const rpLk=(n,j)=>n?`<button type="button" class="lnk"${rpGo(j)} aria-label="${nTk(n)}, open in Issues">${n}</button>`:'<b>0</b>';
const rpRow=(c,l,v,cls)=>`<div${cls?` class="${cls}"`:''}><span><i${cls==='ln'||cls==='ln ds'?` style="color:${c}"`:` style="background:${c}"`}></i>${l}</span>${v}</div>`;
function rpInfo(svg,px){ // px: posisi kursor atau jari. Isi kotak untuk batang terdekat di bulan itu, atau null kalau bulannya kosong
 const box=svg.getBoundingClientRect(),k=box.width/svg.viewBox.baseVal.width,[ch,bw]=svg.dataset.ch.split(','),[pl,gw]=svg.dataset.g.split(',').map(Number),D=rpData(),x=(px-box.left)/k,i=Math.floor((x-pl)/gw),F=ch==='fine'?rpFine(D):null,m=F?F.L[i]&&F.L[i][0]:D.mons[i];if(!m)return null;
 const mo=DMON[+m.slice(5)-1];
 if(ch==='rate'){
  let h='';rpRateSer(D).forEach((s,q)=>{const a=s.bar[i],b=s.line[i],mm=s.m(m),y=q?' '+s.y:'',P=v=>Math.round(v*100)+'%';
   if(a){h+=rpRow(s.bc,'Same month'+y,`<b>${P(a.v)}</b>`);
    if(!q)h+=rpRow('#90E0EF','Recorded',rpLk(a.r,{r:mm,l:'Recorded · '+rpMonFull(mm)}),'sb')+rpRow(RPSH.d[0][0],'Completed same month',rpLk(a.o,{s:mm,l:'Completed in the month recorded · '+rpMonFull(mm)}),'sb')+rpRow(ST.np.c,'Not proceeded',rpLk(a.r-a.d,{r:mm,g:'np',l:'Not Proceeded · recorded '+rpMonFull(mm)}),'sb')}
   if(b)h+=rpRow(s.lc,'On-time rate'+y,`<b>${P(b.v)}</b>`,q?'ln ds':'ln')});
  return h?{key:ch+m,h:[rpMonFull(m),''],body:h,x:pl+gw*i,w:gw,hit:j=>rpRateSer(D).some(s=>j.s===s.m(m)||j.e===s.m(m))}:null}
 const G=F?F.G:ch==='mon'?rpMonG(D):rpBlgG(D),w=+bw,x0=pl+gw*i+(gw-w*G.length)/2,sum=b=>rpSum(b.v[i]||[]),far=q=>Math.abs(x-x0-w*(q+.5)),j=G.map((b,q)=>q).filter(q=>sum(G[q])).sort((a,b)=>far(a)-far(b))[0];
 if(j==null)return null;
 const b=G[j],one=b.c.length<2;
 if(F){const sp=rpSpan(F.L[i]);return {key:ch+m+j,h:one?[sp,'']:[sp+' · '+b.name,sum(b)],x:x0+w*j-1,w:w+2,hit:o=>o.z&&o.z[0]===b.k&&o.z[1]===m,
  body:one?rpRow(b.c[0][0],b.name,rpLk(sum(b),F.jf(b,i,-1))):b.v[i].map((v,q)=>rpRow(b.c[q][0],rpAgeL(F.L[i],q),rpLk(v,F.jf(b,i,q)))).join('')}}
 return {key:ch+m+j,h:one?[rpMonFull(m),'']:[mo+' · '+b.name,sum(b)],x:x0+w*j-1,w:w+2,hit:o=>o[b.k]===m,
  body:one?rpRow(b.c[0][0],b.name,rpLk(sum(b),{[b.k]:m,l:rpBL(b,m,-1)})):b.v[i].map((v,q)=>rpRow(b.c[q][0],rpFrom(m,q),rpLk(v,{[b.k]:m,a:q,l:rpBL(b,m,q)}))).join('')};
}
function rpPop(svg,h,body,cx,top,o){ // kotak di atas batang, pindah ke bawah grafik kalau tidak muat
 const el=document.createElement('div'),box=svg.getBoundingClientRect();el.className='hpop rpop'+(o.pin?'':' hv');el.innerHTML=`<div class="hph"><b>${h[0]}</b><span>${h[1]}</span></div>${body}`;
 el.style.visibility='hidden';document.body.appendChild(el);
 const w=el.offsetWidth,H=el.offsetHeight,M=8;let y=top-H-8;if(y<M)y=box.bottom+H+6<innerHeight?box.bottom+2:M;
 el.style.left=Math.max(M,Math.min(cx-w/2,innerWidth-w-M))+'px';el.style.top=y+'px';el.style.visibility='';
 HPOP=Object.assign({b:svg,el,y:box.top,x:box.left},o)}
function rpShow(svg,px,pin){
 const I=rpInfo(svg,px);if(!I){hpHide();return}
 clearTimeout(HPT);if(HPOP&&HPOP.key===I.key){if(pin)HPOP.pin=1;return}
 hpHide();const box=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal,k=box.width/vb.width,pt=+svg.dataset.g.split(',')[2],tops=[...svg.querySelectorAll('[data-j]')].filter(e=>I.hit(JSON.parse(e.dataset.j))).map(e=>e.getBoundingClientRect().top);
 const r=document.createElementNS('http://www.w3.org/2000/svg','rect');r.setAttribute('class','rphl');for(const [a,v] of [['x',I.x],['y',pt-6],['width',I.w],['height',vb.height-pt-16],['rx',4],['fill','#0077B6'],['fill-opacity',.1],['pointer-events','none']])r.setAttribute(a,v);svg.appendChild(r);
 rpPop(svg,I.h,I.body,box.left+(I.x+I.w/2)*k,Math.min(...tops,box.bottom),{key:I.key,pin})}
function rpTap(t,px,py){ // tap di grafik mana pun; true kalau sudah ditangani
 const svg=t.closest('.rpcards svg');if(!svg)return false;
 if(svg.dataset.ch){rpShow(svg,px,1);return true}
 const el=t.closest('[data-j]')||t.closest('path,rect,text'),ti=el&&el.querySelector('title');hpHide();if(!ti)return true;
 const j=el.dataset.j&&JSON.parse(el.dataset.j);
 rpPop(svg,[esc(ti.textContent),''],j?`<div><button type="button" class="lnk"${rpGo(j)}>View ${nTk(DB.tickets.filter(x=>rpMatch(x,j)).length)}</button></div>`:'',px,py-10,{pin:1});return true}
ACT.rpback=()=>go('report');
