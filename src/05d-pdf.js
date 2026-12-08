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
 const PW=841.89,PH=595.28,M=28,CW=PW-2*M,G=10,INK='#03045E',GR='#6B7A8C',LN='#D5DDE5';
 const P=new PdfDoc(PW,PH);P.addPage();let y=M;
 const D=rpData(),N=rpNotes(D),u=D.unit;
 const sel=rpDefault();const ch=sel?rpChain(sel):null;
 const bpRows=D.bp.slice(0,14).map(g=>({label:g.k,v:[g.c.done,g.c.run,g.c.late,g.c.cx],tot:g.n}));
 const t1=D.ty.filter(x=>x.n>0).map(x=>({label:x.name+' ('+x.n+')',a:x.r1,b:x.a1}));
 const t2=D.ty.filter(x=>x.n>0).map(x=>({label:x.name+' ('+x.n+')',a:x.r2,b:x.a2}));
 const miss=D.ty.filter(x=>x.n===0).map(x=>x.name);
 const svg={
  mon:rpVGroup(D.mons,[{name:'Tiket masuk',c:'#90E0EF',v:D.masuk},{name:'Selesai',c:'#0077B6',v:D.sel},{name:'Batal/Ditolak',c:'#B8C0CC',v:D.bat}]),
  bp:rpHStack(bpRows,RPSEG),t1:t1.length?rpHPair(t1,'Rencana','Nyata'):'',t2:t2.length?rpHPair(t2,'Rencana','Nyata'):''};
 const need=h=>{if(y+h>PH-M){P.addPage();y=M}};
 const card=(title,legend,svgStr,note,extra)=>(dry,x,yy,w,maxH)=>{
  P.dry=dry;const ix=x+12,iw=w-24;let cy=yy+12;
  P.text(title,ix,cy+9,{size:10.5,bold:1,color:INK});cy+=19;
  if(legend)cy+=P.legend(legend,ix,cy,iw)+2;
  if(extra)cy+=extra(ix,cy,iw);
  if(svgStr)cy+=P.svg(svgStr,ix,cy,iw,maxH)+6;
  if(note)cy+=P.para(note,ix,cy,iw,{size:7.4,color:GR});
  return cy+10-yy};
 const row=(blocks,maxH)=>{
  const w=(CW-G*(blocks.length-1))/blocks.length;
  const hs=blocks.map(b=>b(true,0,0,w,maxH));const h=Math.max(...hs);need(h);
  blocks.forEach((b,i)=>{const x=M+i*(w+G);P.dry=false;P.rect(x,y,w,h,{fill:'#FFFFFF',stroke:LN,lw:0.8,r:9});b(false,x,y,w,maxH)});
  y+=h+G};
 // header
 P.dry=false;
 P.text('Report realisasi pekerjaan',M,y+13,{size:15,bold:1,color:INK});P.text(dshow(today(),1),PW-M,y+13,{size:9,color:GR,anchor:'end'});y+=22;
 y+=P.para('Realisasi pekerjaan dari seluruh tiket, termasuk yang batal/ditolak. Tiket yang dihapus tidak dihitung. Ini bukan penilaian IKU.',M,y,CW,{size:7.6,color:GR})+6;
 // tiles
 const tiles=[['Total tiket',D.tot.n,'',INK],['Selesai',D.tot.done,'',RPST.done[1]],['Berjalan',D.tot.run,'',RPST.run[1]],['Terlambat',D.tot.late,'',RPST.late[1]],['Batal/Ditolak',D.tot.cx,u.n?pct(u.cxp):'',RPST.cx[1]],['Tepat waktu',u.ont==null?'–':pct(u.ont),'dari tiket selesai',INK],['Rata-rata terlambat',u.lateAvg==null?'–':num1(u.lateAvg)+' hr','pada tiket yang terlambat',INK]];
 const tw=(CW-6*6)/7;tiles.forEach((t,i)=>{const x=M+i*(tw+6);P.rect(x,y,tw,46,{fill:'#FFFFFF',stroke:LN,lw:0.8,r:8});P.text(t[0],x+9,y+13,{size:7.2,color:GR});P.text(String(t[1]),x+9,y+31,{size:15,bold:1,color:t[3]});if(t[2])P.text(t[2],x+9,y+41,{size:6.2,color:GR})});
 y+=52;
 y+=P.para(N.tot,M,y,CW,{size:7.6,color:GR})+6;
 // tabel performa
 const tbl=(rows,nameFn,lim)=>(ix,cy,iw)=>{
  const cols=[0.25,0.09,0.10,0.25,0.17,0.14].map(v=>v*iw);const xs=[];let a=ix;for(const c of cols){xs.push(a);a+=c}
  const hd=['Nama','Total','Selesai','Tepat waktu','Rata-rata terlambat','Batal'];
  hd.forEach((h,i)=>{if(i===4){P.text('Rata-rata',xs[i],cy+6,{size:6.6,color:GR});P.text('terlambat',xs[i],cy+13,{size:6.6,color:GR})}else P.text(h,xs[i],cy+13,{size:6.8,color:GR})});
  let ry=cy+17;P.line(ix,ry,ix+iw,ry,{stroke:'#E3EAF1',lw:0.6});
  for(const r of (lim?rows.slice(0,lim):rows)){const c=rpCells(r,nameFn);
   P.text(rpTr(c.name,22),xs[0],ry+10,{size:7.2,color:INK});P.text(String(c.n),xs[1],ry+10,{size:7.2,color:INK});P.text(String(c.done),xs[2],ry+10,{size:7.2,color:INK});
   if(c.ont!=null){P.rect(xs[3],ry+4.5,28,4,{fill:'#E3EAF1',r:2});P.rect(xs[3],ry+4.5,28*c.ont,4,{fill:'#0077B6',r:2});P.text(c.ontTxt,xs[3]+32,ry+10,{size:7.2,color:INK})}else P.text('–',xs[3],ry+10,{size:7.2,color:INK});
   P.text(c.late,xs[4],ry+10,{size:7.2,color:INK});P.text(c.cx,xs[5],ry+10,{size:7.2,color:INK});
   ry+=13.5;P.line(ix,ry,ix+iw,ry,{stroke:'#E3EAF1',lw:0.6})}
  return ry-cy+4};
 const NR=Math.min(10,Math.max(D.bp.length,D.pic.length));
 const tblH=17+NR*13.5+4;
 const spacer=(ix,cy,iw)=>0;
 // baris 1 dan 2
 row([card('Penyelesaian per bulan',RPLEG.mon,svg.mon,N.mon),card('Sebaran per business process',RPLEG.bp,svg.bp,(N.bp||'')+(D.bp.length>14?' Hanya 14 BP terbesar yang ditampilkan dari '+D.bp.length+'.':''))]);
 const tb=(rows,fn)=>{const f=tbl(rows,fn,10);return (ix,cy,iw)=>{const h=f(ix,cy,iw);return Math.max(h,tblH)}};
 row([card('Performa per business process',null,null,'Tepat waktu dihitung dari tiket selesai (tanggal selesai tidak melewati end date). Batal ditampilkan sebagai jumlah dan persentase dari total tiket kelompok itu.'+(D.bp.length>10?' Menampilkan 10 BP terbesar dari '+D.bp.length+'.':''),tb(D.bp,r=>r.k)),
      card('Performa per personil',null,null,N.pic+(D.pic.length>10?' Menampilkan 10 personil teratas dari '+D.pic.length+'.':''),tb(D.pic,r=>nm(r.k)))]);
 // waktu penyelesaian
 y=y;P.addPage();y=M;
 row([card('Waktu penyelesaian: mulai sampai selesai',RPLEG.t1,svg.t1,N.t1),card('Waktu penyelesaian: rekam sampai selesai',RPLEG.t2,svg.t2,N.t2+(miss.length?' Belum ada tiket selesai untuk: '+miss.join(', ')+'.':''))]);
 // rantai
 const cnote=ch?`Rantai dari ${ch.root.id}: ${ch.nodes.length-ch.ext} tiket dalam ${ch.cols-(ch.ext?1:0)} level${ch.ext?`, ditambah ${ch.ext} tiket terkait di luar rantai`:''}.${ch.hidden?` ${ch.hidden} tiket lain tidak ditampilkan (batas 40 kartu).`:''}`:'';
 const chain=(dry,x,yy,w,lim)=>{P.dry=dry;const ix=x+12,iw=w-24;let cy=yy+12;
  P.text('Rantai tiket',ix,cy+9,{size:10.5,bold:1,color:INK});cy+=19;
  cy+=P.para('Hubungan induk, anak, dan tiket terkait, lengkap dengan tanggal mulai dan end.',ix,cy,iw,{size:7.4,color:GR})+2;
  cy+=P.legend(RPLEG.ch,ix,cy,iw)+4;
  if(ch){const maxH=lim||(PH-M-cy-40);const s=rpChainSvg(ch,sel);cy+=P.svg(s,ix,cy,iw,maxH,1)+6;cy+=P.para(cnote,ix,cy,iw,{size:7.4,color:GR})}
  else cy+=P.para('Belum ada tiket yang punya induk atau anak.',ix,cy,iw,{size:8,color:GR});
  return cy+10-yy};
 P.dry=true;const hNat=chain(true,M,y,CW,1e9);if(y+hNat>PH-M){P.addPage();y=M}
 P.dry=true;const hh=chain(true,M,y,CW);P.dry=false;P.rect(M,y,CW,hh,{fill:'#FFFFFF',stroke:LN,lw:0.8,r:9});chain(false,M,y,CW);
 // nomor halaman
 P.pages.forEach((ops,i)=>{ops.push(`BT ${pdfCol(GR)} rg /F1 7 Tf ${pdfN(PW-M-40)} ${pdfN(14)} Td (Halaman ${i+1} dari ${P.pages.length}) Tj ET`)});
 return P.build('Report realisasi pekerjaan '+today());
}
ACT.reppdf=()=>{
 if(innerWidth<=1320)return;
 try{
  const u8=rpPdfBuild();const blob=new Blob([u8],{type:'application/pdf'});const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='Report-realisasi-'+today()+'.pdf';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),4000);toast('PDF diunduh.');
 }catch(e){console.error(e);toast('Gagal membuat PDF.','err')}
};
