"use client"
import {useEffect,useState} from "react"
export function Offers({slug}:{slug:string}){
 const [rows,R]=useState<any[]>([]),[products,P]=useState<any[]>([]),[message,M]=useState("")
 const headers={"x-tenant-slug":slug,"Content-Type":"application/json"}
 async function load(b?:any){try{const r=await fetch("/api/admin/offers",{headers,method:b?"POST":"GET",body:b?JSON.stringify(b):undefined});if(!r.ok)throw Error();R(await r.json());M(b?"تم الحفظ":"")}catch{M("تحقق من الرمز والتاريخ والشروط")}}
 useEffect(()=>{load();fetch("/api/admin/products",{headers}).then(r=>r.json()).then(d=>P(d.products||[])).catch(()=>{})},[slug])
 return <details><summary>العروض والكوبونات</summary><form style={{display:"grid",gap:8}} onSubmit={e=>{e.preventDefault();const b:any=Object.fromEntries(new FormData(e.currentTarget));for(const k of ["value","minimum","cap","free","limit","perCustomer"])b[k]=Number(b[k]);for(const k of ["start","end"])b[k]=new Date(b[k]).toISOString();load(b)}}>
 <input name="code" placeholder="الرمز، اتركه فارغاً لعرض تلقائي"/><select name="kind"><option value="percent">نسبة مئوية</option><option value="fixed">مبلغ ثابت</option><option value="bundle">اشترِ كمية واحصل على أخرى من نفس الصنف</option></select>
 {Object.entries({value:"قيمة الخصم أو كمية الشراء",free:"الكمية المجانية ضمن السلة",minimum:"الحد الأدنى",cap:"سقف الخصم",limit:"عدد الاستخدامات",perCustomer:"لكل عميل"}).map(([k,l])=><label key={k}>{l}<input name={k} type="number" defaultValue={k==="free"?1:0} min={0} step="any"/></label>)}
 <small>٠ يعني بلا حد للسقف وعدد الاستخدامات</small><input name="category" placeholder="اسم التصنيف (اختياري)"/><select name="product"><option value="">كل الأصناف</option>{products.map(p=><option key={p._id} value={p._id}>{p.name}</option>)}</select>
 <label>من<input required name="start" type="datetime-local"/></label><label>إلى<input required name="end" type="datetime-local"/></label>
 <button className="cat">إنشاء</button></form>{message}
 {rows.map(r=><p key={r._id}>{r.code||"تلقائي"} · {r.value} · استخدامات {r.used} <button className="cat" onClick={()=>load({id:r._id,active:!r.active})}>{r.active?"تعطيل":"تفعيل"}</button></p>)}</details>
}