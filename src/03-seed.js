/* ============ data contoh (untuk uji, bisa dihapus) ============ */
function seedData(nChains){
 let s=12345;const rnd=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));const pick=a=>a[Math.floor(rnd()*a.length)];
 DB.tickets=[];DB.history=[];reindex();
 REF={P01:'User A',P02:'User B',P03:'User G',P04:'User C',P05:'User E',P06:'User F',P07:'User D'};saveRef();
 DB.bps=['Pelaporan','Keuangan','Akses & Keamanan','Layanan Pelanggan','Pengadaan'].map(n=>({name:n}));
 DB.people=[
  {name:'P01',level:'Lead Specialist',cap:8,teams:['Pelaporan','Keuangan']},
  {name:'P02',level:'Specialist',cap:6,teams:['Pelaporan']},
  {name:'P03',level:'Specialist',cap:6,teams:['Keuangan']},
  {name:'P04',level:'Staff',cap:8,teams:['Akses & Keamanan']},
  {name:'P05',level:'Staff',cap:8,teams:[]},
  {name:'P06',level:'Staff',cap:8,teams:[]},
  {name:'P07',level:'Manager',cap:8,teams:[]}];
 DB.now='2027-06-15';NOW_OVERRIDE=DB.now;
 const specs=['P01','P02','P03'],stafs=['P04','P05','P06'];
 const words=['laporan bulanan','modul akses','data vendor','portal layanan','audit keamanan','format ekspor','validasi data','notifikasi','dashboard','sinkronisasi cabang','template dokumen','rekonsiliasi','antarmuka pengguna','jadwal batch','hak akses'];
 const verbs=['Migrasi','Perbaikan','Pembaruan','Integrasi','Penyusunan','Revisi','Validasi','Konfigurasi'];
 let n=0;const id=()=>'TKT-'+String(1000+(++n));
 const title=()=>pick(verbs)+' '+pick(words);
 const NOW=DB.now;
 BATCH=[];
 const mk=(type,o)=>{const t=Object.assign({id:id(),title:title(),type,parent:'',related:'',bp:pick(DB.bps).name,pic:pick(specs),done:'',kpi:{}},o);const e=addTicket(t);return e.length?null:t};
 const doneFor=t=>{ // realisasi hanya sampai tanggal acuan
  if(t.end<NOW){if(rnd()<.96)t.done=addDays(t.end,ri(-6,1))}
  else if(t.start<NOW&&rnd()<.15){const d=addDays(t.end,-ri(1,6));if(d<=NOW&&d>=t.start)t.done=d}
  if(t.done&&t.done>NOW)t.done='';
 };
 const rng=(a,b)=>addDays('2026-11-01',ri(a,b));
 for(let i=0;i<nChains;i++){
  const bp=pick(DB.bps).name;const outside=rnd()<.06;
  const sWP=outside?addDays('2027-11-15',ri(0,60)):addDays('2026-11-01',ri(0,210));
  const eWP=addDays(sWP,ri(40,110));
  const rec=addDays(sWP,-ri(3,40));
  const ad=mk(rnd()<.5?'AD Request':'RFC Request',{bp,pic:'P07',rec,start:rec,end:eWP});
  if(ad){ad.orgTarget=rnd()<.35;ad.done=eWP<NOW?addDays(eWP,ri(-3,2)):''}
  const wp=mk('Work Package',{bp,pic:pick(['P01','P02','P03']),parent:ad.id,rec:addDays(sWP,-ri(2,25)),start:sWP,end:eWP});
  if(!wp)continue;
  doneFor(wp);
  const nu=ri(2,5);const ureqs=[];
  for(let u=0;u<nu;u++){
   const us=addDays(sWP,ri(0,Math.max(1,Math.floor((eWP>sWP?diffDays(sWP,eWP):30)/2))));const ue=addDays(us,ri(10,35));
   const ur=mk('User Requirement',{bp,pic:pick(specs),parent:wp.id,rec:wp.rec,start:us,end:ue>eWP?eWP:ue});
   if(!ur)continue;ureqs.push(ur);doneFor(ur);
   const pd=addDays(ur.start,-ri(0,10));if(pd<=NOW)ur.kpi.plan={date:pd,ok:rnd()<.82};
   const nt=ri(1,3);
   for(let k=0;k<nt;k++){
    const kind=rnd();const ty=kind<.75?'Task':kind<.9?'Non Code Task':'Infra Task';
    const par=ty==='Infra Task'?ur.id:ur.id;
    const ts=addDays(ur.start,ri(0,5));const te=addDays(ts,ri(3,14));
    const tk=mk(ty,{bp,pic:rnd()<.7?pick(stafs):pick(specs),parent:par,rec:wp.rec,start:ts,end:te>ur.end?ur.end:te});
    if(tk)doneFor(tk);
   }
   if(rnd()<.25){const b=mk('Bugfix',{bp,pic:pick(specs),parent:wp.id,rec:wp.rec,start:addDays(ue,1),end:addDays(ue,ri(3,8))});if(b)doneFor(b)}
  }
  if(rnd()<.4){const d=mk('Deploy Task',{bp,pic:pick(stafs),related:wp.id,rec:wp.rec,start:addDays(eWP,-12),end:addDays(eWP,-8)});if(d)doneFor(d)}
  // penandaan tahap WP
  const hd=addDays(eWP,-ri(-5,10)),td=addDays(hd,ri(1,8));
  if(hd<=NOW)wp.kpi.handover={date:hd,ok:hd<=addDays(eWP,-4)&&rnd()<.9};
  if(td<=NOW&&wp.kpi.handover)wp.kpi.test={date:td,ok:td<=eWP&&rnd()<.85};
  if(wp.kpi.test&&wp.kpi.test.date<=addDays(NOW,-5)&&rnd()<.8)wp.kpi.survey={ok:true,score:ri(65,98)};
 }
 for(let i=0;i<Math.ceil(nChains/6);i++){
  const hs=addDays('2026-11-01',ri(0,220)),he=addDays(hs,ri(3,12));
  const h=mk('Hotfix',{pic:pick(specs),rec:addDays(hs,-1),start:hs,end:he});
  if(h){doneFor(h);const k=mk('Hotfix Task',{pic:pick(stafs),parent:h.id,rec:h.rec,start:hs,end:he});if(k)doneFor(k)}
  const is=addDays('2026-11-01',ri(0,220)),ie=addDays(is,ri(8,30));
  const c=mk('Infra Change Request',{pic:pick(specs),rec:addDays(is,-3),start:is,end:ie});
  if(c){doneFor(c);const k=mk('Infra Task',{pic:pick(stafs),parent:c.id,rec:c.rec,start:is,end:ie});if(k)doneFor(k)}
 }
 for(let i=0;i<Math.ceil(nChains/3);i++){
  const gs=addDays('2026-11-01',ri(0,230)),ge=addDays(gs,ri(2,14));
  const g=mk(pick(['General Task','General Task','Rollback Task','Emergency']),{pic:rnd()<.5?pick(stafs):pick(specs),rec:addDays(gs,-ri(0,3)),start:gs,end:ge});
  if(g)doneFor(g);
 }
 const b=BATCH;BATCH=null;
 ensureYears();reindex();
 return Store.clear('tickets').then(()=>Store.clear('history')).then(()=>Store.many('tickets',b)).then(saveMeta);
}
function clearAll(){
 DB.tickets=[];DB.history=[];DB.bps=[];DB.people=[];REF={};saveRef();ALIAS={};saveAlias();DB.now='';NOW_OVERRIDE='';DB.types=defTypes();DB.hol=DB.defs&&DB.defs.hol?clone(DB.defs.hol):{};holFill();DB.rules={soon:2,weekend:false,capStd:DB.rules.capStd};DB.kpi={};ensureYears();reindex();
 return Store.clear('tickets').then(()=>Store.clear('history')).then(saveMeta);
}
