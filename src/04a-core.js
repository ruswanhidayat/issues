/* ============ UI core ============ */
const S={upd:{},page:'ringkasan',toast:'',
 tiket:{cf:'',ct:'',nokpi:false,noext:false,due:'',ld:'',q:'',status:'',bp:'',type:'',pic:'',card:'',page:1,mode:null,sel:null,errs:[],form:{},msg:''},
 imp:{text:'',hdr:null,rows:null,map:{},auto:true,update:false,cols:{},res:null,name:''},
 cek:{from:'',to:'',dur:3,lv:{'Manager':false,'Lead Specialist':true,'Specialist':true,'Staff':true},bp:''},
 rw:{q:'',field:'',page:1,sort:null},
 bp:{name:'*',view:'gantt',from:'',span:28,f:'all',pic:'',page:1,month:''},
 master:{tab:'umum',year:0,confirm:'',fb:null,bk:'',bkmsg:'',refmsg:'',ok:'',err:''},
 pen:{year:0,bp:'',ys:'',p1:1,p2:1,p3:1,sel:null,draft:null,msg:''},
 cap:{tab:'unit',year:0,q:0,fy:false,mode:'akum',lv:null,lvp:'',per:'',how:false,pgP:1,pgO:1}};
const PAGES={},ACT={},CHG={},INP={};
const $=(s,r)=>(r||document).querySelector(s);
const val=id=>{const e=document.getElementById(id);return e?e.value.trim():''};
const chk=id=>{const e=document.getElementById(id);return !!(e&&e.checked)};
const opts=(list,sel,blank)=>(blank!=null?`<option value="">${esc(blank)}</option>`:'')+list.map(x=>{const v=typeof x==='object'?x.v:x,l=typeof x==='object'?x.l:x;return `<option value="${esc(v)}"${String(v)===String(sel)?' selected':''}${typeof x==='object'&&x.ex?' data-ex="1"':''}>${esc(l)}</option>`}).join('');
/* Tahun IKU yang sudah lewat otomatis tidak aktif mulai 1 Januari (WIB), dihitung saat tampil dan tidak mengubah data.
   active:false = dimatikan manual. keep:true = dinyalakan lagi manual setelah tahunnya lewat, jadi tidak mati sendiri. */
const yearNow=()=>+(NOW_OVERRIDE||new Date(Date.now()+7*36e5).toISOString()).slice(0,4);
const yActive=y=>{const c=DB.kpi[y];return !!c&&c.active!==false&&(+y>=yearNow()||!!c.keep)};
function ySetActive(y,on){const c=kcfg(y);c.active=on;if(on&&+y<yearNow())c.keep=true;else delete c.keep}
function defYear(){const y=+today().slice(0,4);if(DB.kpi[y])return y;const ys=Object.keys(DB.kpi).map(Number).sort((a,b)=>a-b);return ys.find(x=>x>y)||ys[ys.length-1]||y} // tahun kalender berjalan
function defQ(y){const ty=+today().slice(0,4);return ty===+y?qOfDate(today()):(ty>y?4:1)}
const yearOpts=(keep,all)=>Object.keys(DB.kpi).map(Number).sort((a,b)=>b-a).filter(y=>all||yActive(y)||(keep!==''&&keep!=null&&+keep===y)).map(y=>({v:y,l:'IKU '+y+(yActive(y)?'':' (inactive)'),a:!yActive(y)}));
function sqTree(wts,W,H){const n=wts.length,tot=wts.reduce((a,b)=>a+b,0),k=W*H/tot,a=wts.map(x=>x*k),R=[];
 const worst=(row,side)=>{const s=row.reduce((p,q)=>p+q,0);return Math.max(side*side*Math.max(...row)/(s*s),s*s/(side*side*Math.min(...row)))};
 let x=0,y=0,w=W,h=H,i=0;
 while(i<n){const side=Math.min(w,h);let row=[a[i]],j=i+1;while(j<n&&worst(row.concat(a[j]),side)<=worst(row,side)){row.push(a[j]);j++}
  const sm=row.reduce((p,q)=>p+q,0);
  if(w>=h){const cw=sm/h;let yy=y;for(const ar of row){const rh=ar/cw;R.push([x,yy,cw,rh]);yy+=rh}x+=cw;w-=cw}
  else{const rh=sm/w;let xx=x;for(const ar of row){const cw=ar/rh;R.push([xx,y,cw,rh]);xx+=cw}y+=rh;h-=rh}
  i=j}
 return R}
function pager(total,page,per,key,compact){
 const pages=Math.max(1,Math.ceil(total/per));const a=(page-1)*per+1,b0=Math.min(total,page*per);
 const sel=`<select class="pgsel" aria-label="Choose page" data-c="pgsel" data-k="${key}">${Array.from({length:pages},(_,i)=>`<option value="${i+1}"${i+1===page?' selected':''}>${i+1}</option>`).join('')}</select>`;
 const ic=n=>`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${n}</svg>`;
 const L1='<path d="M15 6l-6 6 6 6"/>',L2='<path d="M11 6l-6 6 6 6M19 6l-6 6 6 6"/>',R1='<path d="M9 6l6 6-6 6"/>',R2='<path d="M13 6l6 6-6 6M5 6l6 6-6 6"/>';
 const b=(lab,svg,go,off)=>`<button class="btn pgb" aria-label="${lab}" title="${lab}" data-a="pg" data-k="${key}" data-go="${go}" data-pages="${pages}"${off?' disabled':''}>${ic(svg)}</button>`;
 const first=page<=1,last=page>=pages;
 return `<div class="pg${compact?' cpt':''}">${compact?'':`<span class="pgi">${total?`Showing ${a}–${b0} of ${total}`:'No data'}</span>`}${b('First page',L2,'first',first)}${b('Previous page',L1,'prev',first)}<span class="pgn">${compact?'':'<span class="pgl">Page </span>'}${sel} of ${pages}</span>${b('Next page',R1,'next',last)}${b('Last page',R2,'last',last)}</div>`;
}
var FN={};
function fileBtn(id,dc,accept,label){return `<div class="fb"><span>${label}</span><div class="fp"><input id="${id}" type="file" accept="${accept}" data-c="${dc}" tabindex="-1"><button type="button" class="btn" data-a="pickfile" data-for="${id}">Choose file</button><span class="fn">${FN[id]?esc(FN[id]):'No file chosen'}</span></div></div>`}
ACT.pickfile=a=>{const e=document.getElementById(a.dataset.for);if(e)e.click()};
CHG.pgsel=a=>{const [o,kk]=a.dataset.k.split('.');S[o][kk]=Math.max(1,+a.value||1);render()};
const slice=(L,page,per)=>L.slice((page-1)*per,page*per);
/* sh: versi pendek untuk tabel ("Overdue 12d"), lengkapnya di tooltip */
function stTag(t,sh){const s=status(t);if(sh&&s.k==='od'&&s.n>0)return `<span class="tag st-od" title="${esc(s.label)}">Overdue ${s.n}d</span>`;return `<span class="tag st-${s.k}"${s.date?` title="Completed ${esc(dshowE(s.date,1))}"`:''}>${esc(s.label)}</span>`}
const BDGP=[['#CAF0F8','#03045E'],['#FFD9D2','#7A2418'],['#FFE8B8','#6B4300'],['#D4F0D8','#1E5B2C'],['#E4DBFA','#43287F'],['#C9DEF7','#12356B'],['#FBD7EA','#7A1F55'],['#D6EFEA','#14554B']];
const bpColor=n=>{let ix=DB.bps.findIndex(b=>b.name===n);if(ix<0)ix=0;return BDGP[ix%BDGP.length]};
function toast(m,kind,ms){S.toast=m;const old=$('.toast');if(old)old.remove();const d=document.createElement('div');d.className='toast'+(kind==='err'?' err':'');d.setAttribute('role','status');d.textContent=m;document.body.appendChild(d);setTimeout(()=>{d.remove();if(S.toast===m)S.toast=''},ms||3200)}
function saveFile(name,text,mime){
 return (async()=>{
  try{if(window.claude&&claude.use){const d=await claude.use('downloads');if(d){await d.save({filename:name,data:new Blob([text],{type:mime||'text/plain'})});return true}}}catch(e){}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:mime||'text/plain'}));a.download=name;document.body.appendChild(a);a.click();a.remove();return true}catch(e){return false}
 })();
}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){return false}}

function shell(main,kpi){
 const on=k=>S.page===k||(k==='ringkasan'&&S.page==='bp');
 const adm=Remote.on?Remote.role==='admin':true;
 const nav=(k,l)=>`<a href="#${k}" class="${on(k)?'on':''}" data-a="nav" data-p="${k}">${on(k)?'<s></s>':''}${l}${k==='master'&&updAvail()?'<i class="udot" title="Update available"></i>':''}</a>`;
 const logo=LOGO;
 const me=Remote.on?`<div class="me"><i>${Remote.role==='admin'?'AD':'US'}</i><span>${Remote.role==='admin'?'Admin':'User'}<small id="sync">${syncText()}</small><small class="ver">${esc(APP_VERSION)}</small></span><button class="btn" data-a="logout">Sign out</button></div>`:'';
 const sim=DB.now?`<span class="chip"><span class="cl">Simulation </span><b>${dshowE(DB.now)} ${DB.now.slice(0,4)}</b></span>`:'';
 const wr=Store.ok||Remote.on?'':'<span class="chip warn">Browser storage is off. Data is lost when you close this page.</span>';
 const hm=main.match(/<h1>([\s\S]*?)<\/h1>/),ttl=hm?hm[1]:'';if(hm)main=main.replace(hm[0],'');
 return `<div class="app"><div class="shell"><header class="top"><div class="lg"><i>${logo}</i></div><div class="tab"><small>Ticket Ops</small><b>${ttl}</b></div><nav class="nv" aria-label="Main menu">${nav('ringkasan','Dashboard')}${nav('cek','Workload')}${nav('tiket','Issues')}${nav('riwayat','History')}${nav('report','Report')}${adm?nav('impor','Import'):''}${adm?nav('master','Settings'):''}<small>IKU</small>${adm?nav('penandaan','Assignment'):''}${nav('capaian','Performance')}</nav><div class="who">${wr}${sim}${Remote.on&&Remote.role!=='admin'?`<span class="ldn"><input id="ref_u" type="file" accept=".csv,.txt,text/csv" data-c="reffileu" tabindex="-1"><button type="button" class="btn" data-a="pickfile" data-for="ref_u" title="Load staff names from a file with code, name, and alias columns. Saved in this browser only."><span class="x1">Load names</span><span class="x2">Names</span></button></span>`:''}<span class="asof" title="Last import that added or updated tickets"><small><span class="x1">Data </span>as of</small><b>${impAsOf(1,DMON)||'No imports yet'}<span class="x1">${impAsOf()?impAsOf().slice(impAsOf(1).length):''}</span></b></span><button type="button" class="tourq" data-a="tour" aria-label="Take the tour" title="Take the tour">?</button>${me}</div></header><main class="mn" id="mn">${main}</main></div><button class="mfab" data-a="mmenu" aria-label="Menu" aria-haspopup="menu"><s></s><s></s><s></s></button></div>`;
}
const KPIPAGES=['penandaan','capaian'];
var NAVPOS=null;
function placeTab(){
 const nv=$('.nv'),a=nv&&$('a.on',nv),t=nv&&$('.tabh',nv);if(!t)return;
 if(!a||getComputedStyle(t).display==='none'){t.style.display='none';NAVPOS=null;return}
 const l=a.offsetLeft,w=a.offsetWidth;
 if(NAVPOS&&(NAVPOS.l!==l||NAVPOS.w!==w)){t.style.transition='none';t.style.left=NAVPOS.l+'px';t.style.width=NAVPOS.w+'px';void t.offsetWidth}
 t.style.transition='';t.style.left=l+'px';t.style.width=w+'px';NAVPOS={l,w};
}
function fitAtt(){
 if(S.page!=='ringkasan')return;
 document.querySelectorAll('.att2 .bdgs').forEach(c=>{
  c.querySelectorAll('.more').forEach(m=>m.remove());c.querySelectorAll('.bdg').forEach(b=>b.style.display='');
  const all=[...c.querySelectorAll('.bdg')];if(!all.length||c.scrollHeight<=c.clientHeight+1)return;
  const m=document.createElement('button');m.className='bdg more';if(c.dataset.k==='due'){m.dataset.a='card';m.dataset.k='week'}else{m.dataset.a='attbp';m.dataset.k=c.dataset.k;m.dataset.bp=''}m.style.setProperty('--bg','#D2E3EE');m.style.setProperty('--fg','#03045E');
  c.appendChild(m);let n=all.length,g=0;
  while(n>0&&g++<80){all[n-1].style.display='none';n--;m.innerHTML='<span>More</span><b>+'+(all.length-n)+'</b>';if(c.scrollHeight<=c.clientHeight+1)break}
 });
}
function fitBeban(){
 if(S.page!=='ringkasan')return;const c=$('.card.beban');if(!c)return;
 const rows=[...c.querySelectorAll('.hrow')];rows.forEach(r=>r.style.display='flex');
 let n=rows.length,g=0;
 while(n>1&&c.scrollHeight>c.clientHeight+1&&g++<20){rows[--n].style.display='none'}
}
/* 0: muat, 1: tidak muat, 2: muat tapi nama terpotong di tengah kata */
function fitTile(b,w,h){
 const n=b.querySelector('b'),s=b.querySelector('span:not(.ltd)');if(!n||!s)return 0;
 const m=Math.min(w,h),fs=Math.max(14,Math.min(30,Math.round(m*.26)));
 const modes=[['',fs,13],['',fs,12],['',Math.min(fs,22),11],['',Math.min(fs,18),10],['sm',18,11],['sm',16,10],['',Math.min(fs,18),10,1],['sm',16,10,1]];
 for(const [cl,nf,sf,aw] of modes){b.className='bx '+cl;n.style.fontSize=nf+'px';s.style.fontSize=sf+'px';s.style.overflowWrap=aw?'anywhere':'';
  if(b.scrollHeight<=b.clientHeight+1&&b.scrollWidth<=b.clientWidth+1&&s.scrollWidth<=s.clientWidth+1)return aw?2:0}
 return 1;
}
function fitTree(){
 if(S.page!=='ringkasan')return;const t=$('.tree');if(!t)return;
 const bx=[...t.querySelectorAll('.bx')];if(!bx.length)return;
 const vals=bx.map(b=>+b.dataset.n),tot=vals.reduce((a,c)=>a+c,0),fl=Math.max(1,Math.round(tot*.07)),W=t.clientWidth;
 if(W<50)return;
 const base=Math.round(W<520?W*1.05:W<800?330:280);t.style.minHeight=base+'px';
 const wts=vals.map(v=>Math.max(v,fl));let H=Math.max(t.clientHeight,base);
 const lay=()=>{const R=sqTree(wts,W,H);let bad=0,cut=0;
  bx.forEach((b,i)=>{const r=R[i];b.style.left=(r[0]/W*100).toFixed(3)+'%';b.style.top=(r[1]/H*100).toFixed(3)+'%';b.style.width=(r[2]/W*100).toFixed(3)+'%';b.style.height=(r[3]/H*100).toFixed(3)+'%'});
  t.style.height=H+'px';
  bx.forEach((b,i)=>{const f=fitTile(b,R[i][2]-6,R[i][3]-6);if(f===1)bad++;else if(f)cut++});
  return bad?1:cut?2:0};
 let ok=0,r=1;for(let k=0;k<10;k++){r=lay();if(r!==1){ok=H;break}H=Math.round(H*1.1)}
 // layar HP: kalau ada nama yang terpotong di tengah kata, coba sedikit lebih tinggi dulu
 if(r===2&&W<520){for(let k=0;k<6&&r;k++){H=Math.round(H*1.06);r=lay()}if(r){H=ok;lay()}}
 t.style.height='';t.style.minHeight=H+'px';
}
function fitCk(){
 if(S.page!=='cek'||!FIT())return;const col=$('.ckr');if(!col)return;const cs=col.querySelectorAll(':scope>.card');if(cs.length<2)return;
 const rows=c=>[...c.querySelectorAll(':scope>.rrow')];
 let g=0;while(cs[0].offsetHeight>col.clientHeight*.6&&rows(cs[0]).length>1&&g++<20)rows(cs[0]).pop().remove();
 g=0;while(cs[1].scrollHeight>cs[1].clientHeight+1&&rows(cs[1]).length>1&&g++<30)rows(cs[1]).pop().remove();
}
function introTip(){
 const mn=document.querySelector('#app .mn');if(!mn)return;
 const el=[...mn.querySelectorAll('.sub,.sep')].find(e=>!e.closest('.card')&&!e.previousElementSibling);
 if(!el)return;
 const text=el.textContent.replace(/\s+/g,' ').trim();if(!text||(S.page==='ringkasan'&&/No data yet/.test(text)))return;
 const ic=document.createElement('span');ic.className='inf pgtip';ic.tabIndex=0;ic.setAttribute('role','img');ic.setAttribute('aria-label','About this page');ic.setAttribute('data-tip',text);ic.textContent='i';
 el.remove();
 if(innerWidth<=1320){const top=document.querySelector('#app .top');if(top){top.appendChild(ic);return}}
 let bar=[...mn.querySelectorAll('.bar')].find(b=>!b.closest('.card'));
 if(bar){const ex=bar.querySelector('.inf');if(ex){ex.setAttribute('data-tip',text+' '+(ex.getAttribute('data-tip')||''));return}bar.appendChild(ic);return}
 const ttl=mn.querySelector('.ttl');if(ttl)ttl.appendChild(ic)}
function render(){hpHide();
 try{ddClose()}catch(e){}
 if(Remote.on&&!Remote.authed){tourEnd();$('#app').innerHTML=loginView();return}
 if(Remote.on&&Remote.role!=='admin'&&(S.page==='master'||S.page==='penandaan'||S.page==='impor'))S.page='ringkasan';if(S.page==='impor'&&innerWidth<=1320)S.page='ringkasan';
 const fn=PAGES[S.page]||PAGES.ringkasan;
 const sx=document.querySelector('#app .rpsx'),sx0=sx&&{k:sx.dataset.k,l:sx.scrollLeft};const sc=window.scrollY;const pg0=S.page,isc=[...document.querySelectorAll('#app aside, #app .att, #app .sc')].map(e=>({sig:(e.querySelector('h2,h3')||{}).textContent||'',t:e.scrollTop}));const ae=document.activeElement;const aid=ae&&ae.id;let sel=null;try{sel=ae&&ae.selectionStart}catch(e){}
 $('#app').innerHTML=shell(fn(),KPIPAGES.includes(S.page)||(S.page==='master'&&S.master.tab==='kpi'));
 window.scrollTo(0,sc);
 if(pg0===S.page){const el=[...document.querySelectorAll('#app aside, #app .att, #app .sc')];isc.forEach((x,i)=>{const e=el[i];if(x.t>0&&e&&((e.querySelector('h2,h3')||{}).textContent||'')===x.sig)e.scrollTop=x.t})}
 document.querySelectorAll('#app input:not([type=checkbox]):not([type=file]),#app textarea').forEach(e=>e.setAttribute('autocomplete','off'));

 document.querySelectorAll('#app input[data-clr]').forEach(i=>{const w=document.createElement('span');w.className='clr';w.style.width=i.style.width;i.style.width='100%';i.parentNode.insertBefore(w,i);w.appendChild(i);const b=document.createElement('button');b.type='button';b.className='clx';b.setAttribute('aria-label','Clear');b.innerHTML='<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7"/></svg>';b.hidden=!i.value;w.appendChild(b)});
 rpSx(sx0);introTip();guideBar();fitCk();fitTree();fitAtt();fitBeban();fitBp();rgAnim();if(typeof fitTk==='function')fitTk();
 if(S.pen&&S.pen.msg){toast(S.pen.msg,S.pen.merr?'err':'');S.pen.msg='';S.pen.merr=false}
 if(S.master&&(S.master.ok||S.master.err)){const e=S.master.err;toast(e||S.master.ok,e?'err':'');S.master.ok='';S.master.err=''}
 if(aid){const e=document.getElementById(aid);if(e&&e.type!=='date'){e.focus();try{if(sel!=null)e.setSelectionRange(sel,sel)}catch(x){}}}
 tourPlace();
}
ACT.mmenu=btn=>{if(DD&&DD.sel===btn){ddClose();return}ddClose();
 const adm=Remote.on?Remote.role==='admin':true;
 const it=(k,l)=>`<a href="#${k}" class="${(S.page===k||(k==='ringkasan'&&S.page==='bp'))?'on':''}" data-a="nav" data-p="${k}">${l}${k==='master'&&updAvail()?'<i class="udot" title="Update available"></i>':''}</a>`;
 const me=Remote.on?`<div class="mme"><i>${Remote.role==='admin'?'AD':'US'}</i><span>${Remote.role==='admin'?'Admin':'User'}<small>${esc(syncText())}</small></span><button class="btn" data-a="logout">Sign out</button></div>`:'';
 const sim=DB.now?`<div class="msim">Simulation <b>${dshowE(DB.now)} ${DB.now.slice(0,4)}</b></div>`:'';
 const wr=Store.ok||Remote.on?'':'<div class="msim bad">Browser storage is off. Data is lost when you close this page.</div>';
 const bd=document.createElement('div');bd.className='msheet';
 bd.innerHTML=`<div class="mbd" data-x></div><nav class="mpn" aria-label="Main menu"><i class="mgr"></i>${it('ringkasan','Dashboard')}${it('cek','Workload')}${it('tiket','Issues')}${it('riwayat','History')}${it('report','Report')}${adm?it('master','Settings'):''}<b class="mgl">IKU</b>${adm?it('penandaan','Assignment'):''}${it('capaian','Performance')}<div class="mft">${wr}${sim}${me}${Remote.on&&Remote.role!=='admin'?`<div class="ldn m"><input id="ref_um" type="file" accept=".csv,.txt,text/csv" data-c="reffileu" tabindex="-1"><button type="button" class="btn" data-a="pickfile" data-for="ref_um">Load staff names (CSV)</button></div>`:''}${updAvail()?'<button type="button" class="mupd" data-a="goupd"><span><i class="udot"></i>Update available</span><span aria-hidden="true">›</span></button>':''}<div class="masof"><span>${impAsOf(1,DMON)?'Data <i>as of </i>'+impAsOf(1,DMON):'No imports yet'}</span><span class="mvr" title="App version">${esc(APP_VERSION)}</span><button type="button" class="lnk" data-a="tour">Take the tour</button></div></div></nav>`;
 document.body.appendChild(bd);btn.setAttribute('aria-expanded','true');DD={el:bd,sel:btn};
 bd.addEventListener('click',e=>{if(e.target.closest('[data-x]'))ddClose()})};
const ovHave=()=>(history.state&&history.state.ov)||0; // jumlah lapisan yang tercatat di riwayat, lihat ovSync di 06-boot
function go(p){S.page=p;if(location.hash!=='#'+p){try{if(ovHave())history.replaceState(null,'','#'+p);else location.hash=p}catch(e){}}window.scrollTo(0,0);render()}
ACT.goupd=()=>{Object.assign(S.master,{tab:'data',ed:null});go('master')};
ACT.nav=a=>go(a.dataset.p);
ACT.pg=a=>{const [o,k]=a.dataset.k.split('.');const go=a.dataset.go,pg=+a.dataset.pages||1;S[o][k]=go==='first'?1:go==='last'?pg:Math.max(1,Math.min(pg,S[o][k]+(go==='prev'?-1:1)));render()};
const cardNames={late:'Overdue',today:'Due Today',week:'Due This Week',run:'In Progress',soon:'Upcoming'};
function weekRange(td=today()){const dw=dow(td);if(dw===6||dw===0){const ws=addDays(td,dw===6?2:1);return {ws,we:addDays(ws,4),next:true}}return {ws:td,we:addDays(td,5-dw),next:false}}
function cardTest(t,k,td=today()){if(k==='late')return lateT(t,td);if(k==='today')return t.end===td;if(k==='week'){const w=weekRange(td);return t.end>=w.ws&&t.end<=w.we}if(k==='run')return t.start<=td&&t.end>=td;if(k==='soon')return t.start>td;return true}

/* ============ Dashboard (teksnya berbahasa Inggris) ============ */
const DMON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dshowE=(s,y)=>s?s.slice(8)+' '+DMON[+s.slice(5,7)-1]+(y?' '+s.slice(0,4):''):'–';
const pctE=x=>(x*100).toFixed(1)+'%';
const nTk=n=>n+(n===1?' ticket':' tickets');
/* pekerjaan yang masih terbuka di akhir tanggal d. End date dan tanggal mulai yang diubah setelah d dikembalikan dari History */
function openAt(d){
 const back=new Map();
 for(const h of DB.history){const k=h.field==='End date'?'end':h.field==='Tanggal mulai'?'start':'';if(!k)continue;
  const x=new Date(String(h.ts).split('#')[0]);if(isNaN(x)||fmtD(x)<=d)continue;
  const o=back.get(h.id)||{};o[k]=h.from;back.set(h.id,o)} // History urut dari yang terbaru, jadi nilai terakhir yang tertulis adalah nilai pada tanggal d
 return DB.tickets.filter(t=>T(t.type).dash&&counted(t)&&(!isDate(t.rec)||t.rec<=d)&&!(t.done&&t.done<=d)&&!(t.cx&&String(t.cx)<=d)).map(t=>back.has(t.id)?Object.assign({},t,back.get(t.id)):t)}
const vsWeek=(n,p)=>n===p?'Same as last week':Math.abs(n-p)+(n>p?' more':' fewer')+' than last week';
/* busur capaian: isian = realisasi, garis di luar busur = target triwulan */
const RG={SW:200,W:312,H:172,cx:156,cy:140,r:98,w:24,kn:10};
function ringSvg(p,t,has){
 const {SW,cx,cy,r,w}=RG,cl=x=>Math.max(0,Math.min(1,x)),v=has?cl(p):0,tv=cl(t/100);
 const at=(q,f)=>{const a=(f*SW-SW/2)*Math.PI/180;return [(cx+q*Math.sin(a)).toFixed(1),(cy-q*Math.cos(a)).toFixed(1)]};
 const arc=f=>`M${at(r,0)}A${r} ${r} 0 ${f*SW>180?1:0} 1 ${at(r,f)}`;
 let tk='';for(let i=0;i<=20;i++){const f=i/20;if(Math.abs(f-tv)>.02)tk+=`M${at(116,f)}L${at(120,f)}`}
 const [lx,ly]=at(130,tv),side=Math.abs(tv-.5)<.06?'middle':tv<.5?'end':'start';
 const g=t-p*100,n1=x=>Math.abs(x).toFixed(1),z=n1(g)==='0.0';
 const cap=!has?'No data yet':z?'On target':g>0?`Gap to Target: ${n1(g)} pp`:`Exceeded by ${n1(g)} pp`;
 return `<div class="rgs"><svg viewBox="0 0 312 172" role="img" aria-label="Cumulative achievement ${pctE(p)}, target ${t} percent. ${cap}"><defs><pattern id="rgh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#EEF5F9"/><rect width="2" height="6" fill="#CFE1EB"/></pattern><linearGradient id="rgg" gradientUnits="userSpaceOnUse" x1="56" y1="0" x2="256" y2="0"><stop offset="0" stop-color="#0096C7"/><stop offset="1" stop-color="#48CAE4"/></linearGradient></defs>
<path d="${tk}" stroke="#C3D5E0" stroke-width="1.2" fill="none"/><path d="${arc(1)}" fill="none" stroke="url(#rgh)" stroke-width="${w}" stroke-linecap="round"/>${v>0?`<path d="${arc(v)}" fill="none" stroke="url(#rgg)" stroke-width="${w}" stroke-linecap="round"/>`:''}
<path d="M${at(113,tv)}L${at(124,tv)}" stroke="#03045E" stroke-width="3" stroke-linecap="round"/><text class="rgt" x="${lx}" y="${(+ly+(side==='middle'?0:4)).toFixed(1)}" text-anchor="${side}" fill="#03045E"><title>Quarterly target</title>${t}%</text>
${has?`<circle cx="${at(r,v)[0]}" cy="${at(r,v)[1]}" r="${RG.kn}" fill="#03045E" stroke="#fff" stroke-width="4"/>`:''}<text x="${cx}" y="134" text-anchor="middle" font-size="44" font-weight="600" letter-spacing="-1.5" fill="#03045E">${has?(p*100).toFixed(1):'0'}<tspan font-size="20" dx="3" dy="-15">%</tspan></text><text class="rgc" x="${cx}" y="158" text-anchor="middle" fill="#46597A">${cap}</text></svg>${v>0?`<canvas class="rgw" data-v="${v}" aria-hidden="true"></canvas>`:''}</div>`;
}
/* Air di dalam isian: garis muka air yang meliuk bergerak dari nol ke titik realisasi dengan lipatan cahaya di belakangnya,
   (RUN ms), diam sebentar di ujung (HOLD), memudar (OUT), lalu berulang dari nol. Digambar per piksel di canvas di atas isian SVG (isian SVG tetap ada kalau canvas tidak jalan).
   Waktunya ikut jam, jadi render ulang tidak membuatnya melompat. */
const RGA={raf:0,key:'',px:null,img:null,RUN:7000,HOLD:3000,OUT:1500,FOLD:[0,5,11,18,26,35,45],GAIN:[.48,.38,.34,.29,.23,.16,.1]};
function rgPixels(W,H,v){
 const {SW,cx,cy,r,w,kn}=RG,k=RG.W/W,out=[],hw=w/2,D=Math.PI/180,end=v*SW;
 const cap=d=>{const a=(d-SW/2)*D;return [cx+r*Math.sin(a),cy-r*Math.cos(a)]},c0=cap(0),c1=cap(end);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const X=(x+.5)*k,Y=(y+.5)*k,dx=X-cx,dy=Y-cy,q=Math.hypot(dx,dy);if(Math.abs(q-r)>hw+18)continue;
  const d=Math.atan2(dx,-dy)/D+SW/2;
  let e;if(d>=0&&d<=end)e=hw-Math.abs(q-r);else e=hw-Math.min(Math.hypot(X-c0[0],Y-c0[1]),Math.hypot(X-c1[0],Y-c1[1]));
  const cov=Math.min(1,Math.max(0,e/k+.5))*Math.min(1,Math.max(0,(Math.hypot(X-c1[0],Y-c1[1])-kn-1)/k+.5));
  if(cov>0)out.push((y*W+x)*4,d,Math.max(0,Math.min(31,Math.round((q-r+hw)/w*31))),cov*255)}
 return new Float32Array(out)}
function rgDraw(cv,now){
 const v=+cv.dataset.v,dpr=Math.min(2,window.devicePixelRatio||1),W=Math.round(cv.clientWidth*dpr),H=Math.round(W*RG.H/RG.W);if(!W)return;
 if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 const g=cv.getContext('2d'),key=W+'|'+v;if(RGA.key!==key){RGA.key=key;RGA.px=rgPixels(W,H,v);RGA.img=g.createImageData(W,H)}
 const px=RGA.px,o=RGA.img.data,end=v*RG.SW,sc=Math.min(1,end/70),F=RGA.FOLD,G=RGA.GAIN,n=F.length;
 const {RUN,HOLD,OUT}=RGA,c=now%(RUN+HOLD+OUT),m=Math.min(1,c/RUN),ez=m*m*(3-2*m)*.6+m*.4;
 const front=-8+(end+14)*ez,q=Math.max(0,(c-RUN-HOLD)/OUT),fade=1-q*q*(3-2*q),t=now/1000;
 /* posisi tiap lipatan per baris melintang busur */
 const L=[];for(let i=0;i<n;i++){const row=new Float32Array(32),amp=(3.6-i*.25)*sc;for(let j=0;j<32;j++){const u=j/31;row[j]=front-F[i]*sc+amp*Math.sin(u*3.6+t*.9-i*.42)+3*sc*(u-.5)*Math.sin(t*.6-i*.3)}L.push(row)}
 const wd=5.5*sc+.8;
 for(let a=0;a<px.length;a+=4){
  const p=px[a],d=px[a+1],j=px[a+2],f=Math.max(0,Math.min(1,d/RG.SW));
  /* di depan muka air: biru tua; di belakangnya: pucat di pangkal, makin pekat ke arah muka air */
  let R=0,Gg=119+f*50,B=182+f*32;const e0=L[0][j]-d;
  if(e0>-1){const on=Math.min(1,e0+1)*fade,h=front>1?Math.max(0,Math.min(1,d/Math.max(front,40))):0;
   let l=0;for(let i=0;i<n;i++){const e=L[i][j]-d;if(e>=0)l+=G[i]*Math.exp(-e/wd);else if(e>-.6)l+=G[i]*(1+e/.6)}
   const R1=178-h*178,G1=234-h*76,B1=246-h*34;
   l=Math.min(.85,l);const ln=e0<1?Math.max(0,1-Math.abs(e0-.2)/.8)*.75:0;l=Math.max(l,ln);
   R+=(R1+(255-R1)*l-R)*on;Gg+=(G1+(255-G1)*l-Gg)*on;B+=(B1+(255-B1)*l-B)*on}
  o[p]=R;o[p+1]=Gg;o[p+2]=B;o[p+3]=px[a+3]}
 g.putImageData(RGA.img,0,0)}
function rgAnim(){
 cancelAnimationFrame(RGA.raf);const cv=document.querySelector('.rgw');if(!cv)return;
 if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){rgDraw(cv,RGA.RUN);return}
 const f=()=>{if(!cv.isConnected)return;rgDraw(cv,Date.now());RGA.raf=requestAnimationFrame(f)};f()}
const FIT=()=>innerWidth>=1321&&innerHeight>=800;
/* paging bersama: mode satu layar = baris mengikuti tinggi area (5 sampai 40), mode scroll = 25 baris */
const PERS={tiket:12,riwayat:10,bp:12};
const perOf=k=>FIT()?PERS[k]:25;
function fitRows(k,box,head,row){
 if(!FIT()||!box||!head||!row)return false;const rh=row.offsetHeight;if(!rh)return false;
 const n=Math.min(40,Math.max(5,Math.floor((box.clientHeight-head.offsetHeight-2)/rh)));
 if(n===PERS[k])return false;PERS[k]=n;return true}
function qbarHtml(y){
 const cq=defQ(y);
 const cells=[1,2,3,4].map(i=>{const st=quarterStarted(y,i);const u=st?unitCapaian(y,'akum',i):null;const v=!st?'Not started':u.hasData?pctE(u.unit):'No data';return `<a href="#capaian" data-a="qgo" data-y="${y}" data-q="${i}" class="${i===cq?'on':''}"><b>Q${i}</b><span>${v}</span></a>`}).join('');
 return `<div class="qbar"><div><span class="y">IKU ${y}</span><small>Cumulative achievement</small></div><div class="qs">${cells}</div></div>`;
}
ACT.ckcopy=async a=>{const t=a.dataset.t;let ok=await copyText(t);if(!ok){try{const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();ok=document.execCommand('copy');x.remove()}catch(e){}}toast(ok?'Copied: '+t:'Could not copy. Copy it manually: '+t)};
ACT.qgo=a=>{Object.assign(S.cap,{tab:'unit',year:+a.dataset.y,q:+a.dataset.q,mode:'akum',fy:false});go('capaian')};
PAGES.ringkasan=()=>{
 const td=today(),w=weekRange();
 const past=openAt(addDays(td,-7));
 const units=DB.tickets.filter(t=>!t.done&&!t.cx&&T(t.type).dash&&counted(t));
 const unitsB=units.filter(bpOk);
 const c={late:0,today:0,week:0,run:0,soon:0};
 for(const t of units)for(const k in c)if(cardTest(t,k))c[k]++;
 const p7={late:0,today:0,week:0,run:0,soon:0};for(const t of past)for(const k in p7)if(cardTest(t,k,addDays(td,-7)))p7[k]++;
 const kcard=(i,k,l)=>`<button class="cd k${i}${k==='late'&&c.late?' r':''}" data-a="card" data-k="${k}"><b>${c[k]}</b><span>${l}</span>${past.length?`<small title="Last week: ${p7[k]}">${vsWeek(c[k],p7[k])}</small>`:''}</button>`;
 const bpc=new Map();for(const t of unitsB){const o=bpc.get(t.bp)||{n:0,late:0};o.n++;if(lateT(t,td))o.late++;bpc.set(t.bp,o)}
 const arr=[...bpc.entries()].sort((a,b)=>b[1].n-a[1].n);
 const mxl=Math.max(1,...arr.map(e=>e[1].n)),TRC=[['#EAF6FA','#03045E'],['#CAF0F8','#03045E'],['#90E0EF','#03045E'],['#0077B6','#fff']];
 const tree=arr.map(([n,o])=>{const c=TRC[Math.max(0,Math.ceil(4*o.n/mxl)-1)];return `<button class="bx" data-n="${o.n}" style="background:${c[0]};color:${c[1]}" data-a="openbp" data-bp="${esc(n)}"><b>${o.n}</b><span>${n?esc(n):'(No BP)'}</span>${o.late?`<span class="ltd" role="img" aria-label="${o.late} overdue" title="${o.late} overdue">${o.late}</span>`:''}</button>`}).join('');
 const od=DB.tickets.filter(t=>counted(t)&&!t.done&&!t.cx&&lateT(t,td)).sort((a,b)=>a.end<b.end?1:-1);
 const ny=DB.tickets.filter(t=>counted(t)&&!t.cx&&T(t.type).kpi&&(t.kpiYear===''||t.kpiYear==null));
 const bpBadges=(L,kind)=>{const m=new Map();for(const t of L)m.set(t.bp,(m.get(t.bp)||0)+1);
  return [...m.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([n,v])=>{const p=bpColor(n);return `<button class="bdg" style="--bg:${p[0]};--fg:${p[1]}" data-a="attbp" data-k="${kind}" data-bp="${n?esc(n):'__none'}"><span>${n?esc(n):'(No BP)'}</span>${bpIsExt(n)?'<i class="exb" title="External BP, only tickets held by your unit are counted">ex</i>':''}<b>${v}</b></button>`}).join('')};
 const odH=bpBadges(od,'late'),nyH=bpBadges(ny,'nokpi');
 const nb=DB.tickets.filter(t=>counted(t)&&incomplete(t)),nbm=new Map();for(const t of nb)nbm.set(t.type,(nbm.get(t.type)||0)+1);
 const nbH=[...nbm.entries()].sort((a,b)=>b[1]-a[1]).map(([n,v])=>{const p=BDGP[0];return `<button class="bdg" style="--bg:${p[0]};--fg:${p[1]}" data-a="attnobp" data-t="${esc(n)}"><span>${esc(n)}</span><b>${v}</b></button>`}).join('');
 /* capaian unit (ring) */
 const y=+td.slice(0,4);if(!DB.kpi[y])DB.kpi[y]=defKpi(y);const q=defQ(y),tg=kcfg(y).targets.unit[q-1];const U=unitCapaian(y,'akum',q);
 const ringCard=`<section class="dk card"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><h2>Unit achievement</h2><div class="sub" style="margin:0">Through Q${q} ${y}</div></div><button class="lnk" data-a="nav" data-p="capaian">Details</button></div>
<div class="rg">${ringSvg(U.unit,tg,!!U.N)}</div></section>`;
 /* beban kerja 2 minggu */
 const days=workDays(td,addDays(td,9)).slice(0,5);const hol5=days.map(holName);
 const ppl=DB.people.filter(p=>p.level!=='Manager'&&!extAt(p));
 const hl=ppl.map(p=>{const a=new Array(days.length).fill(0);for(const t of (BYPIC.get(p.name)||[])){if(t.done||t.cx||t.type==='AD Request'||t.type==='RFC Request')continue;for(let i=0;i<days.length;i++)if(days[i]>=t.start&&days[i]<=t.end)a[i]++}return {p,a,m:Math.max(0,...a.filter((x,i)=>!hol5[i]))/(p.cap||1)}}).sort((a,b)=>b.m-a.m).slice(0,10);
 const cls=r=>r>=1?'l3':r>=.8?'l2':r>=.5?'l1':'l0';
 const heat=hl.length?`<div style="display:flex;gap:8px;margin:10px 0 6px;align-items:flex-end"><span style="width:90px;flex:none;font-size:11px;color:var(--mute);line-height:1.2">Next 5 days</span><span style="flex:1;display:flex;gap:4px">${days.map((d,i)=>`<span style="flex:1;text-align:center;font-size:11px;color:var(--mute)"${hol5[i]?` title="Holiday: ${esc(hol5[i])}"`:''}>${d.slice(8)}${hol5[i]?'<small style="display:block;font-size:9px;line-height:1">Off</small>':''}</span>`).join('')}</span></div>${hl.map(h=>`<div class="hrow"><span style="width:90px;flex:none;font-size:12px;color:var(--mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(nm(h.p.name))}">${esc(nm(h.p.name))}</span><span style="flex:1;display:flex;gap:4px">${h.a.map((n,i)=>hol5[i]?`<span class="lhd" title="Holiday: ${esc(hol5[i])}" style="flex:1;height:22px;border-radius:7px"></span>`:`<span class="${cls(n/(h.p.cap||1))}" title="${nTk(n)}" style="flex:1;height:22px;border-radius:7px"></span>`).join('')}</span></div>`).join('')}<div style="display:flex;align-items:center;gap:6px;margin-top:8px;font-size:11px;color:var(--mute)">Light <span class="l0" style="width:14px;height:14px;border-radius:5px"></span><span class="l1" style="width:14px;height:14px;border-radius:5px"></span><span class="l2" style="width:14px;height:14px;border-radius:5px"></span><span class="l3" style="width:14px;height:14px;border-radius:5px"></span> Full</div>`:'<p class="sub">No people in Settings yet.</p>';
 const dueL=units.filter(t=>cardTest(t,'week')).sort((a,b)=>a.end<b.end?-1:1);
 const dm=new Map();for(const t of dueL)dm.set(t.end,(dm.get(t.end)||0)+1);const dmx=Math.max(1,...dm.values());
 const DUEC=TRC;
 const dueH=[...dm.entries()].sort((a,b)=>a[0]<b[0]?-1:1).map(([d,n])=>{const p=DUEC[Math.max(0,Math.ceil(4*n/dmx)-1)];return `<button class="bdg" style="--bg:${p[0]};--fg:${p[1]}" data-a="attdue" data-d="${d}"><span>${dshowE(d)}</span><b>${n}</b></button>`}).join('');
 return `<div class="dsh"><div class="ttl"><div><h1>Dashboard</h1><p class="sub">Open work only. ${DB.tickets.length?'Counted types: '+(DB.types.filter(t=>t.dash).map(t=>esc(t.name)).join(', ')||'none')+'.':'No data yet. Add tickets in Issues.'}</p></div></div>
<div class="bento">
${kcard(1,'late','Overdue')}
${kcard(2,'today','Due Today')}
${kcard(3,'week',w.next?'Due Next Week':'Due This Week')}
${kcard(4,'run','In Progress')}
${kcard(5,'soon','Upcoming')}
<div class="card tm"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><h2>Open work by business process</h2><span class="tag">${nTk(unitsB.length)}</span></div>
${unitsB.length?`<div class="tree">${tree}</div>`:'<p class="sub">No open work.</p>'}</div>
${ringCard}
<div class="card beban"><div class="bh"><h2>Workload</h2><button class="lnk" data-a="nav" data-p="cek">Details</button></div>${heat}</div>
<div class="card att2"><div class="ah"><h2>Need Attention</h2></div>
<div class="ib"><div class="ih"><b>Overdue</b><span class="lt" style="margin:0">${nTk(od.length)}</span></div><div class="bdgs" data-k="late">${odH||'<p class="sub">None.</p>'}</div></div>
<div class="ib"><div class="ih"><b>IKU year not set</b><span class="tag">${nTk(ny.length)}</span></div><div class="bdgs" data-k="nokpi">${nyH||'<p class="sub">None.</p>'}</div></div>
${nb.length?`<div class="ib"><div class="ih"><b>Missing BP or parent</b><span class="tag warn">${nTk(nb.length)}</span></div><div class="bdgs" data-k="nobp">${nbH}</div></div>`:''}
<div class="ib"><div class="ih"><b>${w.next?'Due Next Week':'Due This Week'}</b><span class="tag">${nTk(dueL.length)}</span></div><div class="bdgs" data-k="due">${dueH||'<p class="sub">None.</p>'}</div></div></div>
${qbarHtml(y)}</div></div>`;
};
ACT.card=a=>{Object.assign(S.tiket,{cf:'',ct:'',rp:null,noext:false,card:a.dataset.k,q:'',status:'',bp:'',type:'',pic:'',page:1,mode:null,sel:null,nokpi:false,due:'',ld:''});go('tiket')};
ACT.attnobp=a=>{Object.assign(S.tiket,{cf:'',ct:'',rp:null,noext:false,card:'',q:'',status:'',bp:'__inc',type:a.dataset.t||'',pic:'',page:1,mode:null,sel:null,nokpi:false,due:'',ld:''});go('tiket')};
ACT.attbp=a=>{if(a.dataset.k==='nobp'){a.dataset.t='';return ACT.attnobp(a)}
 if(a.dataset.k==='nokpi'){const P=S.pen;P.year=P.year||defYear();P.ys='blank';P.bp=a.dataset.bp==='__none'?'':a.dataset.bp;P.p1=P.p2=P.p3=1;P.sel=null;P.draft=null;return go('penandaan')}
Object.assign(S.tiket,{cf:'',ct:'',rp:null,noext:false,card:'',q:'',status:a.dataset.k==='late'?'od':'',bp:a.dataset.bp,type:'',pic:'',page:1,mode:null,sel:null,nokpi:a.dataset.k==='nokpi',due:'',ld:''});go('tiket')};
ACT.attdue=a=>{Object.assign(S.tiket,{cf:'',ct:'',rp:null,noext:false,card:'',q:'',status:'',bp:'',type:'',pic:'',page:1,mode:null,sel:null,nokpi:false,due:a.dataset.d,ld:''});go('tiket')};
/* tampilkan satu tiket di Issues: semua saringan dilepas supaya tiketnya pasti terlihat */
const tkShow=id=>Object.assign(S.tiket,{cf:'',ct:'',nokpi:false,noext:false,due:'',ld:'',card:'',rp:null,q:id,status:'',bp:'',type:'',pic:'',page:1,mode:'view',sel:id,errs:[]});
ACT.openpen=a=>{const o=owner(byId(a.dataset.id))||byId(a.dataset.id);S.pen.year=S.pen.year||defYear();S.pen.ys='blank';S.pen.sel=T(o.type).kpi==='wp'?o.id:null;S.pen.draft=null;go('penandaan')};
ACT.openbp=a=>{S.bp.name=a.dataset.bp;S.bp.page=1;S.bp.from='';go('bp')};

/* ============ Cek kepadatan ============ */
function workDays(from,to){const out=[];for(let d=from,g=0;d<=to&&g<62;d=addDays(d,1),g++){const w=dow(d);if(DB.rules.weekend||(w!==0&&w!==6))out.push(d)}return out}
/* tiket yang dihitung sebagai beban pada tanggal d. Dipakai tabel Workload dan filter Issues supaya jumlahnya sama */
const loadOn=(t,d)=>!t.done&&!t.cx&&t.type!=='AD Request'&&t.type!=='RFC Request'&&d>=t.start&&d<=t.end;
/* avatar PIC: warna tetap per orang menurut urutannya di Settings */
const AVC=[['#EF6F6C','#D94F52'],['#4FA3F0','#2F7FDB'],['#8B6CF0','#6D45E0'],['#35B988','#1C9A6C'],['#EFA53A','#D9821B'],['#E262B4','#C63F98'],['#2FB3C4','#168A9C'],['#7C8DB0','#5A6B90']];
const avIni=n=>{const w=String(n).trim().split(/\s+/);if(w.length>1&&w[w.length-1].length<=2)return w[w.length-1].toUpperCase();if(/^P\d+$/i.test(n))return n.slice(1);return w.slice(0,2).map(x=>x[0]).join('').toUpperCase()};
const avatars=(L,max)=>{const m=L.length>max+1?max:L.length;return `<div class="avs" role="img" aria-label="${esc(L.map(p=>nm(p.name)).join(', '))}">${L.slice(0,m).map(p=>{const c=AVC[Math.max(0,DB.people.indexOf(p))%AVC.length];return `<span class="av" style="--a:${c[0]};--b:${c[1]}" data-tip="${esc(nm(p.name))}">${esc(avIni(nm(p.name)))}</span>`}).join('')}${L.length>m?`<span class="av mo" data-tip="${esc(L.slice(m).map(p=>nm(p.name)).join(', '))}">+${L.length-m}</span>`:''}</div>`};
/* info kotak beban: muncul saat hover, fokus, atau tap; angkanya membuka Issues */
const TKI='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/></svg>';
var HPOP=null,HPT=0;
function hpHide(){clearTimeout(HPT);if(!HPOP)return;HPOP.el.remove();document.querySelectorAll('.hg .hon').forEach(e=>e.classList.remove('hon'));document.querySelectorAll('.rphl').forEach(e=>e.remove());HPOP=null}
function hpShow(b){clearTimeout(HPT);if(HPOP&&HPOP.b===b)return;hpHide();
 const {p,d,n,q,r,c}=b.dataset,g=b.closest('.hg'),e=document.createElement('div');e.className='hpop';
 e.innerHTML=`<div class="hph"><b>${esc(nm(p))}</b><span>${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dow(d)]}, ${dshowE(d)}</span></div>`+`<div class="hpg"><div><span>${TKI}Tickets</span><button type="button" class="lnk" data-a="ldgo" data-p="${esc(p)}" data-d="${d}" aria-label="${nTk(+n)}, open in Issues">${n}</button></div><div><span><i class="${b.classList[1]}"></i>Capacity used</span><b>${q}%</b></div></div>`;
 e.style.visibility='hidden';document.body.appendChild(e);
 const R=b.getBoundingClientRect(),w=e.offsetWidth,H=e.offsetHeight,M=8;
 let y=R.bottom+6;if(y+H>innerHeight-M)y=Math.max(M,R.top-H-6);
 e.style.left=Math.max(M,Math.min(R.left+R.width/2-w/2,innerWidth-w-M))+'px';e.style.top=y+'px';e.style.visibility='';
 [b,g.querySelector(`.hgd[data-c="${c}"]`),g.querySelector(`.hn[data-r="${r}"]`)].forEach(x=>x&&x.classList.add('hon'));HPOP={b,el:e,y:R.top}}
ACT.ldgo=a=>{hpHide();Object.assign(S.tiket,{cf:'',ct:'',card:'',q:'',status:'',bp:'',type:'',pic:a.dataset.p,page:1,mode:null,sel:null,nokpi:false,noext:false,rp:null,due:'',ld:a.dataset.d});go('tiket')};
PAGES.cek=()=>{
 const c=S.cek;if(!c.from)c.from=today();if(!c.to)c.to=addDays(c.from,13);
 const MB=innerWidth<=1320;
 if(c.to<c.from)c.to=c.from;if(diffDays(c.from,c.to)>30)c.to=addDays(c.from,30);
 if(MB){const w5=workDays(c.from,addDays(c.from,14)).slice(0,5);if(w5.length)c.to=w5[w5.length-1]}
 const days=workDays(c.from,c.to);
 const hol=days.map(holName);const wi=days.map((d,i)=>i).filter(i=>!hol[i]);const wd=wi.map(i=>days[i]);const wl=a=>wi.map(i=>a[i]);
 const ppl=DB.people.filter(p=>c.lv[p.level]&&!extAt(p)&&(!c.bp||(p.teams&&p.teams.includes(c.bp))));
 const load=new Map();
 for(const p of ppl){const arr=new Array(days.length).fill(0);for(const t of (BYPIC.get(p.name)||[])){for(let i=0;i<days.length;i++)if(loadOn(t,days[i]))arr[i]++}load.set(p.name,arr)}
 const cls=r=>r>=1?'l3':r>=.8?'l2':r>=.5?'l1':'l0';
 const head=days.map((d,i)=>`<span class="hgd" data-c="${i}"${hol[i]?` title="Holiday: ${esc(hol[i])}"`:''}>${d.slice(8)}<small>${hol[i]?'Off':DMON[+d.slice(5,7)-1]}</small></span>`).join('');
 const rowsH=ppl.map((p,r)=>{const a=load.get(p.name),cap=p.cap||1,aw=wl(a),avg=aw.length?mean(aw)/cap:0,who=esc(nm(p.name));
  return `<span class="hn" data-r="${r}"><b title="${who}">${who}</b><small>${esc(p.level)}</small></span>${a.map((x,i)=>{const q=Math.round(x/cap*100),at=`data-r="${r}" data-c="${i}" data-d="${days[i]}" data-p="${esc(p.name)}"`;
   return hol[i]?`<span class="hc hol" role="img" aria-label="${who}, ${dshowE(days[i])}: holiday, ${esc(hol[i])}"></span>`:x?`<button type="button" class="hc ${cls(x/cap)}" ${at} data-n="${x}" data-q="${q}" aria-label="${who}, ${dshowE(days[i])}: ${nTk(x)}, ${q}% of capacity">${x}</button>`:`<span class="hc l0">0</span>`}).join('')}<span class="ha">${Math.round(avg*100)}%</span>`}).join('');
 const dur=Math.max(1,Math.min(+c.dur||1,wd.length||1));
 const LR={'Lead Specialist':0,'Specialist':1,'Staff':2};
 const cand=[];for(const p of ppl){const a=wl(load.get(p.name)),cap=p.cap||1;if(a.length<dur)continue;const ra=mean(a)/cap;let b=null;
  for(let i=0;i+dur<=a.length;i++){const w=a.slice(i,i+dur),av=mean(w)/cap;if(!b||av<b.avg-1e-9)b={p,i,from:wd[i],to:wd[i+dur-1],avg:av,max:Math.max(...w)/cap,raw:mean(w),ra,lr:LR[p.level]!=null?LR[p.level]:3}}
  if(b)cand.push(b)}
 const e0=cand.length?Math.min(...cand.map(r=>r.i)):0;
 cand.sort((x,y)=>((x.i-e0>dur)-(y.i-e0>dur))||x.lr-y.lr||x.i-y.i||x.avg-y.avg||x.max-y.max);
 const best=cand.slice(0,5);
 const over=days.map((d,i)=>({d,n:hol[i]?[]:ppl.filter(p=>load.get(p.name)[i]/(p.cap||1)>=1)})).filter(x=>x.n.length).sort((a,b)=>b.n.length-a.n.length||(a.d<b.d?-1:1));
 const filt=`<div class="card"><div class="ckf">
<label class="f" style="margin:0">From<input id="ck_from" type="date" value="${c.from}" data-c="ck"></label>
<label class="f" style="margin:0">To${MB?' (max. 5 working days)':''}<input id="ck_to" type="date" value="${c.to}" data-c="ck"${MB?' readonly':''}></label>
<label class="f" style="margin:0">Working days<input id="ck_dur" type="number" min="1" max="${MB?5:30}" value="${c.dur}" data-c="ck"></label>
<label class="f" style="margin:0">Business process team<select id="ck_bp" data-c="ck">${opts(bpList(),c.bp,'All')}</select></label>
<div class="lvg"><span class="sub" style="margin:0">PIC level</span><div>${LEVELS.filter(l=>l!=='Manager').map(l=>`<label class="chk"><input type="checkbox" data-c="cklv" data-l="${l}"${c.lv[l]?' checked':''}>${l}</label>`).join('')}</div></div><button class="btn" data-a="ckreset">Reset filters</button></div></div>`;
 const left=!ppl.length?`${filt}<div class="card"><p class="sub">No matching people. Add them in Settings.</p></div>`:`${filt}
<div class="card beban"><div class="bhd"><div><h2>Load per person per day</h2><span class="sub">Open tickets, colored by daily capacity</span></div><div class="lgd"><span class="tag l0">Below 50%</span><span class="tag l1">50–79%</span><span class="tag l2">80–99%</span><span class="tag l3">100% or more</span></div></div>
<div class="sc"><div class="hg" style="--n:${days.length}"><span class="hgd l">PIC</span>${head}<span class="hgd r">Average</span>${rowsH}</div></div>
</div>`;
  const nR=4;
 const nH=FIT()?12:5;
 const pct=r=>Math.round(r.avg*100);
 const rbar=r=>`<div class="rbar"><i style="width:${Math.min(100,pct(r))}%${r.max>=1?';background:var(--coral)':''}"></i></div>`;
 const hero=best[0]?`<div class="rh"><div class="rhh"><span class="rpill">Top pick</span><button class="btn" data-a="ckcopy" data-t="${esc(nm(best[0].p.name)+', '+dshowE(best[0].from)+' – '+dshowE(best[0].to))}">Copy</button></div>
<div class="rhn">${esc(nm(best[0].p.name))}</div><div class="rhd">${dshowE(best[0].from)} – ${dshowE(best[0].to)}</div>
<div class="rhb">${rbar(best[0])}<b>${pct(best[0])}%</b></div><div class="rhs">${esc(best[0].p.level)} · ${best[0].raw.toFixed(1)} tickets per day · ${Math.round(best[0].ra*100)}% over the full range${best[0].max>=1?' <span class="rwarn">Has a full day</span>':''}</div></div>`:'<p class="sub">The date range is too short for this duration.</p>';
 const rrows=best.slice(1,1+nR).map((r,i)=>`<div class="rrow" title="${Math.round(r.ra*100)}% over the full range${r.max>=1?', has a full day':''}"><span class="rrk">${i+2}</span><div class="rm"><b>${esc(nm(r.p.name))}</b><small>${esc(r.p.level)}<br>${dshowE(r.from)} – ${dshowE(r.to)}</small></div>${rbar(r)}<b class="rpc">${pct(r)}%</b></div>`).join('');
 const omax=over.length?over[0].n.length:0;
 const orows=over.slice(0,nH).map(o=>`<div class="rrow"><div class="hdt${o.n.length>=omax*.8?'':' w'}"><b>${o.d.slice(8)}</b><small>${DMON[+o.d.slice(5,7)-1]}</small></div><div class="rm"><b>${o.n.length} PIC${o.n.length===1?'':'s'} at full load</b>${avatars(o.n,innerWidth>1320&&innerWidth<1560?4:6)}</div></div>`).join('');
 const right=`<div class="card"><h2>Best picks for ${dur} working day${dur===1?'':'s'}</h2><span class="sub" title="Shows the lightest window for each PIC. Windows that start much later are listed last.">Sorted by level, then start date</span>${hero}${rrows}</div>
<div class="card"><h2>Days to avoid</h2>${over.length?orows:'<p class="sub" style="margin-top:12px">No full days in this range.</p>'}</div>`;
 return `<div class="fitpg"><div class="ttl"><div><h1>Workload</h1><p class="sub">Load counts open tickets on each working day, except AD and RFC Requests.</p></div></div>
<div class="ckg"><div class="ckl">${left}</div><div class="ckr">${right}</div></div></div>`;
};
ACT.ckreset=()=>{S.cek={from:'',to:'',dur:3,lv:{'Manager':false,'Lead Specialist':true,'Specialist':true,'Staff':true},bp:''};render()};
CHG.ck=()=>{const c=S.cek;c.from=val('ck_from')||c.from;c.to=val('ck_to')||c.to;c.dur=+val('ck_dur')||1;c.bp=val('ck_bp');
 let msg='';
 if(c.to<c.from){c.from=today();c.to=addDays(c.from,13);msg='"To" cannot be before "From". The range was reset to 14 days from today.'}
 else if(diffDays(c.from,c.to)>30){c.to=addDays(c.from,30);msg='The range is limited to 30 days. "To" was changed to '+dshowE(c.to)+'.'}
 if(c.dur>30){c.dur=30;msg=msg||'The duration is limited to 30 working days.'}
 render();if(msg)toast(msg)};
CHG.cklv=a=>{S.cek.lv[a.dataset.l]=a.checked;render()};
