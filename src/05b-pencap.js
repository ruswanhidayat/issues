/* ============ Assignment (penandaan tiket IKU) ============ */
const PP=15;
function yearTag(t){const v=t.kpiYear;if(v===''||v==null)return '<span class="tag warn">Not set</span>';if(v==='none')return '<span class="tag yr-none">Not measured</span>';return autoYear(t)===v?'<span class="tag yr-auto">Auto</span>':'<span class="tag yr-man">Manual</span>'}
const cut=(v,n)=>{v=String(v==null?'':v);return v.length>n?v.slice(0,n)+'...':v};
function tkUrl(id){const u=(DB.rules.link||'').trim();if(!/^https?:\/\//i.test(u)||!u.includes('{nomor_tiket}'))return '';return u.split('{nomor_tiket}').join(encodeURIComponent(id))}
/* Nomor tiket di luar menu Issues membuka tiketnya di Issues (tkLink). Hanya Issues yang menautkan ke aplikasi utama (tkMain). */
const tkHash=id=>'#tiket/'+encodeURIComponent(id);
function tkLink(id,nb){return `<a class="tl" href="${esc(tkHash(id))}" title="Open ${esc(id)} in Issues">${esc(id)}</a>${nb?'':exBadge(byId(id))}`}
function tkMain(id,nb){const h=tkUrl(id),b=nb?'':exBadge(byId(id));if(!h)return esc(id)+b;return `<a class="tl" href="${esc(h)}" target="_blank" rel="noopener noreferrer" title="Open ${esc(id)} in the main app">${esc(id)}</a>${b}`}
function bpTag(n){if(!n)return '<span class="no">–</span>';const c=bpColor(n);return `<span class="tag" style="background:${c[0]};color:${c[1]}">${esc(n)}</span>`}
function yearWarn(t){const v=t.kpiYear;if(typeof v!=='number'||!t.end)return '';const e=+String(t.end).slice(0,4);if(e===v)return '';
 const tip=e>v?'End date in '+e+' is after IKU year '+v+'.':'End date in '+e+' is before IKU year '+v+'.';
 return ` <span class="tag bad" title="${tip}">May be late</span>`}
function stageCell(s){if(!s||!s.date)return '<span class="no">Not yet</span>';return dshowE(s.date)+`<small><span class="tag ${s.ok?'ok':'warn'}">${s.ok?'On time':'Late'}</span></small>`}
/* pilihan tahun untuk satu tiket: tahun aktif, tahun yang sudah dipegang tiket, tahun yang sedang dibuka di filter, dan tahun yang cocok dengan End date-nya.
   Dua yang terakhir supaya penandaan tahun yang sudah tidak aktif tetap bisa dilengkapi. */
const yearOptsT=(t,v)=>{const e=String(t.end||'').slice(0,4);return yearOpts('',true).filter(o=>!o.a||String(o.v)===String(v)||+o.v===+S.pen.year||String(kcfg(o.v).endYear)===e)};
function yearSelectHtml(t){const v=t.kpiYear===''||t.kpiYear==null?'':String(t.kpiYear);return `<select aria-label="IKU year ${esc(t.id)}" data-c="kyear" data-id="${esc(t.id)}" style="min-height:34px">${opts([{v:'',l:'Not set'}].concat(yearOptsT(t,v).map(o=>({v:o.v,l:String(o.v)+(o.a?' (inactive)':'')}))).concat([{v:'none',l:'Not measured'}]),v)}</select>`}
function outcomeCell(t){if(!isOrg(t))return deployOk(t)?'<span class="tag ok">Deployed</span>':'<span class="no">Not yet</span>';
 const s=t.kpi&&t.kpi.survey;return s&&s.ok&&s.score!==''&&s.score!=null?`<span class="tag ok">Score ${esc(s.score)}</span>`:'<span class="no">Not yet</span>'}
const pct0=x=>Math.round(x*100)+'%';
PAGES.penandaan=()=>{
 const P=S.pen;if(!P.year)P.year=defYear();const y=P.year;
 const base=t=>P.ys==='blank'?(t.kpiYear===''||t.kpiYear==null):P.ys==='none'?t.kpiYear==='none':String(t.kpiYear)===String(y);
 const ysT=t=>P.ys==='auto'?(typeof t.kpiYear==='number'&&autoYear(t)===t.kpiYear):P.ys==='manual'?(typeof t.kpiYear==='number'&&autoYear(t)!==t.kpiYear):true;
 const pass=t=>!t.cx&&base(t)&&ysT(t)&&(!P.bp||t.bp===P.bp);
 const wps=DB.tickets.filter(t=>T(t.type).kpi==='wp'&&pass(t));
 /* kedua daftar memakai urutan yang sama: nomor tiket Work Package, sebagai angka. Tanpa nomor di akhir */
 const wn=t=>{const m=String(t.id).match(/(\d+)\D*$/);return m?+m[1]:Infinity},byNo=(a,b)=>{const x=wn(a),y=wn(b);return x<y?-1:x>y?1:a.id<b.id?-1:a.id>b.id?1:0};
 wps.sort(byNo);const wi=new Map(wps.map((t,i)=>[t.id,i])),wOf=t=>kids(t.id).filter(k=>T(k.type).kpi==='wp').sort((a,b)=>(wi.has(b.id)-wi.has(a.id))||byNo(a,b));
 const tq=(P.tq||'').trim().toLowerCase();
 const tix=DB.tickets.filter(t=>T(t.type).kpi==='ticket'&&pass(t)&&(!tq||t.id.toLowerCase().includes(tq))).sort((a,b)=>a.end<b.end?-1:a.end>b.end?1:0);
 const tops=DB.tickets.filter(t=>(t.type==='AD Request'||t.type==='RFC Request')&&kids(t.id).some(k=>T(k.type).kpi==='wp'&&pass(k))).map(t=>[t,wOf(t)]).sort((a,b)=>wi.get(a[1][0].id)-wi.get(b[1][0].id));
 const pg=(n,k)=>{const pages=Math.max(1,Math.ceil(n/PP));if(P[k]>pages)P[k]=pages};
 pg(tops.length,'p1');pg(wps.length,'p2');pg(tix.length,'p3');
 const topsH=slice(tops,P.p1,PP).map(([t,w])=>`<tr><td title="${esc(t.id+' '+t.title)}"><b>${tkLink(t.id)}</b> ${esc(cut(t.title,80))}</td><td>${esc(t.type)}</td><td>${bpTag(t.bp)}</td><td>${w.slice(0,3).map(k=>tkLink(k.id)).join(', ')}${w.length>3?', +'+(w.length-3)+' more':''}</td><td><label class="chk"><input type="checkbox" aria-label="Organization target ${esc(t.id)}" data-c="orgt" data-id="${esc(t.id)}"${t.orgTarget?' checked':''}>Organization</label></td></tr>`).join('');
 const wpH=slice(wps,P.p2,PP).map(t=>{const u=kids(t.id).filter(k=>k.type==='User Requirement'&&!k.cx);const n=u.filter(k=>k.kpi&&k.kpi.plan&&k.kpi.plan.date&&k.kpi.plan.ok).length;
  return `<tr class="clk ${P.sel===t.id?'sel':''}" data-a="pensel" data-id="${esc(t.id)}"><td title="${esc(t.id+' '+t.title)}"><b>${esc(t.id)}</b>${exBadge(t)} ${esc(cut(t.title,80))}<small>${esc(nm(t.pic))} · ${dshowE(t.start)}–${dshowE(t.end,1)}</small></td><td>${isOrg(t)?'<span class="tag org">Organization</span>':'<span class="tag">Unit</span>'}</td><td>${t.kpiYear===''||t.kpiYear==null?'':t.kpiYear==='none'?'–':t.kpiYear}<small>${yearTag(t)}${yearWarn(t)}</small></td><td>${u.length?`${n} of ${u.length} URs<small><span class="tag ${n===u.length?'ok':'warn'}">${pct0(n/u.length)}</span></small>`:'<span class="no">No URs</span>'}</td><td>${stageCell(t.kpi&&t.kpi.handover)}</td><td>${stageCell(t.kpi&&t.kpi.test)}</td><td>${outcomeCell(t)}</td></tr>`}).join('');
 const tixH=slice(tix,P.p3,PP).map(t=>`<tr><td title="${esc(t.id+' '+t.title)}"><b>${tkLink(t.id)}</b> ${esc(cut(t.title,80))}<small title="${esc(t.bp+' · '+nm(t.pic))}">${esc(t.bp)} · ${esc(nm(t.pic))}</small></td><td>${esc(t.type)}</td><td class="yr"><div class="yw">${yearSelectHtml(t)}<small>${yearTag(t)}${yearWarn(t)}</small></div></td><td>${dshowE(t.end,1)}</td><td>${t.done?dshowE(t.done,1):'<span class="no">Open</span>'}</td><td class="${ticketScore(t)?'one':'zero'}">${t.done?ticketScore(t):'–'}</td></tr>`).join('');
 return `<div class="pnm"><h1>Assignment</h1><div class="sep">Marks tickets for IKU scoring. Nothing here changes a ticket's status or due date. Stages are marked on Work Packages only, and the tickets under them follow. Staff tickets need no marking.</div>
<div class="bar"><select aria-label="IKU year" data-c="pyear" style="width:150px">${opts(yearOpts(y,true),y)}</select><select aria-label="Business process" data-c="pbp" style="width:190px">${opts(bpList(),P.bp,'All business processes')}</select><select aria-label="Year status" data-c="pys" style="width:220px">${opts([{v:'auto',l:'Auto'},{v:'manual',l:'Manual'},{v:'blank',l:'Not set'},{v:'none',l:'Not measured'}],P.ys,'All year statuses')}</select><button class="btn rst" data-a="penreset">Reset</button></div>
<div class="card" style="margin-bottom:16px"><h2>Organization targets</h2><p class="sub">Set on the AD or RFC Request and applied to every Work Package under it. Everything else is a unit target.</p>
<table class="pto"><tr><th>Request</th><th>Type</th><th>Business process</th><th>Work Package</th><th>Target</th></tr>${topsH||'<tr><td colspan="5" class="mut">No requests with a Work Package match these filters.</td></tr>'}</table>${pager(tops.length,P.p1,PP,'pen.p1')}</div>
<div class="row" style="flex-wrap:nowrap"><div style="flex:1;min-width:0"><div class="card" style="margin-bottom:16px"><h2>Work Packages</h2><p class="sub">Select a row to mark its stages.</p>
<table class="pwp${P.sel?' nr':''}"><tr><th>Work Package</th><th>Target</th><th>IKU year</th><th>Planning</th><th>Handover</th><th>Testing</th><th>Survey / Deploy</th></tr>${wpH||'<tr><td colspan="7" class="mut">No Work Packages match these filters.</td></tr>'}</table>${pager(wps.length,P.p2,PP,'pen.p2')}</div>
<div class="card"><h2>Hotfix, Infra Change Request, and standalone tickets</h2><p class="sub">No stages to mark. Score is 1 when completed by the end date, otherwise 0.</p>
<table class="tx"><tr><th><span class="thq">Ticket<input id="pen_tq" class="tq" data-i="ptq" type="search" autocomplete="off" placeholder="Ticket no." aria-label="Search ticket number" value="${esc(P.tq||'')}"></span></th><th>Type</th><th>IKU year</th><th>End date</th><th>Completed</th><th>Score</th></tr>${tixH||'<tr><td colspan="6" class="mut">No tickets match these filters.</td></tr>'}</table>${pager(tix.length,P.p3,PP,'pen.p3')}</div></div>
<aside class="card pnl${P.sel?'':' idle'}" style="width:380px;flex:none;align-self:flex-start"><div class="pnh"><button class="btn" data-a="pencancel">‹ Back</button></div>${penPanel()}</aside></div></div>`;
};
function penPanel(){
 const P=S.pen;const wp=P.sel?byId(P.sel):null;if(!wp)return '';
 if(!P.draft||P.draft.id!==wp.id){const d={id:wp.id,year:wp.kpiYear==null?'':wp.kpiYear,plan:{},handover:Object.assign({date:'',ok:false},wp.kpi&&wp.kpi.handover),test:Object.assign({date:'',ok:false},wp.kpi&&wp.kpi.test),survey:Object.assign({score:'',ok:false},wp.kpi&&wp.kpi.survey),deploy:deployOk(wp)};kids(wp.id).filter(k=>k.type==='User Requirement').forEach(u=>d.plan[u.id]=Object.assign({date:'',ok:false},u.kpi&&u.kpi.plan));P.draft=d}
 const d=P.draft;const ay=autoYear(wp);const ur=kids(wp.id).filter(k=>k.type==='User Requirement');
 const top=topAncestor(wp);
 const stage=(k,label)=>`<h3>${label}</h3><div class="r2" style="align-items:flex-end"><label class="f" style="margin:0">Actual date<input id="pd_${k}" type="date" value="${d[k].date}" data-c="pd" data-k="${k}"></label><label class="chk" style="min-height:38px"><input type="checkbox" data-c="pdok" data-k="${k}"${d[k].ok?' checked':''}${d[k].date?'':' disabled'}>On time</label></div>`;
 const urA=ur.filter(u=>!u.cx),nCx=ur.length-urA.length;const nOk=urA.filter(u=>d.plan[u.id].date&&d.plan[u.id].ok).length;
 return `<h2>${esc(wp.id)}</h2><p class="sub" style="margin:0 0 8px">${esc(wp.title)} · ${dshowE(wp.start)}–${dshowE(wp.end,1)}</p>
<h3>Target</h3><p class="sub" style="margin:0">${isOrg(wp)?`<span class="tag org">Organization</span> from ${esc(top.id)} (${esc(top.type)})`:'<span class="tag">Unit</span>'}</p>
<h3>IKU year</h3><label class="f" style="margin:0"><select id="pd_year" data-c="pdyear" aria-label="IKU year">${opts([{v:'',l:'Not set'}].concat(yearOptsT(wp,d.year).map(o=>({v:o.v,l:String(o.v)+(o.a?' (inactive)':'')}))).concat([{v:'none',l:'Not measured'}]),d.year)}</select></label>
<p class="sub" style="font-size:12px;margin:6px 0 0">${ay!==''?`Auto rule gives ${ay}: recorded ${dshowE(wp.rec,1)}, end date ${dshowE(wp.end,1)}.`:`No automatic year (${esc(whyNoYear(wp))}). Set it here.`}</p>
<h3>Planning</h3>
${ur.length?`<table style="table-layout:fixed"><colgroup><col style="width:34%"><col style="width:40%"><col style="width:26%"></colgroup><tr><th>Ticket</th><th style="white-space:normal">Actual date</th><th style="white-space:normal;text-align:center">On time</th></tr>${ur.map(u=>`<tr><td>${tkLink(u.id)}<small>${esc(u.bp)}</small></td><td><input type="date" aria-label="Planning date ${esc(u.id)}" value="${d.plan[u.id].date}" data-c="pdplan" data-u="${esc(u.id)}" style="min-height:34px;width:100%;min-width:0;padding-left:8px;padding-right:6px"><small style="margin-top:4px;white-space:nowrap" title="Completed date in Issues, for reference only">${u.cx?'Not Proceeded':u.done?'Completed '+dshowE(u.done,1):'Open'}</small></td><td style="text-align:center"><input type="checkbox" aria-label="On time ${esc(u.id)}" data-c="pdplanok" data-u="${esc(u.id)}"${d.plan[u.id].ok?' checked':''}${d.plan[u.id].date?'':' disabled'}></td></tr>`).join('')}</table><p class="sub" style="font-size:12px;margin:6px 0 0">${nOk} of ${urA.length} on time, Planning score ${pct0(urA.length?nOk/urA.length:0)}.${nCx?` ${nCx} Not Proceeded not counted.`:''}</p>`:'<p class="sub">No User Requirements yet, so the Planning score is 0%.</p>'}
${stage('handover','Handover to testing')}${stage('test','Testing')}
${isOrg(wp)?`<h3>Survey</h3><div class="r2" style="align-items:flex-end"><label class="f" style="margin:0">Score (0–100)<input id="pd_score" type="number" min="0" max="100" value="${esc(d.survey.score)}" data-c="pdsv" placeholder="Not set"></label><label class="chk" style="min-height:38px"><input type="checkbox" id="pd_sok" data-c="pdsvok"${d.survey.ok?' checked':''}>Survey done</label></div>`:`<h3>Deploy</h3><label class="chk"><input type="checkbox" id="pd_dep" data-c="pddep"${d.deploy?' checked':''}>Deployed</label><p class="sub" style="font-size:12px;margin:6px 0 0">Unit targets have no survey. Deployed counts as 100%, otherwise 0%.</p>`}
<p class="rule">No date: not done yet. With a date: late, unless On time is ticked.</p>
<div class="bar" style="margin-top:14px"><button class="btn pri" data-a="pensave">Save</button><button class="btn" data-a="pencancel"><span class="ond">Cancel</span><span class="onm">‹ Back</span></button></div>`;
}
INP.ptq=a=>{clearTimeout(INP._pt);INP._pt=setTimeout(()=>{let s=null;try{s=a.selectionStart}catch(x){}S.pen.tq=a.value;S.pen.p3=1;render();const e=$('#pen_tq');if(e){e.focus();try{e.setSelectionRange(s==null?e.value.length:s,s==null?e.value.length:s)}catch(x){}}},200)};
ACT.penreset=()=>{const P=S.pen;P.year=defYear();P.bp='';P.ys='';P.tq='';P.p1=P.p2=P.p3=1;P.sel=null;P.draft=null;render()};
CHG.pyear=a=>{S.pen.year=+a.value;S.pen.p1=S.pen.p2=S.pen.p3=1;render()};CHG.pbp=a=>{S.pen.bp=a.value;S.pen.p1=S.pen.p2=S.pen.p3=1;render()};CHG.pys=a=>{S.pen.ys=a.value;S.pen.p1=S.pen.p2=S.pen.p3=1;render()};
ACT.pensel=a=>{S.pen.sel=a.dataset.id;S.pen.draft=null;S.pen.msg='';render()};
ACT.pencancel=()=>{S.pen.sel=null;S.pen.draft=null;render()};
CHG.orgt=a=>{const t=byId(a.dataset.id);t.orgTarget=a.checked;saveTicket(t);S.pen.msg=t.id+(a.checked?' is now an organization target, including its Work Packages.':' is back to a unit target.');render()};
CHG.kyear=a=>{const t=byId(a.dataset.id);t.kpiYear=a.value===''?'':a.value==='none'?'none':+a.value;saveTicket(t);S.pen.msg=a.value==='none'?t.id+' is not measured. Find it with the Not measured filter.':'IKU year of '+t.id+' updated.';render()};
CHG.pdyear=a=>{S.pen.draft.year=a.value===''?'':a.value==='none'?'none':+a.value};
CHG.pd=a=>{const d=S.pen.draft[a.dataset.k];d.date=a.value;if(!a.value)d.ok=false;render()};
CHG.pdok=a=>{S.pen.draft[a.dataset.k].ok=a.checked};
CHG.pdplan=a=>{const d=S.pen.draft.plan[a.dataset.u];d.date=a.value;if(!a.value)d.ok=false;render()};
CHG.pdplanok=a=>{S.pen.draft.plan[a.dataset.u].ok=a.checked;render()};
CHG.pdsv=a=>{S.pen.draft.survey.score=a.value};CHG.pddep=a=>{S.pen.draft.deploy=a.checked};CHG.pdsvok=a=>{S.pen.draft.survey.ok=a.checked};
ACT.pensave=()=>{const d=S.pen.draft;const wp=byId(d.id);const ch=[wp];
 const sv=d.survey,org=isOrg(wp);if(org&&sv.score!==''&&(+sv.score<0||+sv.score>100)){S.pen.msg='Survey score must be 0 to 100.';S.pen.merr=true;render();return}
 wp.kpi=wp.kpi||{};wp.kpi.handover={date:d.handover.date,ok:!!(d.handover.date&&d.handover.ok)};wp.kpi.test={date:d.test.date,ok:!!(d.test.date&&d.test.ok)};if(org)wp.kpi.survey={score:sv.score,ok:!!sv.ok};else wp.kpi.deploy={ok:!!d.deploy};wp.kpiYear=d.year;
 for(const id in d.plan){const u=byId(id);u.kpi=u.kpi||{};u.kpi.plan={date:d.plan[id].date,ok:!!(d.plan[id].date&&d.plan[id].ok)};ch.push(u)}
 Store.many('tickets',ch);S.pen.msg=wp.id+' saved.';S.pen.draft=null;S.pen.sel=null;render()};

/* ============ Performance (capaian IKU) ============ */
/* Periode yang dipilih: triwulan C.q dengan mode 'saja' atau 'akum', atau setahun penuh (C.fy) yang sama dengan akumulatif triwulan 4 */
const CAPEL={plan:'Planning',handover:'Handover',test:'Testing',survey:'Survey'};
const capFml=n=>n.el?CAPEL[n.el]:n.children.map(c=>c.w+'% × '+(c.children?'('+capFml(c)+')':CAPEL[c.el])).join(' + ');
const capSel=C=>C.fy?['akum',4]:[C.mode,C.q];
const capLbl=C=>C.fy?'Full year':C.mode==='akum'&&C.q>1?'Q1–Q'+C.q:'Q'+C.q+(C.q>1?' only':'');
const pctS=v=>v===0||v===1?v*100+'%':pctE(v);
const NOD='<span class="no">No data</span>';
const capMut=(v,cls)=>`<span class="no${cls?' '+cls:''}">${v}</span>`;
/* kartu Q1 sampai Q4 dan Full year. Triwulan yang belum mulai tidak dibandingkan dengan target */
function capTiles(y,T4,val){
 const C=S.cap,end=qRange(y,4)[1]<today();
 const cell=(k,on,h,sub,v,t,st,ex,ns)=>`<button class="pti${on?' on':''}${st?'':' ns'}" data-a="capper" data-q="${k}" aria-pressed="${on}"><span class="pth"><b>${h}</b><small>${sub}</small></span>${v==null?`<span class="ptv no">No data</span>`:`<span class="ptv">${pctE(v)}${st?'':'<small>so far</small>'}</span>`}<span class="ptt">${st?(v==null?'':capGap(v,t)):`<span class="tag">${ns||'Not started'}</span>`}</span><small class="ptn">Target ${t}%</small>${ex?`<small class="ptn">${ex}</small>`:''}</button>`;
 return `<div class="pts">${[1,2,3,4].map(i=>{const st=quarterStarted(y,i),q=val('saja',i);return cell(i,!C.fy&&C.q===i,'Q'+i,DMON[3*i-3]+'–'+DMON[3*i-1],val('akum',i),T4[i-1],st,st&&i>1?`Quarter only ${q==null?'–':pctE(q)}`:'')}).join('')}${cell('fy',!!C.fy,'Full year','Jan–Dec',val('akum',4),T4[3],end,'',quarterStarted(y,1)?'In progress':'')}</div>`;
}
PAGES.capaian=()=>{
 const C=S.cap;if(!C.year)C.year=defYear();if(!C.q)C.q=defQ(C.year);const y=C.year,unit=C.tab==='unit',tg=kcfg(y).targets;
 const memo={},res=(m,q)=>memo[m+q]||(memo[m+q]=unit?unitCapaian(y,m,q):orgCapaian(y,m,q));
 const val=(m,q)=>{const r=res(m,q);return unit?(r.hasData?r.unit:null):(r.n?r.avg:null)};
 const seg=(a,k,L,cur)=>`<div class="seg">${L.map(([v,l])=>`<button class="${v===cur?'on':''}" data-a="${a}" data-${k}="${v}">${l}</button>`).join('')}</div>`;
 const bar=`<div class="bar">${seg('captab','t',[['unit','Unit'],['org','Organization']],C.tab)}<select aria-label="IKU year" data-c="capyear" style="width:130px">${opts(yearOpts(y,true).map(o=>({v:o.v,l:'IKU '+o.v+(o.a?' (inactive)':'')})),y)}</select>${C.fy?'':seg('capmode','m',[['saja','Quarter only'],['akum','Cumulative']],C.mode)}</div>`;
 return `<div class="pfm"><h1>Performance</h1><div class="sep">Scores come from Assignment and the completion dates in Issues. Targets and formulas are in Settings, IKU tab. Targets are compared with the cumulative result.</div>${bar}${capTiles(y,unit?tg.unit:tg.org,val)}${unit?capUnit(y,res):capOrg(y,res)}${capHow(y,unit)}</div>`;
};
const capGap=(v,t)=>{const g=t-v*100,n=Math.abs(g).toFixed(1);return g<=1e-9?`<span class="tag ok">${n==='0.0'?'On target':'Exceeded by '+n+' pp'}</span>`:`<span class="tag warn">Gap to Target: ${n} pp</span>`};
/* angka utama dengan bar: isian = capaian, garis tipis = sisanya, penanda = target (hanya akumulatif, seperti aturan target).
   Triwulan yang belum mulai memakai isian pucat, dan tanpa data bar tidak digambar supaya tidak terbaca 0% */
function capHero(y,v,t){
 const C=S.cap,[m,q]=capSel(C);if(v==null)return '<div class="phn"><b class="no">No data</b></div>';
 const run=C.fy?qRange(y,4)[1]<today():quarterStarted(y,q),ak=m==='akum'||q===1,w=Math.max(0,Math.min(100,v*100));
 const tag=!run?`<span class="tag">${C.fy&&quarterStarted(y,1)?'In progress':'Not started'}</span>`:ak?capGap(v,t):'';
 return `<div class="phn"><b>${pctE(v)}</b>${run?'':'<small>so far</small>'}${tag}</div><div class="phb${run?'':' ns'}" role="img" aria-label="${pctE(v)}${ak?', target '+t+'%':''}"><div class="pht">${w>0?`<i style="width:${w}%"></i>`:''}<s></s></div>${ak?`<u style="left:${t}%"></u><em style="left:${Math.max(9,Math.min(91,t))}%">Target ${t}%</em>`:''}</div>`;
}
/* aturan yang sedang aktif, dibuka lewat judulnya */
function capHow(y,unit){
 const par=unit&&qByParent(y);
 const wp=`${esc(capFml(kcfg(y).formula))}. Planning is the share of User Requirements that were on time.`;
 const L=[['Quarter',(par?'Set by the end date of the parent Work Package or Hotfix.':'Set by the end date of each ticket.')+` Q1 includes end dates before ${y}, Q4 includes end dates after ${y}.`],
  ['Cumulative','Q1 through the selected quarter. Full year is the same as cumulative Q4.'],
  ['Open tickets','Score 0% until completed. Work Packages score the stages already marked. Not Proceeded is not counted.']]
 .concat(unit?[['Staff','100% for a ticket completed by its end date, otherwise 0%. A person\'s result is the average of their tickets.'],
  ['Specialist','<ul><li>Work Package: every ticket in it takes the Work Package score.</li><li>Hotfix: average of the Hotfix and the ticket. The Hotfix holder gets the average of all those pairs, or the Hotfix score if it has no child tickets.</li><li>Infra Change Request: tickets take its score.</li><li>Standalone ticket, or parent held by an external person: the ticket\'s own score.</li></ul>'],
  ['Work Package',wp+' For unit targets, Survey is 100% once deployed, otherwise 0%.'],
  ['Unit','Staff share × Staff result + Specialist share × Specialist result. Only people with tickets in the period count. Lead Specialists are shown for information, and a manager\'s result is the unit result.'],
  ['External people','Not counted while they are external.']]
 :[['Work Package',wp],['Organization','Average of all Work Packages under an organization target held by your unit.']]);
 return `<details class="card how"${S.cap.how?' open':''}><summary data-a="caphow">How it is counted</summary><dl>${L.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></details>`;
}
const capSt=x=>x.done?(x.done<=x.end?'on time':'late'):'open';
/* dari mana skor sebuah tiket specialist berasal */
function capFrom(r){const o=r.o,t=r.t,f=r.hf,id=`<b>${tkLink(o.id)}</b>`;
 if(r.own)return `Own score, parent ${id} is external`;
 if(f)return t!==o?`Average of Hotfix ${id} (${capSt(o)}) and this ticket (${capSt(t)})`:f.n?`Average of this Hotfix (${capSt(o)}) with ${f.n} child ticket${f.n>1?'s':''}, ${f.ok} on time`:'';
 return o===t?'':`From ${esc(o.type)} ${id}${T(o.type).kpi==='wp'?'':' ('+capSt(o)+')'}`}
function capPerson(p,staf){
 const C=S.cap,yy=d=>String(d).slice(0,4)!==String(C.year),L=p.rows.slice().sort((a,b)=>(a.t.end||'')<(b.t.end||'')?-1:(a.t.end||'')>(b.t.end||'')?1:0);
 const pages=Math.max(1,Math.ceil(L.length/20));if(C.pgP>pages)C.pgP=pages;
 const head=`<div class="pdh"><h2>${esc(nm(p.name))}</h2><span>${capLbl(C)} · ${p.avg==null?'No tickets':`<b>${pctE(p.avg)}</b> · ${nTk(L.length)}`}</span></div>`;
 if(!L.length)return head;
 return `${head}<table class="pdt"><tr><th>Ticket</th><th>End date</th><th>Completed</th><th>Score</th></tr>${slice(L,C.pgP,20).map(r=>{const t=r.t,wp=!staf&&!r.own&&T(r.o.type).kpi==='wp',fr=staf?'':capFrom(r);
  return `<tr><td><b>${tkLink(t.id)}</b> ${esc(t.title)}<small>${esc(t.type)}${fr?' · '+fr:''}</small></td><td data-l="End ">${dshowE(t.end,yy(t.end))}</td><td data-l="${t.done?'Completed ':''}">${t.done?dshowE(t.done,yy(t.done)):capMut('Open')}</td><td>${wp?`<button class="lnk" data-a="gopen" data-id="${esc(r.o.id)}" title="Open in Assignment">${pctE(r.score)}</button>`:pctS(r.score)}</td></tr>`}).join('')}</table>${L.length>20?pager(L.length,C.pgP,20,'cap.pgP'):''}`;
}
function capUnit(y,res){
 const C=S.cap,[m,q]=capSel(C),r=res(m,q),N=r.N||1,wide=innerWidth>1000;
 const lv=(n,l)=>`<tr><td>${n}</td><td>${l.n}${l.total!==l.n?capMut(' of '+l.total):''}</td><td>${r.N?Math.round(l.n/N*100)+'%':'–'}</td><td>${l.hasData?pctE(l.avg):NOD}</td><td>${l.hasData?numE(l.n/N*l.avg*100):capMut('–')}</td></tr>`;
 const mg=DB.people.filter(p=>p.level==='Manager'&&!extAt(p)).map(p=>esc(nm(p.name)));
 const card=`<div class="card"><h2>Unit, ${capLbl(C)}</h2>${capHero(y,r.hasData?r.unit:null,kcfg(y).targets.unit[q-1])}<table class="pul"><tr><th>Level</th><th>People</th><th>Share</th><th>Result</th><th>Points</th></tr>${lv('Staff',r.staf)}${lv('Specialist',r.spec)}<tr class="t"><td>Unit</td><td>${r.N}</td><td>${r.N?'100%':'–'}</td><td></td><td>${r.hasData?numE(r.unit*100):capMut('–')}</td></tr></table>${mg.length?`<p class="pun">Manager (${mg.join(', ')}): same as the unit.</p>`:''}</div>`;
 /* tabel personil: kolom Q1 sampai Q4 mengikuti mode, Full year = akumulatif triwulan 4 */
 const cm=C.fy?'saja':C.mode,cols=[1,2,3,4].map(i=>({r:res(cm,i),on:!C.fy&&C.q===i,sh:quarterStarted(y,i)||(!C.fy&&C.q===i)})).concat({r:res('akum',4),on:!!C.fy,sh:true});
 const LV=[['staf','Staff',''],['spec','Specialist',''],['lead','Lead Specialist','not in the unit result']];
 const names=k=>{const s=[];for(const c of cols)for(const p of c.r[k].persons)if(!s.includes(p.name))s.push(p.name);return s};
 const cur=(k,n)=>r[k].persons.find(p=>p.name===n)||{name:n,rows:[],avg:null};
 const all=LV.flatMap(([k])=>names(k).map(n=>[k,n]));
 /* hanya satu level yang terbuka; awalnya level pertama yang ada isinya. C.lvp = level terakhir yang dibuka, dipakai panel tiket saat semuanya tertutup */
 if(C.lv==null&&all.length)C.lv=all[0][0];if(C.lv)C.lvp=C.lv;
 const pool=all.filter(x=>x[0]===C.lvp);if(C.per&&!pool.some(x=>x[1]===C.per))C.per='';
 const pick=C.per||(wide?((pool.find(([k,n])=>cur(k,n).rows.length)||pool[0]||[])[1]||''):'');
 /* orang tanpa tiket di periode yang dipilih: tunjukkan triwulan terdekat yang ada tiketnya, berikutnya dulu lalu sebelumnya */
 const none=(k,n)=>{if(cur(k,n).rows.length)return '';const cnt=i=>{const p=res('saja',i)[k].persons.find(x=>x.name===n);return p?p.rows.length:0};
  const nx=C.fy?0:[1,2,3,4].find(i=>i>q&&cnt(i)),pv=C.fy||nx?0:[4,3,2,1].find(i=>i<q&&cnt(i));
  return `<small class="nt">${nx&&qRange(y,nx)[1]>=today()?`No tickets yet · <span style="white-space:nowrap">${cnt(nx)} due in Q${nx}</span>`:nx||pv?`No tickets · ${cnt(nx||pv)} in Q${nx||pv}`:'No tickets'}</small>`};
 const td=(c,v)=>`<td class="${c.on?'cu':''}">${!c.sh||v==null?capMut('–'):pctE(v)}</td>`;
 const body=LV.map(([k,l,nt])=>{const L=names(k),op=C.lv===k;if(!L.length)return '';
  return `<tr class="lv clk" data-a="caplv" data-l="${k}"><td><button class="pnb" aria-expanded="${op}">${l}</button><small>${L.length} ${L.length>1?'people':'person'}${nt?', '+nt:''}</small></td>${cols.map(c=>td(c,c.r[k].hasData?c.r[k].avg:null)).join('')}</tr>`+(op?L:[]).map(n=>`<tr class="clk${n===pick?' sel':''}" data-a="cappers" data-n="${esc(n)}"><td><button class="pnb" aria-expanded="${n===pick}">${esc(nm(n))}</button>${none(k,n)}</td>${cols.map(c=>{const p=c.r[k].persons.find(x=>x.name===n);return td(c,p?p.avg:null)}).join('')}</tr>${!wide&&n===pick?`<tr class="pdr"><td colspan="6">${capPerson(cur(k,n),k==='staf')}</td></tr>`:''}`).join('')}).join('');
 const ppl=`<div class="card"><h2>People</h2><table class="ppl"><tr><th>${cm==='akum'?'Cumulative':'Quarter only'}</th>${cols.map((c,i)=>`<th class="${c.on?'cu':''}">${i<4?'Q'+(i+1):'Full year'}</th>`).join('')}</tr>${body||'<tr><td colspan="6" class="mut">No people in Settings yet.</td></tr>'}</table></div>`;
 const pk=all.find(x=>x[1]===pick);
 return `<div class="pfg"><div>${card}${ppl}</div>${wide&&pk?`<div class="card pdc">${capPerson(cur(pk[0],pick),pk[0]==='staf')}</div>`:''}</div>`;
}
function capOrg(y,res){
 const C=S.cap,[m,q]=capSel(C),r=res(m,q),items=r.items.slice().sort((a,b)=>a.t.end<b.t.end?-1:1),pages=Math.max(1,Math.ceil(items.length/20));if(C.pgO>pages)C.pgO=pages;
 const p0=v=>Math.round(v*100)+'%',z=(v,l)=>`<td data-l="${l}" class="${v?'':'zero'}">${p0(v)}</td>`;
 return `<div class="card"><h2>Organization, ${capLbl(C)}</h2>${capHero(y,r.n?r.avg:null,kcfg(y).targets.org[q-1])}${r.n?`<table class="pog"><tr><th>Work Package</th><th>PIC</th><th>End date</th><th>Planning</th><th>Handover</th><th>Testing</th><th>Survey</th><th>Score</th></tr>${slice(items,C.pgO,20).map(x=>`<tr><td><b>${tkLink(x.t.id)}</b> ${esc(x.t.title)}</td><td>${esc(nm(x.t.pic))}</td><td>${dshowE(x.t.end,1)}</td>${z(x.vals.plan,'Planning')}${z(x.vals.handover,'Handover')}${z(x.vals.test,'Testing')}${z(x.vals.survey,'Survey')}<td><button class="lnk" data-a="gopen" data-id="${esc(x.t.id)}" title="Open in Assignment">${pctE(x.score)}</button></td></tr>`).join('')}</table>${items.length>20?pager(items.length,C.pgO,20,'cap.pgO'):''}`:'<p class="sub" style="margin:0">No Work Packages under an organization target in this period.</p>'}</div>`;
}
const capPg=()=>{S.cap.pgP=S.cap.pgO=1};
ACT.captab=a=>{S.cap.tab=a.dataset.t;capPg();render()};CHG.capyear=a=>{Object.assign(S.cap,{year:+a.value,q:defQ(+a.value),fy:false});capPg();render()};
ACT.capper=a=>{const k=a.dataset.q;S.cap.fy=k==='fy';if(!S.cap.fy)S.cap.q=+k;capPg();render()};
ACT.capmode=a=>{S.cap.mode=a.dataset.m;capPg();render()};
ACT.cappers=a=>{const n=a.dataset.n;S.cap.per=S.cap.per===n&&innerWidth<=1000?'':n;S.cap.pgP=1;render()};
ACT.caplv=a=>{const C=S.cap,k=a.dataset.l;if(C.lv===k)C.lv='';else{if(C.lvp!==k)C.per='';C.lv=k}C.pgP=1;render()};
ACT.caphow=()=>{S.cap.how=!S.cap.how;render()};
ACT.gopen=a=>{S.pen.year=S.cap.year;S.pen.sel=a.dataset.id;S.pen.draft=null;S.pen.ys='';S.pen.bp='';S.pen.msg='';go('penandaan')};
