/* ============ tur singkat saat pertama kali masuk ============
   Menyorot kartu Dashboard lalu menu (desktop: menu di header, HP: lembar menu yang sama dengan tombol menu).
   Tidak berpindah halaman, jadi isian yang sedang dibuka aman. "Pertama kali" dihitung per browser dan per peran:
   TOURKEY menyimpan peran terakhir yang selesai atau dilewati. Tur admin sudah mencakup tur user. */
const TOURKEY='tops_tour';
let TOUR=null;
const tourAdm=()=>!Remote.on||Remote.role==='admin';
function tourSteps(){
 const pc=innerWidth>1320,none=!DB.tickets.length,L=[
  {cards:1,m:['ringkasan'],h:'Welcome to Ticket Ops',p:'The Dashboard sums up open work: what is late, due, or in progress. Select a number to see its tickets.'},
  {m:['tiket'],h:'Find a ticket',p:'Issues lists every ticket. Search or filter, then select a ticket to see its details.'},
  {m:['cek'],h:'See who is busy',p:'Workload shows how full each person is, day by day. It can also suggest who should take new work.'},
  {m:['report','capaian'],h:'Check the results',p:'Report shows planned and completed work, with a PDF to download. Performance shows IKU scores by quarter.'}];
 if(!tourAdm())return L;
 if(none)L.splice(1,0,{m:['impor','master'],h:'Add your data first',p:pc?'Import your tickets from a CSV file. New people and business processes are added for you, and you can adjust them in Settings.':'Add people and business processes in Settings, then add tickets in Issues. To import a CSV file, use a computer.'});
 else L.push({m:['impor','master','penandaan'],h:'Keep it up to date',p:(pc?'Import brings in tickets from a CSV file. ':'')+'Settings holds people, ticket types, and rules. Assignment is where you mark tickets for IKU.'});
 return L}
function tourStart(){
 if(TOUR||(Remote.on&&!Remote.authed))return;ddClose();hpHide();
 const el=document.createElement('div');el.className='tour';
 el.innerHTML='<svg aria-hidden="true"><path fill-rule="evenodd"/></svg><div class="tourc" role="dialog" aria-modal="true" aria-labelledby="tour_h" aria-describedby="tour_p"></div>';
 el.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
 document.body.appendChild(el);TOUR={el,i:0,back:document.activeElement};tourShow()}
function tourShow(){
 const L=tourSteps(),n=L.length,i=TOUR.i=Math.min(TOUR.i,n-1),s=L[i],c=$('.tourc',TOUR.el);
 c.innerHTML=`<div class="tourt"><span>${i+1} of ${n}</span>${i<n-1?'<button type="button" class="lnk" data-a="tourend">Skip tour</button>':''}</div><h2 id="tour_h">${s.h}</h2><p id="tour_p">${s.p}</p><div class="tourb">${i?'<button type="button" class="btn" data-a="tourgo" data-d="-1">Back</button>':''}<button type="button" class="btn pri" data-a="${i<n-1?'tourgo':'tourend'}" data-d="1">${i<n-1?'Next':'Done'}</button></div>`;
 if(s.cards)window.scrollTo(0,0);
 tourPlace();$('.pri',c).focus({preventScroll:true})}
/* dipanggil juga setelah render dan saat ukuran layar berubah, karena elemen yang disorot bisa diganti */
function tourPlace(){
 if(!TOUR)return;const s=tourSteps()[TOUR.i];if(!s){tourShow();return}
 let els=s.cards?[...document.querySelectorAll('#app .dsh .cd')]:[];
 if(els.length)ddClose();
 else{const pc=innerWidth>1320;
  if(pc)ddClose();else if(!$('.msheet .mpn>a'))ACT.mmenu($('.mfab'));
  els=s.m.map(k=>$((pc?'.nv':'.msheet .mpn')+'>a[data-p="'+k+'"]')).filter(Boolean);
  if(!pc&&els.length)els[els.length-1].scrollIntoView({block:'nearest'})}
 const W=innerWidth,H=innerHeight,M=12,R=els.map(e=>{const r=e.getBoundingClientRect(),p=s.cards?4:3,px=e.closest('.mpn')?12:p;return {x:r.left-px,y:r.top-p,w:r.width+2*px,h:r.height+2*p,q:Math.min(r.height/2+p,20)}});
 $('path',TOUR.el).setAttribute('d',`M0 0H${W}V${H}H0Z`+R.map(({x,y,w,h,q})=>`M${x+q} ${y}h${w-2*q}a${q} ${q} 0 0 1 ${q} ${q}v${h-2*q}a${q} ${q} 0 0 1 ${-q} ${q}h${2*q-w}a${q} ${q} 0 0 1 ${-q} ${-q}v${2*q-h}a${q} ${q} 0 0 1 ${q} ${-q}z`).join(''));
 const c=$('.tourc',TOUR.el),w=c.offsetWidth,h=c.offsetHeight;
 if(!R.length){c.style.left=(W-w)/2+'px';c.style.top=(H-h)/2+'px';return}
 const x0=Math.min(...R.map(r=>r.x)),x1=Math.max(...R.map(r=>r.x+r.w)),top=Math.min(...R.map(r=>r.y)),bot=Math.max(...R.map(r=>r.y+r.h));
 const y=bot+M+h<=H-M?bot+M:top-M-h>=M?top-M-h:H-M-h;
 c.style.left=Math.max(M,Math.min((x0+x1-w)/2,W-w-M))+'px';c.style.top=Math.max(M,y)+'px'}
/* done: selesai atau dilewati, jadi tidak muncul lagi sendiri. Tanpa done (sesi berakhir) tur muncul lagi di login berikutnya */
function tourEnd(done){
 if(!TOUR)return;const {el,back}=TOUR;TOUR=null;el.remove();ddClose();if(!done)return;
 try{localStorage.setItem(TOURKEY,tourAdm()?'admin':'user')}catch(e){}
 const b=back&&back.isConnected&&back!==document.body?back:$(innerWidth>1320?'.tourq':'.mfab');if(b)b.focus({preventScroll:true});
 toast(innerWidth>1320?'To see the tour again, select ? at the top.':'To see the tour again, open the menu.','',5000)}
function tourAuto(){
 if(Remote.on&&!Remote.authed)return;
 let v;try{v=localStorage.getItem(TOURKEY)||'';localStorage.setItem(TOURKEY,v)}catch(e){return} // tanpa penyimpanan, tur akan muncul terus
 if(v!=='admin'&&!(v==='user'&&!tourAdm()))tourStart()}
ACT.tour=()=>tourStart();
ACT.tourgo=a=>{if(!TOUR)return;TOUR.i=Math.max(0,TOUR.i+(+a.dataset.d));tourShow()};
ACT.tourend=()=>tourEnd(true);
/* di window supaya jalan sebelum pintasan keyboard lain di aplikasi */
window.addEventListener('keydown',e=>{
 if(!TOUR)return;e.stopPropagation();
 if(e.key==='Escape'){e.preventDefault();tourEnd(true)}
 else if(e.key==='Tab'){e.preventDefault();const b=[...TOUR.el.querySelectorAll('button')],i=b.indexOf(document.activeElement);b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus()}
},true);
window.addEventListener('resize',()=>{if(TOUR)requestAnimationFrame(tourPlace)});
window.addEventListener('scroll',()=>{if(TOUR)requestAnimationFrame(tourPlace)},{passive:true});

