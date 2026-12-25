const origins=new Set(["https://turkorientalgifts.com","https://www.turkorientalgifts.com"]);
const copy={
 en:{subject:"Confirm your Turk Oriental Gifts newsletter subscription",lead:"You asked to receive exclusive offers and new collection updates from Turk Oriental Gifts.",confirm:"Confirm subscription",cancel:"Cancel request / unsubscribe",ignore:"If you did not request this, ignore this email. The confirmation link expires in 48 hours."},
 tr:{subject:"Turk Oriental Gifts e-posta aboneliğinizi onaylayın",lead:"Turk Oriental Gifts özel fırsatlarını ve yeni koleksiyon haberlerini almak istediniz.",confirm:"Aboneliği onayla",cancel:"Talebi iptal et / abonelikten çık",ignore:"Bu talebi siz yapmadıysanız e-postayı dikkate almayın. Onay bağlantısı 48 saat geçerlidir."},
 ar:{subject:"تأكيد اشتراكك في Turk Oriental Gifts",lead:"طلبت تلقي العروض الحصرية وأخبار المجموعات الجديدة من Turk Oriental Gifts.",confirm:"تأكيد الاشتراك",cancel:"إلغاء الطلب أو الاشتراك",ignore:"إذا لم تطلب الاشتراك، تجاهل الرسالة. رابط التأكيد صالح لمدة 48 ساعة."}
};
const rewardCopy={
 en:{offer:"Request your 10% welcome coupon and a link to share with friends. Eligible friends receive their own 10% welcome coupon; an extra referral reward is issued after their first paid purchase.",verify:"Verify your email",subject:"Confirm your email to get 10% off – Turk Oriental Gifts",ready:"Your Turk Oriental Gifts rewards",code:"Your first-purchase coupon",expires:"Valid until",my:"My coupons and invitation link",terms:"One use per coupon, valid for one month, on regular-priced products only; shipping and existing sale discounts are excluded."},
 tr:{offer:"İlk alışverişiniz için %10 kupon ve arkadaşlarınızla paylaşabileceğiniz davet bağlantısını isteyin. Uygun arkadaşlarınız kendi %10 kuponlarını alır; ilk ödemeli siparişlerinden sonra ek davet ödülü kazanırsınız.",verify:"E-postanızı doğrulayın",subject:"%10 indirim için e-postanızı doğrulayın – Turk Oriental Gifts",ready:"Turk Oriental Gifts ödülleriniz",code:"İlk alışveriş kuponunuz",expires:"Son kullanım",my:"Kuponlarım ve davet bağlantım",terms:"Her kupon tek kullanımlık, bir ay geçerli; yalnızca normal fiyatlı ürünlerde kullanılır, kargo ve mevcut indirimler hariçtir."},
 ar:{offer:"اطلب كوبون خصم 10% لأول شراء ورابط دعوة لأصدقائك. يحصل الأصدقاء المؤهلون على كوبونهم الخاص، وتحصل على مكافأة دعوة إضافية بعد أول طلب مدفوع لهم.",verify:"أكد بريدك الإلكتروني",subject:"أكد بريدك لتحصل على خصم 10% – Turk Oriental Gifts",ready:"مكافآت Turk Oriental Gifts",code:"كوبون أول شراء",expires:"صالح حتى",my:"كوبوناتي ورابط الدعوة",terms:"كل كوبون للاستخدام مرة واحدة، صالح لمدة شهر على المنتجات بالسعر العادي فقط، ولا يشمل الشحن أو التخفيضات الحالية."}
};
const validUuid=(v:unknown)=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const escape=(v:unknown)=>String(v??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]!));
const send=async(email:string,subject:string,html:string,text:string)=>{
  const apiKey=Deno.env.get("RESEND_API_KEY");if(!apiKey)return false;
  const resp=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+apiKey,"Content-Type":"application/json"},body:JSON.stringify({from:"Turk Oriental Gifts <no-reply@turkorientalgifts.com>",to:[email],reply_to:"info@turkorientalgifts.com",subject,html,text})});
  if(!resp.ok){console.error("Newsletter delivery failed",resp.status);return false}
  const result=await resp.json().catch(()=>({}));if(typeof result.id==="string")console.log("Newsletter email accepted",result.id);return true;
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
    const marketing=b.consent===true&&b.consent_version==="newsletter-v1",reward=b.reward===true&&b.reward_version==="rewards-v1";
    if(!(marketing||reward)||email.length>254||!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email))return json({error:"Invalid email or missing choice"},400);
    const locale=["tr","en","ar"].includes(b.locale)?b.locale as keyof typeof copy:"tr";
    const source=["home","store","smart-finds","wooden-boxes"].includes(b.source)?b.source:"home";
    const token=randomToken(),hash=await digest(token);
    const choices=await db("rpc/newsletter_claim_choices","POST",{p_email:email,p_locale:locale,p_source:source,p_hash:hash,p_marketing:marketing,p_reward:reward,p_invite:validUuid(b.invite)?b.invite:null});
    if(!choices||!validUuid(choices.unsubscribe_token))return json({ok:true});
    const c=copy[locale],r=rewardCopy[locale],link="https://turkorientalgifts.com/newsletter-preferences.html";
    const confirm=link+"#confirm="+token+"&lang="+locale,cancel=link+"#unsubscribe="+choices.unsubscribe_token+"&lang="+locale;
    const html="<div style='font-family:Arial,sans-serif;line-height:1.6;max-width:540px;margin:auto;color:#173348'"+(locale==="ar"?" dir='rtl'":"")+"><h2>Turk Oriental Gifts</h2>"+(choices.marketing?"<p>"+c.lead+"</p>":"")+(choices.reward?"<p>"+r.offer+"</p><p>"+r.terms+"</p>":"")+"<p><a href='"+confirm+"' style='background:#173348;color:#fff;padding:12px 18px;border-radius:5px;display:inline-block'>"+r.verify+"</a></p><p>"+c.ignore+"</p><p><a href='"+cancel+"'>"+c.cancel+"</a></p><p>MTA İstanbul İç ve Dış Ticaret Limited Şirketi · İstanbul, Türkiye<br>info@turkorientalgifts.com</p></div>";
    const text=["Turk Oriental Gifts",choices.marketing?c.lead:"",choices.reward?r.offer:"",choices.reward?r.terms:"",r.verify+": "+confirm,c.ignore,c.cancel+": "+cancel,"MTA İstanbul İç ve Dış Ticaret Limited Şirketi · İstanbul, Türkiye","info@turkorientalgifts.com"].filter(Boolean).join("\n\n");
    if(!await send(email,choices.reward?r.subject:c.subject,html,text))return json({error:"Confirmation service temporarily unavailable"},503);
    return json({ok:true});
  }
  if(b.action==="confirm"){
    if(typeof b.token!=="string"||!/^[0-9a-f]{64}$/.test(b.token))return json({error:"Invalid link"},400);
    const result=await db("rpc/newsletter_confirm_choices","POST",{p_hash:await digest(b.token)});
    if(!result||typeof result.email!=="string")return json({error:"Link expired or already used"},400);
    let rewardEmailSent=false;
    if(result.reward&&validUuid(result.rewards_token)){
      const locale=["tr","en","ar"].includes(result.locale)?result.locale as keyof typeof copy:"en",r=rewardCopy[locale];
      const rewardsLink="https://turkorientalgifts.com/newsletter-preferences.html#rewards="+result.rewards_token+"&lang="+locale;
      const date=result.expires_at?new Date(result.expires_at).toLocaleDateString(locale==="ar"?"ar":locale,{timeZone:"Europe/Istanbul"}):"";
      const mail="<div style='font:15px/1.6 Arial,sans-serif;color:#173348'"+(locale==="ar"?" dir='rtl'":"")+"><h2>Turk Oriental Gifts</h2><p>"+r.offer+"</p>"+(result.coupon_code?"<p>"+r.code+": <strong>"+escape(result.coupon_code)+"</strong><br>"+r.expires+": "+escape(date)+"</p>":"")+"<p><a href='"+rewardsLink+"'>"+r.my+"</a></p><p>"+r.terms+"</p></div>";
      const text=["Turk Oriental Gifts",r.offer,result.coupon_code?r.code+": "+result.coupon_code:"",date?r.expires+": "+date:"",r.my+": "+rewardsLink,r.terms].filter(Boolean).join("\n\n");
      try{rewardEmailSent=await send(result.email,r.ready,mail,text)}catch{console.error("Reward email delivery failed")}
    }
    if(result.newsletter===true){try{const gift=await fetch(base+"/functions/v1/shake-win",{method:"POST",headers:{"Content-Type":"application/json","apikey":key,"Authorization":"Bearer "+key},body:JSON.stringify({action:"auto",email:result.email})});if(!gift.ok)console.error("Shake invitation request failed",gift.status);}catch{console.error("Shake invitation request unavailable");}}
    return json({ok:true,newsletter_confirmed:result.newsletter,reward:result.reward,coupon_code:result.coupon_code,expires_at:result.expires_at,invite_token:result.invite_token,rewards_token:result.rewards_token,reward_email_sent:rewardEmailSent});
  }
  if(b.action==="rewards"){
    if(!validUuid(b.token))return json({error:"Invalid link"},400);
    const result=await db("rpc/newsletter_rewards_choices","POST",{p_token:b.token});
    if(!result)return json({error:"Invalid link"},400);
    return json({ok:true,invite_token:result.invite_token,coupons:result.coupons});
  }
  if(b.action==="unsubscribe"){
    if(typeof b.token!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(b.token))return json({error:"Invalid link"},400);
    const q=new URLSearchParams({unsubscribe_token:"eq."+b.token,status:"neq.unsubscribed",select:"status"});
    await db("email_subscribers?"+q,"PATCH",{status:"unsubscribed",unsubscribed_at:new Date().toISOString(),confirmation_hash:null,confirmation_expires_at:null,pending_reward:false,pending_marketing:false});
    return json({ok:true});
  }
  return json({error:"Invalid action"},400);
 }catch(e){console.error("Newsletter request failed",e instanceof Error?e.message:"Unknown error");return json({error:"Please try again later"},500)}
});