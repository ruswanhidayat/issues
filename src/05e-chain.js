/* ============ Rantai tiket: modal diagram induk, anak, dan tiket terkait (desktop) ============ */
const FLOW='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="9" width="6" height="6" rx="1.5"/><rect x="15" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/><path d="M9 12h3V6h3M12 12v6h3"/></svg>';
const CHLEG=[['#8FA3B5','Induk ke anak (garis)'],['#E08A00','Tiket terkait (garis putus-putus)'],...STK.filter(k=>k!=='cu').map(k=>[ST[k].c,ST[k].n])];
function rpSize(id,g){g=g||0;if(g>8)return 1;let n=1;for(const k of kids(id))n+=rpSize(k.id,g+1);return n}
function rpDefault(){
 if(S.rep.sel&&byId(S.rep.sel))return S.rep.sel;
 let best='',bn=0;for(const t of DB.tickets)if(!t.parent){const k=kids(t.id).length;if(!k)continue;const n=rpSize(t.id);if(n>bn){bn=n;best=t.id}}
 return best;
}
function rpChain(id){
 const t0=byId(id);if(!t0)return null;
 let root=t0,g=0;while(root.parent&&byId(root.parent)&&g++<10)root=byId(root.parent);
 const nodes=[],edges=[],seen=new Set();let row=0,hidden=0;const MAXN=40;
 const walk=(t,d)=>{
  seen.add(t.id);const n={t,d,y:0};nodes.push(n);
  const ks=kids(t.id).slice().sort((a,b)=>a.start<b.start?-1:a.start>b.start?1:a.id<b.id?-1:1);const ys=[];
  for(const k of ks){if(seen.has(k.id))continue;if(nodes.length>=MAXN){hidden+=1+descOf(k.id).length;continue}edges.push({a:t.id,b:k.id,r:false});ys.push(walk(k,d+1))}
  n.y=ys.length?(ys[0]+ys[ys.length-1])/2:row++;return n.y;
 };
 walk(root,0);
 const inTree=new Map(nodes.map(n=>[n.t.id,n]));const maxD=Math.max(...nodes.map(n=>n.d));
 const ext=[];const ekey=new Set();
 const addE=(a,b)=>{const k=a+'>'+b;if(ekey.has(k))return;ekey.add(k);edges.push({a,b,r:true})};
 const addExt=o=>{if(inTree.has(o.id))return true;if(ext.some(e=>e.t.id===o.id))return true;if(ext.length>=8)return false;ext.push({t:o,d:maxD+1,y:0});return true};
 for(const n of nodes){const r=n.t.related&&byId(n.t.related);if(r&&addExt(r))addE(n.t.id,r.id)}
 for(const o of DB.tickets){if(o.related&&inTree.has(o.related)&&!inTree.has(o.id)&&addExt(o))addE(o.related,o.id)}
 ext.forEach((e,i)=>e.y=i);
 return {root,nodes:nodes.concat(ext),edges,hidden,rows:Math.max(row,ext.length),cols:maxD+1+(ext.length?1:0),ext:ext.length};
}
const CHW=212,CHGX=44;
function rpChainSvg(c,sel){
 const W=CHW,H=84,GX=CHGX,GY=16;const pos=n=>({x:n.d*(W+GX),y:n.y*(H+GY)});
 const byid=new Map(c.nodes.map(n=>[n.t.id,n]));const VW=c.cols*(W+GX)-GX,VH=Math.max(1,c.rows)*(H+GY)-GY;
 let e='',k='';
 for(const ed of c.edges){const a=byid.get(ed.a),b=byid.get(ed.b);if(!a||!b)continue;
  let A=a,B=b;if(ed.r&&A.d>B.d){A=b;B=a}
  const pa=pos(A),pb=pos(B);let d,mx,my;
  if(A.d===B.d){const x=pa.x+W,y1=pa.y+H/2,y2=pb.y+H/2;d=`M${x} ${y1} C${x+46} ${y1},${x+46} ${y2},${x} ${y2}`;mx=x+35;my=(y1+y2)/2}
  else{const x1=pa.x+W,y1=pa.y+H/2,x2=pb.x,y2=pb.y+H/2;d=`M${x1} ${y1} C${x1+30} ${y1},${x2-30} ${y2},${x2} ${y2}`;mx=x2-GX/2;my=y2}
  e+=ed.r?`<path d="${d}" fill="none" stroke="#E08A00" stroke-width="1.6" stroke-dasharray="5 4"/><rect x="${mx-21}" y="${my-8}" width="42" height="15" rx="7" fill="#FFF3DC"/><text x="${mx}" y="${my+3}" font-size="9.5" font-weight="600" text-anchor="middle" fill="#9A5B00">terkait</text>`:`<path d="${d}" fill="none" stroke="#8FA3B5" stroke-width="1.6"/>`;
 }
 for(const n of c.nodes){const t=n.t,p=pos(n),s=status(t),cl=RPST[s.k],isS=t.id===sel,x=p.x,y=p.y;
  const dt=dshow(t.start)+' – '+dshow(t.end,t.start.slice(0,4)!==t.end.slice(0,4));
  k+=`<a href="${esc(location.href.split('#')[0]+'#tiket/'+encodeURIComponent(t.id))}" target="_blank" rel="noopener" style="cursor:pointer"><title>${esc(t.id+' · '+t.title)}</title><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="12" fill="#fff" stroke="${isS?'#03045E':'#C9D6E2'}" stroke-width="${isS?2.2:1}"${s.k==='np'?' stroke-dasharray="4 3"':''}/><rect x="${x+1}" y="${y+12}" width="4" height="${H-24}" rx="2" fill="${cl[1]}"/><text x="${x+15}" y="${y+21}" font-size="12.5" font-weight="700" fill="#03045E">${esc(t.id)}</text>${isExt(t)?`<rect x="${(x+15+t.id.length*7.7+4).toFixed(1)}" y="${y+10}" width="17" height="11" rx="5.5" fill="#C2255C"/><text x="${(x+15+t.id.length*7.7+12.5).toFixed(1)}" y="${y+18.6}" font-size="8" font-weight="700" text-anchor="middle" fill="#fff">ex</text>`:''}<text x="${x+W-11}" y="${y+21}" font-size="10.5" font-weight="600" text-anchor="end" fill="${cl[1]}">${cl[0]}</text><text x="${x+15}" y="${y+39}" font-size="11.5" fill="#1B2A41">${esc(rpTr(t.title,30))}</text><text x="${x+15}" y="${y+56}" font-size="10.5" fill="#6B7A8C">${esc(rpTr(t.type+' · '+nm(t.pic),34))}</text><text x="${x+15}" y="${y+73}" font-size="10.5" fill="#6B7A8C">${esc(dt)}</text></a>`}
 return `<svg viewBox="0 0 ${VW} ${VH}" style="width:${VW}px;max-width:100%;height:auto;display:block" font-family="inherit" role="img" aria-label="Diagram rantai tiket">${e}${k}</svg>`;
}

function chHas(t,rin){return !!(t.parent||t.related||kids(t.id).length||rin.has(t.id))}
function chClose(){const e=document.querySelector('.chm');if(e)e.remove();document.removeEventListener('keydown',chKey)}
function chKey(e){if(e.key==='Escape')chClose()}
ACT.chain=a=>{
 if(innerWidth<=1320)return;chClose();
 const c=rpChain(a.dataset.id);if(!c)return;
 const bd=document.createElement('div');bd.className='chm';
 const note=`Rantai dari ${c.root.id}: ${c.nodes.length-c.ext} tiket dalam ${c.cols-(c.ext?1:0)} level${c.ext?`, ditambah ${c.ext} tiket terkait di luar rantai`:''}.${c.hidden?` ${c.hidden} tiket lain tidak ditampilkan (batas 40 kartu).`:''} Klik kartu untuk membuka tiketnya di tab baru.`;
 bd.innerHTML=`<div class="chb" data-chx></div><div class="chc" style="--cw:${c.cols*(CHW+CHGX)-CHGX+56}px" role="dialog" aria-modal="true" aria-label="Rantai tiket ${esc(a.dataset.id)}"><div class="chh"><h2>Rantai tiket <span>${esc(a.dataset.id)}</span></h2><button class="ib2 pb" data-chx aria-label="Tutup" title="Tutup (Esc)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${rpLeg(CHLEG)}<div class="chs">${rpChainSvg(c,a.dataset.id)}</div><p class="rn" style="margin:8px 0 0">${esc(note)}</p></div>`;
 bd.addEventListener('click',e=>{if(e.target.closest('[data-chx]'))chClose()});
 document.body.appendChild(bd);document.addEventListener('keydown',chKey);
 const x=bd.querySelector('button[data-chx]');if(x)x.focus();
};
