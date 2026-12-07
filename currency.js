/* MTA Istanbul currency display: USD remains the stored/base currency. */
(function(){
  const KEY='mta-usd-try-rate', STAMP='mta-usd-try-updated';
  let rate=Number(localStorage.getItem(KEY))||0;
  const cachedAt=Number(localStorage.getItem(STAMP))||0;
  const language=()=>{try{return localStorage.getItem('mta-language')||'en'}catch(e){return 'en'}};
  const isTRY=()=>language()==='tr';
  const formatter=(value,tryMode=isTRY())=>new Intl.NumberFormat(tryMode?'tr-TR':'en-US',{style:'currency',currency:tryMode?'TRY':'USD',minimumFractionDigits:2,maximumFractionDigits:2}).format(value);
  const ready=(async()=>{
    if(!rate||Date.now()-cachedAt>6*60*60*1000){
      try{
        const response=await fetch('https://api.frankfurter.app/latest?from=USD&to=TRY',{cache:'no-store'});
        if(!response.ok)throw new Error('Exchange rate request failed');
        const data=await response.json();
        const fresh=Number(data&&data.rates&&data.rates.TRY);
        if(Number.isFinite(fresh)&&fresh>0){
          rate=fresh;
          try{localStorage.setItem(KEY,String(rate));localStorage.setItem(STAMP,String(Date.now()))}catch(e){}
        }
      }catch(error){console.warn('MTA currency rate unavailable; using the last cached rate.',error)}
    }
    return rate;
  })();
  window.MTA_CURRENCY={get rate(){return rate},get isTRY(){return isTRY()},ready,format:formatter};
  const originals=new WeakMap();
  function updatePriceText(){
    if(!document.body)return;
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    let node;
    while((node=walker.nextNode())){
      const parent=node.parentElement;
      if(!parent||parent.closest('script,style,noscript,textarea'))continue;
      if(!originals.has(node))originals.set(node,node.nodeValue);
      const original=originals.get(node);
      let output=original;
      if(isTRY()&&rate>0&&original.includes('$')){
        output=original.replace(/\$\s*([\d,]+(?:\.\d{1,2})?)/g,(_,raw)=>formatter(Number(raw.replace(/,/g,''))*rate,true));
      }
      if(node.nodeValue!==output)node.nodeValue=output;
    }
  }
  function convertWhatsAppUrl(raw){
    if(!isTRY()||!rate||!raw||!String(raw).includes('wa.me'))return raw;
    try{
      const url=new URL(raw,location.href);
      const message=url.searchParams.get('text');
      if(message&&message.includes('$')){
        url.searchParams.set('text',message.replace(/\$\s*([\d,]+(?:\.\d{1,2})?)/g,(_,rawAmount)=>formatter(Number(rawAmount.replace(/,/g,''))*rate,true)));
        return url.href;
      }
    }catch(e){}
    return raw;
  }
  const nativeOpen=window.open;
  window.open=function(url,...args){return nativeOpen.call(window,convertWhatsAppUrl(url),...args)};
  document.addEventListener('click',function(event){
    const link=event.target&&event.target.closest?event.target.closest('a[href*="wa.me"]'):null;
    if(!link||!isTRY()||!rate)return;
    const updated=convertWhatsAppUrl(link.href);
    if(updated!==link.href){event.preventDefault();nativeOpen.call(window,updated,'_blank','noopener')}
  },true);
  const observer=new MutationObserver(()=>updatePriceText());
  observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true});
  document.addEventListener('DOMContentLoaded',updatePriceText);
  ready.then(updatePriceText);
  window.addEventListener('storage',event=>{if(event.key==='mta-language'||event.key===KEY){updatePriceText()}});
  updatePriceText();
})();
