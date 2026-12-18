// Force the storefront to open at the top, including restored browser sessions.
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
(() => {
  const goTop = () => {
    if (window.location.hash) return;
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };
  window.addEventListener("pageshow", () => {
    goTop();
    requestAnimationFrame(() => requestAnimationFrame(goTop));
    setTimeout(goTop, 120);
    setTimeout(goTop, 500);
  });
  window.addEventListener("load", () => {
    goTop();
    setTimeout(goTop, 150);
    setTimeout(goTop, 600);
  });
})();let PRODUCTS=[{"id":"mosaic-lamps","title":"Multicolor Mosaic Table Lamp","src":"/images/general/1795778171695.webp","price":26.75},{"id":"mosaic-lamps","title":"Pink Mosaic Table Lamp","src":"/images/general/1795778179360.webp","price":26.75},{"id":"mosaic-lamps","title":"Blue Mosaic Table Lamp","src":"/images/general/1795778185539.webp","price":26.75},{"id":"mosaic-lamps","title":"Handmade Turkish Mosaic Lamp","src":"/images/handbags/Gemini_Generated_Image_5xz76s5xz76s5xz7.webp","price":185},{"id":"mosaic-lamps","title":"Handmade Turkish Mosaic Lamp","src":"/images/handbags/Gemini_Generated_Image_dws0evdws0evdws0.webp","price":26.75},{"id":"mosaic-lamps","title":"Handmade Turkish Mosaic Lamp","src":"/images/handbags/Gemini_Generated_Image_m6859m6859m6859m.webp","price":26.75},{"id":"mosaic-lamps","title":"Handmade Turkish Mosaic Lamp","src":"/images/handbags/Gemini_Generated_Image_qcyhfoqcyhfoqcyh.webp","price":26.75},{"id":"mosaic-lamps","title":"Turk Oriental Gifts – Handmade Three-Globe Mosaic Floor Lamp — Design 1","src":"/images/general/1796237089616.webp","price":180},{"id":"mosaic-lamps","title":"Turk Oriental Gifts – Handmade Three-Globe Mosaic Floor Lamp — Design 2","src":"/images/general/1796237096554.webp","price":180},{"id":"mosaic-lamps","title":"Turk Oriental Gifts – Handmade Three-Globe Mosaic Floor Lamp — Design 3","src":"/images/general/1796237102371.webp","price":180},{"id":"mosaic-lamps","title":"Turk Oriental Gifts – Handmade Three-Globe Mosaic Floor Lamp — Design 4","src":"/images/general/1796237107988.webp","price":180},{"id":"mosaic-lamps","title":"Turk Oriental Gifts – Handmade Three-Globe Mosaic Floor Lamp — Design 5","src":"/images/general/1796237226545.webp","price":180},{"id":"mosaic-lamps","title":"Turk Oriental Gifts – Handmade Five-Globe Mosaic Glass Floor Lamp","src":"/images/general/IMG-20261202-WA0029(1).webp","price":300},{"id":"mosaic-lamps","title":"Handmade Mosaic One-Globe Ceiling Lamp","src":"/images/general/1796063378521.webp","price":null},{"id":"mosaic-lamps","title":"Handmade Mosaic Three-Globe Ceiling Lamp","src":"/images/general/1796212477122.webp","price":180},{"id":"mosaic-lamps","title":"Handmade Mosaic Five-Globe Ceiling Lamp","src":"/images/general/1796062832761.webp","price":300},{"id":"mosaic-lamps","title":"Multicolour Mosaic Seven-Globe Chandelier","src":"/images/general/1796066694551.webp","price":400},{"id":"mosaic-lamps","title":"White Mosaic Seven-Globe Chandelier","src":"/images/general/1796066701661.webp","price":400},{"id":"mosaic-lamps","title":"Warm Mosaic Seven-Globe Chandelier","src":"/images/general/1796066724004.webp","price":400},{"id":"mosaic-lamps","title":"Green Mosaic Seven-Globe Chandelier","src":"/images/general/1796066730731.webp","price":400},{"id":"mosaic-lamps","title":"Turquoise Mosaic Seven-Globe Chandelier","src":"/images/general/1796066744619.webp","price":400},{"id":"mosaic-lamps","title":"Colourful Mosaic Seven-Globe Chandelier","src":"/images/general/1796066751804.webp","price":400},{"id":"turkish-gifts","title":"Istanbul Mug – Design 1","src":"/images/general/1796581364698.webp","price":25},{"id":"turkish-gifts","title":"Istanbul Mug – Design 2","src":"/images/general/1796581951665.webp","price":25},{"id":"turkish-gifts","title":"Istanbul Mug – Design 3","src":"/images/general/1796581966274.webp","price":25},{"id":"turkish-gifts","title":"Istanbul Mug – Design 4","src":"/images/general/1796581980839.webp","price":25},{"id":"turkish-gifts","title":"Istanbul Mug – Design 5","src":"/images/general/1796581995167.webp","price":25},{"id":"turkish-gifts","title":"Istanbul Mug – Design 6","src":"/images/general/1796582013283.webp","price":25},{"id":"turkish-gifts","title":"Istanbul Mug – Design 7","src":"/images/general/1796582027649.webp","price":25},{"id":"turkish-gifts","title":"Istanbul Mug – Design 8","src":"/images/general/1796582042371.webp","price":25},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Mug – Design 1","src":"/images/general/1796584316055.webp","price":20},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Mug – Design 2","src":"/images/general/1796584329501.webp","price":20},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Mug – Design 3","src":"/images/general/1796584344167.webp","price":20},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Mug – Design 4","src":"/images/general/1796584358772.webp","price":20},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Mug – Design 5","src":"/images/general/1796584372915.webp","price":20},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Mug – Design 6","src":"/images/general/1796584392659.webp","price":20},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Mug – Design 7","src":"/images/general/1796584406661.webp","price":20},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Mug – Design 8","src":"/images/general/1796584420330.webp","price":20},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Mug – Design 9","src":"/images/general/1796584435437.webp","price":20},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Mug – Blue Geometric","src":"/images/general/IMG_20261206_213920.webp","price":20},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Mug – Blue Floral","src":"/images/general/IMG_20261206_213930.webp","price":20},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Mug – Tulip Floral","src":"/images/general/IMG_20261206_213939.webp","price":20},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Mug – Ottoman Floral","src":"/images/general/IMG_20261206_213947.webp","price":20},{"id":"handmade-ceramic","title":"Handmade Ceramic Plate – Design 4","src":"/images/general/1796572584736.webp","price":50},{"id":"handmade-ceramic","title":"Handmade Ceramic Plate – Design 5","src":"/images/general/1796572590775.webp","price":50},{"id":"handmade-ceramic","title":"Handmade Ceramic Plate – Design 6","src":"/images/general/1796572595849.webp","price":50},{"id":"handmade-ceramic","title":"Handmade Ceramic Plate – Design 7","src":"/images/general/1796572602289.webp","price":50},{"id":"decorative-gifts","title":"Turkish Tea Glass 3D Wall Clock","src":"/images/general/1795991391713.webp","price":35},{"id":"decorative-gifts","title":"Coffee World 3D Wall Clock","src":"/images/general/1795991400660.webp","price":35},{"id":"decorative-gifts","title":"Galata Tower Decorative Wall Clock","src":"/images/general/1795991408118.webp","price":35},{"id":"decorative-gifts","title":"Colorful Coffee Cups 3D Wall Clock","src":"/images/general/1795991414753.webp","price":35},{"id":"decorative-gifts","title":"Colorful Owl Decorative Wall Clock","src":"/images/general/1795991423101.webp","price":35},{"id":"decorative-gifts","title":"Violin-Themed Decorative Wall Clock","src":"/images/general/1795991429321.webp","price":35},{"id":"decorative-gifts","title":"Turkish Decorative Gift – Design 1","src":"/images/general/Gemini_Generated_Image_1ldvk31ldvk31ldv.webp","price":50},{"id":"decorative-gifts","title":"Turkish Decorative Gift – Design 2","src":"/images/general/Gemini_Generated_Image_1ldvk31ldvk31ldv%20(1).webp","price":50},{"id":"decorative-gifts","title":"Turkish Decorative Gift – Design 3","src":"/images/general/Gemini_Generated_Image_1ldvk31ldvk31ldv%20(2).webp","price":50},{"id":"decorative-gifts","title":"Turkish Decorative Gift – Design 4","src":"/images/general/Gemini_Generated_Image_1ldvk31ldvk31ldv%20(3).webp","price":50},{"id":"turkish-delights","title":"Turkish Delight Selection 1","src":"/images/general/277.webp","price":25},{"id":"turkish-delights","title":"Turkish Delight Selection 2","src":"/images/general/284%20(1).webp","price":25},{"id":"turkish-delights","title":"Turkish Delight Selection 3","src":"/images/general/287.webp","price":25},{"id":"turkish-delights","title":"Turkish Delight Selection 4","src":"/images/general/291.webp","price":25},{"id":"turkish-delights","title":"Turkish Delight Selection 5","src":"/images/general/306.webp","price":25},{"id":"turkish-delights","title":"Turkish Delight Selection 6","src":"/images/general/641.webp","price":25},{"id":"turkish-delights","title":"Turkish Delight Selection 7","src":"/images/general/719.webp","price":25},{"id":"turkish-delights","title":"Turkish Delight Selection 8","src":"/images/general/779.webp","price":25},{"id":"turkish-delights","title":"Turkish Delight Selection 9","src":"/images/general/780.webp","price":25},{"id":"turkish-delights","title":"Turkish Delight Selection 10","src":"/images/general/792.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 01","src":"/images/textile/1797086852113.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 02","src":"/images/textile/1797086989365.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 03","src":"/images/textile/1797088303900.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 04","src":"/images/textile/1797088380475.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 05","src":"/images/textile/1797088455650.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 06","src":"/images/textile/1797088529811.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 07","src":"/images/textile/1797088580636.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 08","src":"/images/textile/1797089591770.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 09","src":"/images/textile/1797089666511.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 10","src":"/images/textile/1797089695576.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 11","src":"/images/textile/1797089756259.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 12","src":"/images/textile/1797089792792.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 13","src":"/images/textile/1797089833310.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 14","src":"/images/textile/1797089888951.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 15","src":"/images/textile/1797089935288.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 16","src":"/images/textile/1797090003301.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 17","src":"/images/textile/1797090059340.webp","price":25},{"id":"textile","title":"Gobelin Cushion – Design 18","src":"/images/textile/1797090152591.webp","price":25},{"id":"tea-coffee","title":"Turkish Porcelain Coffee Cup – Design 1","src":"/images/tea-coffee/1797018394580.webp","price":50},{"id":"tea-coffee","title":"Turkish Porcelain Coffee Cup – Design 2","src":"/images/tea-coffee/1797018444189.webp","price":50},{"id":"tea-coffee","title":"Turkish Coffee Pack","src":"/images/tea-coffee/1797018490463.webp","price":50},{"id":"tea-coffee","title":"Turkish Coffee Pot (Cezve)","src":"/images/tea-coffee/1797018535057.webp","price":50},{"id":"tea-coffee","title":"Handmade Copper Turkish Coffee Pot","src":"/images/tea-coffee/IMG_20261122_202852.webp","price":29.95},{"id":"tea-coffee","title":"Swarovski Turkish Coffee Cup","src":"/images/tea-coffee/IMG_20261122_202915.webp","price":25},{"id":"tea-coffee","title":"Handmade Turkish Coffee Set","src":"/images/tea-coffee/IMG_20261122_202942.webp","price":117},{"id":"tea-coffee","title":"Turkish Tea Glass Set – 6 Glasses + 6 Matching Saucers","src":"/images/handbags/1795378025562.webp","price":29.95},{"id":"tea-coffee","title":"Turkish Tea Glass Set – 6 Glasses + 6 Matching Saucers","src":"/images/handbags/1795378068155.webp","price":29.95},{"id":"tea-coffee","title":"Turkish Glass Tea Set – Design 1","src":"/images/general/IMG_20261122_230156.webp","price":29.95},{"id":"tea-coffee","title":"Turkish Glass Tea Set – Design 2","src":"/images/general/IMG_20261122_230224.webp","price":29.95},{"id":"tea-coffee","title":"Turkish Glass Tea Set – Design 3","src":"/images/general/IMG_20261122_230300.webp","price":29.95},{"id":"tea-coffee","title":"Turkish Tea & Coffee Cup Set – Design 1","src":"/images/general/1797621793554.webp","price":60},{"id":"tea-coffee","title":"Turkish Tea & Coffee Cup Set – Design 2","src":"/images/general/1797621832536.webp","price":60},{"id":"tea-coffee","title":"Turkish Tea & Coffee Cup Set – Design 3","src":"/images/general/1797621874417.webp","price":60},{"id":"tea-coffee","title":"Turkish Tea & Coffee Cup Set – Design 4","src":"/images/general/1797621916203.webp","price":60},{"id":"tea-coffee","title":"Turkish Ceramic Coffee Cup & Serving Tray Set – Design 1","src":"/Product-Images/Coffee-Cup/1797621617613.jpg","price":50,"details":"A blue-and-white floral ceramic coffee cup paired with a matching rectangular serving tray. The clear water glass shown is for styling; please confirm included accessories before ordering."},{"id":"tea-coffee","title":"Turkish Ceramic Coffee Cup & Serving Tray Set – Design 2","src":"/Product-Images/Coffee-Cup/1797621667729.jpg","price":50,"details":"A traditional-style ceramic coffee cup with blue floral motifs and a matching rectangular serving tray. The clear water glass shown is for styling; please confirm included accessories before ordering."},{"id":"tea-coffee","title":"Turkish Ceramic Coffee Cup & Serving Tray Set – Design 3","src":"/Product-Images/Coffee-Cup/1797621730628.jpg","price":50,"details":"A navy-and-blue floral ceramic coffee cup with a coordinated rectangular serving tray, presented in a Turkish coffee setting. The clear water glass and other scene props are not confirmed as included."},{"id":"handbags","title":"Orange Top-Handle Bag","src":"/images/handbags/1795362545302.webp","price":100},{"id":"handbags","title":"Dark Brown Shoulder Bag","src":"/images/handbags/1795362550042.webp","price":100},{"id":"handbags","title":"Pink Top-Handle Bag","src":"/images/handbags/1795362554765.webp","price":100},{"id":"handbags","title":"Cognac Textured Handbag","src":"/images/handbags/1795362559538.webp","price":100},{"id":"handmade-ceramic","title":"Handmade Turkish Ceramic Plate – Design 1","src":"/images/general/1796400456347.webp","price":100},{"id":"handmade-ceramic","title":"Handmade Turkish Ceramic Plate – Design 2","src":"/images/general/1796400462552.webp","price":100},{"id":"handmade-ceramic","title":"Handmade Turkish Ceramic Plate – Design 3","src":"/images/general/1796400472375.webp","price":100},{"id":"handmade-ceramic","title":"Handmade Ceramic Plate – Floral Elegance","src":"/images/general/1796572762141.webp","price":100},{"id":"handmade-ceramic","title":"Handmade Ceramic Plate – Turquoise Garden","src":"/images/general/1796572756471.webp","price":100},{"id":"handmade-ceramic","title":"Handmade Ceramic Plate – Garden Medallion","src":"/images/general/1796572749678.webp","price":100},{"id":"handmade-ceramic","title":"Handmade Ceramic Plate – Ottoman Floral Star","src":"/images/general/1796572742512.webp","price":100},{"id":"handmade-ceramic","title":"Handmade Ceramic Plate – Design 7","src":"/images/general/1797018628734.webp","price":50},{"id":"handmade-ceramic","title":"Handmade Ceramic Plate – Design 8","src":"/images/general/1797018698620.webp","price":50},{"id":"handmade-ceramic","title":"Handmade Ceramic Plate – Design 9","src":"/images/general/1797018739456.webp","price":50},{"id":"handmade-ceramic","title":"Handmade Ceramic Bowl – Design 1","src":"/images/general/1796500147621.webp","price":10},{"id":"handmade-ceramic","title":"Handmade Ceramic Bowl – Design 2","src":"/images/general/1796500155137.webp","price":10},{"id":"handmade-ceramic","title":"Handmade Ceramic Bowl – Design 3","src":"/images/general/1796500162782.webp","price":10},{"id":"handmade-ceramic","title":"Handmade Ceramic Bowl – Design 4","src":"/images/general/1796500171494.webp","price":10},{"id":"handmade-ceramic","title":"Handmade Ceramic – Design 10","src":"/images/general/1796502863705.webp","price":25},{"id":"handmade-ceramic","title":"Handmade Ceramic – Design 11","src":"/images/general/1796502948991.webp","price":25},{"id":"handmade-ceramic","title":"Handmade Ceramic – Design 12","src":"/images/general/1796503025347.webp","price":25},{"id":"handmade-ceramic","title":"Handmade Ceramic – Design 13","src":"/images/general/1796580837298.webp","price":25},{"id":"handmade-ceramic","title":"Handmade Ceramic – Design 14","src":"/images/general/1796580855293.webp","price":25},{"id":"handmade-ceramic","title":"Handmade Ceramic – Design 15","src":"/images/general/1796580869634.webp","price":25},{"id":"stone-art","title":"Handcrafted Stone Art – Piece 1","src":"/images/general/1795721035711.webp","price":50},{"id":"stone-art","title":"Handcrafted Stone Art – Piece 2","src":"/images/general/1795721093311.webp","price":50},{"id":"stone-art","title":"Handcrafted Stone Art – Piece 3","src":"/images/general/1795721233936.webp","price":50},{"id":"stone-art","title":"Handcrafted Stone Art – Piece 4","src":"/images/general/1795721279888.webp","price":50},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Cup – Design 1","src":"/images/general/1797622019601.webp","price":20},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Cup – Design 2","src":"/images/general/1797622058714.webp","price":20},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Cup – Design 3","src":"/images/general/1797622097563.webp","price":20},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Cup – Design 4","src":"/images/general/1797622146821.webp","price":20},{"id":"turkish-gifts","title":"Turkish Coffee & Espresso Mini Cup – Design 5","src":"/images/general/1797622187569.webp","price":20}];
const LABELS={"mosaic-lamps":"Mosaic Lamps","turkish-gifts":"Turkish Mugs & Cups","decorative-gifts":"Decorative Gifts & Clocks","turkish-delights":"Turkish Delight","textile":"Textile & Gobelin Cushions","tea-coffee":"Tea & Coffee","handbags":"Handbags","handmade-ceramic":"Handmade Ceramics","stone-art":"Stone Art & Paintings"};
const CATEGORY_DESCRIPTIONS={"mosaic-lamps":"Explore handmade Turkish mosaic lamps and decorative lighting inspired by Istanbul’s traditional artistry.","turkish-gifts":"Discover Turkish souvenir mugs and espresso cups inspired by Istanbul and Turkish culture.","decorative-gifts":"Shop decorative Turkish clocks and distinctive Turkish-inspired gifts for your home.","turkish-delights":"Discover traditional Turkish delight (lokum), a classic sweet treat for sharing and gifting.","textile":"Shop Gobelin cushions with woven raised designs, removable zippered backs and 45 × 45 cm sizing.","tea-coffee":"Explore Turkish coffee sets, porcelain cups, cezve coffee pots and traditional tea glass sets.","handbags":"Discover selected Turkish-style handbags for everyday use and gifting.","handmade-ceramic":"Explore handmade Turkish ceramic plates and bowls, with each design shown separately.","stone-art":"Discover handcrafted stone art and decorative pieces inspired by Turkish artistry."};
const DETAILS={"mosaic-lamps":"Handcrafted Turkish mosaic lighting. Please contact us to confirm dimensions, electrical details and the selected design.","turkish-gifts":"A distinctive Turkish-inspired gift, carefully selected for your home or for someone special.","decorative-gifts":"Decorative Turkish-inspired clocks and gift pieces. Each design is sold separately.","turkish-delights":"Traditional Turkish delight selection, ideal for sharing or gifting.","textile":"Gobelin fabric, 45 × 45 cm. Zippered removable back. Raised / embossed woven design — not printed.","tea-coffee":"Traditional Turkish tea and coffee pieces. Ask us for additional specifications.","handbags":"Turkish-style handbags. Contact us for dimensions and material details.","handmade-ceramic":"Handmade ceramic plates and bowls. Each product image represents a separate design.","stone-art":"Unique handcrafted artwork on natural stone, inspired by Turkish artistry."};
const PHONE="905344921008", CURRENCY="USD", CART_KEY="tog-new-cart-v1";
const SUPABASE_URL="https://ymwxaeyhbszurvducnnr.supabase.co";
const SUPABASE_KEY="sb_publishable_q0i7V81Llj7dJPG5cUOH1Q_lyYTJrNa";
async function loadStoreManagedData(){
 try{
  const {createClient}=await import("https://esm.sh/@supabase/supabase-js@2.89.0");
  const sb=createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const [{data:rows,error:productsError},{data:discountRow,error:discountError}]=await Promise.all([
   sb.from("store_products").select("*").eq("is_active",true).order("sort_order",{ascending:true}).order("created_at",{ascending:true}),
   sb.from("store_settings").select("value").eq("key","product_discounts_admin").maybeSingle()
  ]);
  if(productsError)throw productsError;if(discountError)throw discountError;
  const existing=new Set(PRODUCTS.map(p=>p.src).filter(Boolean));
  for(const row of (rows||[])){
   const src=Array.isArray(row.images)&&row.images.length?row.images[0]:"";
   if(src&&existing.has(src))continue;
   const raw=String(row.category||"Other").trim();
   const id=raw.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"other";
   if(!LABELS[id]){LABELS[id]=raw;CATEGORY_DESCRIPTIONS[id]="Explore products in "+raw+".";DETAILS[id]="Please contact us for product details.";}
   PRODUCTS.push({id,title:row.name_en||row.name_tr||"Turkish product",src,price:Number(row.price_usd),dbProductId:row.id,discountKey:src||("db:"+row.id)});
   if(src)existing.add(src);
  }
  const discounts=discountRow?.value&&typeof discountRow.value==="object"?discountRow.value:{};
  PRODUCTS=PRODUCTS.map(p=>{
   const s=discounts[p.discountKey||p.src];
   if(s&&s.on&&Number(s.old)>0&&Number(s.sale)>=0&&Number(s.sale)<Number(s.old))
    return {...p,price:Number(s.sale),originalPrice:Number(s.old),discountActive:true};
   return {...p,discountActive:false,originalPrice:null};
  });
  refreshCartPrices();
 }catch(error){console.warn("Store managed products/discounts could not be loaded; showing the existing catalogue.",error);}
}
function refreshCartPrices(){
 try{
  const cart=JSON.parse(localStorage.getItem(CART_KEY)||"[]");if(!Array.isArray(cart)||!cart.length)return;
  const bySrc=new Map(PRODUCTS.filter(p=>p.src).map(p=>[p.src,p]));let changed=false;
  for(const item of cart){const p=bySrc.get(item.src);if(!p)continue;item.price=p.price;item.title=p.title;item.originalPrice=p.originalPrice;item.discountActive=p.discountActive;changed=true;}
  if(changed)localStorage.setItem(CART_KEY,JSON.stringify(cart));
 }catch(e){}
}
window.TOG_STORE_READY=loadStoreManagedData();
const money=n=>new Intl.NumberFormat("en-US",{style:"currency",currency:CURRENCY}).format(n);
const priceMarkup=p=>p.discountActive?'<span style="text-decoration:line-through;color:#81776b;margin-right:7px">'+money(p.originalPrice)+'</span><strong style="color:#a12d27">'+money(p.price)+'</strong>':(p.price===null?'Ask for price':money(p.price));
const readCart=()=>{try{return JSON.parse(localStorage.getItem(CART_KEY)||"[]")}catch(e){return[]}};
const writeCart=a=>{localStorage.setItem(CART_KEY,JSON.stringify(a));updateCartBadge()};
const updateCartBadge=()=>{const n=readCart().reduce((s,x)=>s+x.qty,0);document.querySelectorAll("[data-cart-count]").forEach(e=>e.textContent=n)};
function addToCart(id){const p=PRODUCTS.find(x=>x.id===id);if(!p)return;const c=readCart(),found=c.find(x=>x.id===id);if(found)found.qty++;else c.push({...p,qty:1});writeCart(c);openCart()}
function openCart(){const d=document.querySelector("#cart-drawer");if(d){d.classList.add("open");d.setAttribute("aria-hidden","false");renderCart()}}
function closeCart(){const d=document.querySelector("#cart-drawer");if(d){d.classList.remove("open");d.setAttribute("aria-hidden","true")}}
function renderCart(){const d=document.querySelector("#cart-drawer");if(!d)return;const c=readCart();d.innerHTML='<div class="drawer-head"><h2>Your Basket</h2><button class="icon-btn" data-close>×</button></div>'+(c.length?c.map((x,i)=>'<div class="cart-line"><div><b>'+esc(x.title)+'</b><small>'+(x.discountActive?'<span style="text-decoration:line-through;color:#81776b">'+money(x.originalPrice)+'</span> <strong style="color:#a12d27">'+money(x.price)+'</strong>':(x.price===null?'Price on request':money(x.price)))+'</small></div><div class="qty"><button data-q="-1" data-i="'+i+'">−</button><b>'+x.qty+'</b><button data-q="1" data-i="'+i+'">+</button><button class="remove" data-remove="'+i+'">×</button></div></div>').join("")+'<div class="cart-total"><span>Subtotal</span><b>'+(c.some(x=>x.price===null)?'Price to be confirmed':money(c.reduce((s,x)=>s+(x.price||0)*x.qty,0)))+'</b></div><p class="muted">Shipping is confirmed after destination and parcel details.</p><a class="btn primary full" href="new-checkout.html">Continue to checkout</a><button class="btn outline full" data-wa>Order by WhatsApp</button><button class="text-btn" data-clear>Clear basket</button>':'<p class="empty">Your basket is empty.</p>');}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function waOrder(){const c=readCart();if(!c.length)return;const lines=c.map((x,i)=>(i+1)+". "+x.title+" | Qty: "+x.qty+" | "+(x.price===null?"Price to confirm":money(x.price*x.qty)));const msg="Hello Turk Oriental Gifts, I would like to order:\n\n"+lines.join("\n")+"\n\nPlease confirm shipping and payment details.";window.open("https://wa.me/"+PHONE+"?text="+encodeURIComponent(msg),"_blank","noopener")}
function renderProducts(){const root=document.querySelector("#product-groups");if(!root)return;root.innerHTML=Object.keys(LABELS).map(id=>{const ps=PRODUCTS.filter(p=>p.id===id);if(!ps.length)return"";return '<section class="product-section" id="'+id+'"><div class="section-heading"><span class="eyebrow">COLLECTION</span><h2>'+LABELS[id]+'</h2><p>'+CATEGORY_DESCRIPTIONS[id]+'</p></div><div class="product-grid">'+ps.map((p)=>'<article class="product-card"><div class="product-image">'+(p.src?'<img loading="lazy" src="'+esc(p.src)+'" alt="'+esc(p.title)+'">':'<div class="product-image-placeholder">Image coming soon</div>')+'</div><div class="product-info"><h3>'+esc(p.title)+'</h3><button class="text-btn details-toggle" data-details="'+PRODUCTS.indexOf(p)+'">View Details</button><p class="product-description" hidden>'+esc(p.details||DETAILS[p.id]||'Please contact us for product details.')+'</p><div class="product-price">'+priceMarkup(p)+'</div>'+(p.price===null&&p.id!=="mosaic-lamps"?'<button class="btn outline full" data-wa-product="'+PRODUCTS.indexOf(p)+'">Ask for price on WhatsApp</button>':'<button class="btn primary full" data-add="'+esc(p.id+":"+PRODUCTS.indexOf(p))+'">Add to Basket</button>')+'<button class="text-btn" data-wa-product="'+PRODUCTS.indexOf(p)+'">Ask on WhatsApp</button></div></article>').join("")+'</div></section>'}).join("");}
document.addEventListener("click",e=>{const detail=e.target.closest("[data-details]");if(detail){const p=detail.nextElementSibling;if(p){p.hidden=!p.hidden;detail.textContent=p.hidden?"View Details":"Hide Details"}return}const add=e.target.closest("[data-add]");if(add){const ix=Number(add.dataset.add.split(":")[1]);const p=PRODUCTS[ix];if(p){const c=readCart(),f=c.find(x=>x.id===ix);if(f)f.qty++;else c.push({...p,id:ix,qty:1});writeCart(c);openCart()}return}const q=e.target.closest("[data-q]");if(q){const c=readCart(),i=Number(q.dataset.i);if(c[i]){c[i].qty=Math.max(1,c[i].qty+Number(q.dataset.q));writeCart(c);renderCart()}return}const rm=e.target.closest("[data-remove]");if(rm){const c=readCart();c.splice(Number(rm.dataset.remove),1);writeCart(c);renderCart();return}if(e.target.closest("[data-close]")){closeCart();return}if(e.target.closest("[data-cart-open]")){openCart();return}if(e.target.closest("[data-wa]")){waOrder();return}if(e.target.closest("[data-clear]")){writeCart([]);renderCart();return}const wp=e.target.closest("[data-wa-product]");if(wp){const p=PRODUCTS[Number(wp.dataset.waProduct)];window.open("https://wa.me/"+PHONE+"?text="+encodeURIComponent("Hello Turk Oriental Gifts, please tell me more about "+p.title+"."),"_blank","noopener")}});
document.addEventListener("DOMContentLoaded",async()=>{try{await window.TOG_STORE_READY}catch(e){}renderProducts();updateCartBadge();if(document.querySelector("#cart-drawer"))renderCart();});

// Live product search
 document.addEventListener("input",e=>{if(e.target && e.target.id==="store-search-input"){const q=e.target.value.trim().toLocaleLowerCase();document.querySelectorAll(".product-card").forEach(card=>{card.hidden=!!q&&!card.textContent.toLocaleLowerCase().includes(q)});document.querySelectorAll(".product-section").forEach(section=>{section.hidden=!!q&&!section.querySelector(".product-card:not([hidden])")});}});
 document.addEventListener("click",e=>{if(e.target.closest("#search-toggle")){const bar=document.getElementById("store-search");bar.hidden=!bar.hidden;if(!bar.hidden)document.getElementById("store-search-input").focus();}if(e.target.closest("#search-close")){document.getElementById("store-search").hidden=true;document.getElementById("store-search-input").value="";document.querySelectorAll(".product-card,.product-section").forEach(x=>x.hidden=false);}if(e.target.closest("#currency-open")){const t=document.getElementById("mta-fx-toggle");if(t)t.click();}});

/* Site-wide image zoom lightbox */
(function(){
 if(document.getElementById("tog-image-zoom")) return;
 const style=document.createElement("style");
 style.textContent='.tog-zoomable{cursor:zoom-in}#tog-image-zoom{position:fixed;inset:0;z-index:99999;background:rgba(12,18,22,.94);display:none;align-items:center;justify-content:center;padding:22px;cursor:zoom-out}#tog-image-zoom.open{display:flex}#tog-image-zoom img{max-width:min(96vw,1500px);max-height:92dvh;width:auto;height:auto;object-fit:contain;background:#fff;border:1px solid #c6a66b;box-shadow:0 18px 60px #0008;cursor:default}#tog-image-zoom button{position:absolute;border:1px solid #d9c28f;background:#fffdf8;color:#173348;width:42px;height:42px;border-radius:50%;font:28px Arial;cursor:pointer;display:grid;place-items:center}#tog-image-zoom .tog-zoom-close{top:16px;right:16px}#tog-image-zoom .tog-zoom-prev{left:16px;top:50%;transform:translateY(-50%)}#tog-image-zoom .tog-zoom-next{right:16px;top:50%;transform:translateY(-50%)}@media(max-width:600px){#tog-image-zoom{padding:12px}#tog-image-zoom img{max-width:96vw;max-height:86dvh}#tog-image-zoom .tog-zoom-prev{left:8px}#tog-image-zoom .tog-zoom-next{right:8px}}';
 document.head.appendChild(style);
 const overlay=document.createElement("div");
 overlay.id="tog-image-zoom";overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-label","Enlarged image");
 overlay.innerHTML='<button type="button" class="tog-zoom-close" aria-label="Close">×</button><button type="button" class="tog-zoom-prev" aria-label="Previous image">‹</button><img alt=""><button type="button" class="tog-zoom-next" aria-label="Next image">›</button>';
 document.body.appendChild(overlay);
 const big=overlay.querySelector("img");let images=[],index=0;
 function collect(){return [...document.querySelectorAll("img")].filter(im=>im!==big&&!im.closest("#tog-image-zoom")&&im.getClientRects().length&&(im.currentSrc||im.src));}
 function show(i){images=collect();if(!images.length)return;index=(i+images.length)%images.length;const im=images[index];big.src=im.currentSrc||im.src;big.alt=im.alt||"Product image";overlay.classList.add("open");document.body.style.overflow="hidden";overlay.querySelector(".tog-zoom-prev").style.display=images.length>1?"grid":"none";overlay.querySelector(".tog-zoom-next").style.display=images.length>1?"grid":"none";}
 function close(){overlay.classList.remove("open");document.body.style.overflow="";}
 document.addEventListener("click",e=>{const im=e.target.closest("img");if(im&&im!==big&&!im.closest("#tog-image-zoom")&&!im.closest("a,button")&&im.getClientRects().length){images=collect();const i=images.indexOf(im);if(i>=0){e.preventDefault();show(i);}}});
 overlay.addEventListener("click",e=>{if(e.target===overlay||e.target.closest(".tog-zoom-close"))close();else if(e.target.closest(".tog-zoom-prev"))show(index-1);else if(e.target.closest(".tog-zoom-next"))show(index+1);});
 document.addEventListener("keydown",e=>{if(!overlay.classList.contains("open"))return;if(e.key==="Escape")close();if(e.key==="ArrowLeft")show(index-1);if(e.key==="ArrowRight")show(index+1);});
 const mark=()=>document.querySelectorAll("img").forEach(im=>{if(!im.closest("#tog-image-zoom")&&!im.closest("a,button"))im.classList.add("tog-zoomable");});
 new MutationObserver(mark).observe(document.documentElement,{childList:true,subtree:true});mark();
})();


/* Category focus view: show one collection at a time without changing product data/cards. */
(function(){
  function initCategoryFocus(){
    const root=document.getElementById("product-groups");
    const nav=document.querySelector(".collections");
    if(!root||root.dataset.categoryFocusReady==="1")return;
    root.dataset.categoryFocusReady="1";

    const back=document.createElement("button");
    back.type="button";
    back.className="btn outline category-back";
    back.setAttribute("data-i18n","Back to store");
    back.textContent="Back to store";
    back.hidden=true;
    root.insertBefore(back,root.firstChild);

    const style=document.createElement("style");
    style.textContent=
      ".category-back{display:block;margin:24px auto 0;min-width:180px}" +
      ".category-back[hidden]{display:none!important}" +
      ".product-section[hidden]{display:none!important}" +
      ".collections a[aria-current=page]{background:#173348;color:#fff4dc;border-color:#173348}";
    document.head.appendChild(style);

    let activeCategory=null;
    const sections=()=>Array.from(root.querySelectorAll(".product-section"));
    function apply(){
      const query=(document.getElementById("store-search-input")?.value||"").trim();
      sections().forEach(section=>{
        const matchesCategory=!activeCategory||section.id===activeCategory;
        const hasSearchMatch=!query||!!section.querySelector(".product-card:not([hidden])");
        section.hidden=!(matchesCategory&&hasSearchMatch);
      });
      back.hidden=!activeCategory;
      if(nav)nav.querySelectorAll("a[href^='#']").forEach(link=>{
        const id=decodeURIComponent(link.getAttribute("href").slice(1));
        link.setAttribute("aria-current",id===activeCategory?"page":"false");
      });
    }
    function showCategory(id,scroll){
      if(!sections().some(section=>section.id===id))return;
      activeCategory=id;
      apply();
      if(scroll){
        const target=document.getElementById(id);
        requestAnimationFrame(()=>target?.scrollIntoView({behavior:"smooth",block:"start"}));
      }
    }
    function showAll(scroll){
      activeCategory=null;
      apply();
      if(scroll)requestAnimationFrame(()=>nav?.scrollIntoView({behavior:"smooth",block:"start"}));
    }

    if(nav)nav.addEventListener("click",event=>{
      const link=event.target.closest("a[href^='#']");
      if(!link)return;
      const id=decodeURIComponent(link.getAttribute("href").slice(1));
      if(sections().some(section=>section.id===id))showCategory(id,false);
    });
    back.addEventListener("click",()=>{
      showAll(false);
      if(location.hash!=="#product-groups")history.replaceState(null,"",location.pathname+location.search+"#product-groups");
      requestAnimationFrame(()=>nav?.scrollIntoView({behavior:"smooth",block:"start"}));
    });
    window.addEventListener("hashchange",()=>{
      const id=decodeURIComponent(location.hash.slice(1));
      if(sections().some(section=>section.id===id))showCategory(id,false);
      else if(!id||id==="product-groups")showAll(false);
    });
    document.addEventListener("input",event=>{
      if(event.target?.id==="store-search-input")apply();
    });
    document.addEventListener("click",event=>{
      if(event.target.closest("#search-close")){
        activeCategory=null;
        apply();
      }
    });
    const id=decodeURIComponent(location.hash.slice(1));
    if(sections().some(section=>section.id===id))showCategory(id,false);
    else apply();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initCategoryFocus);
  else initCategoryFocus();
  window.addEventListener("load",initCategoryFocus);
})();

/* Keep the collection return control after renderProducts replaces #product-groups. */
(function(){
  function installCollectionBack(){
    const root=document.getElementById("product-groups");
    if(!root)return;
    let button=root.querySelector(".category-back-live");
    if(!button){
      button=document.createElement("button");
      button.type="button";
      button.className="btn outline category-back category-back-live";
      button.textContent="Back to Collections";
      button.style.cssText="display:block;margin:24px auto;min-width:190px";
      button.addEventListener("click",()=>{
        root.querySelectorAll(".product-section").forEach(section=>section.hidden=false);
        root.querySelectorAll(".product-section").forEach(section=>section.removeAttribute("aria-hidden"));
        const nav=document.getElementById("collections");
        if(location.hash!=="#collections")history.replaceState(null,"",location.pathname+location.search+"#collections");
        nav?.scrollIntoView({behavior:"smooth",block:"start"});
      });
      root.insertBefore(button,root.firstChild);
    }
  }
  function start(){
    const root=document.getElementById("product-groups");
    if(!root||root.dataset.collectionBackObserver==="1")return;
    root.dataset.collectionBackObserver="1";
    installCollectionBack();
    new MutationObserver(installCollectionBack).observe(root,{childList:true});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);
  else start();
  window.addEventListener("load",start);
})();
