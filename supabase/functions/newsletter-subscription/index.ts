const origins=new Set(["https://turkorientalgifts.com","https://www.turkorientalgifts.com"]);
const copy={
 en:{subject:"Confirm your Turk Oriental Gifts newsletter subscription",lead:"You asked to receive exclusive offers and new collection updates from Turk Oriental Gifts.",confirm:"Confirm subscription",cancel:"Cancel request / unsubscribe",ignore:"If you did not request this, ignore this email. The confirmation link expires in 48 hours."},
 tr:{subject:"Turk Oriental Gifts e-posta aboneliğinizi onaylayın",lead:"Turk Oriental Gifts özel fırsatlarını ve yeni koleksiyon haberlerini almak istediniz.",confirm:"Aboneliği onayla",cancel:"Talebi iptal et / abonelikten çık",ignore:"Bu talebi siz yapmadıysanız e-postayı dikkate almayın. Onay bağlantısı 48 saat geçerlidir."},
 ar:{subject:"تأكيد اشتراكك في Turk Oriental Gifts",lead:"طلبت تلقي العروض الحصرية وأخبار المجموعات الجديدة من Turk Oriental Gifts.",confirm:"تأكيد الاشتراك",cancel:"إلغاء الطلب أو الاشتراك",ignore:"إذا لم تطلب الاشتراك، تجاهل الرسالة. رابط التأكيد صالح لمدة 48 ساعة."}
};
const digest=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,"0")).join("");
const randomToken=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,"0")).join("");
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin")||"";
 const cors={"Access-Control-Allow-Origin":origins.has(origin)?origin:"https://turkorientalgifts.com","Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Vary":"Origin"};
 const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
 if(!origins.has(origin))return json({error:"Origin not allowed"},403);
 if(req.method==="OPTIONS")return new Response(null,{headers:cors});
 if(req.method!=="POST")return json({error:"Method not allowed"},405);
 if(Number(req.headers.get("content-length")||0)>4096)return json({error:"Request too large"},413);
 try{
  const raw=await req.text();if(raw.length>4096)return json({error:"Request too large"},413);
  let b;try{b=JSON.parse(raw)}catch{return json({error:"Invalid request"},400)}
  if(!b||typeof b!=="object")return json({error:"Invalid request"},400);
  const base=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!base||!key)throw Error("Database unavailable");
  const db=async(path:string,method:string,body?:unknown)=>{
    const resp=await fetch(base+"/rest/v1/"+path,{method,headers:{"apikey":key,"Authorization":"Bearer "+key,"Content-Type":"application/json","Prefer":"return=representation"},...(body===undefined?{}:{body:JSON.stringify(body)})});
    if(!resp.ok)throw Error("Database operation failed "+resp.status);
    return await resp.json();
  };
  if(b.action==="subscribe"){
    const email=typeof b.email==="string"?b.email.trim().toLowerCase():"";
    if(b.consent!==true||b.consent_version!=="newsletter-v1"||email.length>254||!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email))return json({error:"Invalid email or missing consent"},400);
    const locale=["tr","en","ar"].includes(b.locale)?b.locale as keyof typeof copy:"tr";
    const source=["home","store","smart-finds","wooden-boxes"].includes(b.source)?b.source:"home";
    const token=randomToken(),hash=await digest(token);
    const unsubscribe=await db("rpc/newsletter_claim","POST",{p_email:email,p_locale:locale,p_source:source,p_hash:hash});
    // Generic response avoids disclosing whether another person is already subscribed.
    if(typeof unsubscribe!=="string")return json({ok:true});
    const apiKey=Deno.env.get("RESEND_API_KEY");
    if(!apiKey)return json({error:"Confirmation service temporarily unavailable"},503);
    const c=copy[locale],link="https://turkorientalgifts.com/newsletter-preferences.html";
    const confirm=link+"#confirm="+token+"&lang="+locale;
    const cancel=link+"#unsubscribe="+unsubscribe+"&lang="+locale;
    const html="<div style='font-family:Arial,sans-serif;line-height:1.6;max-width:540px;margin:auto;color:#173348'"+(locale==="ar"?" dir='rtl'":"")+"><h2>Turk Oriental Gifts</h2><p>"+c.lead+"</p><p><a href='"+confirm+"' style='background:#173348;color:#fff;padding:12px 18px;border-radius:5px;display:inline-block'>"+c.confirm+"</a></p><p>"+c.ignore+"</p><p><a href='"+cancel+"'>"+c.cancel+"</a></p><p>MTA İstanbul İç ve Dış Ticaret Limited Şirketi · İstanbul, Türkiye<br>info@turkorientalgifts.com</p></div>";
    const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+apiKey,"Content-Type":"application/json"},body:JSON.stringify({from:"Turk Oriental Gifts <no-reply@turkorientalgifts.com>",to:[email],reply_to:"info@turkorientalgifts.com",subject:c.subject,html})});
    if(!response.ok){console.error("Newsletter confirmation delivery failed",response.status);return json({error:"Confirmation service temporarily unavailable"},503)}
    return json({ok:true});
  }
  if(b.action==="confirm"){
    if(typeof b.token!=="string"||!/^[0-9a-f]{64}$/.test(b.token))return json({error:"Invalid link"},400);
    const hash=await digest(b.token),now=new Date().toISOString();
    const q=new URLSearchParams({confirmation_hash:"eq."+hash,status:"eq.pending",confirmation_expires_at:"gt."+now,select:"status"});
    const updated=await db("email_subscribers?"+q,"PATCH",{status:"confirmed",confirmed_at:now,confirmation_hash:null,confirmation_expires_at:null});
    return Array.isArray(updated)&&updated.length===1?json({ok:true}):json({error:"Link expired or already used"},400);
  }
  if(b.action==="unsubscribe"){
    if(typeof b.token!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(b.token))return json({error:"Invalid link"},400);
    const q=new URLSearchParams({unsubscribe_token:"eq."+b.token,status:"neq.unsubscribed",select:"status"});
    await db("email_subscribers?"+q,"PATCH",{status:"unsubscribed",unsubscribed_at:new Date().toISOString(),confirmation_hash:null,confirmation_expires_at:null});
    return json({ok:true});
  }
  return json({error:"Invalid action"},400);
 }catch(e){console.error("Newsletter request failed",e instanceof Error?e.message:"Unknown error");return json({error:"Please try again later"},500)}
});