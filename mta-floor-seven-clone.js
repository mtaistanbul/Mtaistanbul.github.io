(function(){
 function init(){
  const root=document.getElementById('mosaic-lamps'),five=root&&root.querySelector('[data-floor-category="five"]'),seven=root&&root.querySelector('[data-floor-category="seven"]');
  if(!five||!seven||seven.dataset.readyFromFive==='true')return;
  const sources=[...five.querySelectorAll('.mosaic-lamp-grid > .mosaic-lamp-card')];if(!sources.length)return;
  const grid=document.createElement('div');grid.className='mosaic-lamp-grid mta-floor-seven-grid';
  const p=seven.querySelector('.section-title p');if(p)p.textContent='Temporary Five Globes layout duplicated here. Seven Globes photos and confirmed specifications will replace these later.';
  seven.querySelector('.mta-floor-coming')?.remove();
  sources.forEach((source,i)=>{
   const card=source.cloneNode(true),h=card.querySelector('h3'),img=card.querySelector('img');
   card.dataset.floorSevenDesign=String(i+1);
   if(h)h.textContent='MTA Istanbul – Handmade Seven-Globe Mosaic Glass Floor Lamp — Design '+(i+1);
   if(img)img.alt='Temporary photo for seven-globe floor lamp design '+(i+1);
   card.querySelectorAll('.mosaic-lamp-specs li').forEach(li=>{if(/Number of Globes:/i.test(li.textContent))li.innerHTML='<strong>Number of Globes:</strong> 7 — to be confirmed';if(/Bulb Sockets:/i.test(li.textContent))li.innerHTML='<strong>Bulb Sockets:</strong> 7 — to be confirmed';});
   const info=card.querySelector('.mosaic-lamp-info'),order=card.querySelector('a.wa');
   if(info&&order){
    const q=document.createElement('div');q.className='mta-product-quantity';q.style.cssText='display:flex;align-items:center;gap:9px;margin:10px 0;font-weight:700;color:#18304a';
    q.innerHTML='<span>Quantity</span><button type="button" aria-label="Decrease quantity">−</button><input type="number" min="1" value="1" style="width:48px;text-align:center"><button type="button" aria-label="Increase quantity">+</button>';order.before(q);
    const b=document.createElement('button');b.type='button';b.className='mta-add-basket mta-runtime-add';b.textContent='＋ Add to Basket';b.style.cssText='display:block;width:100%;margin-top:9px;padding:11px;border:1px solid #d6a84d;border-radius:22px;background:#f4ead6;color:#17334a;font-weight:700';order.after(b);
   }
   grid.appendChild(card);
  });
  seven.appendChild(grid);
  function update(card){const sel=card.querySelector('.mta-three-globe-size'),price=card.querySelector('.mta-three-globe-price'),wa=card.querySelector('a.wa');if(!sel||!price||!wa)return;const op=sel.options[sel.selectedIndex],unit=Number(op?.dataset.price||0),input=card.querySelector('.mta-product-quantity input'),qty=Math.max(1,Math.min(999,Math.floor(Number(input?.value)||1))),total=unit*qty;if(input)input.value=qty;price.textContent='Total: $'+total.toFixed(2)+(qty>1?' ('+qty+' pcs)':'');const name=(card.querySelector('h3')?.textContent||'Seven Globes Floor Lamp').trim();wa.href='https://wa.me/905344921008?text='+encodeURIComponent(['Hello MTA Istanbul, I would like to order:','Product: '+name,'Option: '+(op?.textContent.trim()||''),'Unit Price: $'+unit.toFixed(2),'Quantity: '+qty,'Total: $'+total.toFixed(2)].join('\n'));}
  seven.querySelectorAll('.mosaic-lamp-card').forEach(update);
  seven.addEventListener('input',e=>{if(e.target.matches('.mta-product-quantity input'))update(e.target.closest('.mosaic-lamp-card'));});
  seven.addEventListener('change',e=>{if(e.target.matches('.mta-three-globe-size,.mta-product-quantity input'))update(e.target.closest('.mosaic-lamp-card'));});
  seven.addEventListener('click',e=>{const card=e.target.closest('.mosaic-lamp-card');if(!card)return;const q=card.querySelector('.mta-product-quantity input');if(e.target.closest('.mta-product-quantity button')&&q){q.value=Math.max(1,(Number(q.value)||1)+(e.target.textContent.trim()==='+'?1:-1));update(card);}if(e.target.closest('.mta-runtime-add')){const sel=card.querySelector('.mta-three-globe-size'),op=sel?.options[sel.selectedIndex];document.dispatchEvent(new CustomEvent('mta:add-to-basket',{detail:{name:(card.querySelector('h3')?.textContent||'Seven Globes')+' — '+(op?.value||''),price:Number(op?.dataset.price||0),qty:Number(q?.value)||1}}));}});
  seven.dataset.readyFromFive='true';
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();