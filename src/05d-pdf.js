/* ============ Unduh PDF Report: pembuat PDF kecil tanpa library ============ */
const PDF_WH={ // lebar huruf Helvetica (per 1000 em), kode 32..126
 r:[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584],
 b:[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584]};
const PDF_SP={'–':0x96,'—':0x97,'…':0x85,'•':0x95,'’':0x92,'‘':0x91,'“':0x93,'”':0x94};
function pdfEnc(s){let o='';for(const ch of String(s==null?'':s)){let c=ch.charCodeAt(0);
 if(ch==='−')c=45;else if(PDF_SP[ch])c=PDF_SP[ch];
 else if(c<32||(c>126&&c<160)||c>255)c=63;
 o+=String.fromCharCode(c)}return o}
function pdfW(s,size,bold){const t=bold?PDF_WH.b:PDF_WH.r;let w=0;for(const ch of pdfEnc(s)){const c=ch.charCodeAt(0);w+=c>=32&&c<=126?t[c-32]:c===0x85?1000:c===0xB7?(bold?333:278):556}return w*size/1000}
function pdfCol(c){if(!c||c==='none'||c==='transparent')return null;c=String(c).trim();let m=/^#([0-9a-f]{3})$/i.exec(c);if(m)c='#'+m[1].split('').map(x=>x+x).join('');m=/^#([0-9a-f]{6})$/i.exec(c);if(!m)return null;const v=parseInt(m[1],16);return [(v>>16&255)/255,(v>>8&255)/255,(v&255)/255].map(x=>x.toFixed(3)).join(' ')}
const pdfN=n=>(+n).toFixed(2);
const pdfEsc=s=>pdfEnc(s).replace(/([\\()])/g,'\\$1');

class PdfDoc{
 constructor(w,h){this.w=w;this.h=h;this.pages=[];this.cur=null;this.dry=false}
 addPage(){this.cur=[];this.pages.push(this.cur)}
 _(s){if(!this.dry)this.cur.push(s)}
 Y(y){return this.h-y}
 rect(x,y,w,h,o){o=o||{};const f=pdfCol(o.fill),s=pdfCol(o.stroke);if(this.dry||(!f&&!s))return;
  const Y=v=>pdfN(this.h-v),X=pdfN;let p='';
  if(f)p+=f+' rg ';if(s)p+=s+' RG '+pdfN(o.lw||1)+' w ';
  p+=(o.dash?'['+o.dash.map(pdfN).join(' ')+'] 0 d ':'[] 0 d ');
  const r=Math.min(o.r||0,w/2,h/2);
  if(r>0.1){const k=r*0.5523;
   p+=`${X(x+r)} ${Y(y)} m ${X(x+w-r)} ${Y(y)} l ${X(x+w-r+k)} ${Y(y)} ${X(x+w)} ${Y(y+r-k)} ${X(x+w)} ${Y(y+r)} c ${X(x+w)} ${Y(y+h-r)} l ${X(x+w)} ${Y(y+h-r+k)} ${X(x+w-r+k)} ${Y(y+h)} ${X(x+w-r)} ${Y(y+h)} c ${X(x+r)} ${Y(y+h)} l ${X(x+r-k)} ${Y(y+h)} ${X(x)} ${Y(y+h-r+k)} ${X(x)} ${Y(y+h-r)} c ${X(x)} ${Y(y+r)} l ${X(x)} ${Y(y+r-k)} ${X(x+r-k)} ${Y(y)} ${X(x+r)} ${Y(y)} c h `}
  else p+=`${X(x)} ${Y(y+h)} ${X(w)} ${X(h)} re `;
  p+=f&&s?'B':f?'f':'S';this._(p)}
 line(x1,y1,x2,y2,o){o=o||{};const s=pdfCol(o.stroke||'#000');if(this.dry||!s)return;this._(`${s} RG ${pdfN(o.lw||1)} w [] 0 d ${pdfN(x1)} ${pdfN(this.h-y1)} m ${pdfN(x2)} ${pdfN(this.h-y2)} l S`)}
 text(str,x,y,o){o=o||{};const size=o.size||9,bold=!!o.bold;const w=pdfW(str,size,bold);
  if(o.anchor==='middle')x-=w/2;else if(o.anchor==='end')x-=w;
  if(this.dry)return w;const c=pdfCol(o.color||'#000');
  this._(`BT ${c} rg /F${bold?2:1} ${pdfN(size)} Tf ${pdfN(x)} ${pdfN(this.h-y)} Td (${pdfEsc(str)}) Tj ET`);return w}
 para(str,x,y,w,o){o=o||{};const size=o.size||8,lh=size*(o.lh||1.4);const words=String(str).split(/\s+/);const lines=[];let cur='';
  for(const wd of words){const t=cur?cur+' '+wd:wd;if(cur&&pdfW(t,size,o.bold)>w){lines.push(cur);cur=wd}else cur=t}
  if(cur)lines.push(cur);lines.forEach((l,i)=>this.text(l,x,y+size+i*lh-size*0.15,o));return lines.length*lh}
 legend(items,x,y,w){let cx=x,cy=y;const size=7.2;
  for(const [c,l] of items){const iw=11+pdfW(l,size)+10;if(cx>x&&cx+iw>x+w){cx=x;cy+=11}
   this.rect(cx,cy+1,7,7,{fill:c,r:1.5});this.text(l,cx+11,cy+7.4,{size,color:'#6B7A8C'});cx+=iw}
  return cy-y+12}
 svg(str,x,y,w,maxH,maxSc){
  const doc=new DOMParser().parseFromString(str.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '),'image/svg+xml');const root=doc.documentElement;
  if(!root||root.nodeName!=='svg')return 0;
  const vb=(root.getAttribute('viewBox')||'0 0 100 100').split(/\s+/).map(Number);let sc=w/vb[2];if(maxSc&&sc>maxSc)sc=maxSc;if(maxH&&vb[3]*sc>maxH)sc=maxH/vb[3];
  const H=vb[3]*sc;if(this.dry)return H;
  const P=v=>x+v*sc,Q=v=>y+v*sc,num=(e,a,d)=>{const v=parseFloat(e.getAttribute(a));return isNaN(v)?(d||0):v};
  const dash=e=>{const d=e.getAttribute('stroke-dasharray');return d?d.split(/[\s,]+/).map(Number).map(v=>v*sc):null};
  const walk=e=>{for(const n of e.children){const t=n.nodeName;
   if(t==='g'){walk(n);continue}
   if(t==='rect'){this.rect(P(num(n,'x')),Q(num(n,'y')),num(n,'width')*sc,num(n,'height')*sc,{fill:n.getAttribute('fill'),stroke:n.getAttribute('stroke'),lw:num(n,'stroke-width',1)*sc,r:num(n,'rx')*sc,dash:dash(n)})}
   else if(t==='line'){this.line(P(num(n,'x1')),Q(num(n,'y1')),P(num(n,'x2')),Q(num(n,'y2')),{stroke:n.getAttribute('stroke'),lw:num(n,'stroke-width',1)*sc})}
   else if(t==='path'){const cmds=[];for(const m of (n.getAttribute('d')||'').matchAll(/([MCL])([^MCL]*)/g)){const nums=(m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/gi)||[]).map(Number).map((v,i)=>i%2?Q(v)-y+y:P(v));
     const pts=[];for(let i=0;i<nums.length;i+=2)pts.push(nums[i],nums[i+1]);
     // simpan sebagai koordinat atas-kiri; path() membalik sumbu Y
     cmds.push([m[1].toLowerCase()==='m'?'m':m[1]==='C'?'c':'l',...pts])}
     // pindahkan operator ke akhir (format PDF: operand dulu)
     const fixed=cmds.map(c=>{const op=c[0];return [c.slice(1).map(String),op]});
     this._pathOps(fixed,{fill:n.getAttribute('fill'),stroke:n.getAttribute('stroke'),lw:num(n,'stroke-width',1)*sc,dash:dash(n)})}
   else if(t==='text'){const fs=num(n,'font-size',10)*sc,b=(parseInt(n.getAttribute('font-weight'))||400)>=600;
     this.text([...n.childNodes].filter(c=>c.nodeType===3).map(c=>c.nodeValue).join(''),P(num(n,'x')),Q(num(n,'y')),{size:fs,bold:b,color:n.getAttribute('fill')||'#000',anchor:n.getAttribute('text-anchor')==='middle'?'middle':n.getAttribute('text-anchor')==='end'?'end':'start'})}
  }};
  walk(root);return H}
 _pathOps(cmds,o){const f=pdfCol(o.fill),s=pdfCol(o.stroke);if(this.dry||(!f&&!s))return;let p='';
  if(f)p+=f+' rg ';if(s)p+=s+' RG '+pdfN(o.lw||1)+' w ';p+=(o.dash?'['+o.dash.map(pdfN).join(' ')+'] 0 d ':'[] 0 d ');
  for(const [nums,op] of cmds){const v=nums.map(Number);p+=v.map((q,i)=>pdfN(i%2?this.h-q:q)).join(' ')+' '+op+' '}
  this._(p+(f&&s?'B':f?'f':'S'))}
 sq(cx,cy,sz,ang,fill){const f=pdfCol(fill);if(this.dry||!f)return;const c=Math.cos(ang),n=Math.sin(ang); // persegi diputar di titik tengahnya (dipakai pola cover)
  this._(`q ${f} rg ${pdfN(c)} ${pdfN(-n)} ${pdfN(n)} ${pdfN(c)} ${pdfN(cx)} ${pdfN(this.h-cy)} cm ${pdfN(-sz/2)} ${pdfN(-sz/2)} ${pdfN(sz)} ${pdfN(sz)} re f Q`)}
 build(title){
  const objs=[];const np=this.pages.length;
  objs[1]='<< /Type /Catalog /Pages 2 0 R >>';
  objs[2]='<< /Type /Pages /Kids ['+this.pages.map((_,i)=>(5+i*2)+' 0 R').join(' ')+'] /Count '+np+' >>';
  objs[3]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objs[4]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  this.pages.forEach((ops,i)=>{const body=ops.join('\n');
   objs[5+i*2]=`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfN(this.w)} ${pdfN(this.h)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6+i*2} 0 R >>`;
   objs[6+i*2]=`<< /Length ${body.length} >>\nstream\n${body}\nendstream`});
  const info=5+np*2;objs[info]=`<< /Title (${pdfEsc(title)}) /Producer (Ticket Ops) >>`;
  let out='%PDF-1.4\n%âãÏÓ\n';const off=[];
  for(let i=1;i<=info;i++){off[i]=out.length;out+=`${i} 0 obj\n${objs[i]}\nendobj\n`}
  const xr=out.length;out+=`xref\n0 ${info+1}\n0000000000 65535 f \n`;
  for(let i=1;i<=info;i++)out+=String(off[i]).padStart(10,'0')+' 00000 n \n';
  out+=`trailer\n<< /Size ${info+1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xr}\n%%EOF`;
  const u=new Uint8Array(out.length);for(let i=0;i<out.length;i++)u[i]=out.charCodeAt(i)&255;return u}
}

function rpPdfBuild(){
 // A4 lanskap: cover, ringkasan (kartu angka), lalu satu halaman per bagian yang dicentang di Report
 const PW=841.89,PH=595.28,M=34,CW=PW-2*M,INK='#03045E',TX='#1B2A41',GR='#6B7A8C',LN='#D5DDE5',BOT=PH-M-8;
 const P=new PdfDoc(PW,PH);
 const D=rpData(),N=rpNotes(D),u=D.unit,W=D.W,asof=impAsOf()||'belum ada impor',made=dshow(today(),1);
 const per=W.all?'Semua periode':W.label,secs=RPSEC.filter(x=>rpOn(x[0]));
 const t1=D.ty.filter(x=>x.n>0).map(x=>({label:x.name+' ('+x.n+')',a:x.r1,b:x.a1}));
 const t2=D.ty.filter(x=>x.n>0).map(x=>({label:x.name+' ('+x.n+')',a:x.r2,b:x.a2}));
 const miss=D.ty.filter(x=>x.n===0).map(x=>x.name);
 const rateSer=[{name:String(W.all?'Semua':W.yr),c:'#0077B6',v:D.rc}].concat(D.rp?[{name:String(W.yr-1),c:'#8794A3',v:D.rp}]:[]);
 const vb=str=>{const m=/viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(str);return m?[+m[1],+m[2]]:[640,230]};

 /* ----- cover ----- */
 P.addPage();P.dry=false;
 {let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646};
  const pal=['#03045E','#0077B6','#0077B6','#00B4D8','#90E0EF','#90E0EF','#CAF0F8','#BFD9EA','#BFD9EA','#D5DDE5','#D5DDE5','#8794A3',ST.od.c];
  const cx=-30,cy=PH/2;
  for(let R=60;R<=372;R+=26){const sz=5+(R-60)/312*19,step=sz*1.75,a0=-1.42,a1=1.42,n=Math.floor((a1-a0)*R/step);
   for(let k=0;k<=n;k++){if(rnd()<0.34)continue;const a=a0+(a1-a0)*k/Math.max(1,n)+(rnd()-0.5)*0.03,x=cx+R*Math.cos(a),y=cy+R*Math.sin(a);
    if(x>395||y<-20||y>PH+20)continue;P.sq(x,y,sz*(0.82+rnd()*0.3),a+(rnd()-0.5)*0.25,pal[Math.floor(rnd()*pal.length)])}}}
 const X0=455;
 P.text('TICKET OPS',X0,M+14,{size:10,bold:1,color:INK});P.text('Realisasi pekerjaan',PW-M,M+14,{size:10,color:GR,anchor:'end'});
 let cy0=178;
 const big=W.all?'SEMUA PERIODE':String(W.yr);P.text(big,X0,cy0,{size:W.all?30:46,bold:1,color:'#8FA9C4'});cy0+=50;
 P.text('ISSUES',X0,cy0,{size:46,color:'#3A4A5E'});cy0+=48;
 P.text('REPORT',X0,cy0,{size:46,bold:1,color:INK});cy0+=18;
 P.line(X0,cy0,X0+170,cy0,{stroke:'#00B4D8',lw:1.6});cy0+=26;
 for(const [l,v] of [['PERIODE',per],['DATA PER',asof],['DIBUAT',made]]){P.text(l,X0,cy0,{size:7.5,color:GR});P.text(v,X0+70,cy0,{size:11,bold:1,color:TX});cy0+=19}
 cy0+=14;P.text('ISI LAPORAN',X0,cy0,{size:7.5,color:GR});cy0+=6;
 const toc=['Ringkasan'].concat(secs.map(x=>x[1].replace(' sampai ','–')));const half=Math.ceil(toc.length/2);
 toc.forEach((t,i)=>{const col=toc.length>4&&i>=half?1:0,r=col?i-half:i;P.text((i+1)+'. '+rpTr(t,34),X0+col*175,cy0+12+r*13,{size:8,color:TX})});
 P.text('Ticket Ops  ·  Issues Report  ·  '+per,X0,PH-M,{size:8,bold:1,color:INK});

 /* ----- halaman isi ----- */
 let y=0;
 const page=(title,grp,cont)=>{P.addPage();P.dry=false;
  P.text('Issues Report',M,M+4,{size:8,bold:1,color:INK});P.text('  ·  '+per,M+pdfW('Issues Report',8,1),M+4,{size:8,color:GR});
  P.text('Data per '+asof,PW-M,M+4,{size:8,color:GR,anchor:'end'});P.line(M,M+11,PW-M,M+11,{stroke:LN,lw:0.7});
  y=M+30;if(grp){P.text(grp.toUpperCase(),M,y,{size:7.5,color:GR});y+=19}
  P.text(title+(cont?' (lanjutan)':''),M,y,{size:17,bold:1,color:INK});y+=14};
 const NS={size:9.2,color:GR,lh:1.45};
 const noteH=t=>{if(!t)return 0;P.dry=true;const h=P.para(t,M,0,CW,NS);P.dry=false;return h+8};
 const legend=it=>{if(it){y+=4;y+=P.legend(it,M,y,CW)+4}};
 const chartPage=(title,grp,leg,svgStr,note,o)=>{o=o||{};page(title,grp,o.cont);legend(leg);y+=6;
  const nh=noteH(note);
  if(svgStr){const [vw,vh]=vb(svgStr);const avail=BOT-y-nh;const sc=o.sc||Math.min(CW/vw,avail/vh);const w=vw*sc;
   y+=P.svg(svgStr,M+(CW-w)/2,y,w,avail,sc)+10}
  else if(o.empty){P.text(o.empty,M,y+12,{size:10,color:GR});y+=26}
  if(note)P.para(note,M,y,CW,NS)};

 // ringkasan: kartu angka selalu ada
 page('Ringkasan',null);y+=10;
 const tiles=rpTileList(D,u),gap=12,tw=(CW-3*gap)/4,th=104;
 tiles.forEach((t,i)=>{const x=M+(i%4)*(tw+gap),yy=y+Math.floor(i/4)*(th+gap),c=t[3]||INK;
  P.rect(x,yy,tw,th,{fill:'#F7FAFD',stroke:LN,lw:0.8,r:10});P.rect(x,yy+14,3,28,{fill:c,r:1.5});
  P.text(t[0],x+16,yy+24,{size:10.5,color:GR});
  const v=String(t[1]);let fs=34;while(fs>14&&pdfW(v,fs,1)>tw-32)fs-=1;P.text(v,x+16,yy+68,{size:fs,bold:1,color:c});
  if(t[2])P.text(t[2],x+16,yy+88,{size:8.5,color:GR})});
 y+=2*th+gap+22;
 y+=P.para(N.tot,M,y,CW,{size:10.5,color:TX,lh:1.5})+10;
 P.para('Realisasi pekerjaan dari tiket pada periode yang dipilih, termasuk yang batal/ditolak. Tiket yang dihapus tidak dihitung. Ini bukan penilaian IKU. '+(W.all?'Rentang: seluruh tiket.':'Periode: '+W.label+' (tiket yang direkam pada periode ini).'),M,y,CW,NS);

 RPDESK=1;try{
  for(const [k,title,grp] of secs){
   if(k==='mon')chartPage(title,grp,RPLEG.mon,rpVGroup(D.mons,rpMonSer(D).map(x=>Object.assign({},x,{k:''}))),N.mon);
   else if(k==='rate')chartPage(title,grp,rateSer.map(x=>[x.c,x.name]),rpLine(D.mons,rateSer,!D.rp&&D.mons.length<=12),N.rate);
   else if(k==='don')chartPage(title,grp,null,rpDonut(rpDonParts(D),D.tot.n),N.don);
   else if(k==='bp'){ // semua BP, dipecah per halaman dengan skala yang sama
    const rows=D.bp.map(g=>({label:g.k,v:[g.c.cot,g.c.cl,g.c.act,g.c.od,g.c.np],tot:g.n})),mx=Math.max(1,...rows.map(r=>r.tot)),PER=16;
    const note=(N.bp||'')+(rows.length>PER?' Menampilkan semua '+rows.length+' BP.':'');
    if(!rows.length){chartPage(title,grp,null,'',note,{empty:'Belum ada tiket.'});continue}
    const chunks=[];for(let i=0;i<rows.length;i+=PER)chunks.push(rows.slice(i,i+PER));
    P.dry=true;const avail=BOT-(M+30+19+14+4+12+4+6)-noteH(note);const sc=Math.min(CW/640,avail/(PER*26+4));
    chunks.forEach((c,i)=>chartPage(title,grp,RPLEG.bp,rpHStack(c,RPSEG,mx),i===chunks.length-1?note:'',{cont:i>0,sc}))}
   else if(k==='t1')chartPage(title,grp,RPLEG.t1,t1.length?rpHPair(t1,'Rencana','Nyata'):'',N.t1,{empty:'Belum ada tiket selesai.'});
   else if(k==='t2')chartPage(title,grp,RPLEG.t2,t2.length?rpHPair(t2,'Rencana','Nyata'):'',N.t2+(miss.length?' Belum ada tiket selesai untuk: '+miss.join(', ')+'.':''),{empty:'Belum ada tiket selesai.'});
   else if(k==='pbp'||k==='ppic'){
    const rows=k==='pbp'?D.bp:D.pic,fn=k==='pbp'?(r=>r.k):(r=>nm(r.k));
    const note=k==='pbp'?'On-Time Rate dihitung dari tiket Completed (tanggal selesai tidak melewati end date). Batal ditampilkan sebagai jumlah dan persentase dari total tiket kelompok itu.':N.pic;
    const cols=[0.28,0.1,0.11,0.21,0.16,0.14].map(v=>v*CW),xs=[];{let a=M;for(const c of cols){xs.push(a);a+=c}}
    const hd=['Nama','Total','Completed','On-Time Rate','Average Delay','Not Proceeded'],RH=19,nh=noteH(note);
    let i=0,first=true;
    do{page(title,grp,!first);y+=8;
     const room=Math.max(1,Math.floor((BOT-y-22-nh)/RH)),end=Math.min(rows.length,i+room);
     if(rows.length)P.text('Baris '+(i+1)+'–'+end+' dari '+rows.length,PW-M,y-22,{size:8.5,color:GR,anchor:'end'});
     P.rect(M,y,CW,22,{fill:'#F2F6FA',r:5});hd.forEach((h,j)=>P.text(h,xs[j]+8,y+14.5,{size:8.8,bold:1,color:GR}));y+=22;
     for(;i<end;i++){const r=rows[i],c=rpCells(r,fn),ty=y+12.8;
      let nmT=c.name;if(pdfW(nmT,9.5)>cols[0]-14){while(nmT.length>1&&pdfW(nmT+'…',9.5)>cols[0]-14)nmT=nmT.slice(0,-1);nmT+='…'}
      P.text(nmT,xs[0]+8,ty,{size:9.5,color:TX});P.text(String(c.n),xs[1]+8,ty,{size:9.5,bold:1,color:TX});P.text(String(c.done),xs[2]+8,ty,{size:9.5,color:TX});
      if(c.ont!=null){P.rect(xs[3]+8,ty-6,46,5,{fill:'#E3EAF1',r:2.5});if(c.ont>0)P.rect(xs[3]+8,ty-6,Math.max(5,46*c.ont),5,{fill:'#0077B6',r:2.5});P.text(c.ontTxt,xs[3]+62,ty,{size:9.5,color:TX})}else P.text('–',xs[3]+8,ty,{size:9.5,color:TX});
      P.text(c.late,xs[4]+8,ty,{size:9.5,color:TX});P.text(String(c.cx),xs[5]+8,ty,{size:9.5,color:TX});
      y+=RH;P.line(M,y,M+CW,y,{stroke:'#E3EAF1',lw:0.6})}
     if(!rows.length){P.text('Belum ada data.',M+8,y+14,{size:9.5,color:GR});y+=RH}
     first=false}while(i<rows.length);
    y+=10;P.para(note,M,y,CW,NS)}
  }}finally{RPDESK=0;P.dry=false}
 // nomor halaman (cover tanpa nomor)
 P.pages.forEach((ops,i)=>{if(i)ops.push(`BT ${pdfCol(GR)} rg /F1 7.5 Tf ${pdfN(PW-M-58)} ${pdfN(18)} Td (Halaman ${i+1} dari ${P.pages.length}) Tj ET`)});
 return P.build('Issues Report '+per);
}
ACT.reppdf=()=>{
 try{
  const u8=rpPdfBuild();const blob=new Blob([u8],{type:'application/pdf'});const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='Issues-Report-'+today()+'.pdf';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),4000);toast('PDF diunduh.');
 }catch(e){console.error(e);toast('Gagal membuat PDF.','err')}
};
