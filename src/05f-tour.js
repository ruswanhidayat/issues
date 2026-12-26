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
/* ============ panduan per bagian (desktop saja, baru Settings) ============
   GUIDES[kunci] mengembalikan langkahnya. el: elemen yang disorot (beberapa = satu kotak gabungan, atau terpisah kalau sep), ed: panel edit yang dibuka selama langkah itu.
   Kuncinya 'master.' + tab Settings. Panduan hanya menampilkan, tidak mengubah data. */
const GKEY='tops_guides';
const gCard=t=>[...document.querySelectorAll('#app .mst .card:not(.edp)')].find(c=>(c.querySelector('h2')||{textContent:''}).textContent.startsWith(t));
const gIn=(c,q)=>c?[...c.querySelectorAll(q)]:[];
/* bagian panel edit atau kartu mulai dari judul h3 sampai judul atau garis berikutnya */
const gSec=(c,t)=>{const h=gIn(c,'h3').find(x=>x.textContent===t),out=[];for(let e=h;e&&(e===h||!/^(H3|HR|DETAILS)$/.test(e.tagName))&&!e.classList.contains('edf');e=e.nextElementSibling)out.push(e);return out};
const gPan=()=>$('#app .edp');
const GUIDES={
 'master.umum':()=>[
  {el:()=>[gCard('People')],h:'Your team',p:'Everyone who can hold a ticket is listed here. Import adds new people for you. To add one yourself, type a name, choose a level, and select Add.'},
  ...(DB.people.length?[
   {ed:{k:'p',i:0},sep:1,el:()=>gIn(gPan(),'[data-c=pcap],[data-c=plevel]').map(e=>e.closest('.f')),h:'Level and capacity',p:'Select a person to open this panel. Capacity is how many tickets a day count as 100% in Workload. Changing the level sets capacity back to that level\'s default.'},
   {ed:{k:'p',i:0},el:()=>gSec(gPan(),'External'),h:'People from another unit',p:'Tick this when someone belongs to another unit, then set the date it started. They leave Workload, and tickets completed before that date still count for you.'}]:[]),
  {el:()=>[gCard('Business processes')],h:'Business processes',p:'These are the areas your tickets belong to. Renaming one also updates its tickets. One that still has tickets cannot be deleted.'},
  {el:()=>[gCard('Names')],h:'Real names',p:'Names are kept in this browser, not in the shared data. To see them on another computer, download the names here and load the file there.'}],
 'master.tik':()=>{const i=Math.max(0,DB.types.findIndex(t=>t.parents.length));return [
  {el:()=>gIn(gCard('Ticket types'),'.lty tr').slice(0,6),h:'Ticket types',p:'Each row holds the rules for one type: its parent, whether it counts on the Dashboard, and how IKU scores it. Select a row to change them.'},
  ...(DB.types.length?[
   {ed:{k:'t',i},el:()=>gSec(gPan(),'Allowed parents').slice(0,5),h:'Parent rules',p:'A ticket of this type can only be placed under the types listed here. Tick Parent required if it must always have one.'},
   {ed:{k:'t',i},el:()=>gSec(gPan(),'PIC when importing'),h:'Who holds the ticket',p:'Import files can have several name columns. Write which one holds the PIC for this type, and which one to use if it is empty.'}]:[]),
  {el:()=>[gCard('Holidays')],h:'Holidays',p:'Add your days off for each year. They are skipped when the app counts how many days a ticket is late, and shown as Off in Workload.'},
  {el:()=>gIn(gCard('Monitoring'),'.chk,.chk+.hlp'),h:'Due Soon and imports',p:'Choose how many working days before the end date a ticket turns Due Soon. Allow incomplete tickets only if your files often miss dates or a PIC.'},
  {el:()=>gSec(gCard('Monitoring'),'Ticket links'),h:'Ticket links',p:'Paste the web address of a ticket and put {nomor_tiket} where its number goes. Ticket numbers then open the main app.'}]},
 'master.data':()=>[
  {el:()=>gIn(gCard('Backup'),'h2,h2~.bar').slice(0,2),h:'Back up your data',p:'Download backup saves everything except real names to one file.'+(Remote.on?' The server can also make a backup every day, listed under Daily backup.':' Your data is only in this browser, so do this regularly.')},
  {el:()=>gSec(gCard('Backup'),'Restore'),h:'Restore',p:'Restoring replaces everything you have now. It does not add to it, so download a fresh backup first.'},
  {el:()=>[gCard('Import log')],h:'Import log',p:'Every import is kept here. Select one to see how many tickets changed and which rows failed.'},
  ...(Remote.on?[{el:()=>[gCard('App version')],h:'App version',p:'See which version you have and check for a newer one. An orange dot on Settings means an update is ready.'}]:[]),
  {el:()=>[gCard('Delete data')],h:'Delete data',p:'Tick what you want to remove, then select the button twice to confirm. Reset everything clears the whole app. Neither can be undone.'},
  {el:()=>{const c=gCard('Test date');return gIn(c,'h2,h2~.bar').slice(0,2)},h:'Test date',p:'Makes the app act as if today is another date, to see how statuses would change. '+(Remote.on?'Everyone sees it, so clear it when you are done.':'Clear it when you are done.')}],
 'master.kpi':()=>{const y=S.master.year,f=S.master.fb,g=f&&(f.children||[]).find(c=>c.children&&c.children.some(x=>x.el)),e=g&&g.children.find(x=>x.el);return [
  {el:()=>gIn($('#ky').closest('.bar'),':scope>*'),h:'Choose the year first',p:'Everything on this tab belongs to the selected year. Add year copies the settings of the year before. A past year turns inactive by itself.'},
  {el:()=>[gCard('Automatic IKU year')],h:'Which tickets belong to the year',p:'A ticket gets this year when it is recorded between these dates and ends in this year. Fill tickets without a year does the same for tickets already in the app.'},
  {el:()=>gIn(gCard('Quarter targets'),'.sw,.rule'),h:'Which quarter a ticket counts in',p:'On uses the end date of the Work Package or Hotfix above it. Off uses the ticket\'s own end date. '+(qbyLocked()?'It is locked here and follows the main app.':'Changing it recalculates all results of the year.')},
  {el:()=>gIn(gCard('Quarter targets'),'.tgt'),h:'Quarter targets',p:'Enter the result to reach by the end of each quarter. The Dashboard and Performance compare your results with these numbers.'},
  {el:()=>[$('#app .fcol .grp .grp')||$('#app .fcol>.grp')],h:'How to read the formula',p:'Each block is a stage with its weight. A group is scored first, then counts with its own weight.'+(e?` Here ${EL_META[e.el].n} is ${e.w}% of a ${g.w}% group, so it is ${+(e.w*g.w/100).toFixed(1)}% of the score.`:'')},
  {el:()=>[gCard('Example result')],h:'Check before you save',p:'This example changes while you edit the formula. Real IKU '+y+' scores only change after you select Save formula.'}]}};
const gKey=()=>S.page==='master'&&tourAdm()?'master.'+S.master.tab:'';
function gSeen(){try{const a=JSON.parse(localStorage.getItem(GKEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return Object.keys(GUIDES)}}
function gMark(L){try{localStorage.setItem(GKEY,JSON.stringify([...new Set(gSeen().concat(L))]))}catch(e){}}
/* tombol di baris tab. Sebelum pernah dibuka atau ditutup, bentuknya tawaran */
function guideBtn(k){
 if(gSeen().includes(k))return '<button type="button" class="gdb dkonly" data-a="guide"><i aria-hidden="true">?</i>Guide</button>';
 return '<span class="gdo dkonly">New to this tab?<button type="button" class="gdb" data-a="guide">Show me around</button><button type="button" class="ib2" data-a="guideno" aria-label="No thanks" title="No thanks"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></span>'}
ACT.guide=()=>{const k=gKey();if(GUIDES[k]&&innerWidth>1320)tourStart(k)};
/* menolak sekali berlaku untuk semua tab di halaman itu */
ACT.guideno=()=>{const p=gKey().split('.')[0]+'.';gMark(Object.keys(GUIDES).filter(k=>k.startsWith(p)));render();const b=$('.gdb');if(b)b.focus()};

const tourL=()=>TOUR.set?GUIDES[TOUR.set]():tourSteps();
function tourStart(set){
 if(TOUR||(Remote.on&&!Remote.authed))return;ddClose();hpHide();
 const el=document.createElement('div');el.className='tour';
 el.innerHTML='<svg aria-hidden="true"><path fill-rule="evenodd"/></svg><div class="tourc" role="dialog" aria-modal="true" aria-labelledby="tour_h" aria-describedby="tour_p"></div>';
 el.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
 document.body.appendChild(el);TOUR={el,i:0,set:set||'',ed:S.master.ed,y:scrollY,back:document.activeElement};tourShow()}
function tourShow(){
 const L=tourL(),n=L.length,i=TOUR.i=Math.min(TOUR.i,n-1),s=L[i],c=$('.tourc',TOUR.el);
 c.innerHTML=`<div class="tourt"><span>${i+1} of ${n}</span>${i<n-1?`<button type="button" class="lnk" data-a="tourend">${TOUR.set?'Close':'Skip tour'}</button>`:''}</div><h2 id="tour_h">${esc(s.h)}</h2><p id="tour_p">${esc(s.p)}</p><div class="tourb">${i?'<button type="button" class="btn" data-a="tourgo" data-d="-1">Back</button>':''}<button type="button" class="btn pri" data-a="${i<n-1?'tourgo':'tourend'}" data-d="1">${i<n-1?'Next':'Done'}</button></div>`;
 if(TOUR.set){const a=S.master.ed,b=s.ed||null;if((a&&a.k+a.i)!==(b&&b.k+b.i)){S.master.ed=b;render()}tourScroll(s,c.offsetHeight)}
 if(s.cards)window.scrollTo(0,0);
 tourPlace();$('.pri',c).focus({preventScroll:true})}
const gBox=els=>{const r=els.map(e=>e.getBoundingClientRect()),x=Math.min(...r.map(a=>a.left)),y=Math.min(...r.map(a=>a.top));return {left:x,top:y,width:Math.max(...r.map(a=>a.right))-x,height:Math.max(...r.map(a=>a.bottom))-y}};
/* menggeser halaman (atau panel edit) supaya bagian yang disorot dan kartunya sama-sama terlihat */
function tourScroll(s,ch){
 const els=s.el().filter(Boolean);if(!els.length)return;const b=gBox(els),pan=els[0].closest('.edp');
 if(pan){const p=pan.getBoundingClientRect();pan.scrollTop+=b.top-p.top-Math.max(16,(p.height-b.height)/2);return}
 window.scrollTo(0,scrollY+b.top-Math.max(16,(innerHeight-b.height-ch-20)/2))}
/* dipanggil juga setelah render dan saat ukuran layar berubah, karena elemen yang disorot bisa diganti */
function tourPlace(){
 if(!TOUR)return;const pc=innerWidth>1320;
 if(TOUR.set&&(!pc||gKey()!==TOUR.set)){tourEnd();return}
 const s=tourL()[TOUR.i];if(!s){tourShow();return}
 let els=s.el?s.el().filter(Boolean):s.cards?[...document.querySelectorAll('#app .dsh .cd')]:[];
 if(TOUR.set||els.length)ddClose();
 else{
  if(pc)ddClose();else if(!$('.msheet .mpn>a'))ACT.mmenu($('.mfab'));
  els=s.m.map(k=>$((pc?'.nv':'.msheet .mpn')+'>a[data-p="'+k+'"]')).filter(Boolean);
  if(!pc&&els.length)els[els.length-1].scrollIntoView({block:'nearest'})}
 const W=innerWidth,H=innerHeight,M=12,box=(r,px,p)=>({x:r.left-px,y:r.top-p,w:r.width+2*px,h:r.height+2*p,q:Math.min(r.height/2+p,20)});
 const R=!TOUR.set?els.map(e=>{const p=s.cards?4:3;return box(e.getBoundingClientRect(),e.closest('.mpn')?12:p,p)}):els.length?(s.sep?els.map(e=>e.getBoundingClientRect()):[gBox(els)]).map(r=>els[0].matches('.card,.grp')?box(r,4,4):box(r,10,8)):[];
 $('path',TOUR.el).setAttribute('d',`M0 0H${W}V${H}H0Z`+R.map(({x,y,w,h,q})=>`M${x+q} ${y}h${w-2*q}a${q} ${q} 0 0 1 ${q} ${q}v${h-2*q}a${q} ${q} 0 0 1 ${-q} ${q}h${2*q-w}a${q} ${q} 0 0 1 ${-q} ${-q}v${2*q-h}a${q} ${q} 0 0 1 ${q} ${-q}z`).join(''));
 const c=$('.tourc',TOUR.el),w=c.offsetWidth,h=c.offsetHeight;
 if(!R.length){c.style.left=(W-w)/2+'px';c.style.top=(H-h)/2+'px';return}
 const x0=Math.min(...R.map(r=>r.x)),x1=Math.max(...R.map(r=>r.x+r.w)),top=Math.min(...R.map(r=>r.y)),bot=Math.max(...R.map(r=>r.y+r.h));
 let x=(x0+x1-w)/2,y=bot+M+h<=H-M?bot+M:top-M-h>=M?top-M-h:H-M-h;
 /* panduan: di samping kalau panel edit atau kalau atas dan bawahnya tidak muat */
 if(TOUR.set&&(els[0].closest('.edp')||!(bot+M+h<=H-M||top-M-h>=M))){const L=x0-M-w,Q=x1+M;if(L>=M||Q+w<=W-M){x=L>=M?L:Q;y=Math.min(Math.max(top,M),H-M-h)}else x=x1-w-M}
 c.style.left=Math.max(M,Math.min(x,W-w-M))+'px';c.style.top=Math.max(M,y)+'px'}
/* done: selesai atau dilewati, jadi tidak muncul lagi sendiri. Tanpa done (sesi berakhir) tur muncul lagi di login berikutnya */
function tourEnd(done){
 if(!TOUR)return;const {el,back,set,ed,y}=TOUR;TOUR=null;el.remove();ddClose();
 if(set){if(done)gMark([set]);S.master.ed=ed;if(Remote.on&&!Remote.authed)return;render();
  if(done){window.scrollTo(0,y);const b=$('.gdb');if(b)b.focus({preventScroll:true})}return}
 if(!done)return;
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

