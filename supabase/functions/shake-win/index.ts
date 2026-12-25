import { GIFT_IMAGE_BASE64 } from "./gift-image.ts";
const origins=new Set(["https://turkorientalgifts.com","https://www.turkorientalgifts.com"]);
const uuid=(v:unknown)=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const emailOk=(v:unknown)=>typeof v==="string"&&v.length<=254&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(v);
const esc=(v:unknown)=>String(v??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]!));
const validRules=(r:unknown)=>{
 if(!Array.isArray(r)||r.length<1||r.length>8)return false;
 const seen=new Set<number>();let total=0;
 for(const x of r){if(!x||!Number.isInteger(x.percentage)||x.percentage<1||x.percentage>50||!Number.isInteger(x.weight)||x.weight<1||x.weight>100||seen.has(x.percentage))return false;seen.add(x.percentage);total+=x.weight}
 return total===100;
};
const words={
 en:{subject:"Your surprise gift awaits — Shake & Win | Turk Oriental Gifts",title:"Shake & Win",lead:"We have a surprise gift for you! Open your personal gift box and reveal a discount for our regular-priced products.",cta:"Open My Gift Box",until:"Open your gift by",fine:"Free to play. One gift per invitation. One coupon per order; shipping and existing sale discounts are excluded. Use the email address that received this invitation.",uns:"Unsubscribe from offers"},
 tr:{subject:"Sürpriz hediyeniz sizi bekliyor — Salla & Kazan | Turk Oriental Gifts",title:"Salla & Kazan",lead:"Size sürpriz bir hediyemiz var! Kişisel hediye kutunuzu açın ve normal fiyatlı ürünlerimiz için indirim kazanın.",cta:"Hediye kutumu aç",until:"Kutunuzu şu tarihe kadar açın",fine:"Katılım ücretsizdir. Her davet için tek hediye. Sipariş başına tek kupon; kargo ve mevcut kampanya indirimleri hariçtir. Daveti aldığınız e-posta adresini kullanın.",uns:"Fırsat e-postalarından ayrıl"},
 ar:{subject:"هديتك المفاجئة في انتظارك — هز واكسب | Turk Oriental Gifts",title:"هز واكسب",lead:"عندنا هدية مفاجئة لك! افتح صندوق هديتك الشخصي واكتشف خصمك على منتجاتنا بالسعر العادي.",cta:"افتح صندوق هديتي",until:"افتح صندوقك قبل",fine:"المشاركة مجانية. هدية واحدة لكل دعوة وكوبون واحد لكل طلب. لا يشمل الشحن أو التخفيضات الحالية. استخدم البريد الذي وصلتك عليه الدعوة.",uns:"إلغاء الاشتراك في العروض"}
};
Deno.serve(async(req:Request)=>{
 const base=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 const origin=req.headers.get("origin")||"";
 const cors={"Access-Control-Allow-Origin":origins.has(origin)?origin:"https://turkorientalgifts.com","Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Vary":"Origin"};
 const json=(b:unknown,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
 if(req.method==="OPTIONS")return new Response(null,{headers:cors});
 if(req.method!=="POST")return json({error:"Method not allowed"},405);
 if(!base||!key)return json({error:"Service unavailable"},503);
 const auth=req.headers.get("authorization")||"", internal=auth==="Bearer "+key;
 if(origin&&!origins.has(origin)&&!internal)return json({error:"Origin not allowed"},403);
 async function db(path:string,method:string,body?:unknown){
   const resp=await fetch(base+"/rest/v1/"+path,{method,headers:{"apikey":key!,"Authorization":"Bearer "+key,"Content-Type":"application/json","Prefer":"return=representation"},...(body===undefined?{}:{body:JSON.stringify(body)})});
   if(!resp.ok){const e=await resp.json().catch(()=>({}));console.error("Shake database request failed",resp.status,e.code??"");throw new Error(e.code==="23505"?"Only one campaign may be active at a time. Pause the current campaign first.":"Database operation failed")}
   if(resp.status===204)return null;return await resp.json();
 }
 async function isAdmin(){
   if(!auth.startsWith("Bearer ")||internal)return false;
   const r=await fetch(base+"/auth/v1/user",{headers:{apikey:key!,Authorization:auth}});
   if(!r.ok)return false;
   const u=await r.json();if(u?.email?.toLowerCase()!=="info@turkorientalgifts.com"||!u.email_confirmed_at)return false;
   const check=await fetch(base+"/rest/v1/rpc/is_store_admin",{method:"POST",headers:{apikey:key!,Authorization:auth,"Content-Type":"application/json"},body:"{}"});
   return check.ok&&await check.json()===true;
 }
 async function setState(token:string,attempts:number,state:string,provider?:string){
  const q=new URLSearchParams({token:"eq."+token,attempts:"eq."+attempts,send_status:"eq.sending"});
  const update={send_status:state,...(state==="sent"?{sent_at:new Date().toISOString(),provider_id:provider??null}:{})};
  const changed=await db("shake_invites?"+q,"PATCH",update);
  if(!Array.isArray(changed)||changed.length!==1)throw new Error("Invitation attempt is no longer current");
 }
 async function deliver(inv:any){
  let state="uncertain",provider:string|undefined;
  try{
   const q=new URLSearchParams({email:"eq."+inv.email,select:"status,newsletter_requested,confirmed_at"});
   const subscribers=await db("email_subscribers?"+q,"GET"),s=subscribers?.[0],isPublic=inv.request_type==="public",subscribed=!!s&&s.status==="confirmed"&&s.newsletter_requested&&!!s.confirmed_at;
   if(!s||(!isPublic&&!subscribed)){state="skipped";await setState(inv.token,inv.attempts,state);return state;}
   const k=Deno.env.get("RESEND_API_KEY");if(!k){state="failed";await setState(inv.token,inv.attempts,state);return state;}
   const locale=Object.hasOwn(words,inv.locale)?inv.locale as keyof typeof words:"en",w=words[locale];
   const link="https://turkorientalgifts.com/shake-win.html#gift="+inv.token+"&lang="+locale;
   const unsubscribe="https://turkorientalgifts.com/newsletter-preferences.html#unsubscribe="+inv.unsubscribe_token+"&lang="+locale;
   const until=new Date(inv.invite_expires_at).toLocaleDateString(locale,{timeZone:"Europe/Istanbul"});
   const requested={en:"You requested a personal gift box. Open the secure link to verify your email and reveal your discount. If you did not request this gift, ignore this email.",tr:"Kişisel hediye kutusu istediniz. E-posta adresinizi doğrulamak ve indiriminizi görmek için güvenli bağlantıyı açın. Bu isteği siz yapmadıysanız e-postayı dikkate almayın.",ar:"لقد طلبت صندوق هديتك الشخصي. افتح الرابط الآمن لتأكيد بريدك واكتشاف خصمك. إذا لم تطلب الهدية، تجاهل هذه الرسالة."};
   const lead=isPublic?requested[locale]:w.lead,unsubscribeHtml=subscribed?"<br><a href='"+unsubscribe+"' style='color:#173348'>"+esc(w.uns)+"</a>":"";
   const trust={
    en:{alt:"Red gift box with a gold ribbon",line:"This gift opens on our official website. No payment is needed to reveal your discount."},
    tr:{alt:"Altın kurdeleli kırmızı hediye kutusu",line:"Hediyeniz resmi web sitemizde açılır. İndiriminizi görmek için ödeme yapmanız gerekmez."},
    ar:{alt:"صندوق هدايا أحمر بشريط ذهبي",line:"يفتح صندوقك على موقعنا الرسمي. لا يلزم الدفع لاكتشاف خصمك."}
   }[locale];
   const direction=locale==="ar"?"rtl":"ltr";
   const safeLink=esc(link);
   const html=`<!doctype html><html lang="${locale}" dir="${direction}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
   <body style="margin:0;background:#f5eee2;font-family:Arial,sans-serif;color:#173348;">
   <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f5eee2;"><tr><td align="center" style="padding:22px 10px;">
   <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;background:#fffdf8;border:1px solid #d2b579;">
   <tr><td align="center" style="padding:18px 12px;background:#173348;color:#f5d79a;font:600 18px Georgia,serif;letter-spacing:1px;">TURK ORIENTAL GIFTS</td></tr>
   <tr><td align="center" style="padding:24px 20px 10px;">
   <h1 style="margin:0 0 8px;font:600 31px Georgia,serif;color:#173348;">${esc(w.title)}</h1>
   <p style="margin:0;font:16px/1.6 Arial,sans-serif;color:#44535c;">${esc(lead)}</p></td></tr>
   <tr><td align="center" style="padding:10px 20px 4px;">
   <a href="${safeLink}" style="display:block;text-decoration:none;color:#173348;"><img src="cid:shake-win-gift" width="440" alt="${esc(trust.alt)}" style="display:block;width:100%;max-width:440px;height:auto;border:0;border-radius:8px;margin:auto;background:#f8ead4;color:#173348;" /></a>
   </td></tr>
   <tr><td align="center" style="padding:14px 20px 7px;">
   <table role="presentation" cellspacing="0" cellpadding="0"><tr><td align="center" bgcolor="#173348" style="border-radius:7px;border:1px solid #c7a360;">
   <a href="${safeLink}" style="display:inline-block;padding:15px 28px;color:#fff5db;text-decoration:none;font:700 16px Arial,sans-serif;border-radius:7px;">${esc(w.cta)}</a>
   </td></tr></table></td></tr>
   <tr><td align="center" style="padding:4px 22px 22px;">
   <p style="margin:8px 0 2px;font:700 13px Arial,sans-serif;color:#173348;" dir="ltr">turkorientalgifts.com</p>
   <p style="margin:4px 0 12px;font:13px/1.55 Arial,sans-serif;color:#53616b;">${esc(trust.line)}</p>
   <p style="margin:8px 0;font:13px/1.45 Arial,sans-serif;color:#173348;">${esc(w.until)} ${esc(until)}</p>
   <p style="margin:10px 0 0;font:12px/1.55 Arial,sans-serif;color:#5c6267;">${esc(w.fine)}</p></td></tr>
   <tr><td align="center" style="background:#f7f1e6;border-top:1px solid #dfd2bd;padding:15px 18px;font:12px/1.65 Arial,sans-serif;color:#53616b;">MTA İstanbul İç ve Dış Ticaret Limited Şirketi · İstanbul, Türkiye<br><span dir="ltr">info@turkorientalgifts.com</span>${unsubscribeHtml}</td></tr>
   </table></td></tr></table></body></html>`;
   const text=["Turk Oriental Gifts",w.title,lead,trust.line,"turkorientalgifts.com",w.cta+": "+link,w.until+" "+until,w.fine,...(subscribed?[w.uns+": "+unsubscribe]:[]),"MTA İstanbul İç ve Dış Ticaret Limited Şirketi · İstanbul, Türkiye"].join("\n\n");
   const resp=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+k,"Content-Type":"application/json","Idempotency-Key":"shake-"+inv.token+"-"+inv.attempts},body:JSON.stringify({from:"Turk Oriental Gifts <no-reply@turkorientalgifts.com>",to:[inv.email],reply_to:"info@turkorientalgifts.com",subject:w.subject,html,text,attachments:[{filename:"shake-win-gift.jpg",content:GIFT_IMAGE_BASE64,content_type:"image/jpeg",content_id:"shake-win-gift"}],...(subscribed?{headers:{"List-Unsubscribe":"<"+unsubscribe+">"}}:{})})});
   if(resp.ok){state="sent";const data=await resp.json().catch(()=>({}));if(typeof data.id==="string")provider=data.id;}else{state=resp.status>=400&&resp.status<500?"failed":"uncertain";console.error("Shake invitation sending failed",resp.status);}
  }catch{console.error("Shake invitation delivery uncertain")}
  try{await setState(inv.token,inv.attempts,state,provider)}catch{console.error("Could not record invitation delivery status");return "uncertain";}
  return state;
 }
 async function sendBatch(rows:any[]){
  const tally={reserved:rows.length,sent:0,failed:0,uncertain:0,skipped:0};
  for(let i=0;i<rows.length;i++){const state=await deliver(rows[i]);if(state==="sent"||state==="failed"||state==="uncertain"||state==="skipped")tally[state]++;if(i<rows.length-1)await new Promise(r=>setTimeout(r,650));}
  return tally;
 }
 try{
  if(Number(req.headers.get("content-length")||0)>8192)return json({error:"Request too large"},413);
  const raw=await req.text();if(raw.length>8192)return json({error:"Request too large"},413);
  let b;try{b=JSON.parse(raw)}catch{return json({error:"Invalid request"},400)}
  if(!b||typeof b!=="object")return json({error:"Invalid request"},400);
  if(b.action==="view"||b.action==="open"){
    if(!uuid(b.token))return json({error:"Invalid gift link"},400);
    const gift=await db("rpc/shake_gift","POST",{p_token:b.token,p_open:b.action==="open"});
    return gift?json({ok:true,...gift}):json({error:"Invalid gift link"},404);
  }
  if(b.action==="public_available")return json({ok:true,active:await db("rpc/shake_public_available","POST",{})===true});
  if(b.action==="public_request"){
    if(!emailOk(b.email)||!["en","tr","ar"].includes(b.locale)||b.gift_requested!==true)return json({error:"Invalid gift request"},400);
    const data=await db("rpc/shake_public_request","POST",{p_email:b.email.trim().toLowerCase(),p_locale:b.locale});
    if(!data.active)return json({ok:true,active:false});
    const outcome=await sendBatch(data.rows??[]);if(outcome.failed||outcome.uncertain)return json({error:"Gift email could not be verified. Try again later."},503);
    return json({ok:true,active:true});
  }
  if(b.action==="auto"){
    if(!internal)return json({error:"Forbidden"},403);
    if(!emailOk(b.email))return json({error:"Invalid email"},400);
    const rows=await db("rpc/shake_reserve_invites","POST",{p_campaign:null,p_email:b.email.toLowerCase(),p_limit:1,p_auto:true,p_retry:false});
    return json({ok:true,...await sendBatch(rows??[])});
  }
  if(!["admin_dashboard","admin_save","admin_send","admin_send_one"].includes(b.action))return json({error:"Invalid action"},400);
  if(!await isAdmin())return json({error:"Administrator sign-in required"},403);
  if(b.action==="admin_dashboard")return json({ok:true,campaigns:await db("rpc/shake_campaign_dashboard","POST",{})});
  if(b.action==="admin_save"){
    const name=typeof b.name==="string"?b.name.trim():"";
    if(!name||name.length>100||!["draft","active","paused"].includes(b.status)||typeof b.auto_send!=="boolean"||!validRules(b.rules)||!Number.isInteger(b.coupon_days)||b.coupon_days<1||b.coupon_days>90||!Number.isInteger(b.invite_days)||b.invite_days<1||b.invite_days>90||!(b.id==null||uuid(b.id)))return json({error:"Check campaign name, percentages, chances (total 100%) and expiry."},400);
    const input={name,status:b.status,auto_send:b.auto_send,rules:b.rules,coupon_days:b.coupon_days,invite_days:b.invite_days,updated_at:new Date().toISOString()};
    const rows=await db("shake_campaigns"+(b.id?"?"+new URLSearchParams({id:"eq."+b.id}):""),b.id?"PATCH":"POST",input);
    if(!rows?.length)return json({error:"Campaign not found"},404);
    return json({ok:true,id:rows[0].id,campaigns:await db("rpc/shake_campaign_dashboard","POST",{})});
  }
  if(b.action==="admin_send_one"){
    const email=typeof b.email==="string"?b.email.trim().toLowerCase():"",locale=b.locale??"auto";
    if(!uuid(b.id)||!emailOk(email)||!["auto","en","tr","ar"].includes(locale)||typeof b.customer_requested!=="boolean")return json({error:"Invalid recipient, campaign or language"},400);
    const data=await db("rpc/shake_admin_reserve_one","POST",{p_campaign:b.id,p_email:email,p_locale:locale,p_customer_requested:b.customer_requested});
    if(!data||!["reserved","already_invited","busy","expired","request_required","inactive","invalid"].includes(data.reason))return json({error:"Could not reserve invitation"},500);
    if(data.reason!=="reserved")return json({ok:true,reason:data.reason,send_status:data.send_status??null,reserved:0});
    if(data.rows?.length!==1||data.rows[0].email!==email)return json({error:"Could not verify recipient"},500);
    return json({ok:true,reason:"reserved",resent:data.resent===true,...await sendBatch(data.rows)});
  }
  if(b.action==="admin_send"){
    const locale=b.locale===undefined?"auto":b.locale;
    if(!uuid(b.id)||!Number.isInteger(b.limit)||b.limit<1||b.limit>20||typeof b.retry!=="boolean"||typeof locale!=="string"||!["auto","en","tr","ar"].includes(locale))return json({error:"Invalid batch or invitation language"},400);
    const rows=await db("rpc/shake_admin_reserve_invites","POST",{p_campaign:b.id,p_limit:b.limit,p_retry:b.retry,p_locale:locale});
    return json({ok:true,...await sendBatch(rows??[])});
  }
  return json({error:"Invalid action"},400);
 }catch(e){const message=e instanceof Error?e.message:"Unknown error";console.error("Shake & Win request failed",message);return json({error:message.startsWith("Only one campaign")?message:"Please try again later"},500);}
});