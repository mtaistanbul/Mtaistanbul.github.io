(()=>{
"use strict";
const END=Date.parse("2027-01-08T00:00:00+03:00");
if(!window.HTMLDialogElement)return;
const API="https://ymwxaeyhbszurvducnnr.supabase.co/functions/v1/newsletter-subscription";
const KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inltd3hhZXloYnN6dXJ2ZHVjbm5yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMjgwMjEsImV4cCI6MjExMjkwNDAyMX0.gt7D5YRBLam-GKxvj1N8Mf6UZYrQh6l7r70RctGaxD0";
const path=location.pathname;
const source=path.includes("smart-finds")?"smart-finds":path.includes("wooden-boxes")?"wooden-boxes":path.includes("new-store")?"store":"home";
const dict={
 tr:{title:"Özel fırsatları kaçırmayın",desc:"Yeni koleksiyonlarımızı ve özel fırsatlarımızı ilk siz öğrenin.",placeholder:"E-posta adresiniz",consent:"Turk Oriental Gifts'ten e-posta ile kampanya ve ürün haberleri almayı kabul ediyorum.",privacy:"Gizlilik bildirimi",cta:"ABONE OL",skip:"Hayır, alışverişe devam et",fine:"Dilediğiniz zaman abonelikten çıkabilirsiniz.",done:"E-postanızı kontrol edin",doneText:"Uygunsa aboneliğinizi onaylamanız için bir e-posta gönderilecektir. Onaylamadan teklifler gönderilmez.",continue:"Alışverişe devam et",err:"Şu anda abone olunamadı. Lütfen daha sonra tekrar deneyin.",close:"Kapat"},
 en:{title:"Be the first to know",desc:"Get exclusive offers and discover our newest collections.",placeholder:"Your email address",consent:"I agree to receive marketing emails about offers and products from Turk Oriental Gifts.",privacy:"Privacy notice",cta:"SUBSCRIBE",skip:"No thanks, continue shopping",fine:"Unsubscribe anytime.",done:"Check your inbox",doneText:"If eligible, you will receive a confirmation email. Offers are not sent until you confirm.",continue:"Continue shopping",err:"We couldn't complete your request. Please try again later.",close:"Close"},
 ar:{title:"كن أول من يعرف",desc:"تعرّف على عروضنا الحصرية ومجموعاتنا الجديدة أولاً.",placeholder:"بريدك الإلكتروني",consent:"أوافق على تلقي رسائل تسويقية عن العروض والمنتجات من Turk Oriental Gifts.",privacy:"إشعار الخصوصية",cta:"اشترك الآن",skip:"لا شكراً، متابعة التسوق",fine:"يمكنك إلغاء الاشتراك في أي وقت.",done:"تحقق من بريدك",doneText:"ستصلك رسالة تأكيد إذا كان الطلب مؤهلاً. لن تُرسل العروض قبل تأكيد اشتراكك.",continue:"متابعة التسوق",err:"تعذر إتمام الطلب الآن. حاول مرة أخرى لاحقاً.",close:"إغلاق"}
};
function get(storage,k){try{return window[storage].getItem(k)}catch{return null}}
function set(storage,k,v){try{window[storage].setItem(k,String(v))}catch{}}
const snoozeKey="tog-newsletter-snooze-until-v1",elapsedKey="tog-newsletter-visible-ms-v1",inviteKey="tog-reward-invite-v1";
const uuid=v=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const incomingInvite=new URLSearchParams(location.search).get("invite");
if(uuid(incomingInvite))set("sessionStorage",inviteKey,incomingInvite);
const invite=uuid(incomingInvite)?incomingInvite:get("sessionStorage",inviteKey);
const rewardWords={
 tr:{title:"Siz ve arkadaşlarınız için %10 indirim",detail:"İlk alışveriş kuponu ve davet bağlantısı. Arkadaşınız ilk ödemeli siparişini verdiğinde ek ödül. Bir ay geçerli; normal fiyatlı ürünlerde, kargo hariç.",choose:"En az bir seçeneği işaretleyin.",submit:"ONAYLA",done:"Seçimlerinizi doğrulamak ve uygun kuponunuza ulaşmak için e-postanızı kontrol edin."},
 en:{title:"Get 10% off for you and your friends",detail:"First-purchase coupon and a shareable invite link. Earn an extra reward after a friend's first paid order. Valid one month on regular-priced items; shipping excluded.",choose:"Please select at least one option.",submit:"CONFIRM",done:"Check your inbox to confirm your choices and access your eligible coupon."},
 ar:{title:"احصل على خصم 10% لك ولأصدقائك",detail:"كوبون لأول شراء ورابط دعوة. مكافأة إضافية بعد أول طلب مدفوع لصديقك. صالح شهرًا للمنتجات بالسعر العادي، لا يشمل الشحن.",choose:"يرجى تحديد اختيار واحد على الأقل.",submit:"تأكيد",done:"تحقق من بريدك لتأكيد اختياراتك والحصول على كوبونك إذا كنت مؤهلًا."}
};
const locale=()=>["tr","en","ar"].includes(document.documentElement.lang)?document.documentElement.lang:"tr";
const eligible=()=>Date.now()<END&&Date.now()>Number(get("localStorage",snoozeKey)||get("sessionStorage",snoozeKey)||0);
if(document.getElementById("tog-newsletter-launcher"))return;
function track(event,lang){try{if(typeof window.gtag==="function")window.gtag("event",event,{newsletter_location:source,newsletter_language:lang})}catch{}}
function snooze(days){const until=Date.now()+days*86400000;set("localStorage",snoozeKey,until);set("sessionStorage",snoozeKey,until);set("sessionStorage",elapsedKey,0)}
function busy(){
 return document.visibilityState!=="visible"||/basket|checkout|cart/i.test(location.hash)||Array.from(document.querySelectorAll(".cart-drawer.open, dialog[open], [role='dialog'][aria-modal='true']")).some(el=>{const r=el.getBoundingClientRect();const style=getComputedStyle(el);return r.width>0&&r.height>0&&style.display!=="none"&&style.visibility!=="hidden"})||!!document.activeElement?.matches("input,textarea,select");
}
let elapsed=Number(get("sessionStorage",elapsedKey)||0),previous=Date.now(),timer;
function mount(manual=false){
 if(document.getElementById("tog-newsletter"))return;
 clearInterval(timer);
 const lang=locale(),t=dict[lang],rw=rewardWords[lang];const host=document.createElement("div");host.id="tog-newsletter";const root=host.attachShadow({mode:"open"});
 root.innerHTML='<style>:host{all:initial}dialog{box-sizing:border-box;width:min(420px,calc(100vw - 28px));max-height:calc(100dvh - 28px);overflow:auto;border:1px solid #c9a66b;border-radius:12px;padding:25px 24px 20px;background:#fffcf5;color:#173348;box-shadow:0 15px 70px #0005;font:14px/1.5 Arial,sans-serif;text-align:center}dialog::backdrop{background:rgba(15,27,42,.64)}*{box-sizing:border-box}button,input{font:inherit}button{cursor:pointer}button.close{position:absolute;inset-inline-end:7px;top:7px;width:38px;height:38px;color:#53606a;border:0;background:none;font-size:26px;line-height:1}.ornament{color:#a67d38;font-size:23px;display:flex;align-items:center;justify-content:center;gap:10px;margin:0 0 8px}.ornament:before,.ornament:after{content:"";height:1px;width:35px;background:#c8a66b}.brand{font:12px Georgia,serif;letter-spacing:1px;color:#8b692f}h2{font:400 29px/1.15 Georgia,serif;margin:13px 0 7px}p{margin:0 0 16px;color:#505c62}input[type=email]{width:100%;min-height:46px;padding:10px 12px;border:1px solid #b8bec4;border-radius:5px;background:#fff;color:#173348;font-size:16px}label{display:flex;gap:8px;align-items:flex-start;text-align:start;margin:12px 0;font-size:12px;color:#48545c}label input{flex-shrink:0;width:17px;height:17px;accent-color:#173348;margin:1px 0}.reward-choice{padding:11px 10px;margin:12px 0;border:1px solid #d9bc80;border-radius:8px;background:#fbf2df;align-items:flex-start;line-height:1.4}.reward-choice strong{display:block;color:#173348;font-size:14px;margin-bottom:3px}.reward-detail{display:block;font-size:11px;color:#59616a}a{color:#173348;text-decoration:underline}button.cta{width:100%;min-height:46px;background:#173348;border:1px solid #173348;border-radius:5px;color:#fff4dc;font-weight:700;letter-spacing:.3px;padding:10px}button.cta:disabled{opacity:.6;cursor:wait}button.skip{min-height:42px;border:0;background:none;color:#54616a;text-decoration:underline;font-size:12px}.fine{font-size:11px;color:#59616a;margin:2px 0 0}.error{font-size:12px;color:#a12222;text-align:start;margin:8px 0 0}[hidden]{display:none!important}@media(max-width:360px){dialog{padding:23px 16px 14px}h2{font-size:25px}}</style><dialog aria-labelledby="newsletter-title"><button type="button" class="close" aria-label=""></button><div class="ornament" aria-hidden="true">✦</div><div class="brand">TURK ORIENTAL GIFTS</div><form><h2 id="newsletter-title"></h2><p class="desc"></p><input type="email" inputmode="email" autocomplete="email" maxlength="254" required><label><input type="checkbox" class="newsletter-opt"><span class="consent"></span></label><label class="reward-choice"><input type="checkbox" class="reward-opt"><span><strong class="reward-title"></strong><span class="reward-detail"></span></span></label><p class="fine" style="text-align:start;margin:-4px 0 12px"><a class="privacy" target="_blank" rel="noopener"></a></p><button type="submit" class="cta"></button><p class="error" role="alert" hidden></p><button type="button" class="skip"></button><p class="fine terms"></p></form><section class="success" hidden aria-live="polite"><h2></h2><p></p><button type="button" class="cta"></button></section></dialog>';
 const q=s=>root.querySelector(s),dialog=q("dialog"),form=q("form"),email=q('input[type="email"]'),checkbox=q('.newsletter-opt'),reward=q('.reward-opt'),submit=q('form .cta'),error=q(".error");
 dialog.lang=lang;dialog.dir=lang==="ar"?"rtl":"ltr";q("#newsletter-title").textContent=t.title;q(".desc").textContent=t.desc;email.placeholder=t.placeholder;email.setAttribute("aria-label",t.placeholder);q(".consent").textContent=t.consent;q(".reward-title").textContent=rw.title;q(".reward-detail").textContent=rw.detail;q(".privacy").textContent=t.privacy;q(".privacy").href=lang==="tr"?"/policies-tr.html#privacy":"/policies-en.html#privacy";submit.textContent=rw.submit;q(".skip").textContent=t.skip;q(".terms").textContent=t.fine;q(".close").textContent="×";q(".close").setAttribute("aria-label",t.close);q(".success h2").textContent=t.done;q(".success p").textContent=rw.done;q(".success .cta").textContent=t.continue;
 let completed=false,closed=false;
 const close=()=>{if(!closed)dialog.close()};
 dialog.addEventListener("close",()=>{if(closed)return;closed=true;if(!completed){snooze(7);track("newsletter_popup_dismiss",lang)}host.remove()});
 q(".close").addEventListener("click",close);q(".skip").addEventListener("click",close);q(".success .cta").addEventListener("click",close);dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
 form.addEventListener("submit",async e=>{
   e.preventDefault();if(!form.reportValidity()||submit.disabled)return;if(!checkbox.checked&&!reward.checked){error.textContent=rw.choose;error.hidden=false;return}submit.disabled=true;error.hidden=true;
   try{
     const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+KEY},body:JSON.stringify({action:"subscribe",email:email.value.trim(),consent:checkbox.checked,consent_version:"newsletter-v1",reward:reward.checked,reward_version:"rewards-v1",invite:uuid(invite)?invite:null,locale:lang,source})});
     const result=await r.json();if(!r.ok||!result.ok)throw Error("Request failed");
     completed=true;snooze(30);if(checkbox.checked)track("newsletter_subscription_requested",lang);if(reward.checked)track("reward_coupon_requested",lang);email.value="";form.hidden=true;q(".success").hidden=false;
   }catch{error.textContent=t.err;error.hidden=false}finally{submit.disabled=false}
 });
 document.body.append(host);
 try{dialog.showModal();q(".close").focus({preventScroll:true});track("newsletter_popup_view",lang);if(manual)track("newsletter_manual_open",lang)}catch{host.remove()}
}
const launcher=document.createElement("button");launcher.id="tog-newsletter-launcher";launcher.type="button";
launcher.style.cssText="position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:700;max-width:calc(100vw - 24px);min-height:44px;padding:10px 15px;border:1px solid #c9a66b;border-radius:24px;background:#173348;color:#fff4dc;font:600 13px/1.2 Arial,sans-serif;box-shadow:0 3px 12px #0003;cursor:pointer";
const launcherWords={tr:"Fırsatlar ve %10 indirim",en:"Offers & 10% off",ar:"العروض وخصم 10%"};
function updateLauncher(){const lang=locale();launcher.textContent=launcherWords[lang];launcher.lang=lang;launcher.dir=lang==="ar"?"rtl":"ltr";}
updateLauncher();launcher.addEventListener("click",()=>mount(true));document.body.append(launcher);
window.addEventListener("tog-language-change",updateLauncher);new MutationObserver(updateLauncher).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
if(uuid(incomingInvite))setTimeout(()=>{if(!busy())mount(true)},700);
if(!eligible())return;
timer=setInterval(()=>{
 const now=Date.now(),delta=Math.min(1500,now-previous);previous=now;
 if(!eligible()){clearInterval(timer);return}
 if(document.visibilityState==="visible"){elapsed+=delta;set("sessionStorage",elapsedKey,elapsed)}
 if(elapsed>=15000&&!busy()){clearInterval(timer);mount()}
},500);
})();