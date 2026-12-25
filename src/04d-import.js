/* ============ Import ============ */
const IMPF=[['id','Ticket ID'],['title','Title'],['type','Type'],['parent','Parent'],['related','Related ticket'],['related2','Related ticket (2nd column)'],['bp','Business process'],['pic','PIC'],['rec','Recorded date'],['start','Start date'],['end','End date'],['done','Completion date'],['resolution','Resolution (Done / Won\'t Do / Rejected)']];
const IMPREQ0=['id','title','type','bp','pic','rec','start','end'];
const impReq=()=>looseOn()?['id','title','type']:S.imp.picRule?IMPREQ0.filter(k=>k!=='pic'):IMPREQ0;
function impPicFn(){const m=S.imp;if(!m.picRule||!m.hdr)return null;const hdr=m.hdr.map(h=>h.trim().toLowerCase());const col=n=>{n=String(n||'').trim().toLowerCase();return n?hdr.indexOf(n):-1};
 return (r,type)=>{const ty=DB.types.find(t=>t.name.toLowerCase()===String(type||'').toLowerCase());if(!ty)return '';for(const n of [ty.pic,ty.picAlt]){const i=col(n);if(i<0)continue;const v=(r[i]||'').trim();if(!picEmpty(v))return v}return ''}}
Object.assign(S.imp,{anchor:null,anchorOn:true,tab:'all',q:'',page:1,selOv:{},picRule:true,sk:'',sd:1});
const IMPSRT=[['line','Row'],['st','Import'],['id','ID'],['title','Title'],['type','Type'],['fin','Ticket status'],['bp','BP'],['pic','PIC'],['parent','Parent'],['related','Related'],['note','Notes']];
function impDiffTxt(d){return IMPLB[d.k]+': '+(d.o||'(empty)')+' → '+d.n}
function impNotes(x){return x.diff.map(impDiffTxt).concat(x.bad,x.skip?[x.skip]:[],x.warn).join(' | ')}
const IMPKEY={line:x=>x.line,st:x=>(IMPST[x.st]||[x.st])[0],id:x=>x.t.id,title:x=>x.t.title,type:x=>x.t.type,fin:x=>x.fin||'',bp:x=>x.t.bp,pic:x=>x.t.pc?nm(x.t.pc):x.t.pic,parent:x=>x.t.parent,related:x=>x.t.related,note:impNotes};
function impSort(L){const m=S.imp,f=IMPKEY[m.sk];if(!f)return L;const num=m.sk==='line';return L.slice().sort((a,b)=>{let u=f(a),v=f(b);if(!num){u=String(u||'').toLowerCase();v=String(v||'').toLowerCase();if(!u!==!v)return u?-1:1;const c=u.localeCompare(v,undefined,{numeric:true});return c?c*m.sd:a.line-b.line}return u===v?a.line-b.line:(u-v)*m.sd})}
ACT.impsort=a=>{const m=S.imp,k=a.dataset.k;if(m.sk===k)m.sd=-m.sd;else{m.sk=k;m.sd=1}m.page=1;render()};
const impAdmin=()=>!(Remote.on&&Remote.role!=='admin');
function impAll(){const m=S.imp;return IMPCOLS.every(k=>!impHas(m.map,k)||m.cols[k])&&IMPCOLS.some(k=>impHas(m.map,k))}
/* pratinjau: menilai tiap baris tanpa mengubah data */
function impFin(t,ex){if(t.rs===null)return '';if(t.rs==='done'){if(!t.done)return '';const e=t.end||(ex&&ex.end)||'';return e&&t.done>e?ST.cl.n:ST.cot.n}if(t.rs==='np')return ST.np.n;if(t.rs==='')return 'Not completed';return ''}
function impFinCls(f){return f===ST.cot.n?'st-cot':f===ST.cl.n?'st-cl':f===ST.np.n?'st-np':'st-ns'}
function impPreview(){
 const m=S.imp,map=m.map,get=(r,f)=>map[f]>=0?(r[map[f]]||'').trim():'';
 const tmap=new Map(DB.types.map(t=>[t.name.toLowerCase(),t.name]));const pfn=impPicFn();
 const recs=m.rows.map((r,i)=>{const t={id:get(r,'id'),title:get(r,'title'),type:get(r,'type'),parent:bpNorm(get(r,'parent')),related:bpNorm(get(r,'related')||get(r,'related2')),bp:bpNorm(get(r,'bp')),pic:get(r,'pic'),rec:normDate(get(r,'rec')),start:normDate(get(r,'start')),end:normDate(get(r,'end')),done:normDate(get(r,'done'))};
  t.rs=map.resolution>=0?resCls(get(r,'resolution')):null;t.rraw=get(r,'resolution');t.npr=t.rs==='np'?t.done:'';if(t.rs!==null&&t.rs!=='done')t.done='';
  if(t.type&&tmap.has(t.type.toLowerCase()))t.type=tmap.get(t.type.toLowerCase());
  if(pfn)t.pic=pfn(r,t.type);
  t.pc=t.pic?resolvePic(t.pic):'';
  return {i,line:i+2,t,bad:[],warn:[],diff:[],skip:'',st:'new'}});
 const inFile=new Map();for(const x of recs)if(x.t.id&&!inFile.has(x.t.id))inFile.set(x.t.id,x);
 const cols=m.update?IMPCOLS.filter(k=>m.cols[k]&&impHas(map,k)):[];
 const seen=new Set();
 for(const x of recs){const t=x.t;
  if(!t.id)x.bad.push('No ID');else if(seen.has(t.id))x.bad.push('Duplicate ID in the file');seen.add(t.id);
  const ex=t.id?byId(t.id):null;
  if(ex){
   for(const k of IMPCOLS){if(!impHas(map,k))continue;
    if(k==='cx'){if(t.rs==='np'&&!ex.cx){const on=cols.includes('cx');if(on&&ex.done)x.bad.push('Already completed in the app, cannot be changed to Not Proceeded');else x.diff.push({k,o:'Active',n:'Not Proceeded'+(t.npr?' ('+dshowE(t.npr,1)+')':''),on})}else if(t.rs==='np'&&ex.cx&&t.npr&&t.npr!==ex.cx)x.diff.push({k,o:'Not Proceeded ('+dshowE(ex.cx,1)+')',n:'Not Proceeded ('+dshowE(t.npr,1)+')',on:cols.includes('cx')});continue}
    const v=k==='pic'?(t.pc||t.pic):(t[k]||'');if(!v){if(cols.includes(k)&&ex[k])x.bad.push(IMPLB[k]+' is selected but empty in the file');continue}
    const old=ex[k]||'';if(v!==old)x.diff.push({k,o:old,n:v,on:cols.includes(k)})}
   if(t.rs==='bad'&&(cols.includes('cx')||cols.includes('done')))x.bad.push('Resolution "'+t.rraw+'" is not recognized');
   if(ex.cx&&t.rs==='done'&&cols.includes('done'))x.bad.push('Not Proceeded in the app, cannot be marked as completed');
   x.fin=impFin(t,ex);
   x.st=x.bad.length?'bad':x.diff.length?'diff':'same';
   x.can=m.update&&!x.bad.length&&x.diff.some(d=>d.on);
   continue}
  const ty=TYPEMAP.has(t.type)?T(t.type):null;
  x.lz=looseFill(t);if(t.pic===UNK)t.pc=UNK;
  if(!t.title)x.bad.push('No title');
  if(t.rs==='bad')x.bad.push('Resolution "'+t.rraw+'" is not recognized (use Done, Won\'t Do, Rejected, Reject, Cancel, Cancelled or Unresolved)');
  else if(t.rs==='done'&&!t.done)x.bad.push('Resolution is Done but there is no completion date');
  x.fin=impFin(t);
  if(!ty)x.bad.push('Unknown type "'+(t.type||'')+'"');
  let bp=t.bp;if(!bp){if(t.type==='General Task')bp='Umum';else if(t.parent){const pr=byId(t.parent)||(inFile.get(t.parent)&&inFile.get(t.parent).t);if(pr&&pr.bp)bp=pr.bp}}
  if(!bp&&!(ty&&bpOpt(t.type))){if(x.lz.length||looseOn())x.lz.push('Tanpa BP');else x.skip='No business process'}
  else if(bp&&!DB.bps.some(b=>b.name===bp)){if(m.auto)x.warn.push('New business process "'+bp+'" will be added');else x.bad.push('Business process "'+bp+'" is not in Settings')}
  if(!t.pic){const tt=TYPEMAP.has(t.type)?T(t.type):null;x.bad.push(m.picRule?(tt&&tt.pic?'No PIC in column '+tt.pic+(tt.picAlt?' or '+tt.picAlt:''):'Type '+t.type+' has no PIC rule in Settings'):'No PIC')}else if(!t.pc){if(m.auto)x.warn.push('New person "'+t.pic+'" will be added as Staff');else x.bad.push('PIC "'+t.pic+'" is not in Settings')}
  for(const k of ['rec','start','end'])if(!(k==='end'&&looseOn()&&!t.end)&&!isDate(t[k]))x.bad.push('Invalid '+(k==='rec'?'recorded date':k==='start'?'start date':'end date'));
  if(isDate(t.start)&&isDate(t.end)&&t.end<t.start)x.bad.push('End date is before the start date');
  if(ty){
   if(ty.parents.length){
    if(t.parent){const pr=byId(t.parent),pf=inFile.get(t.parent),pt=pr?pr.type:pf?pf.t.type:'';
     if(t.parent===t.id)x.bad.push('A ticket cannot be its own parent');
     else if(!pt)x.warn.push('Parent '+t.parent+' not found, left empty');
     else if(!ty.parents.includes(pt))x.bad.push('Parent '+t.parent+' is '+pt+', it must be '+ty.parents.join(' or '))}
   }else if(t.parent)x.bad.push('Type '+t.type+' does not use a parent');
  }
  if(t.related&&!byId(t.related)&&!inFile.has(t.related))x.warn.push('Related ticket '+t.related+' not found, left empty');
  if(x.lz.length)x.warn.unshift(...x.lz.map(n=>{for(const [a,b] of HRL)n=n.split(a).join(b);return 'Incomplete data: '+n}));
  x.st=x.bad.length?'bad':x.skip?'skip':x.lz.length?'lz':'new';x.can=x.st==='new'||x.st==='lz';
 }
 for(const x of recs){x.def=!!x.can;x.sel=!!x.can&&(m.selOv[x.i]!=null?m.selOv[x.i]:x.def)}
 return recs}
const IMPST={new:['New','ok'],lz:['New, incomplete','warn'],same:['No changes','st-np'],diff:['Different','warn'],bad:['Problem','bad'],skip:['Skipped','st-ns']};
const IMPTABS=[['all','All'],['new','New'],['lz','Incomplete'],['same','No changes'],['diff','Different'],['bad','Problems'],['skip','Skipped']];
function impRows(pv){const m=S.imp,q=(m.q||'').toLowerCase();return pv.filter(x=>(m.tab==='all'||x.st===m.tab)&&(!q||(x.t.id+' '+x.t.title+' '+x.t.bp).toLowerCase().includes(q)))}
const IMPPER=50;
/* ringkasan impor terakhir, tetap tampil setelah halaman kembali siap untuk file berikutnya. Hilang saat file baru dibaca */
function impResHtml(r){
 if(!r)return '';const E=r.errors,W=r.warns,any=r.added+r.updated>0;
 const list=(t,L,c)=>L.length?`<details class="iml"${c?' open':''}><summary>${t} (${L.length})</summary><ul>${L.slice(0,100).map(x=>`<li>${esc(x)}</li>`).join('')}${L.length>100?`<li>and ${L.length-100} more</li>`:''}</ul></details>`:'';
 const st=(n,l,c)=>`<div><b${c&&n?` style="color:${c}"`:''}>${n}</b><small>${l}</small></div>`;
 return `<div class="card imr" role="status"><div class="imh"><h2>${E.length?(any?'Imported with problems':'Nothing was imported'):any?'Import complete':'No changes to import'}</h2><span>${esc(r.file)} · ${r.at}</span></div>
<div class="ims">${st(r.added,'Added')}${st(r.updated,'Updated')}${st(r.skipped+r.failed-E.length,'Skipped')}${st(E.length,'Failed','var(--bad)')}</div>
${r.loose?`<p class="sub">${nTk(r.loose)} added with incomplete data.</p>`:''}${r.newBpList.length?`<p class="sub">New business processes: ${r.newBpList.map(esc).join(', ')}.</p>`:''}${r.newPeopleList.length?`<p class="sub">New people: ${r.newPeopleList.map(c=>esc(nm(c))).join(', ')}.</p>`:''}
${list('Failed',E,true)}${list('Left out because of problems in the file',r.left||[])}${list('Left empty, please complete in Issues',W)}</div>`}
PAGES.impor=()=>{
 const m=S.imp,adm=impAdmin();
 const nAll=DB.tickets.length,nF=tiketFiltered().length;
 const expC=`<div class="card"><h2>Export CSV</h2><div class="bar" style="margin:12px 0 0"><button class="btn" data-a="expall">All tickets (${nAll})</button><button class="btn" data-a="expcsv">Current Issues filter (${nF})</button></div></div>`;
 const fileC=`<div class="card"><h2>Import CSV</h2><p class="sub">Nothing is saved until you select Import in the preview.</p>
${fileBtn('imp_file','impfile','.csv,.txt,text/csv','CSV file')}
<label class="f">Or paste CSV text<textarea id="imp_text" placeholder="Key,Summary,T,Domain / Probis yang Diubah,...">${esc(m.text)}</textarea></label>
<div class="bar" style="margin:8px 0 0"><button class="btn" data-a="impread">Preview text</button><span class="inf" tabindex="0" role="img" aria-label="Info" data-tip="Columns can be separated by a comma, semicolon, tab or vertical bar. Dates can be yyyy-mm-dd, dd/mm/yyyy or d.m.yyyy.">i</span></div></div>`;
 if(!m.hdr)return `<h1>Import</h1><div class="imv">${impResHtml(m.res)}<div class="imp2">${fileC}${expC}</div></div>`;
 const pv=impPreview(),cnt={all:pv.length};for(const k of Object.keys(IMPST))cnt[k]=pv.filter(x=>x.st===k).length;
 const L=impSort(impRows(pv)),pages=Math.max(1,Math.ceil(L.length/IMPPER));if(m.page>pages)m.page=pages;const pg=L.slice((m.page-1)*IMPPER,m.page*IMPPER);
 const selable=L.filter(x=>x.can),selAll=selable.length>0&&selable.every(x=>x.sel);
 const selN=pv.filter(x=>x.sel),nNew=selN.filter(x=>x.st==='new'||x.st==='lz').length,nUpd=selN.filter(x=>x.st==='diff').length;
 const miss=impReq().filter(k=>!(m.map[k]>=0)),lbl=k=>IMPF.find(x=>x[0]===k)[1];
 const hl=m.hdr.map(h=>h.trim().toLowerCase());const noCol=m.picRule?[...new Set(DB.types.filter(t=>pv.some(x=>x.t.type===t.name)).flatMap(t=>[t.pic,t.picAlt]).filter(n=>n&&!hl.includes(String(n).trim().toLowerCase())))]:[];
 const mo=m.mapo==null?miss.length>0:m.mapo;
 const mapC=`<div class="card"><div class="imh"><h2>${esc(m.name||'Pasted text')}</h2><span>${m.rows.length} row${m.rows.length===1?'':'s'}${m.fx?`, ${m.fx} with commas in the title (joined)`:''}</span><button class="btn" data-a="impreset">Choose another file</button></div>
<label class="chk"><input type="checkbox" id="imp_auto"${m.auto?' checked':''} data-c="impopt">Add new business processes and people (as Staff)</label>
<label class="chk"><input type="checkbox" id="imp_pr"${m.picRule?' checked':''} data-c="impopt">Take the PIC from the column set for each ticket type in Settings</label>
<label class="chk"><input type="checkbox" id="imp_upd"${m.update?' checked':''} data-c="impopt">Update existing tickets</label>
${m.update?`<div class="impc"><label class="chk"><input type="checkbox" id="imp_all"${impAll()?' checked':''} data-c="impall">All columns</label>${IMPCOLS.filter(k=>impHas(m.map,k)).map(k=>`<label class="chk"><input type="checkbox" data-c="impcol" data-f="${k}"${m.cols[k]?' checked':''}>${IMPLB[k]}</label>`).join('')}<span class="inf" tabindex="0" role="img" aria-label="Info" data-tip="Selected columns overwrite existing data. A row is not imported if a selected column is empty in the file but filled in the app.">i</span></div>`:''}
${noCol.length?`<div class="err" style="margin:12px 0 0">PIC columns not in this file: ${noCol.map(esc).join(', ')}. Tickets that need them show a problem in the preview.</div>`:''}
${miss.length?`<div class="err" style="margin:12px 0 0">Choose a column for: ${miss.map(lbl).join(', ')}.</div>`:''}
<details class="iml"${mo?' open':''}><summary data-a="impmapo" data-o="${mo?1:''}">Columns</summary><div class="imm">${IMPF.map(([k,l])=>`<label class="f"><span>${l}${impReq().includes(k)?' *':''}</span><select data-c="impmap" data-f="${k}"${k==='pic'&&m.picRule?' disabled':''}>${k==='pic'&&m.picRule?'<option>Set by ticket type</option>':opts(m.hdr.map((h,i)=>({v:i,l:h})),m.map[k],'Not used')}</select></label>`).join('')}</div></details></div>`;
 const rowsH=pg.map(x=>{const t=x.t,s=IMPST[x.st];const notes=x.bad.concat(x.skip?[x.skip]:[],x.warn).map(esc);
  const dh=x.diff.map(d=>`<div class="imd${d.on?'':' off'}"><b>${IMPLB[d.k]}</b>: ${esc(d.k==='pic'?nm(d.o)||'(empty)':d.o||'(empty)')} → ${esc(d.k==='pic'?(resolvePic(d.n)?nm(d.n):d.n):d.n)}${d.on?'':' <i>(not updated)</i>'}</div>`).join('');
  return `<tr class="${x.sel?'':'imo'}"${x.can?` data-a="improw" data-i="${x.i}"`:''}><td><input type="checkbox" data-i="${x.i}" aria-label="Select ${esc(t.id)}"${x.sel?' checked':''}${x.can?'':' disabled'}></td><td>${x.line}</td><td><span class="tag ${s[1]}">${s[0]}</span></td><td><b>${esc(t.id)}</b></td><td class="imt">${esc(t.title)}</td><td>${esc(t.type)}</td><td>${x.fin?`<span class="tag ${impFinCls(x.fin)}">${esc(x.fin)}</span>`:''}</td><td>${esc(t.bp)}</td><td>${esc(t.pc?nm(t.pc):t.pic)}</td><td>${esc(t.parent)}</td><td>${esc(t.related)}</td><td class="imn">${dh}${notes.map((n,i)=>`<div class="${i<x.bad.length?'imb':''}">${n}</div>`).join('')}</td></tr>`}).join('');
 const prevC=`<div class="card"><div class="imh"><h2>Preview</h2><span>${selN.length} selected${selN.length?': '+[nNew?nNew+' new':'',nUpd?nUpd+' to update':''].filter(Boolean).join(', '):''}</span><button class="btn pri" data-a="impgo"${selN.length&&!miss.length&&adm?'':' disabled'}>Import ${nTk(selN.length)}</button></div>
<div class="bar"><div class="seg imtabs" role="tablist">${IMPTABS.filter(([k])=>k==='all'||cnt[k]||m.tab===k).map(([k,l])=>`<button type="button" data-a="imptab" data-k="${k}"${m.tab===k?' class="on"':''}>${l} (${cnt[k]||0})</button>`).join('')}</div><input id="imp_q" data-i="impq" data-clr aria-label="Search" placeholder="Search ID, title or BP" value="${esc(m.q)}" style="width:220px"></div>
<div class="imw"><table class="imtb"><tr><th><input type="checkbox" data-c="impselall" aria-label="Select all rows in this list, on all pages" title="Select all rows in this list, on all pages"${selAll?' checked':''}${selable.length?'':' disabled'}></th>${IMPSRT.map(([k,l])=>`<th aria-sort="${m.sk===k?(m.sd>0?'ascending':'descending'):'none'}"><button class="srt${m.sk===k?' on':''}" data-a="impsort" data-k="${k}">${l}<i class="ar ${m.sk===k?(m.sd>0?'asc':'desc'):''}"></i></button></th>`).join('')}</tr>${rowsH||'<tr><td colspan="12" class="mut">No rows.</td></tr>'}</table></div>
${pager(L.length,m.page,IMPPER,'imp.page')}</div>`;
 return `<h1>Import</h1><div class="imv">${impResHtml(m.res)}${mapC}${prevC}</div>`;
};
ACT.impmapo=a=>{S.imp.mapo=!a.dataset.o;render()};
CHG.impfile=a=>{const f=a.files&&a.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{S.imp.text=String(r.result||'');S.imp.name=f.name;const ta=document.getElementById('imp_text');if(ta)ta.value='';ACT.impread()};r.readAsText(f)};
ACT.impread=()=>{const ta=document.getElementById('imp_text');if(ta&&ta.value.trim()){if(ta.value!==S.imp.text)S.imp.name='';S.imp.text=ta.value}const rows=parseCSV(S.imp.text||'');
 if(rows.length<2){S.imp.hdr=null;S.imp.res=null;render();toast('The CSV is empty or has no data rows.','err');return}
 S.imp.hdr=rows[0].map(h=>h.trim());S.imp.map=guessMap(S.imp.hdr);
 const H=S.imp.hdr.length,ti=S.imp.map.title;let fx=0;
 S.imp.rows=rows.slice(1).map(r=>{if(r.length>H&&ti>=0){const ex=r.length-H;fx++;return r.slice(0,ti).concat([r.slice(ti,ti+ex+1).join(CSVSEP)],r.slice(ti+ex+1))}return r});
 Object.assign(S.imp,{fx,res:null,cols:{},selOv:{},tab:'all',q:'',page:1,mapo:null});render()};
function impClear(){FN.imp_file='';S.imp={text:'',hdr:null,rows:null,map:{},auto:true,update:false,cols:{},res:null,name:'',tab:'all',q:'',page:1,selOv:{},anchor:null,anchorOn:true,picRule:true,sk:'',sd:1,mapo:null}}
ACT.impreset=()=>{impClear();render()};
CHG.impmap=a=>{S.imp.map[a.dataset.f]=a.value===''?-1:+a.value;if(S.imp.map[a.dataset.f]<0)delete S.imp.cols[a.dataset.f];S.imp.selOv={};render()};
CHG.impopt=()=>{S.imp.auto=chk('imp_auto');S.imp.picRule=chk('imp_pr');S.imp.update=chk('imp_upd');if(!S.imp.update)S.imp.cols={};S.imp.selOv={};render()};
CHG.impcol=a=>{S.imp.cols[a.dataset.f]=a.checked;S.imp.selOv={};render()};
CHG.impall=a=>{const on=a.checked;S.imp.cols={};if(on)for(const k of IMPCOLS)if(impHas(S.imp.map,k))S.imp.cols[k]=true;S.imp.selOv={};render()};
ACT.improw=(a,e)=>{const m=S.imp,i=+a.dataset.i;const pv=impPreview(),L=impSort(impRows(pv));const cur=pv[i];if(!cur||!cur.can)return;
 if(e&&e.shiftKey&&m.anchor!=null&&m.anchor!==i){const p=L.findIndex(x=>x.i===m.anchor),q=L.findIndex(x=>x.i===i);if(p>=0&&q>=0){for(let k=Math.min(p,q);k<=Math.max(p,q);k++)if(L[k].can)m.selOv[L[k].i]=m.anchorOn;m.anchor=i;render();return}}
 const on=!cur.sel;m.selOv[i]=on;m.anchor=i;m.anchorOn=on;render()};
document.addEventListener('mousedown',e=>{if(e.shiftKey&&e.target.closest&&e.target.closest('.imtb'))e.preventDefault()});
ACT.imptab=a=>{S.imp.tab=a.dataset.k;S.imp.page=1;render()};
CHG.impselall=a=>{const pv=impPreview();for(const x of impRows(pv))if(x.can)S.imp.selOv[x.i]=a.checked;render()};
ACT.expall=async()=>{const hdr=['ID','Judul','Tipe','Induk','Terkait','Business Process','PIC','Rekam','Mulai','End','Selesai'];const q=s=>'"'+String(s||'').replace(/"/g,'""')+'"';
 const L=DB.tickets.map(t=>[t.id,t.title,t.type,t.parent,t.related,t.bp,nm(t.pic),t.rec,t.start,t.end,t.done].map(q).join(','));
 const ok=await saveFile('tiket.csv',[hdr.join(',')].concat(L).join('\n'),'text/csv');toast(ok?'tiket.csv is ready ('+nTk(L.length)+').':'The browser blocked the download.')};
ACT.impgo=()=>{if(!impAdmin())return;const m=S.imp,map=m.map;
 const miss=impReq().filter(k=>!(map[k]>=0));if(miss.length)return;
 const pv=impPreview(),sel=pv.filter(x=>x.sel);if(!sel.length)return;
 const cols=m.update?IMPCOLS.filter(k=>m.cols[k]&&impHas(map,k)):[];
 const rows=sel.map(x=>m.rows[x.i]);
 const res=importRows(rows,map,{picFn:impPicFn(),auto:m.auto,update:m.update,cols,name:m.name,lines:sel.map(x=>x.line)});S.tiket.q='';
 const d=new Date();res.file=m.name||'Pasted text';res.left=pv.filter(x=>x.st==='bad'||x.st==='skip').map(x=>'Row '+x.line+' ('+(x.t.id||'no ID')+'): '+(x.bad.length?x.bad.join('. '):x.skip)+'.');res.at=dshowE(fmtD(d))+', '+pad(d.getHours())+':'+pad(d.getMinutes());
 /* berhasil: halaman langsung siap untuk file berikutnya. Ada baris yang gagal: file dan pratinjaunya tetap, supaya bisa dicoba lagi */
 if(!res.errors.length)impClear();else m.selOv={};
 S.imp.res=res;render();window.scrollTo(0,0)};
INP.impq=a=>{clearTimeout(INP._i);INP._i=setTimeout(()=>{S.imp.q=a.value;S.imp.page=1;render();const e=document.getElementById('imp_q');if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}},250)};
