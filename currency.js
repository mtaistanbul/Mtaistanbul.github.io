/* MTA Istanbul currency display: USD remains the stored/base currency. */
(function(){
  const KEY='mta-usd-try-rate', STAMP='mta-usd-try-updated', RATES_KEY='mta-exchange-rates', DATE_KEY='mta-exchange-date';
  let rates={};try{rates=JSON.parse(localStorage.getItem(RATES_KEY)||'{}')}catch(e){}
  let rate=Number(rates.TRY)||Number(localStorage.getItem(KEY))||0;
  let rateDate=localStorage.getItem(DATE_KEY)||'';
  const cachedAt=Number(localStorage.getItem(STAMP))||0;
  const language=()=>{try{return localStorage.getItem('mta-language')||'en'}catch(e){return 'en'}};
  const isTRY=()=>language()==='tr';
  const formatter=(value,tryMode=isTRY())=>new Intl.NumberFormat(tryMode?'tr-TR':'en-US',{style:'currency',currency:tryMode?'TRY':'USD',minimumFractionDigits:2,maximumFractionDigits:2}).format(value);
  const ready=(async()=>{
    if(!rate||!rates.CAD||!rates.EUR||Date.now()-cachedAt>6*60*60*1000){
      try{
        const response=await fetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY,CAD,EUR',{cache:'no-store'});
        if(!response.ok)throw new Error('Exchange rate request failed');
        const data=await response.json();
        const freshRates=data&&data.rates||{};
        const fresh=Number(freshRates.TRY);
        if(Number.isFinite(fresh)&&fresh>0&&Number(freshRates.CAD)>0&&Number(freshRates.EUR)>0){
          rates={TRY:fresh,CAD:Number(freshRates.CAD),EUR:Number(freshRates.EUR)};rate=fresh;rateDate=String(data.date||'');
          try{localStorage.setItem(KEY,String(rate));localStorage.setItem(RATES_KEY,JSON.stringify(rates));localStorage.setItem(DATE_KEY,rateDate);localStorage.setItem(STAMP,String(Date.now()))}catch(e){}
        }
      }catch(error){console.warn('MTA currency rate unavailable; using the last cached rate.',error)}
    }
    return rate;
  })();
  window.MTA_CURRENCY={get rate(){return rate},get rates(){return rates},get rateDate(){return rateDate},get isTRY(){return isTRY()},ready,format:formatter};

  function installRatesWidget(){
    if(document.getElementById('mta-fx-widget')||!document.body)return;
    const host=document.createElement('div');host.id='mta-fx-widget';
    host.innerHTML='<button type="button" id="mta-fx-toggle" aria-expanded="false">💱 <span data-fx-label>Exchange rates</span></button><section id="mta-fx-panel" hidden aria-label="Daily exchange rates"><div class="mta-fx-head"><strong data-fx-title>Today\'s exchange rates</strong><button type="button" id="mta-fx-close" aria-label="Close">×</button></div><p class="mta-fx-base">1 USD equals</p><div class="mta-fx-values"><div><span>TRY · Turkish lira</span><b id="mta-fx-try">—</b></div><div><span>CAD · Canadian dollar</span><b id="mta-fx-cad">—</b></div><div><span>EUR · Euro</span><b id="mta-fx-eur">—</b></div></div><small id="mta-fx-date">Updating rates…</small><small class="mta-fx-source">Reference rates · Frankfurter</small></section>';
    const style=document.createElement('style');style.textContent='#mta-fx-widget{position:fixed;left:16px;bottom:18px;z-index:9998;font:inherit;color:#18304a}#mta-fx-toggle{border:1px solid #d7c39f;border-radius:24px;background:#fffaf1;color:#18304a;padding:10px 15px;box-shadow:0 3px 14px #182f461c;font-weight:600;cursor:pointer}#mta-fx-panel{position:absolute;left:0;bottom:52px;width:min(290px,calc(100vw - 32px));padding:15px;background:#fffdf8;border:1px solid #e5d7bf;border-radius:14px;box-shadow:0 8px 28px #182f4626}#mta-fx-panel[hidden]{display:none}.mta-fx-head{display:flex;align-items:center;justify-content:space-between;gap:10px}.mta-fx-head strong{font-size:14px}.mta-fx-head button{border:0;background:transparent;font-size:22px;cursor:pointer;color:#18304a}.mta-fx-base{margin:10px 0 7px;color:#766b5a;font-size:12px}.mta-fx-values{display:grid;gap:8px}.mta-fx-values>div{display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid #eee5d8;padding:7px 0}.mta-fx-values span{font-size:12px;color:#5e5a52}.mta-fx-values b{font-size:13px;white-space:nowrap}.mta-fx-values b{font-variant-numeric:tabular-nums}#mta-fx-date,#mta-fx-panel .mta-fx-source{display:block;margin-top:9px;font-size:10px;color:#81796d}#mta-fx-panel .mta-fx-source{margin-top:3px}@media(max-width:520px){#mta-fx-widget{left:10px;bottom:12px}#mta-fx-toggle{padding:9px 12px;font-size:12px}}';
    document.head.appendChild(style);document.body.appendChild(host);
    const toggle=host.querySelector('#mta-fx-toggle'),panel=host.querySelector('#mta-fx-panel');
    const close=()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false')};
    toggle.addEventListener('click',()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));});
    host.querySelector('#mta-fx-close').addEventListener('click',close);
    const labels={en:['Exchange rates',"Today's exchange rates",'1 USD equals','Updated'],tr:['Döviz kurları','Güncel döviz kurları','1 USD karşılığı','Güncelleme'],ar:['أسعار الصرف','أسعار الصرف اليوم','1 دولار أمريكي يساوي','آخر تحديث'],es:['Tipos de cambio','Tipos de cambio de hoy','1 USD equivale a','Actualizado']};
    function draw(){
      const lang=language(),l=labels[lang]||labels.en;
      host.querySelector('[data-fx-label]').textContent=l[0];host.querySelector('[data-fx-title]').textContent=l[1];host.querySelector('.mta-fx-base').textContent=l[2];
      host.querySelector('#mta-fx-try').textContent=rates.TRY?new Intl.NumberFormat('tr-TR',{style:'currency',currency:'TRY'}).format(rates.TRY):'—';
      host.querySelector('#mta-fx-cad').textContent=rates.CAD?new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'}).format(rates.CAD):'—';
      host.querySelector('#mta-fx-eur').textContent=rates.EUR?new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(rates.EUR):'—';
      host.querySelector('#mta-fx-date').textContent=rateDate?(l[3]+': '+rateDate):'Rate data unavailable';
    }
    draw();ready.then(draw);window.addEventListener('storage',draw);const languageSelect=document.getElementById('site-language');if(languageSelect)languageSelect.addEventListener('change',draw);window.addEventListener('mta:languagechange',draw);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installRatesWidget,{once:true});else installRatesWidget();window.addEventListener('load',installRatesWidget,{once:true});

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
      // Currency conversion must never rewrite ordinary page text: the language
      // switcher owns translations, while this script owns dollar-price nodes only.
      if(!original.includes('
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
))continue;
      let output=original;
      if(isTRY()&&rate>0){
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
