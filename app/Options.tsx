"use client"
import { ShoppingCart } from "lucide-react"
import {useState} from "react"
import {Extras,available,priced} from "@/lib/options"
export function Options({p,add,controls,qty=1}:{controls?:React.ReactNode,qty?:number,p:Extras&{price:number},add:(s:number[][],note:string)=>void}){
 const [s,S]=useState<number[][]>((p.groups||[]).map(()=>[])),[note,N]=useState("")
 const line=priced(p,s)
 return <div style={{display:"grid",gap:10}}>

 {p.groups?.map((g,i)=><fieldset key={i}><legend>{g.name} · {g.min?"مطلوب":"اختياري"} ({g.min}–{g.max})</legend>{g.options.map((o,j)=><label key={j} style={{display:"block",padding:6}}><input type="checkbox" checked={s[i].includes(j)} disabled={g.max>1&&!s[i].includes(j)&&s[i].length>=g.max} onChange={e=>S(s.map((ids,k)=>i!==k?ids:e.target.checked?g.max===1?[j]:[...ids,j]:ids.filter(id=>id!==j)))}/> {o.name} {o.price?"+"+o.price+" د.أ":"مجاناً"}</label>)}</fieldset>)}
 <details className="item-note" open={!!p.groups?.length}><summary>ملاحظة للصنف</summary><input className="field" placeholder="ملاحظة للصنف" value={note} maxLength={250} onChange={e=>N(e.target.value)}/></details>
 <div className="item-buy">{controls}<button className="add-button" disabled={!line||!available(p)} onClick={()=>add(s,note)}><ShoppingCart size={18}/>{!available(p)?"غير متوفر":line?!p.groups?.length&&qty===1?"أضف للسلة":"أضف للسلة · "+(line.price*qty).toFixed(3).replace(/(\.\d\d)0$/,"$1")+" د.أ":"أكمل الخيارات المطلوبة"}</button></div></div>
}
export function EditOptions({value,onChange}:{value:Extras,onChange:(x:Extras)=>void}){
 const groups=value.groups||[],save=(patch:Extras)=>onChange({...value,...patch})
 return <details><summary>الإضافات والمكونات وساعات التوفر</summary>
 <input className="field" placeholder="المكونات" value={value.ingredients||""} onChange={e=>save({ingredients:e.target.value})}/>
 <input className="field" placeholder="مسببات الحساسية" value={value.allergens||""} onChange={e=>save({allergens:e.target.value})}/>
 <label>متاح من (عمّان)<input type="time" value={value.start||""} onChange={e=>save({start:e.target.value})}/></label>
 <label>إلى<input type="time" value={value.end||""} onChange={e=>save({end:e.target.value})}/></label>
 {groups.map((g,i)=>{function update(p:Partial<typeof g>){save({groups:groups.map((x,k)=>k===i?{...g,...p}:x)})}
 return <fieldset key={i} style={{marginBlock:12}}><input className="field" placeholder="اسم المجموعة مثل الحجم" value={g.name} onChange={e=>update({name:e.target.value})}/>
 <label>أقل عدد (٠ اختياري)<input type="number" min="0" value={g.min} onChange={e=>update({min:+e.target.value})}/></label><label>أقصى عدد<input type="number" min="1" value={g.max} onChange={e=>update({max:+e.target.value})}/></label>
 {g.options.map((o,j)=><div key={j} style={{display:"grid",gridTemplateColumns:"1fr 30% auto"}}><input className="field" placeholder="الخيار" value={o.name} onChange={e=>update({options:g.options.map((v,k)=>j===k?{...v,name:e.target.value}:v)})}/><input className="field" type="number" min="0" step=".001" aria-label="سعر الإضافة" value={o.price} onChange={e=>update({options:g.options.map((v,k)=>j===k?{...v,price:+e.target.value}:v)})}/><button onClick={()=>update({options:g.options.filter((_,k)=>k!==j)})}>×</button></div>)}
 <button className="cat" onClick={()=>update({options:[...g.options,{name:"",price:0}]})}>+ خيار</button><button className="cat" onClick={()=>save({groups:groups.filter((_,k)=>i!==k)})}>حذف المجموعة</button></fieldset>})}
 <button className="cat" onClick={()=>save({groups:[...groups,{name:"",min:0,max:1,options:[{name:"",price:0}]}]})}>+ مجموعة خيارات</button></details>
}