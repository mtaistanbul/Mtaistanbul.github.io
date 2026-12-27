(()=>{"use strict";
const URL="https://ymwxaeyhbszurvducnnr.supabase.co",KEY="sb_publishable_q0i7V81Llj7dJPG5cUOH1Q_lyYTJrNa",CART="tog-new-cart-v1",category=document.body.dataset.previewCollection;
const words={tr:{soon:"Çok yakında",available:"Satışta",collection:"Koleksiyon",basket:"Sepet",add:"Sepete ekle",added:"Sepete eklendi",free:"Ücretsiz standart kargo",note:"Satışa açılan ürünleri sipariş edebilirsiniz. Diğer modeller çok yakında."},en:{soon:"Coming soon",available:"Available",collection:"Collection",basket:"Basket",add:"Add to Basket",added:"Added to basket",free:"Free Standard shipping",note:"Order the available products below. Other models are coming soon."},ar:{soon:"قريبًا",available:"متاح",collection:"المجموعة",basket:"السلة",add:"أضف إلى السلة",added:"تمت الإضافة للسلة",free:"شحن عادي مجاني",note:"يمكن طلب المنتجات المتاحة، وبقية الموديلات قريبًا."}};
const cards=[...document.querySelectorAll('[data-product-src]')],active=new Map(),cartLink=document.querySelector('[data-preview-cart]'),saleClock=window.TogProductSale;
const lang=()=>Object.hasOwn(words,document.documentElement.lang)?document.documentElement.lang:"tr";
const readCart=()=>{try{const c=JSON.parse(localStorage.getItem(CART)||"[]");return Array.isArray(c)?c:[]}catch(e){return []}};
const count=()=>readCart().reduce((a,x)=>a+Math.max(0,Number(x.qty)||0),0);
const money=n=>new Intl.NumberFormat(lang()==="ar"?"ar":"en-US",{style:"currency",currency:"USD"}).format(n);
function validRate(v){return v!==null&&v!==undefined&&String(v).trim()!==""&&Number.isFinite(Number(v))&&Number(v)>=0&&Number(v)<=99999.99&&Math.abs(Number(v)*100-Math.round(Number(v)*100))<1e-6}
function shippingReady(s){return s?.shippingMode==="free"||(s?.shippingMode==="manual"&&validRate(s.shippingUSD)&&[s.shippingUS,s.shippingCA].every(v=>v==null||String(v).trim()===""||validRate(v)))}
function updateCart(){if(cartLink){cartLink.textContent=words[lang()].basket+" ("+count()+")";cartLink.hidden=active.size===0&&count()===0}}
function render(){const t=words[lang()];for(const card of cards){const area=card.querySelector('.preview-commerce'),item=active.get(card.dataset.productSrc);area.replaceChildren();if(!item){const status=document.createElement('span');status.className='preview-soon';status.textContent=t.soon;area.append(status);continue}
 const prices=document.createElement('div');prices.className='preview-prices';if(item.discountActive){const strike=document.createElement('s');strike.textContent=money(item.originalPrice);prices.append(strike)}const amount=document.createElement('strong');amount.textContent=money(item.price);prices.append(amount);area.append(prices);if(item.discountActive&&saleClock)area.insertAdjacentHTML('beforeend',saleClock.markup(item));
 if(item.freeShipping){const free=document.createElement('span');free.className='preview-free';free.textContent=t.free;area.append(free)}
 const button=document.createElement('button');button.type='button';button.className='preview-add';button.textContent=t.add;button.addEventListener('click',()=>{try{expirePreviewOffers();const c=readCart(),existing=c.find(x=>x.src===item.src);if(existing){Object.assign(existing,item,{qty:Math.min(99,(Number(existing.qty)||0)+1)})}else c.push({...item,qty:1});localStorage.setItem(CART,JSON.stringify(c));updateCart();button.textContent=t.added;setTimeout(()=>{if(button.isConnected)button.textContent=words[lang()].add},1300)}catch(e){window.location.href='/new-store.html#basket'}});area.append(button);
 }updateCart();if(active.size){const label=document.querySelector('[data-copy="label"]'),note=document.querySelector('[data-copy="preview"],[data-copy="note"]');if(label&&label.textContent!==t.collection)label.textContent=t.collection;if(note&&note.textContent!==t.note)note.textContent=t.note}}
 async function load(){try{const headers={apikey:KEY,Authorization:"Bearer "+KEY};const [p,s]=await Promise.all([fetch(URL+"/rest/v1/store_products?select=id,name_en,name_tr,category,price_usd,images,is_active&is_active=eq.true&category=eq."+encodeURIComponent(category),{headers,cache:"no-store"}),fetch(URL+"/rest/v1/store_settings?key=eq.product_discounts_admin&select=value",{headers,cache:"no-store"})]);if(!p.ok||!s.ok)throw Error("Catalogue unavailable");const rows=await p.json(),settings=(await s.json())?.[0]?.value;if(!settings||!Array.isArray(rows))throw Error("Catalogue unavailable");const allowed=new Set(cards.map(c=>c.dataset.productSrc));
 for(const row of rows){const src=row.images?.[0],base=Number(row.price_usd),conf=settings[src];if(!allowed.has(src)||!row.is_active||!Number.isFinite(base)||base<=0||!shippingReady(conf))continue;
 const discount=(saleClock?saleClock.isActive(conf):!!conf?.on&&(!conf.saleEndsAt||Date.parse(conf.saleEndsAt)>Date.now()))&&Number(conf.old)===base&&Number(conf.sale)>0&&Number(conf.sale)<base;
 active.set(src,{id:row.id,dbProductId:row.id,discountKey:src,src,title:row.name_en||row.name_tr||"Product",regularPrice:base,price:discount?Number(conf.sale):base,originalPrice:discount?base:null,discountActive:discount,saleEndsAt:discount?(conf.saleEndsAt||null):null,freeShipping:conf.shippingMode==="free"});
 }render()}catch(e){console.warn("New collection availability could not be loaded.",e);render()}}
 function expirePreviewOffers(){
  if(!saleClock)return;let changed=false;const now=Date.now();
  for(const item of active.values())if(saleClock.expireItem(item,now))changed=true;
  const cart=readCart();let cartChanged=false;
  for(const item of cart)if(saleClock.expireItem(item,now))cartChanged=true;
  if(cartChanged){try{localStorage.setItem(CART,JSON.stringify(cart))}catch(e){}}
  if(changed)render();else if(cartChanged)updateCart();
 }
 setInterval(expirePreviewOffers,1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)expirePreviewOffers()});
 render();new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});window.addEventListener("storage",e=>{if(e.key===CART)updateCart()});load();
})();