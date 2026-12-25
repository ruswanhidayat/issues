'use strict';
const APP_VERSION='__APP_VERSION__';
/* ============ util ============ */
const pad=n=>String(n).padStart(2,'0');
const fmtD=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseD=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
let NOW_OVERRIDE='';
const today=()=>NOW_OVERRIDE||fmtD(new Date());
const addDays=(s,n)=>{const d=parseD(s);d.setDate(d.getDate()+n);return fmtD(d)};
const diffDays=(a,b)=>{const x=parseD(a),y=parseD(b);return Math.round((Date.UTC(y.getFullYear(),y.getMonth(),y.getDate())-Date.UTC(x.getFullYear(),x.getMonth(),x.getDate()))/864e5)};
const MON=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const dshow=(s,y)=>{if(!s)return '–';const [yy,m,d]=s.split('-');return d+' '+MON[+m-1]+(y?' '+yy:'')};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')&&!isNaN(parseD(s));
const dow=s=>parseD(s).getDay(); // 0 Sun
/* hari libur dan hari kerja (HK) */
let HOLC=null;
const holDirty=()=>{HOLC=null};
const dnum=s=>{const p=String(s).split('-');return Date.UTC(+p[0],+p[1]-1,+p[2])/864e5};
function holAll(){if(HOLC)return HOLC;const m=new Map(),n=new Set();for(const y of Object.keys(DB.hol||{}))for(const h of DB.hol[y]){if(isDate(h.d)){m.set(h.d,h.n||'Libur');n.add(dnum(h.d))}}HOLC={m,n};return HOLC}
const holName=d=>holAll().m.get(d)||'';
/* jumlah hari kerja setelah tanggal a sampai tanggal b (a tidak dihitung, b dihitung); Sabtu, Minggu, dan libur dilewati */
function workBetween(a,b){if(!isDate(a)||!isDate(b))return 0;const x=dnum(a),y=dnum(b);if(x===y)return 0;if(y<x)return -workBetween(b,a);
 const H=holAll().n,wk=DB.rules.weekend;let n=0;for(let d=x+1;d<=y;d++){if(H.has(d))continue;if(!wk){const w=(d+4)%7;if(w===0||w===6)continue}n++}return n}
const pct=x=>(x*100).toFixed(1).replace('.',',')+'%';
const num1=x=>(Math.round(x*10)/10).toFixed(1).replace('.',',');
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
function qRange(y,q){const m1=3*q-2;const last=new Date(y,m1+2,0).getDate();return [y+'-'+pad(m1)+'-01',y+'-'+pad(m1+2)+'-'+pad(last)]}
function qOfDate(s){return Math.floor((+s.slice(5,7)-1)/3)+1}

/* ============ defaults ============ */
const fixLv=()=>{for(const p of DB.people){if(p.level==='Staf General')p.level='Staff';if(p.level==='Eksternal'){p.level='Staff';p.ext=true}}};
const LEVELS=['Staff','Specialist','Lead Specialist','Manager'];
const DEFCAP={Staff:2,Specialist:4,'Lead Specialist':6,Manager:25};const defCap=lv=>DEFCAP[lv]||8;
/* bawaan aplikasi: tipe tiket dan hari libur dari instance master (ikut ke fork lewat Sync fork) */
const DEFAULT_TYPES=[
 {name:'AD Request',parents:[],req:false,dash:true,kpi:'',pic:'Project Manager',picAlt:'Application Manager'},
 {name:'RFC Request',parents:[],req:false,dash:true,kpi:'',pic:'Project Manager',picAlt:'Application Manager'},
 {name:'Work Package',parents:['AD Request','RFC Request'],req:true,dash:true,kpi:'wp',pic:'Lead System Analyst',picAlt:'System Analyst'},
 {name:'User Requirement',parents:['Work Package'],req:true,dash:true,kpi:'',pic:'Lead System Analyst',picAlt:'System Analyst'},
 {name:'Task',parents:['User Requirement'],req:true,dash:true,kpi:'',pic:'Developer',picAlt:''},
 {name:'Non Code Task',parents:['User Requirement','Hotfix'],req:true,dash:true,kpi:'',pic:'Developer',picAlt:''},
 {name:'Infra Task',parents:['User Requirement','Infra Change Request'],req:true,dash:false,kpi:'',pic:'',picAlt:''},
 {name:'Bugfix',parents:['Work Package'],req:true,dash:true,kpi:'',pic:'Developer',picAlt:''},
 {name:'Deploy Task',parents:[],req:false,dash:false,kpi:'',pic:'',picAlt:''},
 {name:'Hotfix',parents:[],req:false,dash:true,kpi:'ticket',pic:'Lead System Analyst',picAlt:'System Analyst'},
 {name:'Hotfix Task',parents:['Hotfix'],req:true,dash:true,kpi:'',pic:'Developer',picAlt:''},
 {name:'Infra Change Request',parents:[],req:false,dash:false,kpi:'ticket',pic:'',picAlt:''},
 {name:'Rollback Task',parents:[],req:false,dash:false,kpi:'ticket',pic:'',picAlt:''},
 {name:'General Task',parents:[],req:false,dash:false,kpi:'ticket',pic:'Nama Pegawai',picAlt:''},
 {name:'Emergency',parents:[],req:false,dash:false,kpi:'ticket',pic:'',picAlt:''}
];
/* hari libur bawaan per tahun. Tahun yang belum ada di data instance diisi otomatis dari sini, tahun yang sudah ada tidak disentuh. */
const DEFAULT_HOL={
 2026:[
  {d:'2026-12-24',n:'Cuti Bersama Natal 2026'},
  {d:'2026-12-25',n:'Natal 2026'}],
 2027:[
  {d:'2027-01-01',n:'Tahun Baru 2027'},
  {d:'2027-01-05',n:'Isra Miraj 1448H'},
  {d:'2027-02-05',n:'Tahun Baru Imlek 2578 Kongzili'},
  {d:'2027-02-06',n:'Tahun Baru Imlek 2578 Kongzili'},
  {d:'2027-03-08',n:'Hari Suci Nyepi (Tahun Baru Saka 1949)'},
  {d:'2027-03-09',n:'Hari Raya Idul Fitri 1448 Hijriah'},
  {d:'2027-03-10',n:'Idul Fitri 1448 Hijriah'},
  {d:'2027-03-11',n:'Idul Fitri 1448 Hijriah'},
  {d:'2027-03-12',n:'Hari Raya Idul Fitri 1448 Hijriah'},
  {d:'2027-03-15',n:'Hari Raya Idul Fitri 1448 Hijriah'},
  {d:'2027-03-25',n:'Wafat Yesus Kristus'},
  {d:'2027-03-26',n:'Wafat Yesus Kristus'},
  {d:'2027-03-28',n:'Hari Kebangkitan Yesus Kristus (Paskah)'},
  {d:'2027-05-01',n:'Hari Buruh Internasional'},
  {d:'2027-05-06',n:'Kenaikan Yesus Kristus'},
  {d:'2027-05-17',n:'Idul Adha 1448 Hijriah'},
  {d:'2027-05-18',n:'Idul Adha 1448 Hijriah'},
  {d:'2027-05-19',n:'Hari Raya Waisak 2571 BE'},
  {d:'2027-05-20',n:'Hari Raya Waisak 2571 BE'},
  {d:'2027-06-01',n:'Hari Lahir Pancasila'},
  {d:'2027-06-06',n:'1 Muharam Tahun Baru Islam 1449 Hijriah'},
  {d:'2027-08-15',n:'Maulid Nabi Muhammad SAW'},
  {d:'2027-08-17',n:'Proklamasi Kemerdekaan'},
  {d:'2027-12-24',n:'Kelahiran Yesus Kristus (Natal)'},
  {d:'2027-12-25',n:'Kelahiran Yesus Kristus (Natal)'},
  {d:'2027-12-26',n:'Isra Mikraj Nabi Muhammad SAW'}]
};
const EL_META={plan:{n:'Perencanaan',d:'Proporsi dari User Requirement'},handover:{n:'Penyerahan',d:'Tanggal dan tepat waktu'},test:{n:'Pengujian',d:'Tanggal dan tepat waktu'},survey:{n:'Survei',d:'Target organisasi: nilai 0 sampai 100. Target unit: berhasil deploy'}};
const defFormula=()=>({children:[{w:40,children:[{el:'plan',w:30},{el:'handover',w:40},{el:'test',w:30}]},{el:'survey',w:60}]});
function defKpi(y){return {recFrom:(y-1)+'-10-01',recTo:y+'-09-30',endYear:y,targets:{unit:[70,75,78,80],org:[72,76,80,82]},formula:defFormula()}}

/* ============ state ============ */
const DB={tickets:[],history:[],bps:[],people:[],types:JSON.parse(JSON.stringify(DEFAULT_TYPES)),rules:{soon:2,weekend:false},kpi:{},now:'',hol:{},defs:null};
function holFill(){DB.hol=DB.hol||{};for(const y of Object.keys(DEFAULT_HOL))if(!DB.hol[y])DB.hol[y]=JSON.parse(JSON.stringify(DEFAULT_HOL[y]));holDirty()}
holFill();
/* setelan awal: tipe tiket dan hari libur yang dijadikan default oleh admin (kv 'defaults'); kalau belum ada, pakai bawaan aplikasi */
const clone=x=>JSON.parse(JSON.stringify(x));
const defTypes=()=>clone(DB.defs&&Array.isArray(DB.defs.types)&&DB.defs.types.length?DB.defs.types:DEFAULT_TYPES);
const defHolN=h=>Object.values(h||{}).reduce((s,a)=>s+(a||[]).length,0);
let IDX=new Map(),KIDS=new Map(),BYPIC=new Map(),TYPEMAP=new Map();
function reindex(){
 for(const t of DB.types)if(t.pic===undefined){const d=DEFAULT_TYPES.find(x=>x.name===t.name);t.pic=d&&d.pic||'';t.picAlt=d&&d.picAlt||''}
 IDX=new Map();KIDS=new Map();BYPIC=new Map();TYPEMAP=new Map(DB.types.map(t=>[t.name,t]));
 for(const t of DB.tickets){IDX.set(t.id,t)}
 for(const t of DB.tickets){
  if(t.parent){if(!KIDS.has(t.parent))KIDS.set(t.parent,[]);KIDS.get(t.parent).push(t)}
  if(t.pic){if(!BYPIC.has(t.pic))BYPIC.set(t.pic,[]);BYPIC.get(t.pic).push(t)}
 }
}
const byId=id=>IDX.get(id);
const T=n=>TYPEMAP.get(n)||{name:n,parents:[],req:false,dash:false,kpi:''};
const kids=id=>KIDS.get(id)||[];
const personOf=n=>DB.people.find(p=>p.name===n);
/* Eksternal: PIC level Eksternal atau BP bertanda ext. Sumbu personil dan sumbu BP berdiri sendiri.
   Status per periode: exh=[{on,from}] urut tanggal, bergantian on/off. Sebelum entri pertama berlaku kebalikannya.
   Tanpa exh (data lama), ext berlaku untuk semua tanggal. ext selalu = status hari ini.
   Tiket dinilai menurut status di tanggal selesainya (atau tanggal Not Proceeded); kalau belum selesai, status hari ini. */
const extAt=(o,d)=>{if(!o)return false;const h=o.exh;if(!h||!h.length)return !!o.ext;d=d||today();let s=!h[0].on;for(const x of h){if(x.from<=d)s=x.on;else break}return s};
const extIn=(o,a,b)=>extAt(o,a)&&!(o&&o.exh||[]).some(x=>x.from>a&&x.from<=b&&!x.on);
const tkDate=t=>t.done&&isDate(t.done)?t.done:t.cx&&isDate(String(t.cx))?String(t.cx):today();
const bpOf=n=>n?DB.bps.find(x=>x.name===n):null;
const extP=(t,d)=>extAt(personOf(t.pic),d||tkDate(t));
const extB=(t,d)=>!!t.bp&&extAt(bpOf(t.bp),d||tkDate(t));
const isExt=t=>extP(t)||extB(t);
const counted=t=>!(extP(t)&&extB(t));
const bpOk=t=>!extB(t);
const extWhy=t=>extP(t)&&extB(t)?'External PIC and BP, not counted in unit achievement':extP(t)?'External PIC, not counted in personal achievement':extB(t)?'External BP, not counted in BP achievement':'';
const exMark=w=>`<sup class="exb" title="${esc(w)}">ex</sup>`;
const exPic=t=>t&&extP(t)?exMark(t.pic===UNK?'Unknown PIC, not counted in personal achievement':'External PIC, not counted in personal achievement'):'';
const exBp=(n,d)=>bpIsExt(n,d)?exMark('External BP, not counted in BP achievement'):'';
const exBadge=t=>t&&isExt(t)?`<sup class="exb" title="${esc(extWhy(t))}">ex</sup>`:'';
/* Pseudonimisasi: identitas petugas di semua data = KODE (people[].name). Nama asli hanya di REF (lokal, tidak masuk backup/server). */
let REF={},ALIAS={};
const UNK='UNK';
const nm=c=>(REF[c]!=null&&REF[c]!=='')?REF[c]:c===UNK?'Unknown':c;
const looseOn=()=>!!(DB.rules&&DB.rules.loose);
function ensureUnk(){if(!personOf(UNK)){DB.people.push({name:UNK,level:'Staff',cap:0,teams:[],ext:true});return true}return false}
/* impor data tidak lengkap: isi otomatis yang aman dan catat apa saja yang diisi */
function looseFill(t){const n=[];if(!looseOn())return n;
 if(!isDate(t.rec)){const v=isDate(t.start)?t.start:isDate(t.done)?t.done:'';if(v){t.rec=v;n.push('Tanggal rekam diisi dari '+(v===t.start?'tanggal mulai':'tanggal selesai'))}}
 if(!isDate(t.start)){const v=isDate(t.rec)?t.rec:isDate(t.done)?t.done:'';if(v){t.start=v;n.push('Tanggal mulai diisi dari '+(v===t.rec?'tanggal rekam':'tanggal selesai'));if(isDate(t.end)&&t.end<t.start){t.start=t.end;n.push('Tanggal mulai disamakan dengan End date')}}}
 if(!t.end)n.push('Tanpa End date');
 if(picEmpty(t.pic)){t.pic=UNK;n.push('PIC tidak diketahui')}
 return n}
const picOpts=()=>DB.people.map(p=>({v:p.name,l:nm(p.name),ex:extAt(p)}));
const bpList=()=>DB.bps.map(b=>({v:b.name,l:b.name,ex:extAt(b)}));
const bpIsExt=(n,d)=>!!n&&extAt(bpOf(n),d);
const saveRef=()=>Store.put('kv',REF,'ref');
const saveAlias=()=>Store.put('kv',ALIAS,'refalias');
const picEmpty=v=>{v=String(v||'').trim().toLowerCase();return !v||v==='none'||v==='-'||v==='null'};
function newCode(){let mx=0;for(const p of DB.people){const m=/^P(\d+)$/.exec(p.name);if(m)mx=Math.max(mx,+m[1])}const n=mx+1;return 'P'+String(n).padStart(2,'0')}
function resolvePic(s){s=String(s||'').trim();if(!s)return '';if(personOf(s))return s;const l=s.toLowerCase();for(const c in REF)if(String(REF[c]).trim().toLowerCase()===l&&personOf(c))return c;for(const c in ALIAS)if((ALIAS[c]||[]).some(a=>String(a).trim().toLowerCase()===l)&&personOf(c))return c;return ''}
function ensureYears(){const cy=new Date().getFullYear();[cy,cy+1].forEach(y=>{if(!DB.kpi[y])DB.kpi[y]=defKpi(y)})}
const kcfg=y=>DB.kpi[y]||(DB.kpi[y]=defKpi(+y));

/* ============ persistence (IndexedDB, data stays in this browser) ============ */
const Store={
 db:null,ok:false,
 open(){return new Promise(res=>{try{
  const r=indexedDB.open('ticketops',1);
  r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('tickets',{keyPath:'id'});d.createObjectStore('history',{autoIncrement:true});d.createObjectStore('kv')};
  r.onsuccess=()=>{this.db=r.result;this.ok=true;res(true)};r.onerror=()=>res(false);r.onblocked=()=>res(false);
 }catch(e){res(false)}})},
 all(s){return new Promise(res=>{if(!this.ok)return res([]);try{const q=this.db.transaction(s).objectStore(s).getAll();q.onsuccess=()=>res(q.result);q.onerror=()=>res([])}catch(e){res([])}})},
 put(s,v,k){if(Remote.on&&(s==='tickets'||s==='history'||(s==='kv'&&(k==='meta'||k==='defaults'))))return Remote.up(s,[v],k);if(!this.ok)return Promise.resolve();return new Promise(res=>{try{const tx=this.db.transaction(s,'readwrite');k===undefined?tx.objectStore(s).put(v):tx.objectStore(s).put(v,k);tx.oncomplete=()=>res();tx.onerror=()=>res()}catch(e){res()}})},
 many(s,arr){if(Remote.on&&(s==='tickets'||s==='history'))return Remote.up(s,arr);if(!this.ok||!arr.length)return Promise.resolve();return new Promise(res=>{try{const tx=this.db.transaction(s,'readwrite');const o=tx.objectStore(s);arr.forEach(v=>o.put(v));tx.oncomplete=()=>res();tx.onerror=()=>res()}catch(e){res()}})},
 del(s,id){if(Remote.on&&s==='tickets')return Remote.up(s,[{id,del:true}]);if(!this.ok)return Promise.resolve();return new Promise(res=>{try{const tx=this.db.transaction(s,'readwrite');tx.objectStore(s).delete(id);tx.oncomplete=()=>res();tx.onerror=()=>res()}catch(e){res()}})},
 clear(s){if(Remote.on&&(s==='tickets'||s==='history')){Remote.clr(s);return Promise.resolve()}if(!this.ok)return Promise.resolve();return new Promise(res=>{try{const tx=this.db.transaction(s,'readwrite');tx.objectStore(s).clear();tx.oncomplete=()=>res();tx.onerror=()=>res()}catch(e){res()}})},
 async kv(k){if(!this.ok)return undefined;return new Promise(res=>{try{const q=this.db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>res()}catch(e){res()}})}
};
const saveMeta=()=>Store.put('kv',{bps:DB.bps,people:DB.people,types:DB.types,rules:DB.rules,kpi:DB.kpi,now:DB.now,impLog:DB.impLog||[],hol:DB.hol||{}},'meta');
const saveDefs=()=>Store.put('kv',DB.defs,'defaults');
const saveTicket=t=>Store.put('tickets',t);
async function loadAll(){
 const ok=await Store.open();
 if(ok){
  const meta=await Store.kv('meta');
  if(meta){Object.assign(DB,{bps:meta.bps||[],people:meta.people||[],types:meta.types||DB.types,rules:meta.rules||DB.rules,kpi:meta.kpi||{},now:meta.now||'',impLog:meta.impLog||[],hol:meta.hol||{}});holFill()}
  DB.tickets=await Store.all('tickets');REF=(await Store.kv('ref'))||{};DB.defs=(await Store.kv('defaults'))||null;ALIAS=(await Store.kv('refalias'))||{};
  DB.history=(await Store.all('history')).sort((a,b)=>b.ts<a.ts?-1:1);
 }
 fixLv();ensureYears();NOW_OVERRIDE=DB.now||'';reindex();return ok;
}

/* ============ status & validation ============ */
const ST={ns:{n:'Not Started',c:'#8FA3B5',bg:'#E6EEF7',fg:'#3D5A80'},ip:{n:'In Progress',c:'#0096C7',bg:'#D6EFFA',fg:'#00678A'},dt:{n:'Due Today',c:'#DD2590',bg:'#FCE7F6',fg:'#9E165F'},ds:{n:'Due Soon',c:'#E0A400',bg:'#FFF1C7',fg:'#8A6100'},od:{n:'Overdue',c:'#D92D20',bg:'#FDE2DE',fg:'#B42318'},cot:{n:'Completed On Time',c:'#2E9E5B',bg:'#DDF3E5',fg:'#1F7A45'},cl:{n:'Completed Late',c:'#E8761C',bg:'#FFE5D0',fg:'#A84A07'},np:{n:'Not Proceeded',c:'#8794A3',bg:'#E7E9EC',fg:'#5A6775'},cu:{n:'Completed (no end date)',c:'#7BB89A',bg:'#E4F1EA',fg:'#2F6B4A'}};
const STK=['ns','ip','dt','ds','od','cot','cl','np','cu'];
/* tiket tanpa End date hanya bisa masuk lewat impor data tidak lengkap (Settings): tidak pernah Overdue/Due Today/Due Soon dan tidak ikut On-Time Rate */
const lateT=(t,td)=>!!t.end&&t.end<td;
const incT=t=>!t.end||t.pic===UNK||(!t.bp&&!bpOpt(t.type));
const stLog=v=>({'Batal/Ditolak':'Not Proceeded','Aktif':'Active'}[v]||v);
function status(t){
 if(t.cx)return {k:'np',label:ST.np.n};
 if(t.done){const k=!t.end?'cu':t.done>t.end?'cl':'cot';return {k,label:ST[k].n,date:t.done}}
 const td=today();
 if(td<t.start)return {k:'ns',label:ST.ns.n};
 if(!t.end)return {k:'ip',label:ST.ip.n};
 if(td>t.end){const n=workBetween(t.end,td);return {k:'od',label:n>0?'Overdue '+n+(n===1?' workday':' workdays'):'Overdue',n}}
 if(td===t.end)return {k:'dt',label:ST.dt.n};
 if(workBetween(td,t.end)<=(+DB.rules.soon||0))return {k:'ds',label:ST.ds.n};
 return {k:'ip',label:ST.ip.n};
}
function validateTicket(t,isNew,len){
 const e=[];
 if(!t.id)e.push('Ticket ID is required.');
 else if(isNew&&byId(t.id))e.push('ID '+t.id+' already exists. Use Edit to change it.');
 if(!t.title)e.push('Title is required.');
 if(!TYPEMAP.has(t.type))e.push('Unknown ticket type.');
 const lz=len&&looseOn();
 if(!((len&&bpOpt(t.type)||lz)&&!t.bp)&&!DB.bps.some(b=>b.name===t.bp))e.push('Business process "'+(t.bp||'')+'" is not in Settings yet.');
 if(!personOf(t.pic))e.push('PIC "'+(t.pic||'')+'" is not in Settings yet.');
 ['rec','start','end'].forEach(k=>{if(k==='end'&&lz&&!t.end)return;if(!isDate(t[k]))e.push((k==='rec'?'Recorded date':k==='start'?'Start date':'End date')+' must be a valid date.')});
 if(isDate(t.start)&&isDate(t.end)&&t.end<t.start)e.push('End date cannot be before the start date.');
 if(TYPEMAP.has(t.type)){
  const ty=T(t.type);
  if(ty.parents.length){
   if(t.parent){const p=byId(t.parent);
    if(!p)e.push('Parent '+t.parent+' does not exist yet. Add the parent first.');
    else if(!ty.parents.includes(p.type))e.push(t.id+' ('+t.type+') cannot be saved yet. The parent must be of type '+ty.parents.join(' or ')+', not '+p.type+'.');
    else if(t.parent===t.id)e.push('A ticket cannot be its own parent.');
   }else if(ty.req&&!len)e.push(t.id+' ('+t.type+') cannot be saved yet. The parent must be of type '+ty.parents.join(' or ')+'.');
  }else if(t.parent)e.push('Type '+t.type+' does not use a parent. Leave the parent empty.');
 }
 if(t.related&&!byId(t.related)&&isNew&&!len)e.push('Related ticket '+t.related+' does not exist yet.');
 return e;
}

/* ============ IKU year ============ */
function owner(t,d){d=d||0;if(!t||d>10)return null;if(T(t.type).kpi)return t;
 if(t.parent){const p=byId(t.parent);if(p)return owner(p,d+1)}
 if(t.related){const r=byId(t.related);if(r)return owner(r,d+1)}return null}
function autoYear(t){for(const y of Object.keys(DB.kpi)){const c=DB.kpi[y];if(t.rec>=c.recFrom&&t.rec<=c.recTo&&String(t.end).slice(0,4)===String(c.endYear))return +y}return ''}
function whyNoYear(t){const ys=Object.keys(DB.kpi).sort();if(!ys.length)return '';const c=DB.kpi[ys[ys.length-1]];
 if(String(t.end).slice(0,4)!==String(c.endYear)){
  const m=ys.find(y=>String(t.end).slice(0,4)===String(DB.kpi[y].endYear));if(!m)return 'End date di luar tahun IKU yang diatur'}
 return 'Tanggal rekam di luar rentang aturan'}
function kpiYear(t){const o=owner(t);return o?o.kpiYear:null}
function isOrg(wp){let p=wp.parent?byId(wp.parent):null,g=0;while(p&&g++<6){if(p.orgTarget)return true;p=p.parent?byId(p.parent):null}return false}
function topAncestor(t){let p=t,g=0;while(p.parent&&byId(p.parent)&&g++<8)p=byId(p.parent);return p}

/* ============ history & edit ============ */
let HIST_SEQ=0;
function logChange(id,field,from,to,reason,sys){const h={ts:new Date().toISOString()+'#'+(HIST_SEQ++)+'-'+Math.random().toString(36).slice(2,6),id,field,from:from==null?'':String(from),to:to==null?'':String(to),reason:reason||'',sys:!!sys};DB.history.unshift(h);Store.put('history',h);return h}
function applyEdit(id,patch,reason){
 const t=byId(id);if(!t)return ['Ticket not found.'];
 const n=Object.assign({},t,patch);const e=[];
 if(!isDate(n.start)||!isDate(n.end))e.push('Start date and end date are required.');
 else if(n.end<n.start)e.push('End date cannot be before the start date.');
 if(!(bpOpt(t.type)&&!n.bp&&!t.bp)&&!DB.bps.some(b=>b.name===n.bp))e.push('Invalid business process.');
 n.parent=String(n.parent||'').trim().toUpperCase();n.related=String(n.related||'').trim().toUpperCase();
 const ty0=T(t.type);
 if(n.parent!==(t.parent||'')){
  if(n.parent){const p=byId(n.parent);
   if(!ty0.parents.length)e.push('Type '+t.type+' does not use a parent.');
   else if(!p)e.push('Parent '+n.parent+' does not exist yet.');
   else if(!ty0.parents.includes(p.type))e.push('The parent must be of type '+ty0.parents.join(' or ')+', not '+p.type+'.');
   else if(n.parent===id)e.push('A ticket cannot be its own parent.');
   else{let q=p,g=0;while(q&&g++<20){if(q.id===id){e.push('This parent would create a loop.');break}q=q.parent?byId(q.parent):null}}
  }else if(ty0.req&&ty0.parents.length&&t.parent)e.push('A parent is required for type '+t.type+'.');
 }
 if(n.related!==(t.related||'')&&n.related){if(n.related===id)e.push('A ticket cannot be related to itself.');else if(!byId(n.related))e.push('Related ticket '+n.related+' does not exist yet.')}
 if(!personOf(n.pic))e.push('Invalid PIC.');
 if(e.length)return e;
 const labels={bp:'Business process',pic:'PIC',start:'Tanggal mulai',end:'End date',parent:'Induk',related:'Tiket terkait'};
 for(const k of ['bp','pic','start','end','parent','related']){if((n[k]||'')!==(t[k]||'')){logChange(id,labels[k],t[k],n[k],reason,false)}}
 const parChanged=(n.parent||'')!==(t.parent||'');
 const endChanged=n.end!==t.end;
 if(n.pic!==t.pic){const a=BYPIC.get(t.pic);if(a){const i=a.indexOf(t);if(i>=0)a.splice(i,1)}if(!BYPIC.has(n.pic))BYPIC.set(n.pic,[]);BYPIC.get(n.pic).push(t)}
 const wasAuto=t.kpiYear===''||t.kpiYear==null||String(t.kpiYear)===String(autoYear(t));/* tahun IKU hasil otomatis? yang diatur manual atau Tidak diukur tidak dihitung ulang */
 Object.assign(t,{bp:n.bp,pic:n.pic,start:n.start,end:n.end,parent:n.parent,related:n.related});
 if(parChanged&&!BATCH)reindex();
 if(endChanged&&T(t.type).kpi&&wasAuto){const old=t.kpiYear;const ay=autoYear(t);const nw=ay===''?'':ay;
  if(String(old==null?'':old)!==String(nw)){t.kpiYear=nw;logChange(id,'Tahun KPI',old===''||old==null?'kosong':old,nw===''?'kosong':nw,'Dihitung ulang karena end date berubah',true)}}
 if(BATCH)BATCH.push(t);else saveTicket(t);return [];
}
let BATCH=null;
function indexAdd(t){IDX.set(t.id,t);if(t.parent){if(!KIDS.has(t.parent))KIDS.set(t.parent,[]);KIDS.get(t.parent).push(t)}if(t.pic){if(!BYPIC.has(t.pic))BYPIC.set(t.pic,[]);BYPIC.get(t.pic).push(t)}}
function ensureUmum(){if(!DB.bps.some(b=>b.name==='Umum')){DB.bps.push({name:'Umum'});if(!BATCH)saveMeta()}}
const BPOPT=new Set(['AD Request','RFC Request','Work Package']);
function bpOpt(ty){return BPOPT.has(ty)}
const bpNorm=v=>/^(none|null|nil|n\/a|na|-|–|—)$/i.test(String(v||'').trim())?'':v;
function fillBp(t){if(t.bp)return;if(t.type==='General Task'){ensureUmum();t.bp='Umum';return}if(t.parent){const p=byId(t.parent);if(p)t.bp=p.bp}}
function addTicket(t,len){
 fillBp(t);
 const e=validateTicket(t,true,len);if(e.length)return e;
 t.done=t.done||'';t.kpi=t.kpi||{};
 if(T(t.type).kpi){const ay=autoYear(t);t.kpiYear=ay===''?'':ay}
 if(T(t.type).name==='AD Request'||T(t.type).name==='RFC Request')t.orgTarget=false;
 DB.tickets.push(t);indexAdd(t);if(BATCH)BATCH.push(t);else saveTicket(t);return [];
}
function descOf(id,acc){acc=acc||[];for(const k of kids(id)){if(acc.includes(k))continue;acc.push(k);descOf(k.id,acc)}return acc}
function cancelTicket(id,reason,date){const t=byId(id);if(!t)return ['Ticket not found.'];
 const d=date||today();if(!isDate(d))return ['Invalid Not Proceeded date.'];
 if(t.cx)return ['This ticket is already Not Proceeded.'];
 if(t.done)return ['This ticket is already marked as completed. Undo the completion first.'];
 const list=[t].concat(descOf(id).filter(x=>!x.cx&&!x.done));
 for(const x of list){x.cx=d;if(x!==t)x.cxBy=id;else delete x.cxBy;logChange(x.id,'Status','Active','Not Proceeded',x===t?reason:('Ikut induk '+id+(reason?': '+reason:'')),false)}
 if(BATCH)list.forEach(x=>BATCH.push(x));else list.forEach(saveTicket);return [];}
// ubah tanggal Not Proceeded (tanggal tiket ditolak/dibatalkan); anak yang ikut dibatalkan oleh tiket ini ikut berubah
function setCxDate(id,date,reason){const t=byId(id);if(!t||!t.cx)return ['This ticket is not Not Proceeded.'];if(!isDate(date))return ['Invalid Not Proceeded date.'];
 if(t.cx===date)return [];const list=[t].concat(descOf(id).filter(x=>x.cx&&x.cxBy===id));
 for(const x of list){logChange(x.id,'Tanggal Not Proceeded',x.cx,date,x===t?(reason||''):('Ikut induk '+id),false);x.cx=date}
 if(BATCH)list.forEach(x=>BATCH.push(x));else list.forEach(saveTicket);return [];}
function restoreTicket(id,reason){const t=byId(id);if(!t||!t.cx)return ['This ticket is not Not Proceeded.'];
 const list=[t].concat(descOf(id).filter(x=>x.cx&&x.cxBy===id));
 for(const x of list){x.cx='';delete x.cxBy;logChange(x.id,'Status','Not Proceeded','Active',x===t?reason:('Ikut induk '+id),false)}
 list.forEach(saveTicket);return [];}
function markDone(id,date){const t=byId(id);if(!t)return;t.done=date||'';saveTicket(t)}

/* ============ IKU math ============ */
function ticketScore(t,asOf){return t.done&&t.done<=t.end&&(!asOf||t.done<=asOf)?1:0}
function stageVal(o,k,asOf){const s=o.kpi&&o.kpi[k];if(!s||!s.date)return 0;if(asOf&&s.date>asOf)return 0;return s.ok?1:0}
function planVal(wp,asOf){const u=kids(wp.id).filter(c=>c.type==='User Requirement'&&!c.cx);if(!u.length)return 0;let n=0;for(const x of u){const s=x.kpi&&x.kpi.plan;if(s&&s.date&&(!asOf||s.date<=asOf)&&s.ok)n++}return n/u.length}
function surveyVal(wp){const s=wp.kpi&&wp.kpi.survey;if(s&&s.ok&&s.score!==''&&s.score!=null)return Math.max(0,Math.min(100,+s.score))/100;return 0}
// target unit tidak disurvei: elemen Survei diisi checklist Berhasil deploy (1 atau 0). Data lama yang surveinya sudah dilakukan dianggap sudah deploy
function deployOk(wp){const k=wp.kpi||{};return !!(k.deploy?k.deploy.ok:k.survey&&k.survey.ok)}
function outcomeVal(wp){return isOrg(wp)?surveyVal(wp):deployOk(wp)?1:0}
function evalNode(n,v){if(n.el)return v[n.el]||0;return n.children.reduce((a,c)=>a+(c.w/100)*evalNode(c,v),0)}
function wpVals(wp,asOf){return {plan:planVal(wp,asOf),handover:stageVal(wp,'handover',asOf),test:stageVal(wp,'test',asOf),survey:outcomeVal(wp)}}
function wpScore(wp,year,asOf){return evalNode(kcfg(year).formula,wpVals(wp,asOf))}
function formulaOk(n){if(n.el)return true;if(!n.children.length)return false;const s=n.children.reduce((a,c)=>a+(+c.w||0),0);if(n.children.length&&Math.abs(s-100)>0.001)return false;return n.children.every(formulaOk)}
function formulaText(n,top){if(n.el)return EL_META[n.el].n;const parts=n.children.map(c=>(c.w)+'% × '+(c.children?'('+formulaText(c)+')':EL_META[c.el].n));return parts.join(' + ')}
function formulaFlat(n,mult,out){mult=mult==null?1:mult;out=out||[];if(n.el){out.push({el:n.el,w:mult});return out}n.children.forEach(c=>formulaFlat(c,mult*(n.w!=null?n.w/100:1)*(c.w/100),out));return out}

/* Hotfix untuk specialist: pemegang tiket anak dinilai (skor Hotfix + skor tiketnya) / 2.
   Pemegang Hotfix dinilai rata-rata nilai pasangan semua anaknya, atau skor Hotfix sendiri kalau tanpa anak. */
function hotfixKids(){const m=new Map();for(const x of DB.tickets){if(x.cx||T(x.type).kpi)continue;const o=owner(x);if(!o||o.type!=='Hotfix')continue;if(!m.has(o.id))m.set(o.id,[]);m.get(o.id).push(x)}return m}
function hotfixVal(o,t,asOf,hk){const h=ticketScore(o,asOf);
 if(t!==o){const c=ticketScore(t,asOf);return {v:(h+c)/2,h,c}}
 const ks=(hk||hotfixKids()).get(o.id)||[];
 if(!ks.length)return {v:h,h,n:0};
 return {v:mean(ks.map(k=>(h+ticketScore(k,asOf))/2)),h,n:ks.length,ok:ks.filter(k=>ticketScore(k,asOf)).length}}
/* Personil dihitung di periode itu kalau pernah internal di dalamnya. Akumulatif: sejak awal tahun. */
function inUnit(p,year,mode,q){const [qs,qe]=qRange(year,q);return !extIn(p,mode==='saja'?qs:year+'-01-01',qe)}
/* Tiket masuk triwulan berdasarkan End date (unit dan organisasi). TW 1 juga menampung End date sebelum 1 Januari tahun IKU (rekam lebih awal),
   TW 4 juga menampung End date sesudah 31 Desember (Tahun IKU diatur manual), jadi tidak ada tiket bertahun IKU itu yang hilang.
   Akumulatif = gabungan TW 1 sampai triwulan yang dipilih, sehingga di TW 1 sama dengan triwulan itu saja. Tanpa End date tidak dihitung. */
/* Aturan triwulan per Tahun IKU (Settings > IKU): 'parent' = tiket Staff dan Specialist ikut End date induk penilaiannya (WP/Hotfix),
   selain itu (bawaan) = ikut End date tiketnya sendiri. Skor tidak berubah. */
/* Terkunci: hanya instance repo utama yang memakai pilihan tersimpan. Fork dan mode browser selalu ikut QBY_DEFAULT (berubah lewat Sync fork). */
const QBY_DEFAULT='ticket';
const qbyLocked=()=>!(typeof Remote!=='undefined'&&Remote.on&&Remote.main);
const qByOf=year=>qbyLocked()?QBY_DEFAULT:(kcfg(year).qBy==='parent'?'parent':'ticket');
const qByParent=year=>qByOf(year)==='parent';
function inQuarter(e0,year,mode,q){if(!e0)return false;const [qs,qe]=qRange(year,q);const upTo=q===4||e0<=qe;return mode==='saja'?upTo&&(q===1||e0>=qs):upTo}
function itemsFor(year,mode,q){ // rows per person
 const [qs,qe]=qRange(year,q);const rows=new Map();const hk=hotfixKids();
 for(const p of DB.people){
  if(!['Staff','Specialist','Lead Specialist'].includes(p.level)||!inUnit(p,year,mode,q))continue;
  const list=[];
  for(const t of (BYPIC.get(p.name)||[])){
   if(t.cx||extAt(p,tkDate(t)))continue;const o=owner(t);if(!o||o.cx||+o.kpiYear!==+year)continue;
   let s0,e0,score,subject=o,hf=null;
   if(p.level==='Staff'||extP(o)){s0=t.start;e0=t.end;score=ticketScore(t,qe);subject=t}
   else if(o.type==='Hotfix'){s0=o.start;e0=o.end;hf=hotfixVal(o,t,qe,hk);score=hf.v}
   else{s0=o.start;e0=o.end;score=T(o.type).kpi==='wp'?wpScore(o,year,qe):ticketScore(o,qe)}
   const inc=inQuarter(qByParent(year)?(o.end||t.end):t.end,year,mode,q);
   if(inc)list.push({t,o,score,s0,e0,own:p.level!=='Staff'&&extP(o),hf});
  }
  rows.set(p.name,list);
 }
 return rows;
}
function unitCapaian(year,mode,q){
 const rows=itemsFor(year,mode,q);
 const lv=l=>{const ps=DB.people.filter(p=>p.level===l&&inUnit(p,year,mode,q));const persons=ps.map(p=>{const r=rows.get(p.name)||[];return {name:p.name,rows:r,avg:r.length?mean(r.map(x=>x.score)):null}});
  const withRows=persons.filter(x=>x.avg!==null);return {n:withRows.length,total:ps.length,persons,avg:withRows.length?mean(withRows.map(x=>x.avg)):0,hasData:withRows.length>0}};/* n: hanya personil yang punya tiket di periode ini, sama dengan pembagi rata-rata per level */
 const staf=lv('Staff'),spec=lv('Specialist'),lead=lv('Lead Specialist');
 const N=staf.n+spec.n;const unit=N?(staf.n/N)*staf.avg+(spec.n/N)*spec.avg:0;
 return {unit,staf,spec,lead,N,hasData:N>0};
}
function orgCapaian(year,mode,q){
 const [qs,qe]=qRange(year,q);const items=[];
 for(const t of DB.tickets){if(t.cx||T(t.type).kpi!=='wp'||+t.kpiYear!==+year||!isOrg(t)||extP(t))continue;
  const inc=inQuarter(t.end,year,mode,q);
  if(inc)items.push({t,score:wpScore(t,year,qe),vals:wpVals(t,qe)})}
 return {items,avg:items.length?mean(items.map(x=>x.score)):0,n:items.length};
}
function quarterStarted(year,q){return qRange(year,q)[0]<=today()}

/* ============ CSV ============ */
let CSVSEP=',';
function csvRaw(text,sep){
 const rows=[];let row=[],cur='',q=false;
 for(let i=0;i<text.length;i++){const c=text[i];
  if(q){if(c==='"'){if(text[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}
  else if(c==='"')q=true;else if(c===sep){row.push(cur);cur=''}
  else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cur);cur='';if(row.some(x=>x.trim()!==''))rows.push(row);row=[]}
  else cur+=c}
 row.push(cur);if(row.some(x=>x.trim()!==''))rows.push(row);
 return rows}
function parseCSV(text){
 text=text.replace(/^\ufeff/,'');
 const SEPS=[',',';','\t','|'];
 const nl=text.search(/\r?\n/);const head=nl<0?text:text.slice(0,nl),rest=nl<0?'':text.slice(nl).replace(/^\r?\n/,'');
 const sepH=SEPS.map(c=>[c,head.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0];
 const hdr=csvRaw(head,sepH)[0]||[];const H=hdr.length;
 const sepD=sepH;
 CSVSEP=sepD;
 return [hdr].concat(csvRaw(rest,sepD));
}
function normDate(s){s=(s||'').trim();if(!s)return '';
 let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return m[1]+'-'+pad(+m[2])+'-'+pad(+m[3]);
 m=s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);if(m)return m[3]+'-'+pad(+m[2])+'-'+pad(+m[1]);
 return s}
const FIELD_ALIAS={resolution:['resolution'],related2:['fix for'],id:['id','no tiket','nomor tiket','ticket','ticket id','key','nomor'],title:['judul','title','summary','nama','ringkasan'],type:['tipe','t','type','issue type','jenis'],parent:['induk','parent','parent id','parent issue'],related:['terkait','related','relasi','tiket terkait','items included'],bp:['business process','bp','proses bisnis','process','domain / probis yang diubah'],pic:['pic','assignee','petugas','penanggung jawab'],rec:['rekam','tanggal rekam','created','dibuat','tanggal tiket','tgl rekam'],start:['mulai','start','start date','tanggal mulai'],end:['end','end date','selesai target','due date','tanggal selesai target','due'],done:['tanggal selesai','selesai','done','resolved','done date','tgl selesai']};
function guessMap(headers){const m={};const low=headers.map(h=>h.trim().toLowerCase());
 for(const f of Object.keys(FIELD_ALIAS)){let i=low.findIndex(h=>FIELD_ALIAS[f].includes(h));m[f]=i}
 return m}
const IMPLB={parent:'Induk',related:'Tiket terkait',bp:'Business process',pic:'PIC',start:'Mulai',end:'End date',done:'Tanggal selesai',cx:'Status Not Proceeded'};
const resCls=v=>{v=String(v||'').toLowerCase().replace(/[’'`]/g,'').replace(/\s+/g,' ').trim();if(!v||v==='unresolved')return '';if(v==='done')return 'done';if(/^(wont do|reject(ed)?|cancel(l?ed)?)$/.test(v))return 'np';return 'bad'};
const impHas=(map,k)=>k==='cx'?map.resolution>=0:k==='related'?(map.related>=0||map.related2>=0):map[k]>=0;
const IMPCOLS=Object.keys(IMPLB);
function importRows(rows,map,opts){
 const res={added:0,updated:0,skipped:0,failed:0,loose:0,cols:{},errors:[],warns:[],newBps:0,newPeople:0,newBpList:[],newPeopleList:[]};const why='Via impor CSV'+(opts.name?' ('+opts.name+')':'');
 const get=(r,f)=>map[f]>=0?(r[map[f]]||'').trim():'';
 BATCH=[];
 const recs=rows.map((r,i)=>{const rs=map.resolution>=0?resCls(get(r,'resolution')):null;return {rs,rraw:get(r,'resolution'),np:rs==='np',npd:rs==='np'?(normDate(get(r,'done'))||today()):'',npr:rs==='np'?normDate(get(r,'done')):'',line:opts.lines?opts.lines[i]:i+2,t:{id:get(r,'id'),title:get(r,'title'),type:get(r,'type'),parent:bpNorm(get(r,'parent')),related:bpNorm(get(r,'related')||get(r,'related2')),bp:bpNorm(get(r,'bp')),pic:get(r,'pic'),rec:normDate(get(r,'rec')),start:normDate(get(r,'start')),end:normDate(get(r,'end')),done:rs===null||rs==='done'?normDate(get(r,'done')):''}}});
 if(opts.picFn)recs.forEach((x,i)=>{x.t.pic=opts.picFn(rows[i],x.t.type)});
 if(looseOn()){for(const x of recs)if(x.t.id&&!byId(x.t.id))x.lz=looseFill(x.t);if(recs.some(x=>x.t.pic===UNK)&&ensureUnk())saveMeta()}
 if(opts.auto){
  for(const x of recs){
   if(x.t.bp&&!DB.bps.some(b=>b.name===x.t.bp)){DB.bps.push({name:x.t.bp});res.newBps++;res.newBpList.push(x.t.bp)}
   if(x.t.pic){let c=resolvePic(x.t.pic);if(!c){c=newCode();DB.people.push({name:c,level:'Staff',cap:defCap('Staff'),teams:[]});REF[c]=x.t.pic;res.newPeople++;res.newPeopleList.push(c)}x.t.pic=c}
  }
 }
 for(const x of recs)if(x.t.pic){const c=resolvePic(x.t.pic);if(c)x.t.pic=c}
 if(res.newPeople){saveRef();saveMeta()}
 // normalise type names case-insensitively
 const tmap=new Map(DB.types.map(t=>[t.name.toLowerCase(),t.name]));
 for(const x of recs)if(x.t.type&&tmap.has(x.t.type.toLowerCase()))x.t.type=tmap.get(x.t.type.toLowerCase());
 // first pass: add parents-first by repeating until no progress
 let pending=recs.slice();const changed=[];let progress=true;
 while(pending.length&&progress){progress=false;const next=[];
  for(const x of pending){
   const ex=byId(x.t.id);
   if(ex){
    if(!opts.update){res.skipped++;progress=true;continue}
    const cols=opts.cols||[],patch={},bad=[];
    let toCx=false,cxd='';
    if(x.rs==='bad'&&(cols.includes('cx')||cols.includes('done')))bad.push('Resolution "'+x.rraw+'" tidak dikenali');
    if(x.rs==='done'&&cols.includes('done')&&!x.t.done)bad.push('Resolution Done tapi tanggal Resolved kosong');
    for(const k of cols){if(k==='cx'){if(x.np&&!ex.cx){if(ex.done)bad.push('Tiket sudah selesai, tidak bisa diubah jadi Not Proceeded');else toCx=true}else if(x.np&&ex.cx&&x.npr&&x.npr!==ex.cx)cxd=x.npr;continue}const v=x.t[k]||'';
     if(!v){if(ex[k])bad.push(IMPLB[k]+' dicentang tapi kosong di file, akan menimpa data menjadi kosong');continue}
     if(v!==(ex[k]||''))patch[k]=v}
    if(patch.parent&&!byId(patch.parent)&&recs.some(y=>y.t.id===patch.parent&&!byId(y.t.id))){next.push(x);continue}
    if(patch.done&&ex.cx)bad.push('Tiket Not Proceeded tidak bisa ditandai selesai');
    if(bad.length){res.errors.push('Baris '+x.line+' ('+x.t.id+'): '+String(bad[0]).replace(/\.$/,'')+'. Baris ini tidak diubah.');res.failed++;progress=true;continue}
    const done=patch.done;delete patch.done;let ok=true,ch=Object.keys(patch).length>0||toCx||!!cxd;
    if(ch){const er=applyEdit(ex.id,patch,why);if(er.length){res.errors.push('Baris '+x.line+' ('+x.t.id+'): '+String(er[0]).replace(/\.$/,'')+'. Baris ini tidak diubah.');res.failed++;ok=false}}
    if(ok&&done){logChange(ex.id,'Tanggal selesai',ex.done,done,why,false);markDone(ex.id,done);ch=true}
    if(ok&&toCx){ex.cx=x.npd;delete ex.cxBy;logChange(ex.id,'Status','Active','Not Proceeded',why,false);saveTicket(ex)}
    if(ok&&cxd)setCxDate(ex.id,cxd,why);
    if(ok){if(ch){res.updated++;for(const k of Object.keys(patch).concat(done?['done']:[],ok&&(toCx||cxd)?['cx']:[]))res.cols[k]=(res.cols[k]||0)+1}else res.skipped++}
    progress=true;continue;
   }
   if(x.t.parent&&!byId(x.t.parent)&&!recs.some(y=>y.t.id===x.t.parent)){res.warns.push('Baris '+x.line+' ('+x.t.id+'): induk '+x.t.parent+' tidak ada di data, dikosongkan.');x.t.parent=''}
   fillBp(x.t);if(x.lz&&!x.t.bp&&!bpOpt(x.t.type))x.lz.push('Tanpa BP');const e=validateTicket(x.t,true,true);
   if(x.rs==='bad')e.push('Resolution "'+x.rraw+'" tidak dikenali (yang dikenali: Done, Won\'t Do, Rejected, Reject, Cancel, Cancelled, Unresolved)');
   else if(x.rs==='done'&&!x.t.done)e.push('Resolution Done tapi tanggal Resolved kosong');
   const parentMissing=e.some(m=>/does not exist yet\. Add the parent/.test(m))&&recs.some(y=>y.t.id===x.t.parent&&!byId(y.t.id));
   if(parentMissing){next.push(x);continue}
   if(e.length){res.errors.push('Baris '+x.line+' ('+(x.t.id||'tanpa ID')+'): '+e[0]);res.skipped++;progress=true;continue}
   if(x.np){x.t.cx=x.npd;x.t.done=''}
   addTicket(x.t,true);logChange(x.t.id,'Tiket','','Dibuat',why+(x.np?' (Not Proceeded)':'')+(x.lz&&x.lz.length?'. Data tidak lengkap: '+x.lz.join(', '):''),false);res.added++;if(x.lz&&x.lz.length)res.loose++;progress=true;
  }
  pending=next;
 }
 for(const x of pending){res.errors.push('Baris '+x.line+' ('+x.t.id+'): induk '+x.t.parent+' tidak ditemukan.');res.skipped++}
 for(const t of BATCH)if(t.related&&!byId(t.related)){res.warns.push(t.id+': tiket terkait '+t.related+' tidak ada di data, dikosongkan.');t.related=''}
 const b=BATCH;BATCH=null;if(res.updated)reindex();Store.many('tickets',b);
 DB.impLog=[{ts:new Date().toISOString(),file:opts.name||'(tempel)',update:!!opts.update,cols:(opts.cols||[]).map(k=>IMPLB[k]),added:res.added,loose:res.loose,updated:res.updated,skipped:res.skipped,failed:res.failed,colCount:res.cols,errors:res.errors.slice(0,100),warns:res.warns.slice(0,50),newBps:res.newBpList.slice(0,50),newPeople:res.newPeopleList.slice(0,50)}].concat(DB.impLog||[]).slice(0,50);
 saveMeta();return res;
}

/* penanda cutoff data: waktu impor terakhir yang menambah atau memperbarui tiket */
function impAsOf(short,mon=MON){
 const e=(DB.impLog||[]).find(x=>(x.added||0)+(x.updated||0)>0);if(!e)return '';
 const d=new Date(e.ts);if(isNaN(d))return '';
 return d.getDate()+' '+mon[d.getMonth()]+' '+d.getFullYear()+(short?'':', '+pad(d.getHours())+':'+pad(d.getMinutes()));
}
