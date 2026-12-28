/* Per-product offer deadlines are saved as absolute UTC instants. */
(function(global){
 'use strict';
 const DAY=86400000;
 function deadline(setting){const value=setting?.saleEndsAt;return value===undefined||value===null||value===''?null:Date.parse(value)}
 function isActive(setting,now=Date.now()){const end=deadline(setting);return !!setting?.on&&(end===null||(Number.isFinite(end)&&now<end))}
 function remaining(end,now=Date.now()){
  if(!Number.isFinite(end)||end<=now)return null;
  const sec=Math.ceil((end-now)/1000);
  return [Math.floor(sec/86400),Math.floor(sec/3600)%24,Math.floor(sec/60)%60,sec%60].map(x=>String(x).padStart(2,'0')).join(':');
 }
 function expireItem(item,now=Date.now()){
  const end=deadline(item);
  if(!item?.discountActive||end===null||(Number.isFinite(end)&&now<end))return false;
  item.price=Object.hasOwn(item,'regularPrice')?item.regularPrice:item.originalPrice;
  item.discountActive=false;
  item.originalPrice=null;
  item.saleEndsAt=null;
  return true;
 }
 const labels={en:['Time left','DAYS · HRS · MIN · SEC'],tr:['Kalan süre','GÜN · SAAT · DAK · SAN'],ar:['الوقت المتبقي','يوم · ساعة · دقيقة · ثانية']};
 const lang=()=>{let chosen;try{chosen=localStorage.getItem('tog-language')}catch(e){}return labels[chosen]||labels[document.documentElement.lang]||labels.tr;};
 function markup(setting,now=Date.now()){
  const end=deadline(setting),time=remaining(end,now);
  return time?'<span class="product-sale-clock" data-product-sale-end="'+end+'" role="timer" aria-live="off" dir="ltr"><span class="clock-digits">'+time+'</span><span class="clock-label">'+lang()[1]+'</span></span>':'';
 }
 function tick(now=Date.now()){
  const [name,label]=lang();
  document.querySelectorAll('[data-product-sale-end]').forEach(el=>{
   const time=remaining(Number(el.dataset.productSaleEnd),now);
   el.hidden=!time;if(!time)return;
   if(el.getAttribute('aria-label')!==name)el.setAttribute('aria-label',name);
   const digit=el.querySelector('.clock-digits'),unit=el.querySelector('.clock-label');
   if(digit.textContent!==time)digit.textContent=time;
   if(unit.textContent!==label)unit.textContent=label;
  });
 }
 global.TogProductSale={DAY,deadline,isActive,remaining,expireItem,markup,tick};
 if(typeof document!=='undefined'){
  const style=document.createElement('style');style.textContent="@font-face{font-family:\"TOG Product Clock\";src:url(\"data:font/ttf;base64,AAEAAAAKAIAAAwAgT1MvMkSERIcAAAEoAAAAYGNtYXAADACNAAABuAAAADRnbHlmcQUL9AAAAggAAARwaGVhZDAaeBYAAACsAAAANmhoZWEFCgKFAAAA5AAAACRobXR4GqkAAAAAAYgAAAAwbG9jYQdjBh0AAAHsAAAAGm1heHAAFAAsAAABCAAAACBuYW1lbLBKHQAABngAAAEvcG9zdG6CoPIAAAeoAAAAWAABAAAAAQAA1X8S0l8PPPUAAQPoAAAAAOdXGhIAAAAA51caEgAzABACJQMCAAAAAwACAAAAAAAAAAEAAAMW/7oAAAJYAAAAZgHyAAEAAAAAAAAAAAAAAAAAAAAMAAEAAAAMACoABwAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAwI5AZAABQAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAPz8/PwAAADAAOgMW/7oAAAMWAEYAAAAAAAAAAAAAAAAAAAAgAAACWAAAAlgAAAJYAAACWAAAAlgAAAJYAAACWAAAAlgAAAJYAAACWAAAAlgAAADhAAAAAAACAAAAAwAAABQAAwABAAAAFAAEACAAAAAEAAQAAQAAADr//wAAADD////RAAEAAAAAAAAAAABBAFsAlADNAPsBNAF2AZoB5QInAjgAAAAGADMAEAIlAwIABQALABEAFwAdACMAABM3IRcHIQE3NScHFRM3NScHFQU3IRcHISc3NScHFRM3NScHFWMmAUYmJv66AXkjIyMjIyMj/oQmAUYmJv66MyMjIyMjIyMC3yMjI/7eJucmJuf+hSbmJibmOCMjIzUm5iYm5gEvJucmJucAAgHfAEUCJQLNAAUACwAAATc1JwcVEzc1JwcVAgIjIyMjIyMjAZom5yYm5/6FJuYmJuYAAAUAMwAQAiUDAgAFAAsAEQAXAB0AABM3IRcHIQE3NScHFQE3IRcHISc3NScHFRM3IRcHIWMmAUYmJv66AXkjIyP+hCYBRiYm/rozIyMjMCYBRiYm/roC3yMjI/7eJucmJuf+cyMjIzUm5iYm5gEeIyMjAAUAYwAQAiUDAgAFAAsAEQAXAB0AABM3IRcHIQE3NScHFRM3NScHFQU3IRcHIQM3IRcHIWMmAUYmJv66AXkjIyMjIyMj/oQmAUYmJv66JiYBRiYm/roC3yMjI/7eJucmJuf+hSbmJibmOCMjIwF5IyMjAAQAMwBFAiUCzQAFAAsAEQAXAAABNzUnBxUTNzUnBxUBNzUnBxUXNyEXByECAiMjIyMjIyP+dyMjIzAmAUYmJv66AZom5yYm5/6FJuYmJuYBLybnJibnNyMjIwAABQAzABACJQMCAAUACwARABcAHQAAEzchFwchATc1JwcVBTchFwchAzc1JwcVFzchFwchYyYBRiYm/roBeSMjI/6EJgFGJib+ujMjIyMwJgFGJib+ugLfIyMj/Ykm5iYm5jgjIyMBiibnJibnNyMjIwAABgAzABACJQMCAAUACwARABcAHQAjAAATNyEXByEBNzUnBxUFNyEXByEnNzUnBxUTNzUnBxUXNyEXByFjJgFGJib+ugF5IyMj/oQmAUYmJv66MyMjIyMjIyMwJgFGJib+ugLfIyMj/Ykm5iYm5jgjIyM1JuYmJuYBLybnJibnNyMjIwAAAwBjAEUCJQMCAAUACwARAAATNyEXByEBNzUnBxUTNzUnBxVjJgFGJib+ugF5IyMjIyMjIwLfIyMj/t4m5yYm5/6FJuYmJuYABwAzABACJQMCAAUACwARABcAHQAjACkAABM3IRcHIQE3NScHFRM3NScHFQU3IRcHISc3NScHFRM3NScHFRc3IRcHIWMmAUYmJv66AXkjIyMjIyMj/oQmAUYmJv66MyMjIyMjIyMwJgFGJib+ugLfIyMj/t4m5yYm5/6FJuYmJuY4IyMjNSbmJibmAS8m5yYm5zcjIyMABgAzABACJQMCAAUACwARABcAHQAjAAATNyEXByEBNzUnBxUTNzUnBxUFNyEXByEDNzUnBxUXNyEXByFjJgFGJib+ugF5IyMjIyMjI/6EJgFGJib+ujMjIyMwJgFGJib+ugLfIyMj/t4m5yYm5/6FJuYmJuY4IyMjAYom5yYm5zcjIyMAAgBGAOEAjAIwAAMABwAANzM1IzUzNSNGRkZGRuFGw0YAAAAACgB+AAEAAAAAAAEACQAAAAEAAAAAAAIABwAJAAEAAAAAAAMACgAQAAEAAAAAAAQAEQAaAAEAAAAAAAYAEAArAAMAAQQJAAEAEgA7AAMAAQQJAAIADgBNAAMAAQQJAAMAFABbAAMAAQQJAAQAIgBvAAMAAQQJAAYAIACRVE9HIENsb2NrUmVndWxhclRPR0Nsb2NrLTFUT0cgQ2xvY2sgUmVndWxhclRPR0Nsb2NrLVJlZ3VsYXIAVABPAEcAIABDAGwAbwBjAGsAUgBlAGcAdQBsAGEAcgBUAE8ARwBDAGwAbwBjAGsALQAxAFQATwBHACAAQwBsAG8AYwBrACAAUgBlAGcAdQBsAGEAcgBUAE8ARwBDAGwAbwBjAGsALQBSAGUAZwB1AGwAYQByAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAECAQMBBAEFAQYBBwEIAQkBCgELAB0CZDACZDECZDICZDMCZDQCZDUCZDYCZDcCZDgCZDk=\") format(\"truetype\");font-style:normal;font-weight:400;font-display:swap}.product-sale-clock{display:block;width:max-content;max-width:100%;margin:5px 0 3px;padding:4px 7px 3px;border:1px solid #bd9c60;border-radius:4px;background:#073e31;color:#ffebaf;text-align:center;line-height:1;direction:ltr;white-space:nowrap}.product-sale-clock[hidden]{display:none!important}.product-sale-clock .clock-digits{display:block;font:400 17px/1 \"TOG Product Clock\",\"Courier New\",monospace;color:#ffe9b5;letter-spacing:.6px;font-variant-numeric:tabular-nums}.product-sale-clock .clock-label{display:block;margin-top:3px;font:600 8px/1.1 Arial,sans-serif;color:#fff7e8;letter-spacing:.1px}.preview-commerce .product-sale-clock{margin:5px auto 3px}.product-price:has(>.product-sale-clock){display:block}.product-price>.product-sale-clock{box-sizing:border-box;width:max-content;max-width:100%;margin:5px 0 0;padding:3px 5px;white-space:normal}.product-price>.product-sale-clock .clock-digits{font-size:14px;line-height:1.15;letter-spacing:.15px;white-space:nowrap}.product-price>.product-sale-clock .clock-label{margin-top:2px;line-height:1.2}";document.head.append(style);
  setInterval(()=>tick(),1000);
  global.addEventListener('tog-language-change',()=>tick());
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
 }
})(window);
