/* Shared, server-priced framed-art cart and catalogue adapter. */
(()=>{"use strict";
 const CART="tog-new-cart-v1",PREFIX="Framed Wall Art / ",ROOT="https://www.sadrazamhediyelik.com/image/cache/catalog/products/",BASE="https://ymwxaeyhbszurvducnnr.supabase.co/rest/v1/",KEY="sb_publishable_q0i7V81Llj7dJPG5cUOH1Q_lyYTJrNa";
 const weights={"stone-20x20":1,"stone-20x25":1,"stone-25x25":1,"stone-20x30":1,"stone-20x46":1.2,"wood-anadolu":1,"wood-levante":1,"wood-tezhip":1};
 const frameId=id=>"fcab0000-0000-4000-8000-"+String(id).padStart(12,"0"),isFrameId=id=>typeof id==="string"&&/^fcab0000-0000-4000-8000-\d{12}$/.test(id);
 const read=()=>{try{let x=JSON.parse(localStorage.getItem(CART)||"[]");return Array.isArray(x)?x:[]}catch{return[]}};
 function write(cart){localStorage.setItem(CART,JSON.stringify(cart));window.dispatchEvent(new Event("tog:frames-cart-change"))}
 function count(){return read().reduce((sum,x)=>sum+Math.max(0,Number(x.qty)||0),0)}
 function refreshLinks(){document.querySelectorAll("[data-frame-cart-count]").forEach(x=>x.textContent=String(count()));}
 async function req(table,params){const url=new URL(BASE+table);Object.entries(params).forEach(([k,v])=>url.searchParams.set(k,v));const r=await fetch(url,{cache:"no-store",headers:{apikey:KEY,Authorization:"Bearer "+KEY}});if(!r.ok)throw Error("Catalogue unavailable");return r.json()}
 async function settings(){const a=await req("store_settings",{key:"eq.product_discounts_admin",select:"value"});if(!a?.[0]?.value)throw Error("Price settings unavailable");return a[0].value}
 const cols="id,name_en,name_tr,category,price_usd,images";
 function offer(row,discounts,now=Date.now()){
   const src=row?.images?.[0], group=String(row?.category||"").slice(PREFIX.length),base=Number(row?.price_usd);if(!row||!isFrameId(row.id)||!String(row.category).startsWith(PREFIX)||!weights[group]||typeof src!=="string"||!src.startsWith(ROOT)||!Number.isFinite(base)||base<=0)return null;
   const p=discounts?.[src],sale=Number(p?.sale),old=Number(p?.old),end=p?.saleEndsAt,hasDeadline=typeof end==="string"&&end!==""&&Number.isFinite(Date.parse(end)),live=end===undefined||end===null||end===""||(hasDeadline&&now<Date.parse(end)),configured=!!(p?.on&&Number.isFinite(old)&&old>0&&Number.isFinite(sale)&&sale>=0&&sale<old),active=configured&&live,regularPrice=configured&&hasDeadline?old:base;
   return {id:"framed-wall-art",dbProductId:row.id,discountKey:src,title:row.name_en||row.name_tr,src,frameGroup:group,price:active?sale:regularPrice,regularPrice,discountActive:active,originalPrice:active?old:null,saleEndsAt:active&&hasDeadline?end:null,freeShipping:p?.shippingMode==="free"};
 }
 async function list(group){if(!weights[group])throw Error("Invalid group");const [rows,discounts]=await Promise.all([req("store_products",{select:cols,is_active:"eq.true",category:"eq."+PREFIX+group,order:"sort_order.asc",limit:"1000"}),settings()]);return {rows:new Map(rows.map(x=>[x.id,x])),discounts}}
 async function refreshCart(discounts){let cart=read(),ids=[...new Set(cart.filter(x=>isFrameId(x.dbProductId)).map(x=>x.dbProductId))];if(!ids.length)return;
   try{const rows=await req("store_products",{select:cols,is_active:"eq.true",category:"like."+PREFIX+"%",id:"in.("+ids.join(",")+")",limit:"1000"}),map=new Map(rows.map(x=>[x.id,x]));let next=read(),changed=false;for(const x of next){if(!isFrameId(x.dbProductId))continue;const p=offer(map.get(x.dbProductId),discounts);if(p&&p.src===x.src){Object.assign(x,p);changed=true}else if(ids.includes(x.dbProductId)){x.price=null;x.discountActive=false;x.originalPrice=null;x.saleEndsAt=null;changed=true}}if(changed)write(next)}
   catch(e){console.warn("Frame cart prices could not be refreshed",e)}
 }
 function add(row,discounts){const p=offer(row,discounts);if(!p)return false;try{let cart=read(),found=cart.find(x=>x.dbProductId===p.dbProductId);if(found){if(Number(found.qty)>=99)return false;Object.assign(found,p,{qty:Math.min(99,Number(found.qty)+1)})}else{if(cart.length>=60)return false;cart.push({...p,qty:1})}write(cart);refreshLinks();return true}catch{return false}}
 window.TogFramesCommerce={weights,frameId,isFrameId,offer,list,refreshCart,add,count,refreshLinks};
 window.addEventListener("tog:frames-cart-change",refreshLinks);window.addEventListener("storage",refreshLinks);if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",refreshLinks);else refreshLinks();
})();