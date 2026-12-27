// Native ES modules for web hosting. The local preview uses the same store without account sync.
(() => {
  const suffix=swLang==='en'?'':'.'+swLang;
  if (location.protocol==='file:') {
    const js=document.createElement('script');
    js.src='js/prayers/local-store.js?v=4';
    js.onload=()=>{
    const script=document.createElement('script');
    script.src='js/prayers/local'+suffix+'.js?v=4';
    document.body.appendChild(script);
    }; document.body.appendChild(js);
  } else import('./ui'+suffix+'.js?v=4');
})();
