/* ============ boot ============ */
document.addEventListener('submit',e=>{if(e.target&&e.target.dataset&&e.target.dataset.form==='login'){e.preventDefault();ACT.login()}});
(async function(){
 const rem=await Remote.detect();
 if(rem){try{await Store.open();REF=(await Store.kv('ref'))||{}}catch(x){console.error(x)}ensureYears();reindex();if(Remote.authed){await Remote.pull(true);Remote.startPolling()}}
 else{try{await loadAll()}catch(x){console.error(x);Store.ok=false;ensureYears();reindex()}}
 const p=location.hash.slice(1);if(PAGES[p])S.page=p;
 render();
})();
</script></body></html>
