import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
// Trusted snapshot of the fixed storefront catalogue (new-store.js). Keep in sync when fixed catalogue base prices change; managed products and discounts are read live.
const fixedCatalog: Record<string,{title:string,price:number|null,category:string}> = {"/images/general/1795778171695.webp":{"title":"Multicolor Mosaic Table Lamp","price":26.75,"category":"mosaic-lamps"},"/images/general/1795778179360.webp":{"title":"Pink Mosaic Table Lamp","price":26.75,"category":"mosaic-lamps"},"/images/general/1795778185539.webp":{"title":"Blue Mosaic Table Lamp","price":26.75,"category":"mosaic-lamps"},"/images/handbags/Gemini_Generated_Image_5xz76s5xz76s5xz7.webp":{"title":"Handmade Turkish Mosaic Lamp","price":185,"category":"mosaic-lamps"},"/images/handbags/Gemini_Generated_Image_dws0evdws0evdws0.webp":{"title":"Handmade Turkish Mosaic Lamp","price":26.75,"category":"mosaic-lamps"},"/images/handbags/Gemini_Generated_Image_m6859m6859m6859m.webp":{"title":"Handmade Turkish Mosaic Lamp","price":26.75,"category":"mosaic-lamps"},"/images/handbags/Gemini_Generated_Image_qcyhfoqcyhfoqcyh.webp":{"title":"Handmade Turkish Mosaic Lamp","price":26.75,"category":"mosaic-lamps"},"/images/general/1796237089616.webp":{"title":"Turk Oriental Gifts – Handmade Three-Globe Mosaic Floor Lamp — Design 1","price":180,"category":"mosaic-lamps"},"/images/general/1796237096554.webp":{"title":"Turk Oriental Gifts – Handmade Three-Globe Mosaic Floor Lamp — Design 2","price":180,"category":"mosaic-lamps"},"/images/general/1796237102371.webp":{"title":"Turk Oriental Gifts – Handmade Three-Globe Mosaic Floor Lamp — Design 3","price":180,"category":"mosaic-lamps"},"/images/general/1796237107988.webp":{"title":"Turk Oriental Gifts – Handmade Three-Globe Mosaic Floor Lamp — Design 4","price":180,"category":"mosaic-lamps"},"/images/general/1796237226545.webp":{"title":"Turk Oriental Gifts – Handmade Three-Globe Mosaic Floor Lamp — Design 5","price":180,"category":"mosaic-lamps"},"/images/general/IMG-20261202-WA0029(1).webp":{"title":"Turk Oriental Gifts – Handmade Five-Globe Mosaic Glass Floor Lamp","price":300,"category":"mosaic-lamps"},"/images/general/1796063378521.webp":{"title":"Handmade Mosaic One-Globe Ceiling Lamp","price":null,"category":"mosaic-lamps"},"/images/general/1796212477122.webp":{"title":"Handmade Mosaic Three-Globe Ceiling Lamp","price":180,"category":"mosaic-lamps"},"/images/general/1796062832761.webp":{"title":"Handmade Mosaic Five-Globe Ceiling Lamp","price":300,"category":"mosaic-lamps"},"/images/general/1796066694551.webp":{"title":"Multicolour Mosaic Seven-Globe Chandelier","price":400,"category":"mosaic-lamps"},"/images/general/1796066701661.webp":{"title":"White Mosaic Seven-Globe Chandelier","price":400,"category":"mosaic-lamps"},"/images/general/1796066724004.webp":{"title":"Warm Mosaic Seven-Globe Chandelier","price":400,"category":"mosaic-lamps"},"/images/general/1796066730731.webp":{"title":"Green Mosaic Seven-Globe Chandelier","price":400,"category":"mosaic-lamps"},"/images/general/1796066744619.webp":{"title":"Turquoise Mosaic Seven-Globe Chandelier","price":400,"category":"mosaic-lamps"},"/images/general/1796066751804.webp":{"title":"Colourful Mosaic Seven-Globe Chandelier","price":400,"category":"mosaic-lamps"},"/images/general/1796581364698.webp":{"title":"Istanbul Mug – Design 1","price":25,"category":"turkish-gifts"},"/images/general/1796581951665.webp":{"title":"Istanbul Mug – Design 2","price":25,"category":"turkish-gifts"},"/images/general/1796581966274.webp":{"title":"Istanbul Mug – Design 3","price":25,"category":"turkish-gifts"},"/images/general/1796581980839.webp":{"title":"Istanbul Mug – Design 4","price":25,"category":"turkish-gifts"},"/images/general/1796581995167.webp":{"title":"Istanbul Mug – Design 5","price":25,"category":"turkish-gifts"},"/images/general/1796582013283.webp":{"title":"Istanbul Mug – Design 6","price":25,"category":"turkish-gifts"},"/images/general/1796582027649.webp":{"title":"Istanbul Mug – Design 7","price":25,"category":"turkish-gifts"},"/images/general/1796582042371.webp":{"title":"Istanbul Mug – Design 8","price":25,"category":"turkish-gifts"},"/images/general/1796584316055.webp":{"title":"Turkish Coffee & Espresso Mini Mug – Design 1","price":20,"category":"turkish-gifts"},"/images/general/1796584329501.webp":{"title":"Turkish Coffee & Espresso Mini Mug – Design 2","price":20,"category":"turkish-gifts"},"/images/general/1796584344167.webp":{"title":"Turkish Coffee & Espresso Mini Mug – Design 3","price":20,"category":"turkish-gifts"},"/images/general/1796584358772.webp":{"title":"Turkish Coffee & Espresso Mini Mug – Design 4","price":20,"category":"turkish-gifts"},"/images/general/1796584372915.webp":{"title":"Turkish Coffee & Espresso Mini Mug – Design 5","price":20,"category":"turkish-gifts"},"/images/general/1796584392659.webp":{"title":"Turkish Coffee & Espresso Mini Mug – Design 6","price":20,"category":"turkish-gifts"},"/images/general/1796584406661.webp":{"title":"Turkish Coffee & Espresso Mini Mug – Design 7","price":20,"category":"turkish-gifts"},"/images/general/1796584420330.webp":{"title":"Turkish Coffee & Espresso Mini Mug – Design 8","price":20,"category":"turkish-gifts"},"/images/general/1796584435437.webp":{"title":"Turkish Coffee & Espresso Mini Mug – Design 9","price":20,"category":"turkish-gifts"},"/images/general/IMG_20261206_213920.webp":{"title":"Turkish Coffee & Espresso Mini Mug – Blue Geometric","price":20,"category":"turkish-gifts"},"/images/general/IMG_20261206_213930.webp":{"title":"Turkish Coffee & Espresso Mini Mug – Blue Floral","price":20,"category":"turkish-gifts"},"/images/general/IMG_20261206_213939.webp":{"title":"Turkish Coffee & Espresso Mini Mug – Tulip Floral","price":20,"category":"turkish-gifts"},"/images/general/IMG_20261206_213947.webp":{"title":"Turkish Coffee & Espresso Mini Mug – Ottoman Floral","price":20,"category":"turkish-gifts"},"/images/general/1796572584736.webp":{"title":"Handmade Ceramic Plate – Design 4","price":50,"category":"handmade-ceramic"},"/images/general/1796572590775.webp":{"title":"Handmade Ceramic Plate – Design 5","price":50,"category":"handmade-ceramic"},"/images/general/1796572595849.webp":{"title":"Handmade Ceramic Plate – Design 6","price":50,"category":"handmade-ceramic"},"/images/general/1796572602289.webp":{"title":"Handmade Ceramic Plate – Design 7","price":50,"category":"handmade-ceramic"},"/images/general/1795991391713.webp":{"title":"Turkish Tea Glass 3D Wall Clock","price":35,"category":"decorative-gifts"},"/images/general/1795991400660.webp":{"title":"Coffee World 3D Wall Clock","price":35,"category":"decorative-gifts"},"/images/general/1795991408118.webp":{"title":"Galata Tower Decorative Wall Clock","price":35,"category":"decorative-gifts"},"/images/general/1795991414753.webp":{"title":"Colorful Coffee Cups 3D Wall Clock","price":35,"category":"decorative-gifts"},"/images/general/1795991423101.webp":{"title":"Colorful Owl Decorative Wall Clock","price":35,"category":"decorative-gifts"},"/images/general/1795991429321.webp":{"title":"Violin-Themed Decorative Wall Clock","price":35,"category":"decorative-gifts"},"/images/general/Gemini_Generated_Image_1ldvk31ldvk31ldv.webp":{"title":"Turkish Decorative Gift – Design 1","price":50,"category":"decorative-gifts"},"/images/general/Gemini_Generated_Image_1ldvk31ldvk31ldv%20(1).webp":{"title":"Turkish Decorative Gift – Design 2","price":50,"category":"decorative-gifts"},"/images/general/Gemini_Generated_Image_1ldvk31ldvk31ldv%20(2).webp":{"title":"Turkish Decorative Gift – Design 3","price":50,"category":"decorative-gifts"},"/images/general/Gemini_Generated_Image_1ldvk31ldvk31ldv%20(3).webp":{"title":"Turkish Decorative Gift – Design 4","price":50,"category":"decorative-gifts"},"/images/general/277.webp":{"title":"Turkish Delight Selection 1","price":25,"category":"turkish-delights"},"/images/general/284%20(1).webp":{"title":"Turkish Delight Selection 2","price":25,"category":"turkish-delights"},"/images/general/287.webp":{"title":"Turkish Delight Selection 3","price":25,"category":"turkish-delights"},"/images/general/291.webp":{"title":"Turkish Delight Selection 4","price":25,"category":"turkish-delights"},"/images/general/306.webp":{"title":"Turkish Delight Selection 5","price":25,"category":"turkish-delights"},"/images/general/641.webp":{"title":"Turkish Delight Selection 6","price":25,"category":"turkish-delights"},"/images/general/719.webp":{"title":"Turkish Delight Selection 7","price":25,"category":"turkish-delights"},"/images/general/779.webp":{"title":"Turkish Delight Selection 8","price":25,"category":"turkish-delights"},"/images/general/780.webp":{"title":"Turkish Delight Selection 9","price":25,"category":"turkish-delights"},"/images/general/792.webp":{"title":"Turkish Delight Selection 10","price":25,"category":"turkish-delights"},"/images/textile/1797086852113.webp":{"title":"Gobelin Cushion – Design 01","price":25,"category":"textile"},"/images/textile/1797086989365.webp":{"title":"Gobelin Cushion – Design 02","price":25,"category":"textile"},"/images/textile/1797088303900.webp":{"title":"Gobelin Cushion – Design 03","price":25,"category":"textile"},"/images/textile/1797088380475.webp":{"title":"Gobelin Cushion – Design 04","price":25,"category":"textile"},"/images/textile/1797088455650.webp":{"title":"Gobelin Cushion – Design 05","price":25,"category":"textile"},"/images/textile/1797088529811.webp":{"title":"Gobelin Cushion – Design 06","price":25,"category":"textile"},"/images/textile/1797088580636.webp":{"title":"Gobelin Cushion – Design 07","price":25,"category":"textile"},"/images/textile/1797089591770.webp":{"title":"Gobelin Cushion – Design 08","price":25,"category":"textile"},"/images/textile/1797089666511.webp":{"title":"Gobelin Cushion – Design 09","price":25,"category":"textile"},"/images/textile/1797089695576.webp":{"title":"Gobelin Cushion – Design 10","price":25,"category":"textile"},"/images/textile/1797089756259.webp":{"title":"Gobelin Cushion – Design 11","price":25,"category":"textile"},"/images/textile/1797089792792.webp":{"title":"Gobelin Cushion – Design 12","price":25,"category":"textile"},"/images/textile/1797089833310.webp":{"title":"Gobelin Cushion – Design 13","price":25,"category":"textile"},"/images/textile/1797089888951.webp":{"title":"Gobelin Cushion – Design 14","price":25,"category":"textile"},"/images/textile/1797089935288.webp":{"title":"Gobelin Cushion – Design 15","price":25,"category":"textile"},"/images/textile/1797090003301.webp":{"title":"Gobelin Cushion – Design 16","price":25,"category":"textile"},"/images/textile/1797090059340.webp":{"title":"Gobelin Cushion – Design 17","price":25,"category":"textile"},"/images/textile/1797090152591.webp":{"title":"Gobelin Cushion – Design 18","price":25,"category":"textile"},"/images/tea-coffee/1797018394580.webp":{"title":"Turkish Porcelain Coffee Cup – Design 1","price":50,"category":"tea-coffee"},"/images/tea-coffee/1797018444189.webp":{"title":"Turkish Porcelain Coffee Cup – Design 2","price":50,"category":"tea-coffee"},"/images/tea-coffee/1797018490463.webp":{"title":"Turkish Coffee Pack","price":50,"category":"tea-coffee"},"/images/tea-coffee/1797018535057.webp":{"title":"Turkish Coffee Pot (Cezve)","price":50,"category":"tea-coffee"},"/images/tea-coffee/IMG_20261122_202852.webp":{"title":"Handmade Copper Turkish Coffee Pot","price":29.95,"category":"tea-coffee"},"/images/tea-coffee/IMG_20261122_202915.webp":{"title":"Swarovski Turkish Coffee Cup","price":25,"category":"tea-coffee"},"/images/tea-coffee/IMG_20261122_202942.webp":{"title":"Handmade Turkish Coffee Set","price":117,"category":"tea-coffee"},"/images/handbags/1795378025562.webp":{"title":"Turkish Tea Glass Set – 6 Glasses + 6 Matching Saucers","price":29.95,"category":"tea-coffee"},"/images/handbags/1795378068155.webp":{"title":"Turkish Tea Glass Set – 6 Glasses + 6 Matching Saucers","price":29.95,"category":"tea-coffee"},"/images/general/IMG_20261122_230156.webp":{"title":"Turkish Glass Tea Set – Design 1","price":29.95,"category":"tea-coffee"},"/images/general/IMG_20261122_230224.webp":{"title":"Turkish Glass Tea Set – Design 2","price":29.95,"category":"tea-coffee"},"/images/general/IMG_20261122_230300.webp":{"title":"Turkish Glass Tea Set – Design 3","price":29.95,"category":"tea-coffee"},"/images/general/1797621793554.webp":{"title":"Turkish Tea & Coffee Cup Set – Design 1","price":60,"category":"tea-coffee"},"/images/general/1797621832536.webp":{"title":"Turkish Tea & Coffee Cup Set – Design 2","price":60,"category":"tea-coffee"},"/images/general/1797621874417.webp":{"title":"Turkish Tea & Coffee Cup Set – Design 3","price":60,"category":"tea-coffee"},"/images/general/1797621916203.webp":{"title":"Turkish Tea & Coffee Cup Set – Design 4","price":60,"category":"tea-coffee"},"/Product-Images/Coffee-Cup/1797621617613.jpg":{"title":"Turkish Ceramic Coffee Cup & Serving Tray Set – Design 1","price":50,"category":"tea-coffee"},"/Product-Images/Coffee-Cup/1797621667729.jpg":{"title":"Turkish Ceramic Coffee Cup & Serving Tray Set – Design 2","price":50,"category":"tea-coffee"},"/Product-Images/Coffee-Cup/1797621730628.jpg":{"title":"Turkish Ceramic Coffee Cup & Serving Tray Set – Design 3","price":50,"category":"tea-coffee"},"/images/handbags/1795362545302.webp":{"title":"Orange Top-Handle Bag","price":100,"category":"handbags"},"/images/handbags/1795362550042.webp":{"title":"Dark Brown Shoulder Bag","price":100,"category":"handbags"},"/images/handbags/1795362554765.webp":{"title":"Pink Top-Handle Bag","price":100,"category":"handbags"},"/images/handbags/1795362559538.webp":{"title":"Cognac Textured Handbag","price":100,"category":"handbags"},"/images/general/1796400456347.webp":{"title":"Handmade Turkish Ceramic Plate – Design 1","price":100,"category":"handmade-ceramic"},"/images/general/1796400462552.webp":{"title":"Handmade Turkish Ceramic Plate – Design 2","price":100,"category":"handmade-ceramic"},"/images/general/1796400472375.webp":{"title":"Handmade Turkish Ceramic Plate – Design 3","price":100,"category":"handmade-ceramic"},"/images/general/1796572762141.webp":{"title":"Handmade Ceramic Plate – Floral Elegance","price":100,"category":"handmade-ceramic"},"/images/general/1796572756471.webp":{"title":"Handmade Ceramic Plate – Turquoise Garden","price":100,"category":"handmade-ceramic"},"/images/general/1796572749678.webp":{"title":"Handmade Ceramic Plate – Garden Medallion","price":100,"category":"handmade-ceramic"},"/images/general/1796572742512.webp":{"title":"Handmade Ceramic Plate – Ottoman Floral Star","price":100,"category":"handmade-ceramic"},"/images/general/1797018628734.webp":{"title":"Handmade Ceramic Plate – Design 7","price":50,"category":"handmade-ceramic"},"/images/general/1797018698620.webp":{"title":"Handmade Ceramic Plate – Design 8","price":50,"category":"handmade-ceramic"},"/images/general/1797018739456.webp":{"title":"Handmade Ceramic Plate – Design 9","price":50,"category":"handmade-ceramic"},"/images/general/1796500147621.webp":{"title":"Handmade Ceramic Bowl – Design 1","price":10,"category":"handmade-ceramic"},"/images/general/1796500155137.webp":{"title":"Handmade Ceramic Bowl – Design 2","price":10,"category":"handmade-ceramic"},"/images/general/1796500162782.webp":{"title":"Handmade Ceramic Bowl – Design 3","price":10,"category":"handmade-ceramic"},"/images/general/1796500171494.webp":{"title":"Handmade Ceramic Bowl – Design 4","price":10,"category":"handmade-ceramic"},"/images/general/1796502863705.webp":{"title":"Handmade Ceramic – Design 10","price":25,"category":"handmade-ceramic"},"/images/general/1796502948991.webp":{"title":"Handmade Ceramic – Design 11","price":25,"category":"handmade-ceramic"},"/images/general/1796503025347.webp":{"title":"Handmade Ceramic – Design 12","price":25,"category":"handmade-ceramic"},"/images/general/1796580837298.webp":{"title":"Handmade Ceramic – Design 13","price":25,"category":"handmade-ceramic"},"/images/general/1796580855293.webp":{"title":"Handmade Ceramic – Design 14","price":25,"category":"handmade-ceramic"},"/images/general/1796580869634.webp":{"title":"Handmade Ceramic – Design 15","price":25,"category":"handmade-ceramic"},"/images/general/1795721035711.webp":{"title":"Handcrafted Stone Art – Piece 1","price":50,"category":"stone-art"},"/images/general/1795721093311.webp":{"title":"Handcrafted Stone Art – Piece 2","price":50,"category":"stone-art"},"/images/general/1795721233936.webp":{"title":"Handcrafted Stone Art – Piece 3","price":50,"category":"stone-art"},"/images/general/1795721279888.webp":{"title":"Handcrafted Stone Art – Piece 4","price":50,"category":"stone-art"},"/images/general/1797622019601.webp":{"title":"Turkish Coffee & Espresso Mini Cup – Design 1","price":20,"category":"turkish-gifts"},"/images/general/1797622058714.webp":{"title":"Turkish Coffee & Espresso Mini Cup – Design 2","price":20,"category":"turkish-gifts"},"/images/general/1797622097563.webp":{"title":"Turkish Coffee & Espresso Mini Cup – Design 3","price":20,"category":"turkish-gifts"},"/images/general/1797622146821.webp":{"title":"Turkish Coffee & Espresso Mini Cup – Design 4","price":20,"category":"turkish-gifts"},"/images/general/1797622187569.webp":{"title":"Turkish Coffee & Espresso Mini Cup – Design 5","price":20,"category":"turkish-gifts"},"/images/general/1797779498851.webp":{"title":"Handmade Soap – Design 1","price":15,"category":"soap"},"/images/general/1797779541628.webp":{"title":"Handmade Soap – Design 2","price":15,"category":"soap"},"/images/general/1797779594788.webp":{"title":"Handmade Soap – Design 3","price":15,"category":"soap"},"/images/general/1797779637087.webp":{"title":"Handmade Soap – Design 4","price":15,"category":"soap"},"/images/general/1797779681638.webp":{"title":"Handmade Soap – Design 5","price":15,"category":"soap"},"/images/general/1797779732258.webp":{"title":"Handmade Soap – Design 6","price":15,"category":"soap"},"/images/general/1797779770907.webp":{"title":"Handmade Soap – Design 7","price":15,"category":"soap"},"/images/general/1797779816302.webp":{"title":"Handmade Soap – Design 8","price":15,"category":"soap"},"/images/general/1797779862643.webp":{"title":"Handmade Soap – Design 9","price":15,"category":"soap"},"/images/general/1797779914622.webp":{"title":"Handmade Soap – Design 10","price":15,"category":"soap"},"/images/general/1797779960375.webp":{"title":"Handmade Soap – Design 11","price":15,"category":"soap"},"/images/general/1797778806715.webp":{"title":"Handmade Soap – Design 12","price":15,"category":"soap"},"/images/general/1797778990118.webp":{"title":"Handmade Soap – Design 13","price":15,"category":"soap"},"/images/general/1797779030219.webp":{"title":"Handmade Soap – Design 14","price":15,"category":"soap"},"/images/general/1797779071809.webp":{"title":"Handmade Soap – Design 15","price":15,"category":"soap"},"/images/general/1797779156198.webp":{"title":"Handmade Soap – Design 16","price":15,"category":"soap"},"/images/general/1797779202081.webp":{"title":"Handmade Soap – Design 17","price":15,"category":"soap"},"/images/general/1797779241372.webp":{"title":"Handmade Soap – Design 18","price":15,"category":"soap"},"/images/general/1797779276594.webp":{"title":"Handmade Soap – Design 19","price":15,"category":"soap"},"/images/general/1797779374329.webp":{"title":"Handmade Soap – Design 20","price":15,"category":"soap"},"/images/general/1797779396359.webp":{"title":"Handmade Soap – Design 21","price":15,"category":"soap"},"/images/general/1797779421068.webp":{"title":"Handmade Soap – Design 22","price":15,"category":"soap"},"/images/general/1797779456144.webp":{"title":"Handmade Soap – Design 23","price":15,"category":"soap"},"/images/general/1797778447686.webp":{"title":"Handmade Soap – Design 24","price":15,"category":"soap"},"/images/general/1797778609707.webp":{"title":"Handmade Soap – Design 25","price":15,"category":"soap"},"/images/general/1797778657347.webp":{"title":"Handmade Soap – Design 26","price":15,"category":"soap"},"/images/general/1797778734381.webp":{"title":"Handmade Soap – Design 27","price":15,"category":"soap"},"/images/general/1797778765213.webp":{"title":"Handmade Soap – Design 28","price":15,"category":"soap"}};
const cors = {
  "Access-Control-Allow-Origin": "https://turkorientalgifts.com",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), {status, headers:cors});
const clean = (v: unknown, max: number) => typeof v === "string" ? v.trim().slice(0,max) : "";
function itemWeight(name: string) {
  const n=name.toLowerCase();
  if (n.includes("seven-globe") || n.includes("seven globe") || n.includes("seven-glob")) return 10;
  if (n.includes("three-globe") || n.includes("three globe") || n.includes("five-globe") || n.includes("five globe") || n.includes("three-glob") || n.includes("five-glob")) return 5;
  return 1;
}

type ShippingSetting = {on?:boolean,old?:number|string,sale?:number|string,saleEndsAt?:string|null,freeShipping?:boolean,shippingMode?:string,shippingUSD?:number|string,shippingUS?:number|string,shippingCA?:number|string};
function shippingModeFor(saved: ShippingSetting | undefined, isSoap: boolean) {
  if (saved?.shippingMode === 'free' || saved?.shippingMode === 'manual' || saved?.shippingMode === 'auto') return saved.shippingMode;
  return (saved?.freeShipping ?? isSoap) ? 'free' : 'auto';
}
function rateCents(value: unknown) {
  if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 99999.99 || Math.abs(n * 100 - Math.round(n * 100)) > 0.000001) return null;
  return Math.round(n * 100);
}
function countryCode(country: string) {
  const key = String(country || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[.\s,_-]+/g,'');
  if (['us','usa','unitedstates','unitedstatesofamerica','america','amerika','amerikabirlesikdevletleri','abd','الولاياتالمتحدة','الولاياتالمتحدةالأمريكية','امريكا','أمريكا'].includes(key)) return 'US';
  if (['ca','can','canada','kanada','كندا'].includes(key)) return 'CA';
  return 'OTHER';
}
function shippingLine(saved: ShippingSetting | undefined, isSoap: boolean, country: string, qty: number, unitKg: number, method: "standard"|"express"|"legacy") {
  if (method === "express") return {mode:"auto", cents:unitKg*qty*4400, kg:unitKg*qty};
  const mode = shippingModeFor(saved, isSoap);
  if (method === "standard" && mode === "auto") return null;
  if (mode === 'free') return {mode, cents:0, kg:0};
  if (mode === 'manual') {
    const base = rateCents(saved?.shippingUSD);
    if (base === null) return null;
    const code = countryCode(country);
    const override = code === 'US' ? rateCents(saved?.shippingUS) : code === 'CA' ? rateCents(saved?.shippingCA) : null;
    return {mode, cents:(override ?? base)*qty, kg:0};
  }
  return {mode:'auto', cents:unitKg*qty*4400, kg:unitKg*qty};
}
function htmlEscape(value: unknown) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]!));
}
async function sendOrderEmail(to: string, subject: string, html: string): Promise<"sent"|"failed"|"not_configured"> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) return "not_configured";
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "Turk Oriental Gifts <no-reply@turkorientalgifts.com>", to: [to], reply_to: "info@turkorientalgifts.com", subject, html })
    });
    if (!response.ok) { console.error("Resend email failed", response.status, await response.text()); return "failed"; }
    return "sent";
  } catch (error) { console.error("Resend request error", error); return "failed"; }
}

Deno.serve(async (req: Request) => {
  if(req.method==="OPTIONS") return new Response("ok",{headers:cors});
  if(req.method!=="POST") return reply({error:"Method not allowed"},405);
  try {
    const body=await req.json();
    const method = body.shipping_method === undefined ? "legacy" : body.shipping_method;
    if (body.shipping_method !== undefined && method !== "standard" && method !== "express") return reply({error:"Choose a valid shipping method."},400);
    const quoteOnly = body.quote_only === true;
    if(clean(body.website,200)) return reply({error:"Invalid request"},400);
    const name=clean(body.name,120), email=clean(body.email,254).toLowerCase();
    const country=clean(body.country,100), city=clean(body.city,120), address=clean(body.address,1000);
    const currency=clean(body.currency,3);
    const couponCode=clean(body.coupon_code,60).toUpperCase();
    if(couponCode && (!/^TOG-[0-9A-F]{20}$/.test(couponCode)||!/^\S+@\S+\.\S+$/.test(email)))return reply({error:"Enter a valid coupon and its registered email address."},400);
    if(!quoteOnly && !name) return reply({error:"Please enter your full name."},400);
    if(!quoteOnly && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply({error:"Please enter a valid email address."},400);
    if(!country) return reply({error:"Please enter your country."},400);
    if(!quoteOnly && !city) return reply({error:"Please enter your city or ZIP code."},400);
    if(!quoteOnly && !address) return reply({error:"Please enter your full delivery address."},400);
    if(!quoteOnly && !["USD","CAD","EUR"].includes(currency)) return reply({error:"Choose USD, CAD or EUR."},400);
    if(!Array.isArray(body.items) || body.items.length<1 || body.items.length>60) return reply({error:"Your basket is empty or invalid."},400);

    const url=Deno.env.get("SUPABASE_URL"), service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if(!url||!service) throw new Error("Order service is not configured.");
    const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data:setting,error:settingError}=await admin.from("store_settings").select("value").eq("key","product_discounts_admin").single();
    if(settingError || !setting?.value || typeof setting.value!=="object") throw new Error("Product prices are temporarily unavailable. Please try again later.");
    const discounts=setting.value as Record<string,ShippingSetting>;
    const {data:managed,error:managedError}=await admin.from("store_products").select("id,name_en,name_tr,category,price_usd,images").eq("is_active",true).order("sort_order",{ascending:true}).order("created_at",{ascending:true});
    if(managedError) throw new Error("Product catalogue is temporarily unavailable. Please try again later.");
    const catalog = new Map(Object.entries(fixedCatalog));
    for(const p of managed || []) {
      const src = Array.isArray(p.images) ? p.images[0] : null;
      if(typeof src==="string" && src && !catalog.has(src)) catalog.set(src,{title:p.name_en||p.name_tr||"Turkish product",price:p.price_usd===null?null:Number(p.price_usd),category:String(p.category||"Other").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")});
    }

    const items=[];
    const priceCheckedAt=Date.now();
    let subtotal=0,weight=0,shippingCents=0,eligibleCents=0;
    for(const raw of body.items){
      const src=clean(raw?.src,500);
      const qty=Number(raw?.qty), submittedPrice=Number(raw?.price);
      if(!src || !Number.isInteger(qty) || qty<1 || qty>99 || raw?.price===null || raw?.price===undefined || !Number.isFinite(submittedPrice))
        return reply({error:"One or more basket items are invalid. Please refresh your basket and try again."},400);
      const product = catalog.get(src);
      if (!product) return reply({error:"A product in your basket is unavailable. Please refresh the store and try again."},409);
      const title=product.title, isSoap=product.category==="soap";
      const configured=Object.prototype.hasOwnProperty.call(discounts,src)?discounts[src]:undefined;
      const sale=Number(configured?.sale), old=Number(configured?.old);
      const deadline=configured?.saleEndsAt;
      const hasDeadline=typeof deadline==="string"&&deadline!==""&&Number.isFinite(Date.parse(deadline));
      const offerLive=deadline===undefined||deadline===null||deadline===""||(hasDeadline&&priceCheckedAt<Date.parse(deadline!));
      const configuredDiscount=!!(configured?.on && Number.isFinite(old) && old>0 && Number.isFinite(sale) && sale>=0 && sale<old);
      const discountActive=configuredDiscount&&offerLive;
      const authoritativePrice=discountActive?sale:(configuredDiscount&&hasDeadline?old:product.price);
      if(authoritativePrice===null || !Number.isFinite(authoritativePrice) || authoritativePrice<0)
        return reply({error:"A product price must be confirmed before checkout. Please contact us for a quote."},409);
      const delivery=shippingLine(configured,isSoap,country,qty,itemWeight(title),method);
      if(!delivery) return reply({error:method==="standard"?"Standard shipping is not configured for every item. Choose Express shipping or contact us.":"Shipping cost needs confirmation for a product in your basket. Please contact us."},409);
      const freeShipping=delivery.cents===0;
      if(Math.abs(submittedPrice-authoritativePrice)>0.005)
        return reply({error:"A product price has changed. Please refresh the store to see the current price before placing the order."},409);
      const line=Number((authoritativePrice*qty).toFixed(2));
      subtotal+=line;
      if(!discountActive)eligibleCents+=Math.round(line*100);
      weight+=delivery.kg;
      shippingCents+=delivery.cents;
      items.push({title,src,qty,free_shipping:freeShipping,shipping_method:method==="legacy"?(delivery.mode==="auto"?"express":"standard"):method,shipping_mode:delivery.mode,shipping_usd:delivery.cents/100,unit_price_usd:Number(authoritativePrice.toFixed(2)),line_total_usd:line,coupon_eligible:!discountActive});
    }
    subtotal=Number(subtotal.toFixed(2));
    if(weight>0) weight=Math.max(1,weight);
    const shipping=shippingCents/100;
    if(!quoteOnly && method!=="legacy" && body.expected_shipping_usd===undefined) return reply({error:"Please reload checkout to review the shipping total before submitting."},409);
    if(body.expected_shipping_usd!==undefined){
      const expected=typeof body.expected_shipping_usd==="number" && Number.isFinite(body.expected_shipping_usd) && body.expected_shipping_usd>=0 ? Math.round(body.expected_shipping_usd*100) : null;
      // Older checkout clients may omit this. Never trust a buyer-supplied shipping charge.
      if(expected===null || expected!==shippingCents) return reply({error:"Shipping cost has changed. Please reload checkout to review the updated total before submitting."},409);
    }
    let couponDiscount=0,couponPercentage=0;
    if(couponCode){
      const {data:c,error:couponError}=await admin.from("store_coupons").select("email,kind,percentage,expires_at,claimed_order_id").eq("code",couponCode).maybeSingle();
      if(couponError)throw new Error("Coupon service is temporarily unavailable.");
      if(!c||c.email!==email||Date.parse(c.expires_at)<=Date.now()||c.claimed_order_id||!((c.kind==='shake'&&Number.isInteger(c.percentage)&&c.percentage>=1&&c.percentage<=50)||(['welcome','referral'].includes(c.kind)&&Number(c.percentage)===10)))
        return reply({error:"Coupon is invalid, expired, reserved, or not registered to this email."},409);
      if(c.kind==="welcome"){
        const {count,error:paidError}=await admin.from("store_orders").select("id",{count:"exact",head:true}).eq("customer_email",email).eq("payment_status","paid");
        if(paidError)throw new Error("Coupon service is temporarily unavailable.");
        if((count??0)>0)return reply({error:"The welcome coupon is only valid for a first purchase."},409);
      }
      couponPercentage=Number(c.percentage);couponDiscount=Math.round(eligibleCents*couponPercentage/100)/100;
      if(couponDiscount<=0)return reply({error:"This coupon applies only to regular-priced products, not shipping or existing sale items."},409);
      if(!quoteOnly && (typeof body.expected_coupon_discount_usd!=="number"||Math.round(body.expected_coupon_discount_usd*100)!==Math.round(couponDiscount*100)))
        return reply({error:"Coupon discount changed. Please verify your updated total before placing the order."},409);
    }else if(!quoteOnly&&body.expected_coupon_discount_usd!==undefined&&body.expected_coupon_discount_usd!==0){
      return reply({error:"Please verify the coupon discount before placing the order."},409);
    }
    const total=Number((subtotal+shipping-couponDiscount).toFixed(2));
    const shippingMethod=method==="legacy"?(items.every(item=>item.shipping_method===items[0].shipping_method)?items[0].shipping_method:"mixed"):method;
    const shippingLabel=shippingMethod==="standard"?"Standard Shipping":shippingMethod==="express"?"Express Shipping (KargoGO)":"Mixed shipping";
    if(quoteOnly) return reply({success:true,shipping_method:shippingMethod,subtotal_usd:subtotal,shipping_usd:shipping,shipping_weight_kg:weight,coupon_discount_usd:couponDiscount,coupon_percentage:couponPercentage,coupon_code:couponCode||null,total_usd:total});
    let fx=1;
    if(currency!=="USD"){
      const r=await fetch("https://api.frankfurter.dev/v1/latest?base=USD&symbols="+currency,{headers:{"accept":"application/json"}});
      if(!r.ok) throw new Error("Exchange rate is temporarily unavailable.");
      const data=await r.json();
      fx=Number(data?.rates?.[currency]);
      if(!Number.isFinite(fx)||fx<=0) throw new Error("Exchange rate is temporarily unavailable.");
    }
    const transferTotal=Number((total*fx).toFixed(2));
    const date=new Date(), stamp=date.toISOString().slice(0,10).replaceAll("-","");
    const random=crypto.randomUUID().replaceAll("-","").slice(0,6).toUpperCase();
    const orderNumber="TOG-"+stamp+"-"+random;
    const {data,error}=await admin.from("store_orders").insert({
      order_number:orderNumber,customer_name:name,customer_email:email,
      destination_country:country,destination_city:city,delivery_address:address,
      items,subtotal_usd:subtotal,shipping_weight_kg:weight,shipping_usd:shipping,total_usd:total,
      coupon_code:couponCode||null,coupon_discount_usd:couponDiscount,
      transfer_currency:currency,fx_rate:fx,transfer_total:transferTotal,
      payment_method:"payoneer_bank_transfer",order_status:"pending_payment",payment_status:"awaiting_payment"
    }).select("order_number,created_at").single();
    if(error){if(couponCode)return reply({error:"The coupon could not be reserved. Please verify the coupon and total again."},409);throw error;}
    const itemRows = items.map((item) => "<tr><td>" + htmlEscape(item.title) + "</td><td>" + item.qty + "</td><td>$" + item.unit_price_usd.toFixed(2) + "</td><td>$" + item.line_total_usd.toFixed(2) + "</td></tr>").join("");
    const couponSummary=couponDiscount>0?"<p>Coupon discount ("+couponPercentage+"%): <b>−$"+couponDiscount.toFixed(2)+" USD</b></p>":"";
    const customerHtml = "<div style='font-family:Arial,sans-serif;background:#f7f2e9;padding:24px;color:#403629'><div style='max-width:680px;margin:auto;background:#fffdf8;border:1px solid #e5dac8;border-radius:14px;overflow:hidden'><div style='background:#493a2a;color:white;padding:22px;text-align:center'><h1>Turk Oriental Gifts</h1><p>Turkish Gifts · Art · Handcrafted Products</p></div><div style='padding:22px'><h2>Thank you for your order, " + htmlEscape(name) + "!</h2><p>We have received your order request.</p><p><b>Order reference:</b> " + htmlEscape(orderNumber) + "</p><p><b>Status:</b> ORDER RECEIVED · AWAITING PAYMENT</p><p><i>Proforma order summary — not a paid invoice.</i></p><table style='width:100%;border-collapse:collapse'><tr><th align='left'>Product</th><th>Qty</th><th>Unit</th><th>Line total</th></tr>" + itemRows + "</table><hr><p>Products subtotal: <b>$" + subtotal.toFixed(2) + " USD</b></p><p>Estimated shipping · " + shippingLabel + " " + (weight>0?" (KargoGO billable weight: "+weight+" kg)":"") + ": <b>$" + shipping.toFixed(2) + " USD</b></p>" + couponSummary + "<h2>Estimated total: $" + total.toFixed(2) + " USD</h2><p>Requested transfer: " + transferTotal.toFixed(2) + " " + htmlEscape(currency) + "</p><h3>Delivery details</h3><p>" + htmlEscape(address) + "<br>" + htmlEscape(city) + "<br>" + htmlEscape(country) + "</p><p style='background:#fff8e9;padding:14px'>No payment has been received or verified. Please do not transfer money yet. Our team will confirm the final amount and transfer instructions by email.</p><p>Thank you for choosing Turk Oriental Gifts!</p></div><div style='padding:14px;text-align:center;background:#f7f2e9'>info@turkorientalgifts.com</div></div></div>";
    const storeHtml = "<h2>New order " + htmlEscape(orderNumber) + "</h2><p>" + htmlEscape(name) + " · " + htmlEscape(email) + "</p><p>" + htmlEscape(address) + ", " + htmlEscape(city) + ", " + htmlEscape(country) + "</p><table>" + itemRows + "</table><p>Subtotal $" + subtotal.toFixed(2) + " · " + shippingLabel + " $" + shipping.toFixed(2) + (couponDiscount>0?" · Coupon −$"+couponDiscount.toFixed(2):"") + " · Total $" + total.toFixed(2) + " USD</p><p>Transfer " + transferTotal.toFixed(2) + " " + htmlEscape(currency) + "</p><p>pending_payment / awaiting_payment</p>";
    const customerEmailStatus = await sendOrderEmail(email, "We received your order " + orderNumber + " | Turk Oriental Gifts", customerHtml);
    const storeEmailStatus = await sendOrderEmail("info@turkorientalgifts.com", "New store order " + orderNumber, storeHtml);
    return reply({success:true,order_number:data.order_number,created_at:data.created_at,
      currency,fx_rate:fx,shipping_method:shippingMethod,subtotal_usd:subtotal,shipping_weight_kg:weight,shipping_usd:shipping,
      total_usd:total,coupon_discount_usd:couponDiscount,coupon_percentage:couponPercentage,coupon_code:couponCode||null,transfer_total:transferTotal,email_status:{customer:customerEmailStatus,store:storeEmailStatus},
      message:"Your order request has been recorded. Payment is not yet received or verified. Wait for the seller to confirm the final amount and transfer instructions."},201);
  } catch(e) {
    return reply({error:e instanceof Error?e.message:"We could not submit your order. Please try again."},500);
  }
});