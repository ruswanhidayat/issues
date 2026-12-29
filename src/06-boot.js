/* ============ boot ============ */
/* iPhone dan iPad memperbesar halaman sendiri saat isian berhuruf di bawah 16px disentuh. maximum-scale mencegahnya, dan cubit untuk zoom tetap bisa di iOS. Android tidak diberi karena di sana cubit ikut mati. */
if(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)){const v=document.querySelector('meta[name=viewport]');if(v)v.content+=', maximum-scale=1'}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el||el.disabled)return;
 if(el.tagName==='INPUT'||el.tagName==='SELECT')return;
 const f=ACT[el.dataset.a];if(f){try{f(el,e)}catch(x){console.error(x);toast('Something went wrong: '+x.message)}}
});
document.addEventListener('click',e=>{
 if(innerWidth>1320)return;const r=e.target.closest&&e.target.closest('tr[data-mo]');if(!r||e.target.closest('a,button,input,select,label'))return;
 if(r.dataset.mo==='edit')ACT.edit({dataset:{id:r.dataset.id}});
});
document.addEventListener('change',e=>{
 const el=e.target.closest('[data-c]');if(!el)return;
 const f=CHG[el.dataset.c];if(f){try{f(el,e)}catch(x){console.error(x);toast('Something went wrong: '+x.message)}}
});
document.addEventListener('input',e=>{
 const el=e.target.closest('[data-i]');if(!el)return;
 const f=INP[el.dataset.i];if(f)f(el,e);
});
/* tap (jari atau pena) di grafik Report membuka kotak info; klik mouse di batang tetap langsung ke Issues. Posisi diambil dari pointerdown karena browser bisa menggeser posisi klik ke elemen lain di dekatnya */
let PTR={t:'',x:0,y:0};document.addEventListener('pointerdown',e=>{PTR={t:e.pointerType,x:e.clientX,y:e.clientY}},true);
document.addEventListener('click',e=>{if(!PTR.t||PTR.t==='mouse'||!e.detail||!e.target.closest)return;if(rpTap(e.target,PTR.x,PTR.y)){e.stopPropagation();tipHide()}},true);
document.addEventListener('mousemove',e=>{if(PTR.t&&PTR.t!=='mouse')return;const b=e.target.closest&&e.target.closest('[data-j]'),g=b&&b.closest('svg[data-ch]');if(g)rpShow(g,e.clientX)});
/* seret dan lepas pembuat rumus */
let dragPayload=null;
document.addEventListener('dragstart',e=>{const el=e.target.closest&&e.target.closest('[data-drag]');if(!el)return;dragPayload=el.dataset.drag;try{e.dataTransfer.setData('text/plain',dragPayload);e.dataTransfer.effectAllowed='move'}catch(x){}});
document.addEventListener('dragover',e=>{const z=e.target.closest&&e.target.closest('[data-drop]');if(z&&dragPayload!=null){e.preventDefault();document.querySelectorAll('.over').forEach(n=>n.classList.remove('over'));z.classList.add('over')}});
document.addEventListener('dragend',()=>{dragPayload=null;document.querySelectorAll('.over').forEach(n=>n.classList.remove('over'))});
document.addEventListener('drop',e=>{const z=e.target.closest&&e.target.closest('[data-drop]');if(!z||dragPayload==null)return;e.preventDefault();const p=dragPayload;dragPayload=null;try{fbDrop(p,z.dataset.drop)}catch(x){console.error(x)}render()});
function routeHash(){const [p,id]=location.hash.slice(1).split('/');if(!PAGES[p])return false;S.page=p;
 if(p==='tiket'&&id){let t=null;try{t=byId(decodeURIComponent(id))}catch(e){}
  if(t)tkShow(t.id)}
 return true}
/* posisi gulir halaman asal saat nomor tiketnya diklik, dipulihkan ketika kembali dari Issues */
let TKRET=null;
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="#tiket/"]');if(a)TKRET={h:a.getAttribute('href'),p:S.page,y:window.scrollY}});
window.addEventListener('hashchange',e=>{const [p,id]=location.hash.slice(1).split('/');if(PAGES[p]&&(p!==S.page||id)){fsClose();routeHash();render();
 if(id)window.scrollTo(0,0);else if(TKRET&&TKRET.p===p&&e.oldURL.endsWith(TKRET.h)){window.scrollTo(0,TKRET.y);TKRET=null}}});
document.addEventListener('submit',e=>{if(e.target&&e.target.dataset&&e.target.dataset.form==='login'){e.preventDefault();ACT.login()}});
(async function(){
 const rem=await Remote.detect();
 if(rem){try{await Store.open();REF=(await Store.kv('ref'))||{};ALIAS=(await Store.kv('refalias'))||{}}catch(x){console.error(x)}ensureYears();reindex();if(Remote.authed){await Remote.pull(true);Remote.startPolling();checkUpd()}}
 else{try{await loadAll()}catch(x){console.error(x);Store.ok=false;ensureYears();reindex()}}
 if(Remote.on)updResume();
 routeHash();
 render();tourAuto();
})();

/* dropdown kustom: daftar nilai tampil sebagai kartu bulat terpisah */
var DD=null,SGV=null;
var TIPE=null;
function tipHide(){if(TIPE){TIPE.remove();TIPE=null}}
function tipShow(t){tipHide();const s=t.getAttribute('data-tip');if(!s)return;const e=document.createElement('div');e.className='tip';e.setAttribute('role','tooltip');e.textContent=s;e.style.visibility='hidden';document.body.appendChild(e);
 const r=t.getBoundingClientRect(),w=e.offsetWidth,hh=e.offsetHeight,M=8;
 let x=r.left+r.width/2-w/2;x=Math.max(M,Math.min(x,innerWidth-w-M));
 let y=r.bottom+8;if(y+hh>innerHeight-M)y=Math.max(M,r.top-hh-8);
 if(t.classList.contains('av')){e.classList.add('tn');y=r.top-hh-8;if(y<M)y=r.bottom+8}
 e.style.left=x+'px';e.style.top=y+'px';e.style.visibility='';TIPE=e}
document.addEventListener('mouseover',e=>{const t=e.target.closest&&e.target.closest('.inf,.av');if(t)tipShow(t)});
document.addEventListener('mouseout',e=>{const t=e.target.closest&&e.target.closest('.inf,.av');if(t&&!t.contains(e.relatedTarget)&&!(TIPE&&TIPE.pin))tipHide()});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.inf,.av');if(t){tipShow(t);if(TIPE)TIPE.pin=e.pointerType==='touch'}else tipHide()});
document.addEventListener('focusin',e=>{const t=e.target.closest&&e.target.closest('.inf,.av');if(t)tipShow(t)});
document.addEventListener('focusout',e=>{const t=e.target.closest&&e.target.closest('.inf,.av');if(t)tipHide()});
window.addEventListener('scroll',tipHide,true);window.addEventListener('resize',tipHide);
/* info kotak beban di Workload. Ada jeda sebelum hilang supaya kursor sempat pindah ke angkanya. Klik atau tap menahannya sampai menekan tempat lain */
document.addEventListener('mouseover',e=>{const c=e.target.closest;if(!c)return;const b=e.target.closest('button.hc');if(b)hpShow(b);else if(e.target.closest('.hpop'))clearTimeout(HPT);else if(HPOP&&!HPOP.pin){clearTimeout(HPT);HPT=setTimeout(hpHide,180)}});
document.addEventListener('focusin',e=>{const b=e.target.closest&&e.target.closest('button.hc');if(b)hpShow(b);else if(HPOP&&!e.target.closest('.hpop'))hpHide()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button.hc');if(b){hpShow(b);HPOP.pin=1;if(!e.detail){const l=HPOP.el.querySelector('button');if(l)l.focus()}}else if(!(e.target.closest&&e.target.closest('.hpop')))hpHide()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&HPOP){const b=HPOP.b;hpHide();if(b.isConnected){b.focus();hpHide()}}});
document.addEventListener('scroll',()=>{if(!HPOP)return;const r=HPOP.b.getBoundingClientRect();if(Math.abs(r.top-HPOP.y)>2||(HPOP.x!=null&&Math.abs(r.left-HPOP.x)>2))hpHide()},true);window.addEventListener('resize',hpHide);window.addEventListener('hashchange',hpHide);
function sgClose(){if(SGV){SGV.el.remove();SGV=null}}
function sgCands(inp){const q=inp.value.trim().toLowerCase();
 if(inp.dataset.sg==='ptype'){const t=DB.types[+inp.dataset.i2];const have=(t&&t.parents)||[];return DB.types.map(x=>x.name).filter(n=>n!==(t&&t.name)&&!have.includes(n)&&(!q||n.toLowerCase().includes(q))).map(n=>({id:n,label:n,sub:'',dot:tColor(n)[0]}))}
 if(inp.dataset.sg==='team'){const p=DB.people[+inp.dataset.i2];const have=(p&&p.teams)||[];return DB.bps.map(x=>x.name).filter(n=>!have.includes(n)&&(!q||n.toLowerCase().includes(q))).map(n=>({id:n,label:n,sub:'',dot:bpColor(n)[0]}))}
 let L=DB.tickets;
 if(inp.dataset.sg==='parent'){const ty=T(inp.dataset.type||val('a_type'));L=L.filter(p=>ty.parents.includes(p.type))}
  if(inp.dataset.self)L=L.filter(p=>p.id!==inp.dataset.self)
 if(q)L=L.filter(t=>t.id.toLowerCase().includes(q)||t.title.toLowerCase().includes(q));
 return L.slice().sort((a,b)=>b.id.localeCompare(a.id,'id',{numeric:true})).slice(0,8).map(t=>({id:t.id,label:t.id,sub:t.title+' · '+t.type}))}
function sgOpen(inp){
 sgClose();if(inp.disabled)return;const L=sgCands(inp);if(!L.length)return;
 const el=document.createElement('div');el.className='dd sg';el.setAttribute('role','listbox');
 L.forEach((t,i)=>{const d=document.createElement('div');d.dataset.id=t.id;d.innerHTML=(t.dot?'<i class="dot" style="background:'+t.dot+'"></i>':'')+'<b>'+esc(t.label)+'</b>'+(t.sub?'<span>'+esc(t.sub)+'</span>':'');el.appendChild(d)});
 document.body.appendChild(el);const r=(inp.closest('.chips')||inp).getBoundingClientRect();
 const wide=(inp.dataset.sg==='parent'||inp.dataset.sg==='related')&&inp.closest('aside.card,.card');
 if(wide){const c=wide.getBoundingClientRect(),m=12;el.style.left=Math.max(8,c.left+m)+'px';el.style.width=Math.min(innerWidth-16,c.width-2*m)+'px'}
 else{el.style.width=r.width+'px';el.style.left=r.left+'px'}
 const below=innerHeight-r.bottom-12,above=r.top-12,h=Math.min(300,el.scrollHeight+12);
 if(below<h&&above>below){el.style.maxHeight=Math.min(300,above)+'px';el.style.bottom=(innerHeight-r.top+6)+'px'}else{el.style.maxHeight=Math.min(300,below)+'px';el.style.top=(r.bottom+6)+'px'}
 el.addEventListener('mousedown',e=>e.preventDefault());
 el.addEventListener('click',e=>{const d=e.target.closest('[data-id]');if(!d)return;sgPick(d.dataset.id)});
 SGV={el,inp,i:-1};
}
function sgPick(id){if(!SGV)return;const inp=SGV.inp;sgClose();if(inp.dataset.sg==='team'){teamAdd(+inp.dataset.i2,id);return}if(inp.dataset.sg==='ptype'){parAdd(+inp.dataset.i2,id);return}inp.value=id;try{inp.focus()}catch(x){}inp.dispatchEvent(new Event('change',{bubbles:true}))}
document.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('.clx');if(!x)return;const i=x.parentNode.querySelector('input');if(!i)return;i.value='';x.hidden=true;i.dispatchEvent(new Event('input',{bubbles:true}));try{i.focus()}catch(z){}});
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.matches)return;
 if(t.matches('[data-num]')){const v=t.value.replace(/\D/g,'');if(v!==t.value)t.value=v}
 if(t.hasAttribute('data-clr')){const x=t.parentNode.querySelector('.clx');if(x)x.hidden=!t.value}
 if(t.matches('[data-up]')){let s=null;try{s=t.selectionStart}catch(x){}t.value=t.value.toUpperCase();try{if(s!=null)t.setSelectionRange(s,s)}catch(x){}}
 if(t.dataset.sg)sgOpen(t)});
document.addEventListener('focusin',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.sg&&!(SGV&&SGV.inp===t))sgOpen(t)});
document.addEventListener('focusout',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.sg)sgClose()});
document.addEventListener('keydown',e=>{if(!SGV)return;const n=SGV.el.children.length;
 if(e.key==='Escape'||e.key==='Tab'){sgClose();return}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();SGV.i=Math.max(0,Math.min(n-1,SGV.i+(e.key==='ArrowDown'?1:-1)));[...SGV.el.children].forEach((d,k)=>d.classList.toggle('hv',k===SGV.i));SGV.el.children[SGV.i].scrollIntoView({block:'nearest'});return}
 if(e.key==='Enter'&&SGV.i<0&&SGV.inp.dataset.sg==='team'){e.preventDefault();const v=SGV.inp.value.trim().toLowerCase();const m=[...SGV.el.children].find(d=>d.dataset.id.toLowerCase()===v);if(m)sgPick(m.dataset.id);return}
 if(e.key==='Enter'&&SGV.i>=0){e.preventDefault();sgPick(SGV.el.children[SGV.i].dataset.id)}
},true);
document.addEventListener('keydown',e=>{const t=e.target;if(e.key==='Backspace'&&t&&t.classList&&t.classList.contains('chin')&&!t.value&&t.dataset.sg==='ptype'){const i=+t.dataset.i2,ty=DB.types[i];if(ty&&ty.parents.length)parSet(i,ty.parents.slice(0,-1),true);return}if(e.key==='Backspace'&&t&&t.classList&&t.classList.contains('chin')&&!t.value){const i=+t.dataset.i2,p=DB.people[i];if(p&&p.teams&&p.teams.length){p.teams.pop();saveMeta();chipsRefresh(i,true);toast('Business processes updated.')}}});
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('.chips');if(c&&!e.target.closest('button')){const n=c.querySelector('.chin');if(n)n.focus()}});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.type==='file'){FN[t.id]=t.files&&t.files[0]?t.files[0].name:''}},true);
function ddClose(){tipHide();sgClose();if(DD){DD.el.remove();DD.sel.removeAttribute('aria-expanded');DD=null}}
function ddOpen(sel){
 ddClose();if(sel.disabled)return;
 const el=document.createElement('div');el.className='dd';el.setAttribute('role','listbox');
 [...sel.options].forEach((o,i)=>{const d=document.createElement('div');d.textContent=o.textContent;d.dataset.i=i;if(o.dataset.ex){const b=document.createElement('span');b.className='exb';b.textContent='ex';b.title='Eksternal';d.appendChild(b)}
  if(o.disabled)d.classList.add('off');if(i===sel.selectedIndex)d.classList.add('on');el.appendChild(d)});
 document.body.appendChild(el);
 const r=sel.getBoundingClientRect();el.style.minWidth=r.width+'px';el.style.left=r.left+'px';
 const below=innerHeight-r.bottom-12,above=r.top-12,h=Math.min(300,el.scrollHeight+12);
 if(below<h&&above>below){el.style.maxHeight=Math.min(300,above)+'px';el.style.bottom=(innerHeight-r.top+6)+'px'}
 else{el.style.maxHeight=Math.min(300,below)+'px';el.style.top=(r.bottom+6)+'px'}
 if(el.getBoundingClientRect().right>innerWidth-8)el.style.left=Math.max(8,innerWidth-8-el.offsetWidth)+'px';
 sel.setAttribute('aria-expanded','true');DD={el,sel};
 const on=el.querySelector('.on');if(on)on.scrollIntoView({block:'nearest'});
 el.addEventListener('mousedown',e=>e.preventDefault());
 el.addEventListener('click',e=>{const d=e.target.closest('[data-i]');if(!d||d.classList.contains('off'))return;
  const s=DD.sel,i=+d.dataset.i;ddClose();if(s.selectedIndex!==i){s.selectedIndex=i;s.dispatchEvent(new Event('change',{bubbles:true}))}try{s.focus()}catch(x){}});
}
/* HP: tap di luar daftar yang sedang terbuka hanya menutup daftarnya. Tap itu ditelan supaya panel atau tombol di belakangnya tidak ikut kena */
let EATC=0;
window.addEventListener('mousedown',e=>{EATC=0;if(innerWidth>1320)return;const dd=DD&&!DD.el.matches('.msheet')?DD.el:null;if(!dd&&!SGV)return;
 if((dd&&dd.contains(e.target))||(SGV&&(SGV.el.contains(e.target)||e.target===SGV.inp)))return;
 const inp=SGV&&SGV.inp;EATC=performance.now()+800;e.preventDefault();e.stopImmediatePropagation();ddClose();if(inp)inp.blur()},true);
window.addEventListener('click',e=>{if(!EATC)return;const k=EATC>performance.now();EATC=0;if(k&&e.detail){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('mousedown',e=>{
 const s=e.target.closest&&e.target.closest('select');
 if(s){e.preventDefault();if(DD&&DD.sel===s){ddClose()}else{try{s.focus()}catch(x){}ddOpen(s)}return}
 if(DD&&!e.target.closest('.dd,.cpop,.msheet,.tour')&&!e.target.closest('[data-a=csvmenu],[data-a=calmore],[data-a=mmenu],[data-a=repsec],[data-a=mpick]'))ddClose();
},true);
document.addEventListener('keydown',e=>{
 if(DD){if(e.key==='Escape'||e.key==='Tab'){ddClose();return}
  if(!DD.sel.options)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const s=DD.sel,n=s.options.length;let i=s.selectedIndex+(e.key==='ArrowDown'?1:-1);i=Math.max(0,Math.min(n-1,i));
   if(!s.options[i].disabled){s.selectedIndex=i;DD.el.querySelectorAll('div').forEach((d,k)=>d.classList.toggle('on',k===i));const on=DD.el.querySelector('.on');if(on)on.scrollIntoView({block:'nearest'})}return}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();const s=DD.sel;ddClose();s.dispatchEvent(new Event('change',{bubbles:true}));return}}
 else if(e.target&&e.target.tagName==='SELECT'&&(e.key==='Enter'||e.key===' '||(e.altKey&&e.key==='ArrowDown'))){e.preventDefault();ddOpen(e.target)}
},true);
/* Keyboard HP menutupi halaman tanpa mengubah tinggi layar. Tingginya disimpan di --kb supaya tombol di dasar panel tetap terlihat, lalu isian yang sedang diketik digeser ke tempat yang terlihat */
if(window.visualViewport){const vv=visualViewport;let kb=0;const f=()=>{const h=vv.scale>1.01?0:Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop)),n=h>80?h:0;if(n===kb)return;kb=n;document.documentElement.style.setProperty('--kb',n+'px');
 const a=document.activeElement;if(n&&a&&a.closest('aside.pnl'))a.scrollIntoView({block:'nearest'})};vv.addEventListener('resize',f);vv.addEventListener('scroll',f)}
let rzT=0;window.addEventListener('resize',()=>{if(SGV&&document.activeElement===SGV.inp){sgOpen(SGV.inp);return}ddClose();if(S.page!=='ringkasan'&&S.page!=='cek'&&S.page!=='tiket'&&S.page!=='riwayat'&&S.page!=='bp'&&S.page!=='report')return;clearTimeout(rzT);rzT=setTimeout(()=>{if((S.page==='ringkasan'||S.page==='cek'||S.page==='tiket'||S.page==='riwayat'||S.page==='bp'||S.page==='report')&&!(Remote.on&&!Remote.authed))render()},250)});
window.addEventListener('scroll',e=>{if(SGV&&!(e.target.classList&&e.target.classList.contains('dd'))){if(document.activeElement===SGV.inp)sgOpen(SGV.inp);else sgClose()}if(DD&&!(DD.hold>performance.now())&&!(e.target.classList&&DD.el.contains(e.target)))ddClose()},true);

/* Tombol kembali HP: menutup lapisan teratas (dropdown, panel, menu, filter, tur) dulu, baru pindah halaman.
   Tiap lapisan yang terbuka punya satu entri riwayat {ov:n}. Kalau lapisan ditutup lewat tombol di layar, entrinya dibuang dengan history.go. */
function ovLayers(){
 if(innerWidth>1320||(Remote.on&&!Remote.authed))return [];
 if(TOUR)return [()=>tourEnd(true)];
 const L=[];
 if(document.querySelector('#app aside.pnl:not(.idle)'))L.push(S.page==='tiket'?ACT.closepanel:S.page==='master'?ACT.edclose:ACT.pencancel);
 if(document.querySelector('.fsheet'))L.push(fsClose);
 if(document.querySelector('.chm'))L.push(chClose);if(document.querySelector('.pj-ed'))L.push(pjEdClose);
 if(DD||SGV)L.push(()=>{const i=SGV&&SGV.inp;ddClose();if(i)i.blur()});
 return L}
let OVP=0; // menunggu history.go milik sendiri selesai
function ovSync(){
 if(OVP)return;const want=ovLayers().length;let have=ovHave();
 try{
  if(want>have){if(!have)history.scrollRestoration='manual';while(have<want)history.pushState({ov:++have},'')}
  else if(want<have){OVP=setTimeout(()=>{OVP=0;ovSync()},1000);history.go(want-have)}
 }catch(e){}}
window.addEventListener('popstate',()=>{
 const n=ovHave();if(!n)try{history.scrollRestoration='auto'}catch(e){}
 if(OVP){clearTimeout(OVP);OVP=0;ovSync();return}
 const hp=location.hash.slice(1).split('/')[0];if(PAGES[hp]&&hp!==S.page)return; // pindah halaman: hashchange menyusul, lalu ovSync jalan setelah render
 let L=ovLayers();for(let g=0;L.length>n&&g<5;g++){L.pop()();L=ovLayers()}
 ovSync()});
new MutationObserver(ovSync).observe(document.body,{childList:true});
new MutationObserver(ovSync).observe(document.getElementById('app'),{childList:true});

const BTT=document.createElement('button');BTT.type='button';BTT.id='btt';BTT.setAttribute('aria-label','Kembali ke atas');BTT.title='Kembali ke atas';BTT.hidden=true;BTT.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';document.body.appendChild(BTT);
function bttUpd(){const d=document.documentElement,y=window.scrollY||d.scrollTop||0;BTT.hidden=!(d.scrollHeight>innerHeight*1.2&&y>300)}
BTT.addEventListener('click',()=>{const rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;window.scrollTo({top:0,behavior:rm?'auto':'smooth'});});
window.addEventListener('scroll',bttUpd,{passive:true});window.addEventListener('resize',bttUpd);new MutationObserver(()=>bttUpd()).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
</script></body></html>
