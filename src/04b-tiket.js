/* ============ Data tiket ============ */
const PER=50;
const SORTV={ky:t=>t.kpiYear==='none'?9998:(t.kpiYear===''||t.kpiYear==null||!T(t.type).kpi)?9999:+t.kpiYear||9999,id:t=>t.id,title:t=>t.title.toLowerCase(),bp:t=>t.bp.toLowerCase(),type:t=>t.type.toLowerCase(),parent:t=>t.parent||'',pic:t=>nm(t.pic).toLowerCase(),rec:t=>t.rec,per:t=>t.start+t.end,st:t=>({od:0,dt:1,ds:2,ip:3,ns:4,cl:5,cot:6,np:7})[status(t).k]};
const TCOLS=[['ky','IKU year',7],['id','ID',8],['title','Title',13],['bp','Business process',11],['type','Type',11],['parent','Parent',8],['pic','PIC',7],['rec','Recorded',6],['per','Period',10.5],['st','Status',12.5]];
const YPAL=[['#CAF0F8','#03045E'],['#D4F0D8','#1E5B2C'],['#FFE8B8','#6B4300'],['#E4DBFA','#43287F'],['#FBD7EA','#7A1F55'],['#C9DEF7','#12356B']];
function yearBadge(t){const y=t.kpiYear;if(y==='none')return '<span class="yb" style="background:#E8ECF1;color:#5B6675" title="Not measured">n/a</span>';if(!T(t.type).kpi)return '<span class="mut" title="This type is not part of IKU">–</span>';if(y===''||y==null)return '<span class="mut" title="Needs IKU year">–</span>';const c=YPAL[((+y||0)%YPAL.length+YPAL.length)%YPAL.length];return `<span class="yb" style="background:${c[0]};color:${c[1]}">${esc(y)}</span>`}
const tper=()=>perOf('tiket');
function tiketFiltered(){
 const f=S.tiket,q=f.q.toLowerCase();let L=DB.tickets;
 if(f.card)L=L.filter(t=>counted(t)&&!t.done&&!t.cx&&T(t.type).dash&&cardTest(t,f.card));
 if(q)L=L.filter(t=>t.id.toLowerCase().includes(q)||t.title.toLowerCase().includes(q)||t.pic.toLowerCase().includes(q)||nm(t.pic).toLowerCase().includes(q));
 if(f.bp)L=L.filter(t=>f.bp==='__none'?!t.bp:f.bp==='__inc'?incomplete(t):t.bp===f.bp);if(f.type)L=L.filter(t=>t.type===f.type);if(f.pic)L=L.filter(t=>t.pic===f.pic);
 if(f.status)L=L.filter(f.status==='inc'?incT:t=>status(t).k===f.status);
 if(f.cf||f.ct)L=L.filter(t=>t.done&&!t.cx&&(!f.cf||t.done>=f.cf)&&(!f.ct||t.done<=f.ct));
 if(f.nokpi)L=L.filter(t=>!t.cx&&T(t.type).kpi&&(t.kpiYear===''||t.kpiYear==null));
 if(f.noext)L=L.filter(t=>!isExt(t));
 if(f.rp)L=L.filter(t=>rpMatch(t,f.rp));
 if(f.ld)L=L.filter(t=>loadOn(t,f.ld));
 if(f.due)L=L.filter(t=>counted(t)&&!t.done&&!t.cx&&T(t.type).dash&&t.end===f.due);
 const s=f.sort||{k:'id',d:-1},g=SORTV[s.k]||SORTV.id;
 const cmp=(a,b)=>{const x=g(a),y=g(b);return typeof x==='number'?x-y:String(x).localeCompare(String(y),'id',{numeric:true})};
 return L.slice().sort((a,b)=>s.d*cmp(a,b)||b.id.localeCompare(a.id,'id',{numeric:true}));
}

const incomplete=t=>!t.cx&&(!t.bp||(T(t.type).req&&T(t.type).parents.length>0&&!t.parent));
const BPF=()=>[{v:'__inc',l:'(incomplete data)'},{v:'__none',l:'(no BP)'}].concat(bpList());
const BPE=ty=>(bpOpt(ty)?[{v:'',l:'(not set)'}]:[]).concat(bpList());
const tfActive=()=>{const f=S.tiket;return tfCount()>0||!!f.q||!!f.card||!!f.due||!!f.ld||!!f.rp};
function tfCount(){const f=S.tiket;return [f.status,f.bp,f.type,f.pic].filter(Boolean).length+(f.nokpi?1:0)+(f.noext?1:0)+(f.cf||f.ct?1:0)}
/* Filter tanggal selesai (cf sampai ct, keduanya boleh kosong). Desktop: tombol Completed dengan panel kecil. HP: isian di lembar Filter */
const cfDay=d=>dshowE(d,d.slice(0,4)!==today().slice(0,4));
const cfLbl=()=>{const {cf:a,ct:b}=S.tiket;return !a&&!b?'Completed':'Completed: '+(a===b?cfDay(a):a&&b?cfDay(a)+' – '+cfDay(b):a?'from '+cfDay(a):'until '+cfDay(b))};
const cfFields=()=>`<div class="r2"><label class="f">Completed from<input id="cf_from" type="date" value="${S.tiket.cf}" data-p="${S.tiket.cf}" data-c="cfrom"></label><label class="f">Completed to<input id="cf_to" type="date" value="${S.tiket.ct}"></label></div>`;
const cfRead=()=>{let a=val('cf_from'),b=val('cf_to');if(!isDate(a))a='';if(!isDate(b))b='';if(a&&b&&a>b)[a,b]=[b,a];return {cf:a,ct:b}};
// tanggal akhir ikut tanggal awal selama belum diubah sendiri, jadi untuk satu hari cukup isi sekali
CHG.cfrom=a=>{const b=document.getElementById('cf_to'),v=a.value;if(b&&v&&(!b.value||b.value===a.dataset.p||b.value<v))b.value=v;a.dataset.p=v};
ACT.cfopen=btn=>{if(DD&&DD.sel===btn){ddClose();return}ddClose();
 const el=document.createElement('div');el.className='cpop cfp';el.setAttribute('role','dialog');el.setAttribute('aria-label','Completion date');
 el.innerHTML=`<header><b>Completion date</b><button class="cx" aria-label="Close" data-x>✕</button></header>${cfFields()}<div class="fsb"><button class="btn" data-a="cfclear">Clear</button><button class="btn pri" data-a="cfapply">Apply</button></div>`;
 document.body.appendChild(el);const r=btn.getBoundingClientRect();el.style.left=Math.max(8,Math.min(innerWidth-el.offsetWidth-8,r.left))+'px';el.style.top=(r.bottom+6)+'px';
 btn.setAttribute('aria-expanded','true');DD={el,sel:btn};document.getElementById('cf_from').focus();
 el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();ACT.cfapply()}});
 el.addEventListener('click',e=>{if(e.target.closest('[data-x]'))ddClose()})};
ACT.cfapply=()=>{Object.assign(S.tiket,cfRead(),{page:1});ddClose();render()};
ACT.cfclear=()=>{Object.assign(S.tiket,{cf:'',ct:'',page:1});ddClose();render()};
function fsClose(){ddClose();const e=document.querySelector('.msheet.fsheet');if(e)e.remove()}
ACT.tflt=()=>{fsClose();const f=S.tiket,so=f.sort||{k:'id',d:-1};const bd=document.createElement('div');bd.className='msheet fsheet';
 bd.innerHTML=`<div class="mbd" data-x></div><div class="mpn" role="dialog" aria-label="Filter tickets"><i class="mgr"></i><h2 style="margin:6px 0 10px">Filter</h2>
<label class="f">Status<select id="fs_status">${opts([{v:'ns',l:'Not Started'},{v:'ip',l:'In Progress'},{v:'dt',l:'Due Today'},{v:'ds',l:'Due Soon'},{v:'od',l:'Overdue'},{v:'cot',l:'Completed On Time'},{v:'cl',l:'Completed Late'},{v:'np',l:'Not Proceeded'},{v:'cu',l:'Completed (no end date)'},{v:'inc',l:'Incomplete data'}],f.status,'All statuses')}</select></label>
<label class="f">Business process<select id="fs_bp">${opts(BPF(),f.bp,'All business processes')}</select></label>
<label class="f">Ticket type<select id="fs_type">${opts(DB.types.map(t=>t.name),f.type,'All types')}</select></label>
<label class="f">PIC<select id="fs_pic">${opts(picOpts(),f.pic,'All PICs')}</select></label>
${cfFields()}
<div class="r2" style="margin:12px 0 0"><label class="sw"><input type="checkbox" id="fs_nokpi"${f.nokpi?' checked':''}><i></i><span>Needs IKU year</span></label>
<label class="sw"><input type="checkbox" id="fs_noext"${f.noext?' checked':''}><i></i><span>Hide external</span></label></div>
<div class="r2 fss"><label class="f">Sort by<select id="fs_sort">${opts(TCOLS.map(([v,l])=>({v,l})),so.k)}</select></label><label class="f">Order<select id="fs_dir">${opts([{v:'1',l:'Ascending'},{v:'-1',l:'Descending'}],so.d)}</select></label></div>
<div class="fsb"><button class="btn" data-a="fsreset">Reset</button><button class="btn pri" data-a="fsapply">Apply</button></div></div>`;
 document.body.appendChild(bd);bd.addEventListener('click',e=>{if(e.target.closest('[data-x]'))fsClose()});
 // ganti kolom: arah awalnya sama dengan klik pertama di judul kolom desktop, kecuali ID yang bawaannya terbaru dulu
 $('#fs_sort',bd).addEventListener('change',e=>{$('#fs_dir',bd).value=e.target.value==='id'?'-1':'1'})};
ACT.fsapply=()=>{const g=id=>document.getElementById(id).value;Object.assign(S.tiket,cfRead(),{status:g('fs_status'),bp:g('fs_bp'),type:g('fs_type'),pic:g('fs_pic'),nokpi:document.getElementById('fs_nokpi').checked,noext:document.getElementById('fs_noext').checked,sort:{k:g('fs_sort'),d:+g('fs_dir')},page:1});fsClose();render()};
ACT.tfreset=()=>{Object.assign(S.tiket,{cf:'',ct:'',q:'',status:'',bp:'',type:'',pic:'',nokpi:false,noext:false,card:'',due:'',ld:'',page:1});render()};
ACT.fsreset=()=>{Object.assign(S.tiket,{cf:'',ct:'',status:'',bp:'',type:'',pic:'',nokpi:false,noext:false,sort:null,page:1});fsClose();render()};
ACT.tsort=a=>{const f=S.tiket,k=a.dataset.k,s=f.sort||{k:'id',d:-1};f.sort=s.k===k?{k,d:-s.d}:{k,d:1};f.page=1;render()};
function tiketTable(){
 const L=tiketFiltered();const f=S.tiket;const per=tper();const pages=Math.max(1,Math.ceil(L.length/per));if(f.page>pages)f.page=pages;const s=f.sort||{k:'id',d:-1};
 const rin=new Set(DB.tickets.map(x=>x.related).filter(Boolean));
 const rows=slice(L,f.page,per).map(t=>`<tr class="${f.sel===t.id?'sel':''}" data-mo="edit" data-id="${esc(t.id)}"><td>${yearBadge(t)}</td><td title="${esc(t.id)}">${tkMain(t.id,1)}</td><td title="${esc(t.title)}">${esc(t.title)}</td><td title="${esc(t.bp)}">${t.bp?`<span class="exw"><span class="ext">${esc(t.bp)}</span>${exBp(t.bp)}</span>`:'<span class="tag warn">Not set</span>'}</td><td title="${esc(t.type)}">${esc(t.type)}</td><td>${t.parent?tkMain(t.parent,1):(T(t.type).req&&T(t.type).parents.length?'<span class="tag warn">Not set</span>':'–')}</td><td><span class="exw"><span class="ext">${esc(nm(t.pic))}</span>${exPic(t)}</span></td><td>${dshowE(t.rec)}</td><td>${dshowE(t.start)}–${dshowE(t.end)}</td><td>${stTag(t,1)}</td><td><button class="ib2" data-a="edit" data-id="${esc(t.id)}" aria-label="View ticket ${esc(t.id)}" title="View">${EYE}</button>${chHas(t,rin)?`<button class="ib2 dkonly" data-a="chain" data-id="${esc(t.id)}" aria-label="View ticket chain ${esc(t.id)}" title="View ticket chain">${FLOW}</button>`:''}</td></tr>`).join('');
 const th=TCOLS.map(([k,l])=>`<th aria-sort="${s.k===k?(s.d>0?'ascending':'descending'):'none'}"><button class="srt${s.k===k?' on':''}" data-a="tsort" data-k="${k}">${l}<i class="ar ${s.k===k?(s.d>0?'asc':'desc'):''}"></i></button></th>`).join('')+'<th></th>';
 return `<div class="tkw"><table class="nw tk"><colgroup>${TCOLS.map(x=>`<col style="width:${x[2]}%">`).join('')}<col style="width:6%"></colgroup><tr>${th}</tr>${rows||'<tr><td colspan="11" class="mut">No matching tickets.</td></tr>'}</table></div>${pager(L.length,f.page,per,'tiket.page')}`;
}
function fitTk(){
 const isT=S.page==='tiket',isR=S.page==='riwayat';if(!(isT||isR)||!FIT())return;const w=$('.tkw');if(!w)return;
 const h0=w.querySelector('th'),r0=w.querySelector('tr:nth-child(2) td');if(!h0||!r0||r0.colSpan>1)return;
 if(fitRows(isT?'tiket':'riwayat',w,h0,r0.parentNode)){const el=$(isT?'#tlist':'#rlist');if(el)el.innerHTML=isT?tiketTable():rwTable()}
}
const IDP=['AKSI-','PMS-','RKTIK-'];
function getAgain(){if(S.tiket.again==null){try{S.tiket.again=localStorage.getItem('tops_again')==='1'}catch(e){S.tiket.again=false}}return S.tiket.again}
CHG.addagain=a=>{S.tiket.again=a.checked;try{localStorage.setItem('tops_again',a.checked?'1':'0')}catch(e){}};
function formDefaults(){const f=S.tiket.form;return Object.assign({id:'',title:'',type:'Task',parent:'',related:'',bp:(DB.bps[0]||{}).name||'',pic:(DB.people[0]||{}).name||'',rec:today(),start:today(),end:''},f)}
function addPanel(){
 const f=formDefaults();const ty=T(f.type);
 const cand=ty.parents.length?DB.tickets.filter(p=>ty.parents.includes(p.type)).sort((a,b)=>a.id<b.id?1:-1).slice(0,300):[];
 let kp='';
 if(ty.kpi&&isDate(f.rec)&&isDate(f.end)){const ay=autoYear({rec:f.rec,end:f.end});kp=ay!==''?`<span class="tag ok">${ay}</span>`:`<span class="tag warn">Not set</span> Outside the IKU year rule. Set it in Assignment.`}
 return `<h2>Add ticket</h2>
${S.tiket.errs.length?`<div class="err">${S.tiket.errs.map(esc).join('<br>')}</div>`:''}
<div class="f idf"><span>Ticket ID</span><div class="idr"><select id="a_idp" aria-label="ID prefix">${opts(IDP,f.idp||IDP[0])}</select><input id="a_idn" data-num inputmode="numeric" autocomplete="off" aria-label="Ticket number" placeholder="Number, for example 35" value="${esc(f.idn||'')}"></div></div>
<label class="f">Title<input id="a_title" value="${esc(f.title)}"></label>
<div class="r2"><label class="f">Ticket type<select id="a_type" data-c="atype">${opts(DB.types.map(t=>t.name),f.type)}</select></label>
<label class="f">Parent${ty.req?' (required)':''}<input id="a_parent" data-c="aparent" data-sg="parent" data-up autocomplete="off" value="${esc(f.parent)}" placeholder="${ty.parents.length?esc(ty.parents.join(' / ')):'No parent for this type'}"${ty.parents.length?'':' disabled'}></label></div>
<p class="sub" style="font-size:12px;margin:4px 0 0">${ty.parents.length?'Allowed parents: '+esc(ty.parents.join(' or '))+'.':'This type has no parent.'}</p>
<label class="f">Related ticket (optional, for Deploy Task)<input id="a_related" data-sg="related" data-up autocomplete="off" placeholder="Type a ticket ID or title" value="${esc(f.related)}"></label>
<div class="r2"><label class="f">Business process<select id="a_bp" data-c="abp">${opts(bpList(),f.bp)}</select></label><label class="f">PIC<select id="a_pic">${opts(picOpts(),f.pic)}</select></label></div>
<div class="r2"><label class="f">Recorded date<input id="a_rec" type="date" value="${f.rec}" data-c="afield"></label></div>
<div class="r2"><label class="f">Start date<input id="a_start" type="date" value="${f.start}"></label><label class="f">End date<input id="a_end" type="date" value="${f.end}" data-c="afield"></label></div>
${ty.kpi?`<p class="sub" style="font-size:12px;margin:10px 0 0">IKU year (preview): ${kp||'fill in the recorded date and end date first.'}</p>`:''}
<div class="bar addbar" style="margin:14px 0 0"><button class="btn pri" data-a="addsave">Save ticket</button><label class="sw" title="Add another after saving"><input type="checkbox" id="a_again" data-c="addagain" aria-label="Add another after saving"${getAgain()?' checked':''}><i></i><span class="mo-only">Add another after saving</span></label><span class="inf" tabindex="0" role="img" aria-label="Info" data-tip="Keeps the form open for the next ticket.">i</span><button class="btn" data-a="closepanel"><span class="ond">Cancel</span><span class="onm">‹ Back</span></button></div>`;
}
function captureAdd(){const g=id=>{const e=document.getElementById(id);return e?e.value.trim():''};S.tiket.form={bpTouched:!!S.tiket.form.bpTouched,idp:g('a_idp'),idn:g('a_idn').replace(/\D/g,''),id:g('a_idn').replace(/\D/g,'')?g('a_idp')+g('a_idn').replace(/\D/g,''):'',title:g('a_title'),type:g('a_type'),parent:g('a_parent'),related:g('a_related'),bp:g('a_bp'),pic:g('a_pic'),rec:g('a_rec'),start:g('a_start'),end:g('a_end')}}
const EYE='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const PEN='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg>';
const isUser=()=>Remote.on&&Remote.role!=='admin';
function editPanel(){
 const vw=S.tiket.mode!=='edit';
 const t=byId(S.tiket.sel);if(!t)return '<p class="sub">Ticket not found.</p>';
 const ty=T(t.type);const ay=ty.kpi?(t.kpiYear===''||t.kpiYear==null?'<span class="tag warn">No IKU year</span>':t.kpiYear==='none'?'<span class="tag">Not measured</span>':`<span class="tag ok">IKU year ${t.kpiYear}</span>`):'';
 return `<h2 style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:nowrap"><span>${vw?'Ticket details':'Edit ticket'} ${tkMain(t.id,1)}</span><span style="display:flex;gap:2px;flex:none">${isUser()?'':vw?`<button class="ib2 pb" data-a="editmode" aria-label="Edit ticket" title="Edit">${PEN}</button>`:`<button class="ib2 pb" data-a="viewmode" aria-label="Back to view mode" title="View">${EYE}</button>`}</span></h2>${vw?'':''}
${S.tiket.errs.length?`<div class="err">${S.tiket.errs.map(esc).join('<br>')}</div>`:''}
<div class="rule" style="margin:0 0 4px"><div><b>Title</b> ${esc(t.title)}</div><div><b>Type</b> ${esc(t.type)} ${ay}</div><div><b>Recorded</b> ${dshowE(t.rec,1)}</div><div><b>Status</b> ${stTag(t)}</div></div>
<div class="r2"><label class="f">Parent${ty.req&&ty.parents.length?' (required)':''}<input id="e_parent" data-sg="parent" data-up data-type="${esc(t.type)}" data-self="${esc(t.id)}" autocomplete="off" value="${esc(t.parent||'')}" placeholder="${ty.parents.length?esc(ty.parents.join(' / ')):'No parent for this type'}"${ty.parents.length?'':' disabled'}></label>
<label class="f">Related ticket<input id="e_related" data-sg="related" data-up data-self="${esc(t.id)}" autocomplete="off" value="${esc(t.related||'')}" placeholder="Ticket ID"></label></div>
<label class="f">Business process${exBp(t.bp,tkDate(t))}<select id="e_bp">${opts(bpOpt(t.type)&&!t.bp?BPE(t.type):bpList(),t.bp)}</select></label>
<label class="f">PIC${exPic(t)}<select id="e_pic">${opts(picOpts(),t.pic)}</select></label>
<div class="r2"><label class="f">Start date<input id="e_start" type="date" value="${t.start}"></label><label class="f">End date<input id="e_end" type="date" value="${t.end}"></label></div>
${vw?'':`<label class="f">Reason for the change (optional)<input id="e_reason" placeholder="For example, waiting for review"></label>`}
${vw?'<div class="bar" style="margin:12px 0 0"><button class="btn" data-a="closepanel">Close</button></div>':`<div class="bar" style="margin:12px 0 0"><button class="btn pri" data-a="editsave">Save changes</button><button class="btn" data-a="closepanel"><span class="ond">Close</span><span class="onm">‹ Back</span></button></div>
<hr style="border:0;border-top:1px solid var(--line2);margin:14px 0 4px"><h3 style="margin-top:8px;display:flex;justify-content:space-between;align-items:center">Mark as completed<span class="inf" tabindex="0" role="img" aria-label="Info" data-tip="The date is used for IKU scoring.">i</span></h3>
<div class="r2" style="align-items:flex-end"><label class="f" style="margin:0">Completion date<input id="e_done" type="date" value="${t.done||''}"></label><button class="btn" data-a="markdone">${t.done?'Change date':'Mark completed'}</button></div>
${t.done&&!(Remote.on&&Remote.role!=='admin')?'<p style="margin:8px 0 0"><button class="lnk" data-a="undone">Undo completion</button></p>':''}
<hr style="border:0;border-top:1px solid var(--line2);margin:14px 0 4px"><h3 style="margin-top:8px;display:flex;justify-content:space-between;align-items:center">${t.cx?'Status: Not Proceeded':'Cancel or reject'}<span class="inf" tabindex="0" role="img" aria-label="Info" data-tip="Sets this ticket and its open child tickets to Not Proceeded. They no longer count toward workload, overdue, or IKU. You can reactivate them later.">i</span></h3>
${t.cx?`${t.cxBy?`<p class="sub" style="font-size:12px;margin:0 0 8px">Follows parent ${esc(t.cxBy)}. You can still change this date separately.</p>`:''}<div class="r2" style="align-items:flex-end;margin-bottom:8px"><label class="f" style="margin:0">Decision date<input id="e_cxd" type="date" value="${t.cx}"></label><button class="btn" data-a="cxdate">Change date</button></div><button class="btn" data-a="cxundo">Reactivate</button>`:`<div class="r2" style="margin:0 0 8px"><label class="f" style="margin:0">Decision date<input id="e_cxd" type="date" value="${today()}"></label><label class="f" style="margin:0">Reason (optional)<input id="e_cxr" placeholder="For example, rejected by the process owner"></label></div><button class="btn" data-a="cxrun">Cancel ticket</button>`}
<hr style="border:0;border-top:1px solid var(--line2);margin:14px 0 4px"><h3 style="margin-top:8px;display:flex;justify-content:space-between;align-items:center">Delete ticket<span class="inf" tabindex="0" role="img" aria-label="Info" data-tip="Cannot be undone. Tickets with child or related tickets cannot be deleted.">i</span></h3>
<button class="btn" data-a="deltiket">Delete ticket</button>
`}`;
}
PAGES.tiket=()=>{
 const f=S.tiket;
 let panel=f.mode==='add'?addPanel():(f.mode==='edit'||f.mode==='view')?editPanel():'';if(f.mode==='view')panel=panel.replace(/<(input|select|textarea)\b/g,'<$1 disabled');
 return `<div class="${FIT()?'fitpg tkpg':'tkpg'}"><h1>Issues</h1><p class="sub">Status follows the ticket dates. A ticket is completed only when you mark it.</p>
<div class="row" style="flex-wrap:nowrap"><div class="tkl">
<div class="tb"><div class="bar b1"><input id="tq" data-i="tq" data-clr aria-label="Search tickets" placeholder="Search tickets" value="${esc(f.q)}" style="width:160px"><button class="btn cm cfb${f.cf||f.ct?' on':''}" data-a="cfopen" aria-haspopup="dialog" title="Show tickets completed on a date or between two dates">${cfLbl()}</button><button class="btn pri" data-a="newtiket" style="margin-left:auto"${Remote.on&&Remote.role!=='admin'?' disabled title="Only Admin can add tickets"':''}>Add ticket</button><button class="btn flt" data-a="tflt">Filter${tfCount()?' ('+tfCount()+')':''}</button>${innerWidth>1320?`<button class="btn cm" data-a="goimp"${Remote.on&&Remote.role!=='admin'?' disabled title="Only Admin can import"':''}>Import</button>`:''}</div>
<div class="bar"><select aria-label="Status" data-c="tf" data-f="status" style="width:170px">${opts([{v:'ns',l:'Not Started'},{v:'ip',l:'In Progress'},{v:'dt',l:'Due Today'},{v:'ds',l:'Due Soon'},{v:'od',l:'Overdue'},{v:'cot',l:'Completed On Time'},{v:'cl',l:'Completed Late'},{v:'np',l:'Not Proceeded'},{v:'cu',l:'Completed (no end date)'},{v:'inc',l:'Incomplete data'}],f.status,'All statuses')}</select>
<select aria-label="Business process" data-c="tf" data-f="bp" style="width:140px">${opts(BPF(),f.bp,'All business processes')}</select>
<select aria-label="Ticket type" data-c="tf" data-f="type" style="width:128px">${opts(DB.types.map(t=>t.name),f.type,'All types')}</select>
<select aria-label="PIC" data-c="tf" data-f="pic" style="width:100px">${opts(picOpts(),f.pic,'All PICs')}</select>
<span class="tsw"><label class="sw" title="Show only tickets that count toward IKU but have no year yet. Set it in Assignment."><span>Needs IKU year</span><input type="checkbox" data-c="nokpi" aria-label="Needs IKU year"${f.nokpi?' checked':''}><i></i></label><span class="inf dn" tabindex="0" role="img" aria-label="Info" data-tip="Show only tickets that count toward IKU but have no year yet. Set it in Assignment.">i</span><label class="sw" title="Hide tickets with an external PIC or BP (ex badge)."><span>Hide ex</span><input type="checkbox" data-c="noext" aria-label="Hide external"${f.noext?' checked':''}><i></i></label><span class="inf dn" tabindex="0" role="img" aria-label="Info" data-tip="Hide tickets with an external PIC or BP (ex badge).">i</span></span>${tfActive()?'<button class="btn rst" data-a="tfreset">Reset</button>':''}</div></div>
${f.rp?`<p class="sub">Report filter: <span class="tag">${esc(f.rp.l)}</span> <button class="lnk" data-a="clearcard">Clear filter</button> <button class="lnk" data-a="rpback">Back to Report</button></p>`:''}
${f.card||f.due||f.ld?`<p class="sub">Card filter: <span class="tag">${f.ld?'Workload '+dshowE(f.ld,1):f.due?'Due '+dshowE(f.due,1):cardNames[f.card]}</span> <button class="lnk" data-a="clearcard">Clear filter</button></p>`:''}
<div class="card" id="tlist">${tiketTable()}</div></div>
${panel?`<aside class="card pnl" style="width:340px;flex:none"><div class="pnh"><button class="btn" data-a="closepanel">‹ Back</button></div>${panel}</aside>`:''}</div></div>`;
};
INP.tq=a=>{clearTimeout(INP._t);INP._t=setTimeout(()=>{S.tiket.q=a.value;S.tiket.page=1;const el=$('#tlist');if(el)el.innerHTML=tiketTable()},180)};
CHG.nokpi=a=>{S.tiket.nokpi=a.checked;S.tiket.page=1;render()};
CHG.noext=a=>{S.tiket.noext=a.checked;S.tiket.page=1;render()};
CHG.tf=a=>{S.tiket[a.dataset.f]=a.value;S.tiket.page=1;render()};
ACT.clearcard=()=>{S.tiket.card='';S.tiket.due='';S.tiket.ld='';S.tiket.rp=null;S.tiket.page=1;render()};
ACT.newtiket=()=>{if(Remote.on&&Remote.role!=='admin')return;Object.assign(S.tiket,{mode:'add',errs:[],msg:'',sel:null,form:{}});render()};
ACT.cxrun=a=>{if(Remote.on&&Remote.role!=='admin')return;const t=byId(S.tiket.sel);if(!t)return;
 const n=descOf(t.id).filter(x=>!x.cx&&!x.done).length;
 if(!delGuard(a,'cx:'+t.id,n?t.id+' and its '+n+' open child tickets':t.id))return;
 const e=cancelTicket(t.id,val('e_cxr'),val('e_cxd')||today());if(e.length){toast(e[0]);return}
 toast('Ticket '+t.id+(n?' and its '+n+' open child tickets':'')+' set to Not Proceeded. Recorded in History.');Object.assign(S.tiket,{mode:null,errs:[],sel:null,form:{}});render()};
ACT.cxdate=()=>{if(Remote.on&&Remote.role!=='admin')return;const t=byId(S.tiket.sel);if(!t)return;const d=val('e_cxd');const e=setCxDate(t.id,d,'');if(e.length){toast(e[0]);return}toast('Not Proceeded date for '+t.id+' changed to '+dshowE(d,1)+'.');render()};
ACT.cxundo=a=>{if(Remote.on&&Remote.role!=='admin')return;const t=byId(S.tiket.sel);if(!t)return;const e=restoreTicket(t.id,'');if(e.length){toast(e[0]);return}toast('Ticket '+t.id+' reactivated.');Object.assign(S.tiket,{mode:null,errs:[],sel:null,form:{}});render()};
ACT.deltiket=async a=>{if(Remote.on&&Remote.role!=='admin')return;const t=byId(S.tiket.sel);if(!t)return;
 const ch=kids(t.id).length,rl=DB.tickets.filter(x=>x.related===t.id).length;
 if(ch||rl){S.master.cdel='';toast('Ticket '+t.id+' cannot be deleted. It still has '+(ch?ch+' child ticket'+(ch===1?'':'s'):'')+(ch&&rl?' and ':'')+(rl?rl+' related ticket'+(rl===1?'':'s'):'')+'. Delete or change those first.');return}
 if(!delGuard(a,'tk:'+t.id,t.id))return;
 logChange(t.id,'Tiket','Ada','Dihapus','Tiket dihapus oleh admin');
 DB.tickets=DB.tickets.filter(x=>x.id!==t.id);reindex();await Store.del('tickets',t.id);
 toast('Ticket '+t.id+' deleted. Recorded in History.');Object.assign(S.tiket,{mode:null,errs:[],sel:null,form:{}});render()};
ACT.closepanel=()=>{Object.assign(S.tiket,{mode:null,errs:[],sel:null,form:{}});render()};
ACT.edit=a=>{Object.assign(S.tiket,{mode:'view',sel:a.dataset.id,errs:[],msg:''});render()};
ACT.editmode=()=>{if(isUser())return;S.tiket.mode='edit';S.tiket.errs=[];render()};
ACT.viewmode=()=>{S.tiket.mode='view';S.tiket.errs=[];render()};
function autoBp(){const f=S.tiket.form;if(f.bpTouched)return;
 if(f.type==='General Task'){ensureUmum();f.bp='Umum';return}
 const p=f.parent&&byId(String(f.parent).toUpperCase());if(p){f.bp=p.bp;return}
 if(f.bp==='Umum')delete f.bp}
CHG.atype=()=>{captureAdd();S.tiket.errs=[];autoBp();render()};
CHG.abp=()=>{captureAdd();S.tiket.form.bpTouched=true};
CHG.aparent=()=>{captureAdd();const f=S.tiket.form;if(f.bpTouched)return;const p=byId(String(f.parent||'').toUpperCase());const s=document.getElementById('a_bp');if(p&&s){s.value=p.bp;f.bp=p.bp}};
CHG.afield=()=>{captureAdd();render()};
ACT.addsave=()=>{if(Remote.on&&Remote.role!=='admin')return;captureAdd();const f=formDefaults();const up=s=>String(s||'').trim().toUpperCase();const t={id:up(f.id),title:f.title,type:f.type,parent:T(f.type).parents.length?up(f.parent):'',related:up(f.related),bp:f.bp,pic:f.pic,rec:f.rec,start:f.start,end:f.end};
 const e=addTicket(t);if(e.length){S.tiket.errs=e;render();return}
 const again=getAgain();S.tiket.errs=[];S.tiket.form={};toast('Ticket '+t.id+' saved.');
 if(again){render();setTimeout(()=>{const x=document.getElementById('a_idn');if(x)x.focus()},0)}else{S.tiket.mode=null;S.tiket.q=t.id;render()}};
ACT.editsave=()=>{if(Remote.on&&Remote.role!=='admin')return;const t=byId(S.tiket.sel);const e=applyEdit(t.id,{parent:val('e_parent'),related:val('e_related'),bp:val('e_bp'),pic:val('e_pic'),start:val('e_start'),end:val('e_end')},val('e_reason'));
 if(e.length){S.tiket.errs=e;render();return}S.tiket.errs=[];toast('Changes to '+t.id+' saved. Recorded in History.');Object.assign(S.tiket,{mode:null,errs:[],sel:null,form:{}});render()};
ACT.markdone=()=>{if(Remote.on&&Remote.role!=='admin')return;if(byId(S.tiket.sel)&&byId(S.tiket.sel).cx){toast('A Not Proceeded ticket cannot be marked as completed. Reactivate it first.');return}const d=val('e_done')||today();if(!isDate(d)){S.tiket.errs=['Invalid completion date.'];render();return}markDone(S.tiket.sel,d);S.tiket.errs=[];toast('Ticket '+S.tiket.sel+' marked as completed on '+dshowE(d,1)+'.');Object.assign(S.tiket,{mode:null,errs:[],sel:null,form:{}});render()};
ACT.undone=()=>{if(Remote.on&&Remote.role!=='admin')return;markDone(S.tiket.sel,'');toast('Completion undone.');Object.assign(S.tiket,{mode:null,errs:[],sel:null,form:{}});render()};
ACT.goimp=()=>{if(Remote.on&&Remote.role!=='admin')return;go('impor')};
ACT.expcsv=async()=>{const hdr=['ID','Judul','Tipe','Induk','Terkait','Business Process','PIC','Rekam','Mulai','End','Selesai'];const q=s=>'"'+String(s||'').replace(/"/g,'""')+'"';
 const L=tiketFiltered().map(t=>[t.id,t.title,t.type,t.parent,t.related,t.bp,nm(t.pic),t.rec,t.start,t.end,t.done].map(q).join(','));
 const ok=await saveFile('tiket.csv',[hdr.join(',')].concat(L).join('\n'),'text/csv');toast(ok?'File tiket.csv disiapkan ('+L.length+' tiket).':'Browser menolak mengunduh file.')};

/* ============ Riwayat perubahan ============ */
const rper=()=>perOf('riwayat');
/* Nama isian, nilai, dan alasan otomatis tersimpan dalam bahasa Indonesia (data lama ikut); di sini hanya tampilannya yang diterjemahkan. */
const FLE={'Tahun KPI':'IKU year','Tanggal mulai':'Start date','Tanggal selesai':'Completion date','Tanggal Not Proceeded':'Not Proceeded date','Induk':'Parent','Tiket terkait':'Related ticket','Tiket':'Ticket'};
const FLB=f=>FLE[f]||f;
const HVE={'kosong':'Not set','Ada':'Exists','Dihapus':'Deleted','Dibuat':'Created','none':'Not measured'};
const hVal=(h,k)=>h.field==='PIC'?nm(h[k]):h.field==='Status'?stLog(h[k]):h.field==='Tahun KPI'||h.field==='Tiket'?(HVE[h[k]]||h[k]):h[k];
const HRE=[[/^Dihitung ulang karena end date berubah$/,'Recalculated after the end date changed'],[/^Tiket dihapus oleh admin$/,'Deleted by an admin'],[/^Ikut induk (?=\S)/,'Follows parent '],[/^Via impor CSV/,'CSV import']];
const HRL=[['Data tidak lengkap: ','Incomplete data: '],['Tanggal rekam diisi dari ','Recorded date taken from '],['Tanggal mulai diisi dari ','Start date taken from '],['Tanggal mulai disamakan dengan End date','Start date set to the end date'],['tanggal mulai','start date'],['tanggal selesai','completion date'],['tanggal rekam','recorded date'],['Tanpa End date','No end date'],['PIC tidak diketahui','Unknown PIC'],['Tanpa BP','No business process']];
function hReason(h){let r=String(h.reason||'');for(const [a,b] of HRE)if(a.test(r)){r=r.replace(a,b);break}
 const i=r.indexOf('Data tidak lengkap: ');if(i>=0&&/^CSV import/.test(r)){let x=r.slice(i);for(const [a,b] of HRL)x=x.split(a).join(b);r=r.slice(0,i)+x}
 return r}
const RCOLS=[['ts','Time',11],['id','Ticket',22],['field','Field',14],['from','Before',17],['to','After',17],['reason','Reason',19]];
function rwList(){
 const f=S.rw;const q=f.q.toLowerCase();let L=DB.history.map((h,i)=>({h,i}));
 if(q)L=L.filter(x=>x.h.id.toLowerCase().includes(q));if(f.field)L=L.filter(x=>x.h.field===f.field);
 const s=f.sort||{k:'ts',d:-1};
 const shown=h=>{const v=k=>/^\d{4}-\d\d-\d\d$/.test(h[k])?h[k]:String(hVal(h,k)||'');return {ts:String(h.ts||''),id:h.id,field:FLB(h.field),from:v('from'),to:v('to'),reason:hReason(h)}};
 if(f.sort){const g=x=>shown(x.h)[s.k];L.sort((a,b)=>s.d*String(g(a)).localeCompare(String(g(b)),'id',{numeric:true})||a.i-b.i)}
 return L.map(x=>x.h);
}
function rwTable(){
 const f=S.rw;const L=rwList();const per=rper();const pages=Math.max(1,Math.ceil(L.length/per));if(f.page>pages)f.page=pages;const s=f.sort||{k:'ts',d:-1};
 const fmtTs=ts=>{const s=ts.split('#')[0];const d=new Date(s);return isNaN(d)?s:pad(d.getDate())+' '+DMON[d.getMonth()]+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
 const sh=(h,k)=>/^\d{4}-\d\d-\d\d$/.test(h[k])?dshowE(h[k],1):(hVal(h,k)||(h.field==='External date'?'From the start':'–'));
 const rows=slice(L,f.page,per).map(h=>{const t=byId(h.id),r=hReason(h);return `<tr><td>${fmtTs(h.ts)}</td><td>${h.kind?`<b>${esc(h.kind==='p'?nm(h.id):h.id)}</b><small>${h.kind==='p'?'Person':'Business process'}</small>`:`<b>${t?tkLink(h.id,1):esc(h.id)}</b><small title="${t?esc(t.title):''}">${t?esc(t.title):''}</small>`}</td><td>${esc(FLB(h.field))}${h.sys?' <span class="tag">System</span>':''}</td><td class="mut" style="text-decoration:line-through" title="${esc(sh(h,'from'))}">${esc(sh(h,'from'))}</td><td title="${esc(sh(h,'to'))}">${esc(sh(h,'to'))}</td><td${r?'':' class="nor"'} title="${esc(r)}">${esc(r||'–')}</td></tr>`}).join('');
 const th=RCOLS.map(([k,l])=>`<th aria-sort="${f.sort&&s.k===k?(s.d>0?'ascending':'descending'):'none'}"><button class="srt${f.sort&&s.k===k?' on':''}" data-a="rsort" data-k="${k}">${l}<i class="ar ${f.sort&&s.k===k?(s.d>0?'asc':'desc'):''}"></i></button></th>`).join('');
 return `<div class="tkw"><table class="nw tk rw"><colgroup>${RCOLS.map(x=>`<col style="width:${x[2]}%">`).join('')}</colgroup><tr>${th}</tr>${rows||'<tr><td colspan="6" class="mut">No changes yet.</td></tr>'}</table></div>${pager(L.length,f.page,per,'rw.page')}`;
}
ACT.rsort=a=>{const f=S.rw,k=a.dataset.k,s=f.sort||{k:'ts',d:-1};f.sort=f.sort&&s.k===k?{k,d:-s.d}:{k,d:k==='ts'?-1:1};f.page=1;render()};
PAGES.riwayat=()=>{
 const f=S.rw;const ids=new Set(DB.history.filter(h=>!h.kind).map(h=>h.id));
 return `<div class="${FIT()?'fitpg tkpg':'tkpg'}"><h1>History</h1><p class="sub">Ticket changes, and External status of people and business processes, with the values before and after.</p>
<div class="row" style="flex-wrap:nowrap"><div class="tkl"><div class="bar"><input id="rq" data-i="rq" data-clr aria-label="Search tickets" placeholder="Search ticket ID" value="${esc(f.q)}" style="width:160px"><select aria-label="Field" data-c="rf" style="width:200px">${opts(['Business process','PIC','Tanggal mulai','End date','Tahun KPI','External','External date','Capacity'].map(v=>({v,l:FLB(v)})),f.field,'All fields')}</select>
<span class="sub" style="margin:0 0 0 auto;display:inline-flex;align-items:center;gap:8px;white-space:nowrap">${nTk(ids.size)}, ${DB.history.length} change${DB.history.length===1?'':'s'}<span class="inf dn" tabindex="0" role="img" aria-label="Info" data-tip="System rows are created automatically, for example when an IKU year is recalculated.">i</span></span></div>
<div class="card" id="rlist">${rwTable()}</div></div></div></div>`;
};
INP.rq=a=>{S.rw.q=a.value;S.rw.page=1;clearTimeout(INP._r);INP._r=setTimeout(render,200)};
CHG.rf=a=>{S.rw.field=a.value;S.rw.page=1;render()};

/* ============ Detail business process: Gantt dan Kalender ============ */
function calChip(t,td,col){const late=lateT(t,td)?' late':'',st=col&&!late?` style="background:${bpColor(t.bp)[0]};color:${bpColor(t.bp)[1]}"`:'',txt=esc(t.id)+' · '+esc(nm(t.pic))+exPic(t);
 return `<a class="ch${late}"${st} href="${esc(tkHash(t.id))}" title="${esc(col?t.bp+' · '+t.title:t.title)}"><span>${txt}</span></a>`}
const MONF=['January','February','March','April','May','June','July','August','September','October','November','December'];
ACT.calmore=btn=>{if(DD&&DD.sel===btn){ddClose();return}ddClose();
 const ds=btn.dataset.d,td=today(),b=S.bp,allBp=b.name==='*';
 let L=DB.tickets.filter(t=>(allBp||t.bp===b.name)&&!t.done&&!t.cx&&t.end===ds);
 if(b.f==='late')L=L.filter(t=>lateT(t,td));else if(b.f==='week'){const w=weekRange();L=L.filter(t=>t.end>=w.ws&&t.end<=w.we)}
 if(b.pic)L=L.filter(t=>t.pic===b.pic);
 const el=document.createElement('div');el.className='cpop';el.setAttribute('role','dialog');
 el.innerHTML=`<header><b>${+ds.slice(8)} ${MONF[+ds.slice(5,7)-1]} ${ds.slice(0,4)}</b><button class="cx" aria-label="Close" data-x>✕</button></header><section>${L.map(t=>calChip(t,td,allBp)).join('')}</section>`;
 document.body.appendChild(el);const r=btn.getBoundingClientRect();
 el.style.left=Math.max(8,Math.min(innerWidth-el.offsetWidth-8,r.left-20))+'px';
 const below=innerHeight-r.bottom-12;el.style.maxHeight=Math.max(160,Math.min(380,below>200?below:r.top-12))+'px';
 if(below>=200||below>=r.top)el.style.top=(r.bottom+6)+'px';else el.style.bottom=(innerHeight-r.top+6)+'px';
 btn.setAttribute('aria-expanded','true');DD={el,sel:btn};
 el.addEventListener('click',e=>{if(e.target.closest('[data-x]'))ddClose()})};
PAGES.bp=()=>{
 const b=S.bp;if(!b.name||(b.name!=='*'&&!DB.bps.some(x=>x.name===b.name)))b.name='*';
 if(!b.from)b.from=addDays(today(),-7);
 const td=today();const allBp=b.name==='*';let L=DB.tickets.filter(t=>(allBp||t.bp===b.name)&&!t.done&&!t.cx);
 if(b.f==='late')L=L.filter(t=>lateT(t,td));else if(b.f==='week'){const w=weekRange();L=L.filter(t=>t.end>=w.ws&&t.end<=w.we)}
 if(b.pic)L=L.filter(t=>t.pic===b.pic);
 const MB=innerWidth<=1320;if(MB)b.view='kal';
 const head=`<h1>BP details</h1><p class="sub">Open tickets by business process.</p>
<div class="bar bpbar"><select aria-label="Business process" data-c="bpsel" style="width:220px">${opts([{v:'*',l:'All business processes'},...bpList()],b.name)}</select><div class="seg bpseg"><button class="${b.view==='gantt'?'on':''}" data-a="bpview" data-v="gantt">Gantt</button><button class="${b.view==='kal'?'on':''}" data-a="bpview" data-v="kal">Calendar</button></div>
<select aria-label="Filter" data-c="bpf" style="width:200px">${opts([{v:'all',l:'All'},{v:'late',l:'Overdue'},{v:'week',l:'Due This Week'}],b.f)}</select><select aria-label="PIC" data-c="bppic" style="width:130px">${opts(picOpts(),b.pic,'All PICs')}</select><button class="btn rst" data-a="bpreset">Reset filters</button></div>`;
 if(b.view==='kal'){
  if(!b.month)b.month=td.slice(0,7);const [y,m]=b.month.split('-').map(Number);const first=new Date(y,m-1,1);const nd=new Date(y,m,0).getDate();const lead=(first.getDay()+6)%7;
  const byDay=new Map();for(const t of L){if(t.end.slice(0,7)===b.month){const k=+t.end.slice(8);if(!byDay.has(k))byDay.set(k,[]);byDay.get(k).push(t)}}
  let cells='';for(const h of ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'])cells+=`<div class="h">${h}</div>`;
  for(let i=0;i<lead;i++)cells+='<div class="x"></div>';
  for(let d=1;d<=nd;d++){const ds=b.month+'-'+pad(d);const a=byDay.get(d)||[];if(MB){const bs=[...new Set(a.map(t=>t.bp))];cells+=`<div class="${ds===td?'td ':''}${a.length?'hv ':''}${b.day===ds?'sel':''}"${a.length?` data-a="calday" data-d="${ds}" role="button" tabindex="0" aria-label="${d} ${MONF[m-1]}, ${a.length} ticket${a.length===1?'':'s'}"`:''}><div class="dh"><b>${d}</b>${a.length?`<span class="tag">${a.length}</span>`:''}</div><div class="dots">${bs.map(n=>`<i style="background:${bpColor(n)[0]}"></i>`).join('')}</div></div>`}
  else cells+=`<div${ds===td?' class="td"':''}><div class="dh"><b>${d}</b>${a.length?`<span class="tag">${a.length}</span>`:''}</div>${a.slice(0,3).map(t=>calChip(t,td,allBp)).join('')}${a.length>3?`<button class="ch more" data-a="calmore" data-d="${ds}">+${a.length-3} more</button>`:''}</div>`}
  return head+`<div class="card"><div class="bar"><button class="btn" data-a="bpmonth" data-d="-1" aria-label="Previous month"><span class="lgx">Previous month</span><span class="smx">‹</span></button><b>${DMON[m-1]} ${y}</b><button class="btn" data-a="bpmonth" data-d="1" aria-label="Next month"><span class="lgx">Next month</span><span class="smx">›</span></button><span class="sub" style="margin:0">Shown on their end date</span></div><div class="cal">${cells}</div></div>${MB&&b.day?dayList(L,b.day,td,allBp):''}`;
 }
 const span=+b.span||28;const to=addDays(b.from,span-1);
 L=L.filter(t=>t.end>=b.from&&t.start<=to).sort((x,y)=>x.start<y.start?-1:x.start>y.start?1:0);
 const per=perOf('bp');const pages=Math.max(1,Math.ceil(L.length/per));if(b.page>pages)b.page=pages;const part=slice(L,b.page,per);
 const ticks=[];for(let i=0;i<span;i+=7)ticks.push(i);
 const pos=d=>Math.max(0,Math.min(100,diffDays(b.from,d)/span*100));
 const bars=part.map(t=>{const l=pos(t.start),r=pos(addDays(t.end,1));return `<div class="gt g2t"><div class="gb ${t.end<td?'late':''}" style="left:${l}%;width:${Math.max(r-l,.8)}%" title="${esc(t.id)} ${esc(dshowE(t.start))} to ${esc(dshowE(t.end))}"></div></div>`}).join('');
 const todayX=td>=b.from&&td<=to?pos(td):null;
 const gfit=FIT();return (gfit?'<div class="fitpg bpg">':'')+head+`<div class="card" id="bpg"><div class="bar"><label class="chk">From<input type="date" value="${b.from}" data-c="bpfrom"></label><label class="chk">Range<select data-c="bpspan" style="width:110px">${opts([{v:14,l:'2 weeks'},{v:28,l:'4 weeks'},{v:56,l:'8 weeks'},{v:91,l:'3 months'}],span)}</select></label><span class="sub" style="margin:0">${L.length} ticket${L.length===1?'':'s'} in this range.</span></div>
${L.length?`<div class="gwrap" style="display:flex"><div style="width:500px;flex:none"><div class="gl" style="font-weight:500;color:var(--mute)">Ticket</div>${part.map(t=>`<div class="gl g2" title="${esc(t.id+' '+t.title+' | '+nm(t.pic)+' · '+t.type+(allBp?' · '+t.bp:''))}"><div class="g2a"><b>${tkLink(t.id,1)}</b><span class="gtt">${esc(t.title)}</span></div><div class="g2b">${esc(nm(t.pic))}${exPic(t)} · ${esc(t.type)}${allBp?' · '+esc(t.bp)+exBp(t.bp):''}</div></div>`).join('')}</div>
<div style="flex:1;min-width:300px;position:relative"><div class="gl" style="position:relative;color:var(--mute)">${ticks.map(i=>`<span style="position:absolute;left:${i/span*100}%">${dshowE(addDays(b.from,i))}</span>`).join('')}</div>${bars}${todayX!=null?`<div style="position:absolute;top:0;bottom:0;left:${todayX}%;border-left:2px solid #E8604C;pointer-events:none"></div>`:''}</div></div>${pager(L.length,b.page,per,'bp.page')}`:'<p class="sub">No tickets match this range and filter.</p>'}</div>`+(gfit?'</div>':'');
};
ACT.bpreset=()=>{Object.assign(S.bp,{name:'*',f:'all',pic:'',from:'',span:28,month:'',page:1});render()};
CHG.bpsel=a=>{S.bp.name=a.value;S.bp.page=1;render()};
ACT.bpview=a=>{S.bp.view=a.dataset.v;render()};
CHG.bpf=a=>{S.bp.f=a.value;S.bp.page=1;render()};CHG.bppic=a=>{S.bp.pic=a.value;S.bp.page=1;render()};
CHG.bpfrom=a=>{if(isDate(a.value)){S.bp.from=a.value;S.bp.page=1;render()}};CHG.bpspan=a=>{S.bp.span=+a.value;render()};
function dayList(L,ds,td,allBp){const a=L.filter(t=>t.end===ds);
 return `<div class="card daylist" id="daylist"><div class="dlh"><b>${+ds.slice(8)} ${MONF[+ds.slice(5,7)-1]} ${ds.slice(0,4)}</b><span class="tag">${a.length} ticket${a.length===1?'':'s'}</span><button class="btn dlx" data-a="calclose" aria-label="Close list">Close</button></div>${a.length?a.map(t=>`<div class="dlr">${allBp&&t.bp?`<div><span class="bpb" style="background:${bpColor(t.bp)[0]};color:${bpColor(t.bp)[1]}">${esc(t.bp)}</span></div>`:''}<div><b>${tkLink(t.id)}</b> ${esc(t.title)}</div><small>${esc(nm(t.pic))} · ${esc(t.type)}</small></div>`).join(''):'<p class="sub">No tickets on this date match the filter.</p>'}</div>`}
ACT.calday=a=>{S.bp.day=a.dataset.d;render();const e=$('#daylist');if(e)e.scrollIntoView({block:'nearest',behavior:'smooth'})};
ACT.calclose=()=>{S.bp.day='';render()};
ACT.bpmonth=a=>{const [y,m]=S.bp.month.split('-').map(Number);const d=new Date(y,m-1+(+a.dataset.d),1);S.bp.month=d.getFullYear()+'-'+pad(d.getMonth()+1);S.bp.day='';render()};

function fitBp(){
 if(S.page!=='bp'||!FIT()||S.bp.view==='kal')return;const w=$('.gwrap');if(!w)return;
 const gl=w.querySelectorAll('.gl');if(gl.length<2)return;
 if(fitRows('bp',w,gl[0],gl[1])){const m=$('#app .fitpg');render()}
}
