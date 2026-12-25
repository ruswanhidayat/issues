/* ============ Master data: tab IKU ============ */
const gripSvg='<svg width="14" height="18" viewBox="0 0 14 18" aria-hidden="true"><g fill="currentColor"><circle cx="4" cy="4" r="1.6"/><circle cx="10" cy="4" r="1.6"/><circle cx="4" cy="9" r="1.6"/><circle cx="10" cy="9" r="1.6"/><circle cx="4" cy="14" r="1.6"/><circle cx="10" cy="14" r="1.6"/></g></svg>';
const FB={
 get(root,path){if(path==='')return root;let n=root;for(const i of path.split('.'))n=n.children[+i];return n},
 parent(root,path){const p=path.split('.');const last=+p.pop();return {g:FB.get(root,p.join('.')),i:last}},
 used(n,out){out=out||[];if(n.el)out.push(n.el);else n.children.forEach(c=>FB.used(c,out));return out},
 sum(g){return g.children.reduce((a,c)=>a+(+c.w||0),0)},
 groups(root,path,out,label){out=out||[];path=path||'';label=label||'Top level';out.push({p:path,l:label});let k=0;root.children&&root.children.forEach((c,i)=>{if(c.children){k++;FB.groups(c,(path===''?'':path+'.')+i,out,'Group '+k)}});return out}
};
// FB.groups needs sub-trees with correct paths: build recursively from the real root
function fbGroups(root){const out=[{p:'',l:'Top level'}];let k=0;(function walk(n,path){n.children.forEach((c,i)=>{const p=path===''?String(i):path+'.'+i;if(c.children){k++;out.push({p,l:'Group '+k});walk(c,p)}})})(root,'');return out}
function fbMove(fb,fromPath,toPath){ // leaf or group from path to group toPath
 if(fromPath===toPath||toPath.startsWith(fromPath+'.'))return;
 const {g,i}=FB.parent(fb,fromPath);const node=g.children.splice(i,1)[0];
 let tp=toPath;
 // paths after removal may shift when same parent and later sibling index
 const fp=fromPath.split('.'),tpp=toPath===''?[]:toPath.split('.');
 if(fp.length<=tpp.length&&fp.slice(0,-1).join('.')===tpp.slice(0,fp.length-1).join('.')&&+tpp[fp.length-1]>+fp[fp.length-1]){tpp[fp.length-1]=String(+tpp[fp.length-1]-1);tp=tpp.join('.')}
 const tg=FB.get(fb,tp);node.w=Math.max(0,100-FB.sum(tg));tg.children.push(node);
}
function fbLeafH(c,p,fb){
 const m=EL_META[c.el];const cls=c.el==='survey'?'bs':'bt';
 const gs=fbGroups(fb);
 return `<div class="blk ${cls}" draggable="true" data-drag="${p}">${gripSvg}<span class="t">${m.n}<small>${m.d}</small></span><input type="number" min="0" max="100" aria-label="${m.n} weight" value="${c.w}" data-c="fw" data-p="${p}"><span>%</span><select aria-label="Move ${m.n}" data-c="fmove" data-p="${p}"><option value="">Move to</option>${gs.map(g=>`<option value="g:${g.p}">${g.l}</option>`).join('')}<option value="pal">Remove from formula</option></select></div>`;
}
function fbGroupH(g,p,fb,isRoot){
 const s=FB.sum(g),ok=g.children.length&&Math.abs(s-100)<.001;
 const inner=g.children.map((c,i)=>{const cp=p===''?String(i):p+'.'+i;return c.el?fbLeafH(c,cp,fb):fbGroupH(c,cp,fb,false)}).join('');
 const chip=`<span class="chip2${ok?'':' bad'}">${g.children.length?s+'%':'Empty'}</span>`;
 const head=isRoot?`<div class="blk bg"><span class="t">Work Package score<small>Weights below add up to 100%</small></span>${chip}</div>`
  :`<div class="blk bg" draggable="true" data-drag="${p}">${gripSvg}<span class="t">Group<small>Weights inside add up to 100%</small></span><input type="number" min="0" max="100" aria-label="Group weight" value="${g.w}" data-c="fw" data-p="${p}"><span>%</span>${chip}${g.children.length?'':`<button class="btn" data-a="fdelg" data-p="${p}" style="min-height:30px">Delete</button>`}</div>`;
 return `<div class="grp">${head}<div class="in" data-drop="${p}">${inner}<div class="drop" data-drop="${p}">Drop here to add to ${isRoot?'the top level':'this group'}</div></div></div>`;
}
/* rincian yang dilipat, tetap terbuka saat halaman digambar ulang */
const more=(k,t,h)=>`<details class="mor"${(S.master.mor||{})[k]?' open':''}><summary data-a="mmore" data-k="${k}">${t}</summary><div>${h}</div></details>`;
ACT.mmore=a=>{const M=S.master;M.mor=M.mor||{};M.mor[a.dataset.k]=!M.mor[a.dataset.k];render()};
PAGES.masterKpi=()=>{
 const M=S.master;if(!M.year)M.year=defYear();const y=M.year;if(!DB.kpi[y])M.year=y;const c=kcfg(y);
 if(!M.fb||M.fbYear!==y){M.fb=JSON.parse(JSON.stringify(c.formula));M.fbYear=y}
 const fb=M.fb;const ok=formulaOk(fb);const used=FB.used(fb);const free=Object.keys(EL_META).filter(e=>!used.includes(e));
 const dirty=JSON.stringify(fb)!==JSON.stringify(c.formula);
 const sample={plan:.8,handover:1,test:1,survey:.85};const flat=formulaFlat(fb);const total=evalNode(fb,sample);
 const tq=(g,i)=>`<td${defQ(y)===i+1&&+today().slice(0,4)===y?' style="background:#EAF6FA"':''}><input class="ti" type="number" aria-label="${g==='unit'?'Unit':'Organization'} target Q${i+1}" min="0" max="100" value="${c.targets[g][i]}" data-c="ktg" data-g="${g}" data-q="${i}" style="width:72px"> %</td>`;
 return `<div class="mst"><h1>Settings</h1><p class="sub">Rules, targets, and the scoring formula. Everything on this tab applies to the selected IKU year.</p>${masterTabs()}
<div class="bar"><select id="ky" aria-label="IKU year" data-c="kyear2" style="width:130px">${opts(yearOpts(y,true),y)}</select><label class="sw" title="Active"><input type="checkbox" data-c="kactive" aria-label="IKU year active"${yActive(y)?' checked':''}><i></i><span>Active</span></label><span class="inf" tabindex="0" role="img" aria-label="Info" data-tip="A year turns inactive by itself on 1 January of the next year. Inactive years are hidden from new assignments, but their tickets and results stay and can still be completed. You can turn a year back on at any time.">i</span><input id="ny" type="number" placeholder="New year" aria-label="New IKU year" style="width:120px"><button class="btn" data-a="addyear" title="Settings are copied from the year before">Add year</button></div>
<div class="row"><div class="card"><h2>Automatic IKU year</h2><p class="sub">A ticket gets IKU ${y} when both dates match. Otherwise the year stays empty and you set it in Assignment.</p>
<div class="bar" style="align-items:flex-end"><label class="f" style="margin:0;width:170px">Recorded from<input id="kr_from" type="date" value="${c.recFrom}" data-c="krule"></label><label class="f" style="margin:0;width:170px">Recorded until<input id="kr_to" type="date" value="${c.recTo}" data-c="krule"></label><label class="f" style="margin:0;width:170px">End date in year<input id="kr_end" type="number" value="${c.endYear}" data-c="krule"></label></div>
<p class="rule">Changing these dates only affects new tickets and tickets whose end date changes. Years set by hand stay as they are.</p>
<div class="bar" style="margin-top:12px"><button class="btn" data-a="fillyear">Fill tickets without a year</button></div></div>
<div class="card"><h2>Quarter targets</h2><p class="sub">Each target is compared with the result from January up to the end of that quarter.</p>
<label class="sw" style="margin:4px 0 10px"${qbyLocked()?' title="Locked. Can only be changed in the main app."':''}><input type="checkbox" data-c="kqby" aria-label="Quarter follows the parent target"${qByParent(y)?' checked':''}${qbyLocked()?' disabled':''}><i></i><span>Quarter follows the parent target${qbyLocked()?' (locked)':''}</span></label>
<div class="rule" style="margin:0 0 10px">${qByParent(y)?'<b>On:</b> tickets count in the quarter of their Work Package or Hotfix.':'<b>Off:</b> tickets count in the quarter of their own end date.'} ${qbyLocked()?'This follows the main app and updates with Sync fork.':'Changing it recalculates all IKU '+y+' results.'}<br>Example: a Task ends in March and its Work Package ends in May. On counts it in Q2, off counts it in Q1.</div>
<table class="tgt"><tr><th>Target</th>${[1,2,3,4].map(r=>`<th>Q${r}</th>`).join('')}</tr><tr><td>Unit</td>${[0,1,2,3].map(i=>tq('unit',i)).join('')}</tr><tr><td>Organization</td>${[0,1,2,3].map(i=>tq('org',i)).join('')}</tr></table></div></div>
<div class="card" style="margin-bottom:16px"><h2>Work Package formula, IKU ${y}</h2><p class="sub fsub">Sets how much each stage counts toward the score. Drag a block or use Move to. Weights in every group must add up to 100% before you can save.</p>
<div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap"><div class="pal" data-drop="pal"><h3 style="margin:0 0 4px">Stages</h3><p class="sub" style="font-size:12px;margin:0 0 10px">Drag a stage here to leave it out of the score.</p>
${free.length?free.map(e=>`<div class="blk ${e==='survey'?'bs':'bt'}" draggable="true" data-drag="pal:${e}" style="margin-bottom:8px">${gripSvg}<span class="t">${EL_META[e].n}<small>${EL_META[e].d}</small></span></div>`).join(''):'<p class="sub" style="font-size:12px">All stages are in use.</p>'}
<button class="btn" data-a="faddg" style="width:100%;margin-top:4px">Add group</button></div>
<div class="fcol" style="flex:1;min-width:320px"><div class="rule fnote">The formula can only be edited on a desktop.</div>${fbGroupH(fb,'',fb,true)}
<div class="formula">Work Package score = ${esc(formulaOk(fb)?formulaText(fb):'formula is not complete')}</div>
<div class="bar" style="margin-top:14px"><button class="btn pri" data-a="fsave"${ok&&dirty?'':' disabled'}>Save formula</button><button class="btn" data-a="freset"${dirty?'':' disabled'}>Undo changes</button>${!ok?'<span class="chip2 bad">Weights do not add up to 100%, or a group is empty</span>':''}</div></div></div></div>
<div class="row"><div class="card"><h2>Example result</h2><p class="sub">What a Work Package scores with this formula: 4 of 5 User Requirements on time, Handover and Testing on time, survey score 85.</p>
${ok?`<table class="prv"><tr><th>Stage</th><th>Result</th><th>Weight</th><th>Points</th></tr>${flat.map(f=>`<tr><td>${EL_META[f.el].n}</td><td>${Math.round(sample[f.el]*100)}%</td><td>${numE(f.w*100)}%</td><td>${numE(sample[f.el]*f.w*100)}</td></tr>`).join('')}<tr class="t"><td>Score</td><td></td><td>${numE(flat.reduce((a,f)=>a+f.w,0)*100)}%</td><td>${numE(total*100)}</td></tr></table>`:'<p class="sub">Complete the formula to see an example.</p>'}</div>
<div class="card"><h2>Other scores</h2><p class="sub">These rules are fixed.</p>
<dl class="dls"><div><dt>Ticket</dt><dd>100% when completed by its end date, otherwise 0%. A person's result is the average of their tickets.</dd></div><div><dt>Unit</dt><dd>Average result of Staff and of Specialists, weighted by how many people have tickets.</dd></div></dl>
${more('hf','Specialists on a Hotfix','<p>A late Hotfix also lowers the score of its child tickets.</p><ul><li>Child ticket: average of the Hotfix and the ticket.</li><li>Hotfix: average of all its child tickets. Without child tickets, its own score.</li></ul><p>Example: the Hotfix is late (0%). Two child tickets are on time and one is late, so they score 50%, 50%, and 0%. The Hotfix scores 33.3%.</p>')}
${more('un','Who counts in the unit result','<p>Only Staff and Specialists with tickets in the period. Lead Specialists are shown for information, and a Manager gets the unit result.</p><p>Example: 3 Staff average 80% and 1 Specialist has 60%. The unit result is 3/4 × 80% + 1/4 × 60% = 75%.</p>')}</div></div></div>`;
};
CHG.kyear2=a=>{S.master.year=+a.value;S.master.fb=null;render()};
ACT.addyear=()=>{const y=+val('ny');if(!y||y<2000||y>2100||DB.kpi[y]){flash('','Enter a year that is not listed yet, for example 2028.');return}
 const prev=DB.kpi[y-1]||DB.kpi[Math.max(...Object.keys(DB.kpi).map(Number).filter(k=>k<y))]||defKpi(y);const c=JSON.parse(JSON.stringify(prev));c.recFrom=(y-1)+'-10-01';c.recTo=y+'-09-30';c.endYear=y;DB.kpi[y]=c;ySetActive(y,true);saveMeta();S.master.year=y;S.master.fb=null;flash('IKU '+y+' added with settings copied from the year before.')};
CHG.kactive=a=>{const y=S.master.year;ySetActive(y,a.checked);saveMeta();flash(a.checked?'IKU '+y+' is active.':'IKU '+y+' is inactive and hidden from new assignments.')};
CHG.krule=()=>{const c=kcfg(S.master.year);const f=val('kr_from'),t=val('kr_to'),e=+val('kr_end');if(!isDate(f)||!isDate(t)||!e||t<f){flash('','Invalid recorded dates or end date year.');return}c.recFrom=f;c.recTo=t;c.endYear=e;saveMeta();flash('Saved. Applies to new tickets and tickets whose end date changes.')};
CHG.kqby=a=>{if(qbyLocked()){toast('This setting is locked and follows the main app.');render();return}const y=S.master.year;const c=kcfg(y);if(a.checked)c.qBy='parent';else delete c.qBy;saveMeta();toast(a.checked?'IKU '+y+' quarters follow the parent target.':'IKU '+y+' quarters follow each ticket\'s end date.');render()};
CHG.ktg=a=>{const c=kcfg(S.master.year);c.targets[a.dataset.g][+a.dataset.q]=Math.max(0,Math.min(100,+a.value||0));saveMeta();toast('Target saved.')};
ACT.fillyear=()=>{const y=S.master.year;let n=0;const ch=[];for(const t of DB.tickets){if(T(t.type).kpi&&(t.kpiYear===''||t.kpiYear==null)){const ay=autoYear(t);if(ay===y){t.kpiYear=ay;ch.push(t);n++}}}Store.many('tickets',ch);flash(nTk(n)+' set to IKU '+y+'.')};
/* pembuat rumus */
CHG.fw=a=>{const n=FB.get(S.master.fb,a.dataset.p);n.w=Math.max(0,Math.min(100,+a.value||0));render()};
CHG.fmove=a=>{if(!a.value)return;const fb=S.master.fb,p=a.dataset.p;if(a.value==='pal'){const {g,i}=FB.parent(fb,p);g.children.splice(i,1)}else fbMove(fb,p,a.value.slice(2));render()};
ACT.faddg=()=>{const fb=S.master.fb;fb.children.push({w:Math.max(0,100-FB.sum(fb)),children:[]});render()};
ACT.fdelg=a=>{const {g,i}=FB.parent(S.master.fb,a.dataset.p);g.children.splice(i,1);render()};
ACT.fsave=()=>{const fb=S.master.fb;if(!formulaOk(fb))return;kcfg(S.master.year).formula=JSON.parse(JSON.stringify(fb));saveMeta();flash('IKU '+S.master.year+' formula saved. Results are recalculated.')};
ACT.freset=()=>{S.master.fb=null;render()};
function fbDrop(payload,toPath){const fb=S.master.fb;
 if(toPath==='pal'){if(payload.startsWith('pal:'))return;const {g,i}=FB.parent(fb,payload);g.children.splice(i,1);return}
 const tg=FB.get(fb,toPath);if(!tg||!tg.children)return;
 if(payload.startsWith('pal:')){const el=payload.slice(4);if(FB.used(fb).includes(el))return;tg.children.push({el,w:Math.max(0,100-FB.sum(tg))});return}
 fbMove(fb,payload,toPath);
}
