/* ============ boot ============ */
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el||el.disabled)return;
 if(el.tagName==='INPUT'||el.tagName==='SELECT')return;
 const f=ACT[el.dataset.a];if(f){try{f(el,e)}catch(x){console.error(x);toast('Terjadi kesalahan: '+x.message)}}
});
document.addEventListener('change',e=>{
 const el=e.target.closest('[data-c]');if(!el)return;
 const f=CHG[el.dataset.c];if(f){try{f(el,e)}catch(x){console.error(x);toast('Terjadi kesalahan: '+x.message)}}
});
document.addEventListener('input',e=>{
 const el=e.target.closest('[data-i]');if(!el)return;
 const f=INP[el.dataset.i];if(f)f(el,e);
});
/* seret dan lepas pembuat rumus */
let dragPayload=null;
document.addEventListener('dragstart',e=>{const el=e.target.closest&&e.target.closest('[data-drag]');if(!el)return;dragPayload=el.dataset.drag;try{e.dataTransfer.setData('text/plain',dragPayload);e.dataTransfer.effectAllowed='move'}catch(x){}});
document.addEventListener('dragover',e=>{const z=e.target.closest&&e.target.closest('[data-drop]');if(z&&dragPayload!=null){e.preventDefault();document.querySelectorAll('.over').forEach(n=>n.classList.remove('over'));z.classList.add('over')}});
document.addEventListener('dragend',()=>{dragPayload=null;document.querySelectorAll('.over').forEach(n=>n.classList.remove('over'))});
document.addEventListener('drop',e=>{const z=e.target.closest&&e.target.closest('[data-drop]');if(!z||dragPayload==null)return;e.preventDefault();const p=dragPayload;dragPayload=null;try{fbDrop(p,z.dataset.drop)}catch(x){console.error(x)}render()});
window.addEventListener('hashchange',()=>{const p=location.hash.slice(1);if(PAGES[p]&&p!==S.page){S.page=p;render()}});
document.addEventListener('submit',e=>{if(e.target&&e.target.dataset&&e.target.dataset.form==='login'){e.preventDefault();ACT.login()}});
(async function(){
 const rem=await Remote.detect();
 if(rem){try{await Store.open();REF=(await Store.kv('ref'))||{}}catch(x){console.error(x)}ensureYears();reindex();if(Remote.authed){await Remote.pull(true);Remote.startPolling()}}
 else{try{await loadAll()}catch(x){console.error(x);Store.ok=false;ensureYears();reindex()}}
 const p=location.hash.slice(1);if(PAGES[p])S.page=p;
 render();
})();
</script></body></html>
