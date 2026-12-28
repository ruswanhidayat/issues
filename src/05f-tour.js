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
/* ============ panduan per halaman (desktop saja) ============
   GUIDES[kunci] mengembalikan langkahnya. el: elemen yang disorot (beberapa = satu kotak gabungan, atau terpisah kalau sep).
   set: keadaan halaman selama langkah itu, misalnya panel yang dibuka (lihat GST). Keadaan semula dikembalikan saat panduan selesai.
   Kuncinya nama halaman (lihat gKey). Panduan hanya menampilkan, tidak mengubah data. Langkah tanpa set yang elemennya tidak ada dilewati. */
const GKEY='tops_guides';
const gCard=t=>[...document.querySelectorAll('#app .mst .card:not(.edp)')].find(c=>(c.querySelector('h2')||{textContent:''}).textContent.startsWith(t));
const gIn=(c,q)=>c?[...c.querySelectorAll(q)]:[];
/* bagian panel edit atau kartu mulai dari judul h3 sampai judul atau garis berikutnya */
const gSec=(c,t)=>{const h=gIn(c,'h3').find(x=>x.textContent===t),out=[];for(let e=h;e&&(e===h||!/^(H3|HR|DETAILS)$/.test(e.tagName))&&!e.classList.contains('edf');e=e.nextElementSibling)out.push(e);return out};
const gPan=()=>$('#app aside.pnl');
const gAll=q=>[...document.querySelectorAll('#app '+q.split(',').join(',#app '))];
const gHas=(q,c)=>gAll(q).find(e=>e.querySelector(c));
const gSecs=(...k)=>k.flatMap(x=>gAll('.rpcards>[data-sec='+x+']:not([hidden])'));
const GUIDES={
 'master.umum':()=>[
  {el:()=>[gCard('People')],h:'Your team',p:'Everyone who can hold a ticket is listed here. Import adds new people for you. To add one yourself, type a name, choose a level, and select Add.'},
  ...(DB.people.length?[
   {set:{ed:{k:'p',i:0}},sep:1,el:()=>gIn(gPan(),'[data-c=pcap],[data-c=plevel]').map(e=>e.closest('.f')),h:'Level and capacity',p:'Select a person to open this panel. Capacity is how many tickets a day count as 100% in Workload. Changing the level sets capacity back to that level\'s default.'},
   {set:{ed:{k:'p',i:0}},el:()=>gSec(gPan(),'External'),h:'People from another unit',p:'Tick this when someone belongs to another unit, then set the date it started. They leave Workload, and tickets completed before that date still count for you.'}]:[]),
  {el:()=>[gCard('Business processes')],h:'Business processes',p:'These are the areas your tickets belong to. Renaming one also updates its tickets. One that still has tickets cannot be deleted.'},
  {el:()=>[gCard('Names')],h:'Real names',p:'Names are kept in this browser, not in the shared data. To see them on another computer, download the names here and load the file there.'}],
 'master.tik':()=>{const i=Math.max(0,DB.types.findIndex(t=>t.parents.length));return [
  {el:()=>gIn(gCard('Ticket types'),'.lty tr').slice(0,6),h:'Ticket types',p:'Each row holds the rules for one type: its parent, whether it counts on the Dashboard, and how IKU scores it. Select a row to change them.'},
  ...(DB.types.length?[
   {set:{ed:{k:'t',i}},el:()=>gSec(gPan(),'Allowed parents').slice(0,5),h:'Parent rules',p:'A ticket of this type can only be placed under the types listed here. Tick Parent required if it must always have one.'},
   {set:{ed:{k:'t',i}},el:()=>gSec(gPan(),'PIC when importing'),h:'Who holds the ticket',p:'Import files can have several name columns. Write which one holds the PIC for this type, and which one to use if it is empty.'}]:[]),
  {el:()=>[gCard('Holidays')],h:'Holidays',p:'Add your days off for each year. They are skipped when the app counts how many days a ticket is late, and shown as Off in Workload.'},
  {el:()=>gIn(gCard('Monitoring'),'.chk,.chk+.hlp'),h:'Due Soon and imports',p:'Choose how many working days before the end date a ticket turns Due Soon. Allow incomplete tickets only if your files often miss dates or a PIC.'},
  {el:()=>gSec(gCard('Monitoring'),'Ticket links'),h:'Ticket links',p:'Paste the web address of a ticket and put {nomor_tiket} where its number goes. Ticket numbers in Issues then open the main app.'}]},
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
  {el:()=>[gCard('Example result')],h:'Check before you save',p:'This example changes while you edit the formula. Real IKU '+y+' scores only change after you select Save formula.'}]},
 ringkasan:()=>[
  {el:()=>gAll('.dsh .cd'),h:'Open work in numbers',p:'Only tickets that are still open are counted, for the ticket types chosen in Settings. The small line compares with a week ago. Select a card to see its tickets.'},
  {el:()=>gAll('.dsh .tm'),h:'Open work by business process',p:'A bigger and darker box means more open tickets. The red circle is how many of them are overdue. Select a box to see its timeline or calendar.'},
  {el:()=>[gHas('.dsh .card','.rg')],h:'Unit achievement',p:'The filled arc is the IKU result from January up to this quarter. The mark outside the arc is the target. The text below shows how far apart they are, in percentage points (pp).'},
  {el:()=>gAll('.dsh .beban'),h:'Workload for the next days',p:'The busiest people come first. Each box is one working day, from light to full. Select Details to see the numbers.'},
  {el:()=>gAll('.dsh .att2'),h:'Need Attention',p:'Tickets to look at first, grouped by business process. Select a badge to open them. Overdue covers every ticket type here, so it can be higher than the card above.'},
  {el:()=>gAll('.dsh .qbar'),h:'IKU by quarter',p:'Each number adds up from the start of the year to that quarter. Select one to see the details in Performance.'}],
 bp:()=>[
  {el:()=>gAll('.bpbar'),h:'Choose what to show',p:'Pick one business process or all of them, then narrow it to overdue work or to one PIC.'},
  {el:()=>gAll('.bpseg'),h:'Gantt or Calendar',p:'Gantt shows how long each ticket runs. Calendar puts each ticket on its end date.'},
  S.bp.view==='kal'?{el:()=>gAll('.mn .card'),h:'Read the calendar',p:'The number next to a date is how many tickets end that day. Red ones are overdue. If a day has more than three, select the last line to see them all.'}
   :{el:()=>gAll('#bpg'),h:'Read the timeline',p:'Each bar runs from the start date to the end date. The red line is today, and red bars are overdue. Change From and Range to look further.'}],
 cek:()=>[
  {el:()=>gAll('.ckf'),h:'Set the period',p:'Choose the dates to look at. In Working days, enter how long the new work takes. You can also narrow the list to one team or level.'},
  {el:()=>gAll('.mn .beban'),h:'Read the table',p:'Each number is how many open tickets a person has that day. The color compares it with their capacity in Settings, so the same number can look full for one person and light for another.'},
  {el:()=>gAll('.hg button.hc').slice(0,1),h:'See which tickets',p:'Point at a box to see how much capacity is used, then select the ticket count to open those tickets in Issues.'},
  {el:()=>gAll('.ckr>.card').slice(0,1),h:'Who can take new work',p:'For each person, the app finds their lightest days for work of this length. The list is sorted by level, then by start date, so also compare the percentages.'},
  {el:()=>gAll('.ckr>.card').slice(1,2),h:'Days to avoid',p:'On these days, the people shown already have a full load. Try not to start new work with them there.'}],
 tiket:()=>{const id=(($('#tlist [data-a=edit]')||{}).dataset||{}).id,adm=tourAdm();return [
  {el:()=>gAll('.mn .tb'),h:'Find a ticket',p:'Search by number, title, or PIC, and combine it with the filters. Completed shows tickets finished on a date or between two dates. Filters stay on when you leave the page, until you select Reset.'},
  {el:()=>gAll('.tsw'),h:'Two quick switches',p:'Needs IKU year shows tickets that count toward IKU but have no year yet. Hide ex hides tickets that involve another unit.'},
  {el:()=>gAll('#tlist tr').slice(0,6),h:'Read the list',p:'Select a column title to sort. In Status, "Overdue 12d" means 12 working days past the end date.'+(tkUrl('1')?' Select a ticket number to open it in the main app.':'')},
  ...(id?[{set:{mode:'view',sel:id},el:()=>gAll('aside.pnl'),h:'Ticket details',p:'Select the eye icon to open this panel. '+(adm?'The pencil at the top lets you change the ticket, mark it completed, or set it to Not Proceeded.':'Only an Admin can change a ticket.')}]:[]),
  {el:()=>gAll('#tlist [data-a=chain]').slice(0,1),h:'Related tickets',p:'This icon opens a diagram of the ticket with its parent, child, and related tickets.'},
  ...(adm?[{el:()=>gAll('.mn [data-a=newtiket],.mn [data-a=goimp]'),h:'Add tickets',p:'Add one ticket by hand, or import many at once from a CSV file.'}]:[])]},
 riwayat:()=>[
  {el:()=>gAll('#rq,.mn [data-c=rf]'),h:'Find a change',p:'Search by ticket number, or choose a field to see only that kind of change, for example End date.'},
  {el:()=>gAll('#rlist tr').slice(0,6),h:'What changed',p:'Every row is one change, newest first. Before is crossed out and After is the new value. Select a ticket number to open it. Rows marked System were made by the app.'}],
 report:()=>[
  {el:()=>gAll('.rpflt>.f,.rpflt>.sw'),h:'Choose the period first',p:'Everything on this page follows these choices. Compare with last year adds last year to Monthly rate.'},
  {el:()=>gAll('.rpks'),h:'The totals',p:'On-Time Rate looks at completed tickets only. Average Delay is in working days and covers late tickets only.'},
  {el:()=>gSecs('mon'),h:'Completion',p:'Each month shows tickets recorded, completed, and not proceeded. The darkest part was recorded that same month. Lighter parts are older: M‑1 is one month before, M‑2 two months. Select a part to see its tickets.'},
  {el:()=>gSecs('rate'),h:'Monthly rate',p:'Bars: of the tickets recorded that month, how many were also completed that month. Line: of the tickets due that month, how many were on time. They look at different tickets, so they can move apart.'},
  {el:()=>gSecs('blg'),h:'Backlog',p:'Tickets still open at the end of each month. Lighter parts have waited longer. If the bars keep growing, work comes in faster than it is finished.'},
  {el:()=>gSecs('bp','don'),h:'Where tickets stand',p:'The same status groups, first for each business process and then for all tickets together. Select a part to see its tickets.'},
  {el:()=>gSecs('pbp','ppic'),h:'Compare teams and people',p:'How much was completed, how much was on time, and how late the rest was. This is not an IKU score. For that, open Performance.'},
  {el:()=>gSecs('t1','t2'),h:'Planned and actual time',p:'Working days per ticket type, planned next to actual. One chart counts from the start date, the other from the day the ticket was recorded, so it includes the waiting time.'},
  {el:()=>gAll('.rpsecb,[data-a=reppdf]'),h:'Make it your own report',p:'Sections chooses which parts to show. Download PDF saves the same parts, for the same period, as slides.'}],
 penandaan:()=>{const id=(($('.pwp tr[data-id]')||{}).dataset||{}).id,wp=id&&byId(id),org=wp&&isOrg(wp),st=(h,p,el)=>({set:{sel:id},el,h,p});return [
  {el:()=>gAll('.mn .pnm>.bar>:not(.gdb,.gdo,.inf)'),h:'Choose the year first',p:'The lists below show tickets of this IKU year. To find tickets that have no year yet, change the last filter to Not set.'},
  {el:()=>[gHas('.pnm .card','.pto')],h:'Step 1: organization targets',p:'Tick a request when it belongs to an organization target. All Work Packages under it follow. Requests you leave empty count as unit targets.'},
  {el:()=>gAll('.pwp tr').slice(0,6),h:'Step 2: Work Packages',p:'Each row shows what is already marked, from Planning to Survey or Deploy. Select a row to mark it.'},
  ...(id?[
   st('IKU year','The app fills this in from the recorded date and the end date, so you rarely need to change it. Not measured leaves the Work Package out of the score.',()=>gSec(gPan(),'IKU year')),
   st('Planning','Enter the actual date of each User Requirement and tick On time if it was. The Planning score is the share that was on time, for example 4 of 5 is 80%.',()=>gSec(gPan(),'Planning')),
   st('Handover and Testing','Leave the date empty if it is not done yet. A date without the tick counts as late.',()=>gSec(gPan(),'Handover to testing').concat(gSec(gPan(),'Testing'))),
   st(org?'Survey, then save':'Deploy, then save',(org?'This is an organization target, so enter the survey score and tick Survey done. A unit target has a Deployed box here instead.':'This is a unit target, so tick Deployed once it is live. An organization target has a survey score here instead.')+' Nothing is stored until you select Save.',()=>gSec(gPan(),org?'Survey':'Deploy'))]:[]),
  {el:()=>[gHas('.pnm .card','.tx')],h:'Step 3: other tickets',p:'These have no stages. The score is 1 when completed by the end date, otherwise 0. The only thing to set here is the IKU year.'}]},
 capaian:()=>{const u=$('.pul'),c=u&&u.rows[1]?[...u.rows[1].cells].map(x=>x.textContent):[],ex=/%/.test(c[3]||'')?` Here Staff are ${c[2]} of the people with a result of ${c[3]}, so they add ${c[4]} points.`:'';return [
  {el:()=>gAll('.pfm>.bar>.seg').slice(0,1).concat(gAll('.pfm [data-c=capyear]')),h:'Unit or Organization',p:'Unit is the result of your people. Organization is the result of the Work Packages under an organization target. Choose the IKU year next to it.'},
  {el:()=>gAll('.pts'),h:'Results by quarter',p:'The big number adds up from the start of the year to that quarter and is compared with the target. "So far" is an early result that is not compared with the target yet. Select a card to see its details below.'},
  {el:()=>[gHas('.pfm>.bar>.seg','[data-a=capmode]')],h:'Quarter only or Cumulative',p:'This changes the numbers below the cards. Cumulative adds up from Q1, Quarter only looks at one quarter. Targets are compared with Cumulative only.'},
  {el:()=>[gHas('.pfg .card','.pul')],h:'How the unit result is made',p:'Share × Result = Points, and the points add up to the unit result.'+ex},
  {el:()=>[gHas('.pfg .card','.ppl')],h:'Results by person',p:'Select a level to open it, then select a name. Lead Specialists are shown for information and do not count in the unit result.'},
  {el:()=>gAll('.pdc'),h:'Where a score comes from',p:'These are the tickets behind that person\'s result, which is their average. Staff get 100% or 0% per ticket. Specialists usually get the score of the Work Package or Hotfix above the ticket.'+(tourAdm()?' Select an underlined score to open it in Assignment.':'')},
  {el:()=>[gHas('.pfm .card','.pog')],h:'Work Packages',p:'Each row shows the result per stage and the final score.'+(tourAdm()?' Select a score to open it in Assignment.':'')},
  {el:()=>gAll('.pfm .how'),h:'All rules in one place',p:'Not sure why a number looks the way it does? Open this to read the rules for the selected year.'}]},
 impor:()=>[
  {el:()=>[gHas('.imv .card','#imp_file')],h:'Start with a CSV file',p:'Choose the file, or paste its text and select Preview text. Nothing is saved yet. You check every row first, and a second guide explains that screen.'},
  {el:()=>[gHas('.imv .card','[data-a=expall]')],h:'Take tickets out',p:'Download all tickets, or only the ones that match your current filters in Issues.'}],
 'impor.file':()=>[
  {el:()=>gAll('.imv .card:has(#imp_auto)>.chk'),h:'Decide what may change',p:'New people are added as Staff, so check their level in Settings later. Tick Update existing tickets only if this file should replace what is already here.'},
  {el:()=>gAll('.iml'),h:'Check the columns',p:'Columns are matched for you. Open this if something is wrong or missing. Fields with * are required.'},
  {el:()=>gAll('.imtabs'),h:'See what will happen',p:'New tickets will be added. Different means the ticket exists with other values. Problem means the row cannot be imported, and Notes says why.'},
  {el:()=>gAll('.imtb tr').slice(0,6),h:'Choose the rows',p:'Select a row to include it or leave it out. Hold Shift and select another row to change everything in between.'},
  {el:()=>gAll('[data-a=impgo]'),h:'Import',p:'Only ticked rows are saved. Every change is written to History, and a summary is kept in Settings, Data.'}]};
/* keadaan yang boleh diubah panduan per halaman: bagian S dan nilai tertutupnya */
const GST={master:['master',{ed:null}],tiket:['tiket',{mode:null,sel:null,errs:[]}],penandaan:['pen',{sel:null,draft:null}]};
const gPick=(o,n)=>Object.fromEntries(Object.keys(n).map(k=>[k,o[k]]));
function gApply(set){const g=GST[TOUR.set.split('.')[0]],k=JSON.stringify(set||null);if(!g||TOUR.cur===k)return;TOUR.cur=k;TOUR.dirty=1;Object.assign(S[g[0]],g[1],set||{});render()}
const gKey=()=>S.page==='master'?(tourAdm()?'master.'+S.master.tab:''):S.page==='impor'&&S.imp.hdr?'impor.file':GUIDES[S.page]?S.page:'';
function gSeen(){try{const a=JSON.parse(localStorage.getItem(GKEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return Object.keys(GUIDES)}}
function gMark(L){try{localStorage.setItem(GKEY,JSON.stringify([...new Set(gSeen().concat(L))]))}catch(e){}}
/* tombol di kanan atas halaman, di sebelah ikon i. Sebelum pernah dibuka atau ditutup, bentuknya tawaran */
function guideBtn(k){
 if(gSeen().includes(k))return '<button type="button" class="gdb dkonly" data-a="guide"><i aria-hidden="true">?</i>Guide</button>';
 return `<span class="gdo dkonly"><span>New to this ${S.page==='master'?'tab':'page'}?</span><button type="button" class="gdb" data-a="guide">Show me around</button><button type="button" class="ib2" data-a="guideno" aria-label="No thanks, hide this on every page" title="No thanks, hide this on every page"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></span>`}
/* dipanggil render setelah introTip. Import tidak punya baris kendali, jadi tombolnya diberi baris sendiri */
function guideBar(){
 const k=gKey(),mn=$('#app .mn');if(!k||!mn||innerWidth<=1320)return;
 const h=guideBtn(k),tip=$('.pgtip',mn),bar=$('.ttl',mn)||[...mn.querySelectorAll('.bar')].find(b=>!b.closest('.card'));
 if(tip)tip.insertAdjacentHTML('beforebegin',h);else if(bar)bar.insertAdjacentHTML('beforeend',h);else mn.insertAdjacentHTML('afterbegin','<div class="bar gdr">'+h+'</div>')}
function guideSwap(){const o=$('#app .gdo'),k=gKey();if(o&&k)o.outerHTML=guideBtn(k);return $('#app .gdb')}
ACT.guide=()=>{const k=gKey();if(!GUIDES[k]||innerWidth<=1320)return;
 if(S.page==='tiket'&&(S.tiket.mode==='add'||S.tiket.mode==='edit')){toast('Save or close the open form first, then start the guide.');return} // isian form akan hilang kalau panelnya ditutup panduan
 tourStart(k)};
/* menolak sekali berlaku untuk semua halaman. Tombol Guide tetap ada */
ACT.guideno=()=>{gMark(Object.keys(GUIDES));const b=guideSwap();if(b)b.focus()};

const tourL=()=>TOUR.set?GUIDES[TOUR.set]().filter(s=>s.set||s.el().some(e=>e&&e.getClientRects().length)):tourSteps();
function tourStart(set){
 if(TOUR||(Remote.on&&!Remote.authed))return;ddClose();hpHide();
 const el=document.createElement('div');el.className='tour';
 el.innerHTML='<svg aria-hidden="true"><path fill-rule="evenodd"/></svg><div class="tourc" role="dialog" aria-modal="true" aria-labelledby="tour_h" aria-describedby="tour_p"></div>';
 el.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
 document.body.appendChild(el);const g=set&&GST[set.split('.')[0]],was=g&&gPick(S[g[0]],g[1]);
 TOUR={el,i:0,set:set||'',was,cur:g&&JSON.stringify(was)===JSON.stringify(gPick(Object.assign({},g[1]),g[1]))?'null':'',y:scrollY,back:document.activeElement};tourShow()}
function tourShow(){
 let L=tourL();if(!L.length){tourEnd();return}
 const n=L.length,i=TOUR.i=Math.min(TOUR.i,n-1),s=L[i],c=$('.tourc',TOUR.el);
 c.innerHTML=`<div class="tourt"><span>${i+1} of ${n}</span>${i<n-1?`<button type="button" class="lnk" data-a="tourend">${TOUR.set?'Close':'Skip tour'}</button>`:''}</div><h2 id="tour_h">${esc(s.h)}</h2><p id="tour_p">${esc(s.p)}</p><div class="tourb">${i?'<button type="button" class="btn" data-a="tourgo" data-d="-1">Back</button>':''}<button type="button" class="btn pri" data-a="${i<n-1?'tourgo':'tourend'}" data-d="1">${i<n-1?'Next':'Done'}</button></div>`;
 if(TOUR.set){gApply(s.set);if(!TOUR)return;tourScroll(s,c.offsetHeight)}
 if(s.cards)window.scrollTo(0,0);
 tourPlace();$('.pri',c).focus({preventScroll:true})}
const gBox=els=>{const r=els.map(e=>e.getBoundingClientRect()),x=Math.min(...r.map(a=>a.left)),y=Math.min(...r.map(a=>a.top));return {left:x,top:y,width:Math.max(...r.map(a=>a.right))-x,height:Math.max(...r.map(a=>a.bottom))-y}};
/* menggeser halaman (atau panel edit) supaya bagian yang disorot dan kartunya sama-sama terlihat */
function tourScroll(s,ch){
 const els=s.el().filter(Boolean);if(!els.length)return;const b=gBox(els),pan=els[0].closest('aside.pnl');
 if(pan){if(getComputedStyle(pan).position!=='fixed')window.scrollTo(0,scrollY+pan.parentNode.getBoundingClientRect().top-12);
  if(els[0]===pan){pan.scrollTop=0;return}
  const p=pan.getBoundingClientRect(),t=gBox(els).top;pan.scrollTop+=t-p.top-Math.max(16,(p.height-b.height)/2);return}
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
 const draw=()=>$('path',TOUR.el).setAttribute('d',`M0 0H${W}V${H}H0Z`+R.map(({x,y,w,h,q})=>`M${x+q} ${y}h${w-2*q}a${q} ${q} 0 0 1 ${q} ${q}v${h-2*q}a${q} ${q} 0 0 1 ${-q} ${q}h${2*q-w}a${q} ${q} 0 0 1 ${-q} ${-q}v${2*q-h}a${q} ${q} 0 0 1 ${q} ${-q}z`).join(''));draw();
 const c=$('.tourc',TOUR.el),w=c.offsetWidth,h=c.offsetHeight;
 if(!R.length){c.style.left=(W-w)/2+'px';c.style.top=(H-h)/2+'px';return}
 const x0=Math.min(...R.map(r=>r.x)),x1=Math.max(...R.map(r=>r.x+r.w)),top=Math.min(...R.map(r=>r.y)),bot=Math.max(...R.map(r=>r.y+r.h));
 let x=(x0+x1-w)/2,y=bot+M+h<=H-M?bot+M:top-M-h>=M?top-M-h:H-M-h;
 /* panduan: di samping kalau panel edit atau kalau atas dan bawahnya tidak muat */
 if(TOUR.set&&(els[0].closest('aside.pnl')||!(bot+M+h<=H-M||top-M-h>=M))){const L=x0-M-w,Q=x1+M;if(L>=M||Q+w<=W-M){x=L>=M?L:Q;y=Math.min(Math.max(top,M),H-M-h)}else if(R.length===1){y=H-M-h;R[0].h=Math.max(80,y-M-R[0].y);draw()}else x=x1-w-M}
 c.style.left=Math.max(M,Math.min(x,W-w-M))+'px';c.style.top=Math.max(M,y)+'px'}
/* done: selesai atau dilewati, jadi tidak muncul lagi sendiri. Tanpa done (sesi berakhir) tur muncul lagi di login berikutnya */
function tourEnd(done){
 if(!TOUR)return;const {el,back,set,was,dirty,y}=TOUR;TOUR=null;el.remove();ddClose();
 if(set){if(done)gMark([set]);if(dirty)Object.assign(S[GST[set.split('.')[0]][0]],was);if(Remote.on&&!Remote.authed)return;if(dirty)render(); // tanpa perubahan tidak digambar ulang, supaya teks yang sedang diketik tetap ada
  if(done){window.scrollTo(0,y);const b=guideSwap();if(b)b.focus({preventScroll:true})}return}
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

