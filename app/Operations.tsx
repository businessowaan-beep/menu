"use client"
import {Offers} from "./Offers"
import {useState,useEffect} from "react"
export function OperationSettings({slug,section,print,config,save}:any){
const [paper,P]=useState(config.printing||{width:"80",font:14,margin:3})
return <div className="operation-preferences">
 {section==="promotions"&&<><label><input type="checkbox" checked={!!config.promotions} onChange={e=>save({promotions:e.target.checked})}/> تفعيل العروض</label><Offers slug={slug}/></>}
 {section==="reviews"&&<label><input type="checkbox" checked={!!config.reviews} onChange={e=>save({reviews:e.target.checked})}/> تفعيل التقييمات</label>}
 {section==="printing"&&<div className="paper-settings"><h3>إعدادات الطباعة</h3><label>ورق<select value={paper.width} onChange={e=>P({...paper,width:e.target.value})}>{["58","80","A4"].map(w=><option key={w}>{w}</option>)}</select></label>
 <label>الخط<input type="number" min={9} max={24} value={paper.font} onChange={e=>P({...paper,font:+e.target.value})}/></label><label>الهامش بالملم<input type="number" min={0} max={12} value={paper.margin} onChange={e=>P({...paper,margin:+e.target.value})}/></label>
 <button className="cat" onClick={()=>save({printing:paper})}>حفظ إعدادات الطباعة</button><button className="cat" onClick={()=>print({orderNumber:"TEST",items:[{name:"صنف تجريبي",quantity:1,price:1}],total:1,createdAt:new Date()},false,paper)}>معاينة وطباعة تجريبية</button></div>}
{section==="kds"&&<label><input type="checkbox" checked={!!config.kds} onChange={e=>save({kds:e.target.checked})}/> تفعيل شاشة المطبخ</label>}
</div>}
export function Operations({slug,status,print}:any){
 const [open,O]=useState(false),[rows,R]=useState<any[]>([]),[error,E]=useState("")
 useEffect(()=>{if(!open)return;let active=true,timer:number
 async function refresh(){try{const r=await fetch("/api/admin/tools?mode=kds",{headers:{"x-tenant-slug":slug},cache:"no-store"});if(!r.ok)throw Error();const d=await r.json();if(active){R(d.orders);E("")}}catch{if(active){R([]);E("تعذر الوصول إلى شاشة المطبخ")}}finally{if(active)timer=window.setTimeout(refresh,5000)}}
 refresh();return()=>{active=false;clearTimeout(timer)}},[open,slug])
 return <div style={{display:"flex",flexWrap:"wrap",gap:12,marginBlock:16}}>
<button className="cat" onClick={()=>O(true)}>فتح شاشة المطبخ</button>
 {open&&<section style={{position:"fixed",inset:0,zIndex:5000,overflow:"auto",background:"#152524",padding:18,color:"white"}} dir="rtl"><button className="cat" onClick={()=>O(false)}>إغلاق</button> المطبخ · {rows.length} {error}
 <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(280px,100%),1fr))",gap:16,marginTop:16}}>
 {rows.map(o=><article key={o._id} style={{background:o.status==="ready"?"#bbf7d0":"#fff",color:"#112",borderRadius:16,padding:20,fontSize:20}}>
 <b>{o.orderNumber}</b> · {Math.floor((Date.now()-Date.parse(o.createdAt))/60000)} د
 <p>{o.tableNumber?"طاولة "+o.tableNumber:o.fulfillmentType==="delivery"?"توصيل":"استلام"} · {({new:"جديد",confirmed:"مقبول",preparing:"قيد التحضير",ready:"جاهز"} as Record<string,string>)[o.status]}</p>
 {o.items.map((i:any,j:number)=><div key={j} style={{borderTop:"1px solid #ddd",paddingBlock:10}}>{i.quantity} × {i.name} {i.choices?.join("، ")} <strong>{i.note}</strong></div>)}<p>{o.notes}</p>
 {o.status!=="ready"&&<button className="cat" onClick={()=>status(o._id,o.status==="preparing"?"ready":o.status==="new"?"confirmed":"preparing")}>{o.status==="preparing"?"جاهز":o.status==="new"?"قبول":"بدء التحضير"}</button>}</article>)}</div></section>}
 </div>
}