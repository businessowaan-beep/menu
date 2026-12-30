import {Db,ClientSession} from "mongodb"
import {access} from "./access"
export function amount(rule:any,items:any[],subtotal:number){
 const eligible=items.filter(i=>(!rule.category||i.category===rule.category)&&(!rule.product||i.productId===rule.product))
 const base=eligible.reduce((s,i)=>s+i.price*i.quantity,0)
 if(!base||subtotal<rule.minimum)return 0
 const discount=rule.kind==="percent"?base*rule.value/100:rule.kind==="fixed"?rule.value:eligible.reduce((s,i)=>s+Math.floor(i.quantity/(rule.value+rule.free))*rule.free*i.price,0)
 return Math.round(Math.min(base,discount,rule.cap||base)*1000)/1000
}
export async function offer(db:Db,tenantId:string,code:string,items:any[],subtotal:number){
 const config=await db.collection("store_tools").findOne({tenantId})
 if(!config?.promotions||!(await access(tenantId)).features.promotions)return null
 const now=new Date(),rules=await db.collection("offers").find({tenantId,code,active:true,start:{$lte:now},end:{$gt:now}}).toArray()
 return rules.map(rule=>({rule,discount:amount(rule,items,subtotal)})).filter(x=>x.discount&&(!x.rule.limit||x.rule.used<x.rule.limit)).sort((a,b)=>b.discount-a.discount)[0]
}
export async function reserve(db:Db,session:ClientSession,rule:any,phone:string){
 const col=db.collection("offers"),now=new Date()
 const r=await col.updateOne({_id:rule._id,tenantId:rule.tenantId,active:true,start:{$lte:now},end:{$gt:now},...(rule.limit?{used:{$lt:rule.limit}}:{})},{$inc:{used:1}},{session})
 if(!r.modifiedCount)throw Error("offer")
 if(rule.perCustomer){
 const _id=(String(rule._id)+":"+phone.replace(/\D/g,"").slice(-9)) as any
 const row=await db.collection("coupon_usage").findOneAndUpdate({_id,tenantId:rule.tenantId},{$inc:{uses:1}},{upsert:true,session,returnDocument:"after"})
 if(!row||row.uses>rule.perCustomer)throw Error("offer")
 }
}