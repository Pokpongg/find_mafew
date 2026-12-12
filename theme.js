/* Shared appearance preference for game and both handbooks. */
(function(root){
'use strict';
const KEY='mafew-theme',valid=v=>['system','light','dark'].includes(v)?v:'system';
const media=root.matchMedia('(prefers-color-scheme: dark)');
let pref='system';
try{pref=valid(localStorage.getItem(KEY)||JSON.parse(localStorage.getItem('mafew-v3')||'{}')?.theme)}catch(e){}
function apply(){const el=document.documentElement;el.dataset.theme=pref==='system'?(media.matches?'dark':'light'):pref;el.dataset.themePreference=pref;for(const select of document.querySelectorAll('[data-mafew-theme]'))select.value=pref;const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=el.dataset.theme==='dark'?'#211b19':'#faf3e7'}
function set(v){pref=valid(v);try{localStorage.setItem(KEY,pref)}catch(e){}apply();return pref}
function bind(select,onChange){select.value=pref;select.addEventListener('change',()=>{set(select.value);if(onChange)onChange(pref)})}
if(media.addEventListener)media.addEventListener('change',apply);else if(media.addListener)media.addListener(apply);
root.addEventListener('storage',e=>{if(e.key===KEY){pref=valid(e.newValue);apply()}});
root.MaFewTheme={get:()=>pref,set,bind,apply,valid};
apply();
})(window);
