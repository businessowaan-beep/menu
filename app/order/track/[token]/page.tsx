"use client"
import {use,useEffect,useState} from "react"
const labels:Record<string,string>={new:"بانتظار قبول المتجر",confirmed:"تم التأكيد",preparing:"قيد التحضير",ready:"جاهز",out_for_delivery:"في الطريق",completed:"مكتمل",cancelled:"ملغى"}
export default function Track({params}:{params:Promise<{token:string}>}){
 const {token}=use(params),[o,set]=useState<any>(),[wa,W]=useState(""),[msg,M]=useState(""),[error,E]=useState("")
 useEffect(()=>{let active=true,timer:number
 try{W(sessionStorage.getItem("wa:"+token)||"")}catch{}
 async function refresh(){try{const r=await fetch("/api/track/"+token,{cache:"no-store",referrerPolicy:"no-referrer"})
 if(!r.ok)throw Error(r.status===404?"رابط الطلب غير صالح":"تعذر التحديث، سنحاول مجدداً")
 const d=await r.json();if(active){set(d);E("")}
 }catch(e){if(active)E((e as Error).message)}finally{if(active)timer=window.setTimeout(refresh,15000)}}
 refresh();return()=>{active=false;clearTimeout(timer)}},[token])
 async function copy(v:string){try{await navigator.clipboard.writeText(v);M("تم النسخ")}catch{M(v)}}
 return <main dir="rtl" style={{minHeight:"100dvh",background:"#f7f5ef",padding:"5vh 4vw",color:"#232924"}}><section style={{background:"white",maxWidth:500,margin:"auto",padding:"clamp(20px,5vw,36px)",borderRadius:24,display:"grid",gap:14,overflowWrap:"anywhere",boxShadow:"0 15px 55px #33261112"}}>
 {error&&<p role="alert">{error}</p>}{!o&&!error&&"جارٍ تحميل طلبك…"}{o&&<>
 <small>تم تسجيل طلبك</small><h1 dir="ltr" style={{fontSize:26,textAlign:"right"}}>{o.orderNumber}</h1>
 <strong aria-live="polite" style={{color:"#11654e"}}>{labels[o.status]} {o.prepTimeMinutes&&o.status==="preparing"?o.prepTimeMinutes+" دقيقة":""}</strong>
 <time>{new Date(o.createdAt).toLocaleString("ar-JO")}</time>
 {o.items.map((i:any,k:number)=><div key={k} style={{display:"flex",justifyContent:"space-between",gap:12}}><span>{i.quantity} × {i.name} {i.choices?.join("، ")}</span><b>{(i.quantity*i.price).toFixed(3)}</b></div>)}
 {!!o.discount&&<span>خصم {o.discount} د.أ</span>}<strong>الإجمالي {o.total.toFixed(3)} د.أ</strong>
 <span>{o.paymentMethod==="cliq"?"CliQ · بانتظار التحقق":"كاش عند الاستلام"}</span>
 {wa.startsWith("https://wa.me/")&&<a style={{background:"#12624a",color:"white",borderRadius:16,padding:14,textAlign:"center"}} href={wa} target="_blank" rel="noopener noreferrer">إرسال الطلب عبر واتساب</a>}
 <button onClick={()=>copy(o.orderNumber)}>نسخ رقم الطلب</button><button onClick={()=>copy(location.href)}>نسخ رابط المتابعة الخاص</button><small role="status">{msg}</small>
 {o.canReview&&<form onSubmit={async e=>{e.preventDefault();const d=new FormData(e.currentTarget);try{const r=await fetch("/api/track/"+token,{method:"POST",body:JSON.stringify({score:Number(d.get("score")),comment:d.get("comment")})});if(!r.ok)throw Error();set({...o,canReview:false});M("شكراً لتقييمك")}catch{M("تعذر إرسال التقييم")}}}><label>تقييم الطلب <select name="score">{[5,4,3,2,1].map(v=><option key={v} value={v}>{v} ★</option>)}</select></label><input name="comment" placeholder="ملاحظاتك" maxLength={500}/><button>إرسال التقييم</button></form>}{o.history?.map((h:any,i:number)=><small key={i}>{labels[h.status]} · {new Date(h.at).toLocaleString("ar-JO")}</small>)}
 <a referrerPolicy="no-referrer" href={location.hostname.endsWith("qmenu.com.de")||location.hostname.endsWith("vercel.app")||["localhost","127.0.0.1","menu.sowwanjo.online"].includes(location.hostname)?"/"+o.slug:"/"}>العودة إلى القائمة</a></>}
 </section></main>
}