/* ============ Progress proyek: popup progress, penandaan IKU, dan bagan induk ke anak ============ */
const FLOW='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="9" width="6" height="6" rx="1.5"/><rect x="15" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/><path d="M9 12h3V6h3M12 12v6h3"/></svg>';
const PJFC=['#03045E','#03045E','#0077B6','#0077B6','#00A5CF','#00A5CF','#48CAE4','#48CAE4','#90E0EF','#90E0EF'];
const PJST={handover:'Handover',test:'Testing'};
let PJ=null; // {id: tiket yang diklik, root, open: Set baris yang terbuka, f: 'all'|'open'|'od', ed: penandaan yang sedang diisi}
function chHas(t,rin){return !!(t.parent||t.related||kids(t.id).length||rin.has(t.id))}
const pjIsWp=t=>T(t.type).kpi==='wp',pjIsReq=t=>t.type==='AD Request'||t.type==='RFC Request';
/* Tiket Not Proceeded tidak ikut hitungan. Tiket tanpa anak dihitung dari dirinya sendiri */
function pjAgg(id){const a=descOf(id).filter(t=>!t.cx);return {a,n:a.length,d:a.filter(t=>t.done).length}}
const pjHref=id=>esc(location.href.split('#')[0]+tkHash(id));
const pjA=t=>`<a href="${pjHref(t.id)}" target="_blank" rel="noopener" title="Open ${esc(t.id)} in a new tab">${esc(t.id)}</a>${exBadge(t)}`;
const pjWhen=t=>t.cx?'Decided '+dshowE(t.cx):t.done?'Done '+dshowE(t.done):t.end?'Due '+dshowE(t.end):'No end date';
function pjDot(t){const k=status(t).k,f=!!t.done&&!t.cx;return `<i class="pj-dt${f?' f':''}" style="--c:${ST[k].c}" title="${esc(t.id+' '+t.title+' · '+ST[k].n)}">${f?'<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 6.3l2 2 4-4.4"/></svg>':k==='od'?'!':k==='np'?'–':''}</i>`}
const pjBar=g=>`<span class="pj-pb"><i style="width:${g.n?g.d/g.n*100:0}%"></i></span>`;
function pjArc(g,t){
 const one=!g.n,done=one?!!t.done:g.d===g.n,p=one?(t.done?1:0):g.d/g.n,n=10,on=done?n:p?Math.min(n-1,Math.max(1,Math.round(p*n))):0;
 const R=92,r=60,P=(q,a)=>(110+q*Math.cos(a)).toFixed(1)+' '+(104-q*Math.sin(a)).toFixed(1),w=Math.PI/n;let h='';
 for(let i=0;i<n;i++){const a=Math.PI-i*w,b=a-w,o=.055,q=.067,c=i<on?PJFC[i]:'#DCE6EE';h+=`<path d="M${P(R,a-o)}L${P(R,b+o)}L${P(r,b+q)}L${P(r,a-q)}Z" fill="${c}" stroke="${c}" stroke-width="7" stroke-linejoin="round"/>`}
 const pc=(done?100:Math.min(99,Math.round(p*100)))+'%',sub=one?ST[status(t).k].n:g.d+' of '+g.n+' completed';
 return `<svg class="pj-arc" viewBox="8 4 204 126" role="img" aria-label="${pc}, ${sub}">${h}<text x="110" y="96" text-anchor="middle" font-size="27" font-weight="600" fill="#03045E">${pc}</text><text x="110" y="124" text-anchor="middle" font-size="12.5" fill="#46597A">${sub}</text></svg>`;
}
/* Yang perlu ditandai: Planning kalau User Requirement selesai tanpa tanggal perencanaan. Tahap lain berurutan, setelah semua tiket di Work Package selesai */
function pjMarks(w){
 const k=w.kpi||{},u=kids(w.id).filter(x=>x.type==='User Requirement'&&!x.cx),has=x=>!!(x.kpi&&x.kpi.plan&&x.kpi.plan.date),on=w.kpiYear!=='none';
 const g=pjAgg(w.id),ready=on&&(g.n?g.d===g.n:!!w.done),org=isOrg(w),sv=k.survey;
 const o={u,m:u.filter(has).length,plan:on?u.filter(x=>x.done&&!has(x)).length:0,org,next:''};
 o.out=org?!!(sv&&sv.ok&&sv.score!==''&&sv.score!=null):deployOk(w);
 if(ready)o.next=!(k.handover&&k.handover.date)?'handover':!(k.test&&k.test.date)?'test':!o.out?'survey':'';
 o.n=o.plan+(o.next?1:0);return o;
}
function pjYear(t){const v=t.kpiYear;return v===''||v==null?['Not set','']:v==='none'?['Not measured','']:[String(v),autoYear(t)===v?'Auto':'Manual']}
function pjCell(id,k,name,b,s,cls){const tag=isUser()?'div':'button';return `<${tag} class="pj-mk ${cls||''}"${isUser()?'':` type="button" data-a="pjed" data-id="${esc(id)}" data-k="${k}"`}><em>${name}</em><b>${b}</b>${s?`<span>${s}</span>`:''}</${tag}>`}
function pjStages(w){
 const o=pjMarks(w),k=w.kpi||{};
 const st=s=>{const x=k[s];return x&&x.date?pjCell(w.id,s,PJST[s],dshowE(x.date),x.ok?'On time':'Late',x.ok?'good':'late'):o.next===s?pjCell(w.id,s,PJST[s],'To mark','All tickets completed','need'):pjCell(w.id,s,PJST[s],'Not yet','','no')};
 const nm3=o.org?'Survey':'Deploy';
 return `<div class="pj-m4">${!o.u.length?pjCell(w.id,'plan','Planning','No User Requirements','','no'):o.plan?pjCell(w.id,'plan','Planning',o.plan+' to mark',`${o.m} of ${o.u.length} marked`,'need'):pjCell(w.id,'plan','Planning',o.m?`${o.m} of ${o.u.length}`:'Not yet',o.m?'marked':'',o.m?'':'no')}${st('handover')}${st('test')}${o.out?pjCell(w.id,'survey',nm3,o.org?'Score '+esc(k.survey.score):'Deployed','','good'):o.next==='survey'?pjCell(w.id,'survey',nm3,'To mark','All tickets completed','need'):pjCell(w.id,'survey',nm3,'Not yet','','no')}</div>`;
}
function pjIku(R){
 const wps=[R].concat(descOf(R.id)).filter(t=>pjIsWp(t)&&!t.cx),adm=!isUser();
 const yr=t=>{const y=pjYear(t);return `IKU year: <b>${y[0]}</b>${y[1]?` (${y[1]})`:''}${adm?` <button type="button" class="lnk" data-a="pjed" data-id="${esc(t.id)}" data-k="year">Change</button>`:''}`};
 if(wps.length){
  const n=wps.reduce((a,w)=>a+pjMarks(w).n,0),org=!!R.orgTarget;
  const tg=pjIsReq(R)&&adm?`<span class="pj-sg" role="group" aria-label="Target">${[[0,'Unit'],[1,'Organization']].map(([v,l])=>`<button type="button" data-a="pjorg" data-v="${v}" class="${+org===v?'on':''}" aria-pressed="${+org===v}">${l}</button>`).join('')}</span>`:`<span class="tag${isOrg(wps[0])||org?' org':''}" style="margin-left:auto">${isOrg(wps[0])||org?'Organization':'Unit'}</span>`;
  return `<div class="pj-mh"><h3>IKU marking</h3>${n?`<span class="pj-nd">${n} to mark</span>`:''}${tg}</div><div class="pj-ws">${wps.map(w=>`${wps.length>1?`<p class="pj-wn"><b>${esc(w.id)}</b> ${esc(w.title)}</p>`:''}${pjStages(w)}<p class="pj-nt">${yr(w)}</p>`).join('')}</div>`;
 }
 if(T(R.type).kpi==='ticket'){
  const y=pjYear(R),no=R.kpiYear==='none';
  const sc=R.cx||no?['Not counted',R.cx?'Not Proceeded':'IKU year is Not measured','no']:R.done?[String(ticketScore(R)),'Completed '+dshowE(R.done),ticketScore(R)?'good':'late']:['After completion',`1 if completed by ${R.end?dshowE(R.end):'its end date'}, otherwise 0`,'no'];
  return `<div class="pj-mh"><h3>IKU marking</h3>${y[0]==='Not set'?'<span class="pj-nd">IKU year not set</span>':''}</div><div class="pj-m4 h">${pjCell(R.id,'year','IKU year',y[0],y[1],y[0]==='Not set'?'need':'')}<div class="pj-mk ${sc[2]}"><em>Score</em><b>${sc[0]}</b><span>${sc[1]}</span></div></div><p class="pj-nt">This ticket type has no stages to mark.</p>`;
 }
 return `<div class="pj-mh"><h3>IKU marking</h3></div><p class="pj-nt">${pjIsReq(R)?'Nothing to mark yet. Stages are marked on the Work Package, and this request has none.':'Nothing to mark on this ticket type.'}</p>`;
}
const pjHit=t=>PJ.f==='all'||(PJ.f==='od'?status(t).k==='od':!t.done&&!t.cx);
const pjVis=t=>pjHit(t)||descOf(t.id).some(pjHit);
const pjSort=L=>L.slice().sort((a,b)=>a.start<b.start?-1:a.start>b.start?1:a.id<b.id?-1:a.id>b.id?1:0);
function pjLeaf(t,sub){return `<div class="pj-ln lf${t.id===PJ.id?' cur':''}">${pjDot(t)}<span class="pj-id">${pjA(t)}</span><span class="pj-kn" title="${esc(t.title)}">${esc(t.title)}${sub?`<small>${sub}</small>`:''}</span><span class="pj-pc" title="${esc(nm(t.pic))}">${esc(nm(t.pic))}</span><span class="pj-en">${pjWhen(t)}</span>${stTag(t,1)}</div>`}
function pjRows(id,seen){
 return pjSort(kids(id)).filter(t=>!seen.has(t.id)&&pjVis(t)).map(t=>{
  const s2=new Set(seen).add(t.id),ks=kids(t.id);if(!ks.length)return `<div class="pj-r">${pjLeaf(t)}</div>`;
  const o=PJ.open.has(t.id),g=pjAgg(t.id),flat=ks.length<=8&&!ks.some(k=>kids(k.id).length);
  return `<div class="pj-r"><div class="pj-ln up${o?' o':''}${t.id===PJ.id?' cur':''}" data-a="pjtog" data-id="${esc(t.id)}"><button type="button" class="pj-cv" aria-expanded="${o}" aria-label="${o?'Hide':'Show'} child tickets of ${esc(t.id)}"></button><span class="pj-ti" title="${esc(t.title+' · '+nm(t.pic)+' · '+pjWhen(t))}"><span>${esc(t.title)}</span><small>${pjA(t)}${t.type==='User Requirement'?'':' · '+esc(t.type)}</small></span>${flat?`<span class="pj-ds">${ks.slice().sort((a,b)=>!!b.done-!!a.done).map(pjDot).join('')}</span>`:pjBar(g)}<span class="pj-ct">${g.n?`<b>${g.d}</b> of ${g.n}`:'–'}</span>${stTag(t,1)}</div>${o?`<div class="pj-us in">${pjRows(t.id,s2)}</div>`:''}</div>`}).join('');
}
/* kolom kiri: tiket teratas, ditambah anaknya kalau cuma satu dan punya anak lagi (RFC atau AD ke Work Package) */
function pjSpine(R){const s=[R],k=kids(R.id);if(!pjIsWp(R)&&k.length===1&&kids(k[0].id).length)s.push(k[0]);return s}
function pjBox(t){return `<div class="pj-nb${t.id===PJ.id?' cur':''}"><small>${esc(t.type)}</small><b title="${esc(t.title)}">${esc(t.title)}</b><small>${pjA(t)} · ${esc(nm(t.pic))}</small><div>${stTag(t,1)}<span>${pjWhen(t)}</span></div></div>`}
function pjRel(R){
 const tr=[R].concat(descOf(R.id)),inn=new Set(tr.map(t=>t.id)),m=new Map();
 for(const t of tr){const r=t.related&&byId(t.related);if(r&&!inn.has(r.id)&&!m.has(r.id))m.set(r.id,[r,t.id])}
 for(const o of DB.tickets)if(o.related&&inn.has(o.related)&&!inn.has(o.id)&&!m.has(o.id))m.set(o.id,[o,o.related]);
 return [...m.values()];
}
function pjHtml(){
 const R=byId(PJ.root),g=pjAgg(R.id),all=descOf(R.id),cx=all.length-g.n,od=all.filter(t=>status(t).k==='od').length,sp=pjSpine(R),last=sp[sp.length-1],par=pjPar(last),rel=pjRel(R),rows=pjRows(last.id,new Set(sp.map(t=>t.id)));
 const fl=[['all','All '+g.n],['open','Not completed '+(g.n-g.d)],['od','Overdue '+od]].filter(x=>x[0]!=='od'||od||PJ.f==='od');
 return `<div class="pj-ph"><div><h2>${esc(R.title)}</h2><p><span class="tag org">${esc(R.type)}</span> ${esc(R.id)}${R.bp?' · '+esc(R.bp):''} · ${dshowE(R.start)} – ${dshowE(R.end,1)}</p></div><button type="button" class="ib2 pb" data-a="pjx" aria-label="Close" title="Close (Esc)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<div class="pj-tp"><div class="pj-c1"><h3>Overall progress</h3>${pjArc(g,R)}</div><div class="pj-c2">${pjIku(R)}</div></div>
<div class="pj-sh"><h3>Structure</h3>${g.n?`<span class="pj-sg" role="group" aria-label="Show tickets">${fl.map(([k,l])=>`<button type="button" data-a="pjf" data-k="${k}" class="${PJ.f===k?'on':''}" aria-pressed="${PJ.f===k}">${l}</button>`).join('')}</span>`:''}${par.length?`<button type="button" class="lnk pj-xa" data-a="pjall">${par.every(x=>PJ.open.has(x))?'Collapse all':'Expand all'}</button>`:''}</div>
<div class="pj-sc"><div class="pj-tr${rows?'':' solo'}"><div class="pj-lf">${sp.map(pjBox).join('')}</div>${rows?`<div class="pj-us">${rows}</div>`:all.length?'<p class="pj-nt">No tickets match this filter.</p>':''}</div>
${rel.length?`<h3 class="pj-rh">Related tickets</h3><div class="pj-rl">${rel.map(([t,f])=>pjLeaf(t,'Related to '+esc(f))).join('')}</div>`:''}${cx?`<p class="pj-nt">${cx===1?'1 Not Proceeded ticket is':cx+' Not Proceeded tickets are'} not counted in the progress.</p>`:''}</div>`;
}
const pjPar=t=>descOf(t.id).filter(x=>kids(x.id).length).map(x=>x.id);
function pjDraw(){
 const m=document.querySelector('.chm');if(!m||!PJ)return;if(!byId(PJ.root)){chClose();return}
 const b=m.querySelector('.pj'),s=b.querySelector('.pj-sc'),y=s?s.scrollTop:0,y2=b.scrollTop,f=document.activeElement,fk=f&&b.contains(f)?f.closest('[data-a]'):null,sel=fk&&'[data-a="'+fk.dataset.a+'"]'+['id','k','v'].filter(k=>fk.dataset[k]!=null).map(k=>`[data-${k}="${CSS.escape(fk.dataset[k])}"]`).join('');
 b.innerHTML=pjHtml();b.querySelector('.pj-sc').scrollTop=y;b.scrollTop=y2;
 if(sel){const e=b.querySelector(sel);if(e)(e.matches('button')?e:e.querySelector('button')||e).focus({preventScroll:true})}
}
function pjEdClose(){const e=document.querySelector('.pj-ed');if(!e)return;e.remove();const d=document.querySelector('.pj-dim');if(d)d.remove();const k=PJ&&PJ.ed;if(PJ)PJ.ed=null;
 const b=k&&document.querySelector(`.pj [data-a=pjed][data-id="${CSS.escape(k.id)}"][data-k="${k.k}"]`);if(b)b.focus({preventScroll:true});ovSync()}
function chClose(){const e=document.querySelector('.chm');if(!e)return;if(DD)ddClose();e.remove();const id=PJ&&PJ.id;PJ=null;window.removeEventListener('keydown',chKey,true);
 const b=id&&document.querySelector(`#app [data-a=chain][data-id="${CSS.escape(id)}"]`);if(b)b.focus({preventScroll:true})}
function chKey(e){if(e.key!=='Escape'||e.defaultPrevented||DD)return;if(document.querySelector('.pj-ed'))pjEdClose();else chClose()}
window.addEventListener('hashchange',()=>chClose());
ACT.chain=a=>{
 chClose();const t=byId(a.dataset.id);if(!t)return;
 const up=[];let R=t,g=0;while(R.parent&&byId(R.parent)&&g++<10){R=byId(R.parent);up.push(R.id)}
 PJ={id:t.id,root:R.id,open:new Set(up),f:'all',ed:null};
 const m=document.createElement('div');m.className='chm';m.innerHTML=`<div class="chb" data-chx></div><div class="pj" role="dialog" aria-modal="true" aria-label="Progress of ${esc(R.id)}"></div>`;
 m.addEventListener('click',e=>{if(e.target.closest('[data-chx]')){if(document.querySelector('.pj-ed'))pjEdClose();else chClose()}});
 document.body.appendChild(m);window.addEventListener('keydown',chKey,true);pjDraw();
 const x=m.querySelector('[data-a=pjx]');if(x)x.focus({preventScroll:true});
 if(up.length){const c=m.querySelector('.pj-us .cur');if(c)c.scrollIntoView({block:'center'})}
};
ACT.pjx=()=>chClose();
ACT.pjtog=(a,e)=>{if(e&&e.target.closest('a'))return;const id=a.dataset.id;PJ.open.has(id)?PJ.open.delete(id):PJ.open.add(id);pjDraw()};
ACT.pjall=()=>{const L=pjPar(byId(PJ.root));PJ.open=new Set(pjPar(pjSpine(byId(PJ.root)).pop()).every(x=>PJ.open.has(x))?[]:L);pjDraw()};
ACT.pjf=a=>{PJ.f=a.dataset.k;PJ.open=new Set(PJ.f==='all'?[]:pjPar(byId(PJ.root)).filter(id=>descOf(id).some(pjHit)));pjDraw()};
/* simpan penandaan: draf panel Assignment untuk Work Package yang sama dibuang supaya tidak menimpa isian ini */
function pjSaved(L,msg,wp){Store.many('tickets',L);if(wp&&S.pen.draft&&S.pen.draft.id===wp.id)S.pen.draft=null;render();pjEdClose();pjDraw();toast(msg)}
ACT.pjorg=a=>{if(isUser())return;const t=byId(PJ.root),v=a.dataset.v==='1';if(!t||!!t.orgTarget===v)return;t.orgTarget=v;pjSaved([t],t.id+(v?' is now an organization target, including its Work Packages.':' is back to a unit target.'))};
ACT.pjed=a=>{
 if(isUser())return;pjEdClose();const t=byId(a.dataset.id),k=a.dataset.k;if(!t)return;const kp=t.kpi||{};PJ.ed={id:t.id,k};
 const one=(d,ok)=>`<div class="pj-l"><label class="f">Actual date<input id="pj_date" type="date" value="${esc(d||'')}"></label><label class="chk"><input id="pj_ok" type="checkbox"${ok?' checked':''}${d?'':' disabled'}>On time</label></div>`;
 let h='',tt='';
 if(k==='year'){tt='IKU year';const v=t.kpiYear===''||t.kpiYear==null?'':String(t.kpiYear);h=`<select id="pj_year" aria-label="IKU year">${opts([{v:'',l:'Not set'}].concat(yearOptsT(t,v).map(o=>({v:o.v,l:String(o.v)+(o.a?' (inactive)':'')}))).concat([{v:'none',l:'Not measured'}]),v)}</select>`}
 else if(k==='plan'){tt='Planning';const u=pjSort(kids(t.id).filter(x=>x.type==='User Requirement'));
  h=u.length?`<div class="pj-pl">${u.map(x=>{const p=(x.kpi&&x.kpi.plan)||{};return `<div class="pj-pr${x.done&&!x.cx&&!p.date?' need':''}" data-u="${esc(x.id)}"><div><b title="${esc(x.title)}">${esc(x.title)}</b><small>${esc(x.id)} · ${x.cx?'Not Proceeded':x.done?'Completed '+dshowE(x.done):'Open'}</small></div><input type="date" aria-label="Planning date ${esc(x.id)}" value="${esc(p.date||'')}"><label class="chk"><input type="checkbox" aria-label="On time ${esc(x.id)}"${p.ok&&p.date?' checked':''}${p.date?'':' disabled'}>On time</label></div>`}).join('')}</div>`:'<p class="pj-nt">No User Requirements yet, so there is nothing to mark.</p>'}
 else if(k==='survey'){const org=isOrg(t),s=kp.survey||{};tt=org?'Survey':'Deploy';h=org?`<div class="pj-l"><label class="f">Score (0–100)<input id="pj_score" type="number" min="0" max="100" value="${esc(s.score==null?'':s.score)}" placeholder="Not set"></label><label class="chk"><input id="pj_ok" type="checkbox"${s.ok?' checked':''}>Survey done</label></div>`:`<label class="chk"><input id="pj_ok" type="checkbox"${deployOk(t)?' checked':''}>Deployed</label>`}
 else{tt=PJST[k];const s=kp[k]||{};h=one(s.date,s.ok&&s.date)}
 const dated=k==='plan'||PJST[k],e=document.createElement('div');e.className='pj-ed'+(k==='plan'?' w':'');e.setAttribute('role','dialog');e.setAttribute('aria-label',tt+' '+t.id);
 e.innerHTML=`<h3>${tt}</h3><p class="pj-nt">${esc(t.id)} ${esc(t.title)}</p><div class="pj-eb">${h}</div>${dated?'<p class="pj-nt">No date: not done yet. With a date: late, unless On time is ticked.</p>':''}<div class="bar"><button type="button" class="btn pri" data-a="pjsave">Save</button><button type="button" class="btn" data-a="pjcancel">Cancel</button></div>`;
 e.addEventListener('change',v=>{const i=v.target;if(i.type!=='date')return;const c=i.closest('.pj-pr,.pj-l').querySelector('[type=checkbox]');c.disabled=!i.value;if(!i.value)c.checked=false});
 const m=document.querySelector('.chm'),dim=document.createElement('div');dim.className='pj-dim';dim.dataset.chx='';m.append(dim,e);
 if(innerWidth>700){const r=a.getBoundingClientRect();e.style.left=Math.max(8,Math.min(r.left,innerWidth-e.offsetWidth-8))+'px';e.style.top=Math.max(8,Math.min(r.bottom+8,innerHeight-e.offsetHeight-8))+'px'}
 const i=e.querySelector('input,select');if(i&&innerWidth>1320)i.focus({preventScroll:true});ovSync();
};
ACT.pjcancel=()=>pjEdClose();
ACT.pjsave=()=>{
 if(isUser()||!PJ||!PJ.ed)return;const {id,k}=PJ.ed,t=byId(id),e=document.querySelector('.pj-ed');if(!t||!e){pjEdClose();return}
 const q=s=>e.querySelector(s),ch=[t];
 if(k==='year'){const v=q('#pj_year').value;t.kpiYear=v===''?'':v==='none'?'none':+v}
 else if(k==='plan'){ch.length=0;e.querySelectorAll('.pj-pr').forEach(r=>{const u=byId(r.dataset.u);if(!u)return;const d=r.querySelector('[type=date]').value,ok=!!(d&&r.querySelector('[type=checkbox]').checked),p=(u.kpi&&u.kpi.plan)||{};if((p.date||'')===d&&!!(p.date&&p.ok)===ok)return;u.kpi=u.kpi||{};u.kpi.plan={date:d,ok};ch.push(u)})}
 else if(k==='survey'){const ok=q('#pj_ok').checked;
  if(isOrg(t)){const s=q('#pj_score').value;if(s!==''&&!(+s>=0&&+s<=100)){toast('Survey score must be 0 to 100.','err');return}if(ok&&s===''){toast('Enter the survey score first.','err');return}t.kpi=t.kpi||{};t.kpi.survey={score:s,ok}}
  else{t.kpi=t.kpi||{};t.kpi.deploy={ok}}}
 else{const d=q('#pj_date').value;t.kpi=t.kpi||{};t.kpi[k]={date:d,ok:!!(d&&q('#pj_ok').checked)}}
 if(ch.length)pjSaved(ch,id+' saved.',t);else pjEdClose();
};
