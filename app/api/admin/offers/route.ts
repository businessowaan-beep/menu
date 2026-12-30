import {getAdminTenantId} from "@/lib/auth"
import {getDb} from "@/lib/db"
import {access} from "@/lib/access"
import {ObjectId} from "mongodb"
async function handle(req:Request){
 const tenantId=await getAdminTenantId();if(!tenantId||!(await access(tenantId)).features.promotions)return new Response(null,{status:403})
 const db=await getDb(),col=db.collection("offers")
 if(req.method==="POST"){
 const b=await req.json().catch(()=>null)
 if(!b)return new Response(null,{status:400})
 if(b.id&&ObjectId.isValid(b.id)){const r=await col.updateOne({tenantId,_id:new ObjectId(b.id)},{$set:{active:b.active===true}});if(!r.matchedCount)return new Response(null,{status:404})}
 else{
 const {kind,value,minimum,cap,limit,free,perCustomer}=b,start=new Date(b.start),end=new Date(b.end),code=String(b.code||"").trim().toUpperCase(),category=String(b.category||"").trim(),product=String(b.product||"")
 if(!/^[A-Z0-9_-]{0,32}$/.test(code)||!(start<end)||!["fixed","percent","bundle"].includes(kind)||![minimum,cap,value].every(x=>Number.isFinite(x)&&x>=0)||![limit,perCustomer,free].every(x=>Number.isSafeInteger(x)&&x>=0)||!value||kind==="percent"&&value>100||kind==="bundle"&&(!Number.isSafeInteger(value)||!free)||product&&(!ObjectId.isValid(product)||!await db.collection("products").findOne({tenantId,_id:new ObjectId(product)})))return new Response(null,{status:400})
 try{await col.insertOne({tenantId,code,kind,value,minimum,cap,limit,perCustomer,free,start,end,product,category,active:true,used:0})}catch{return new Response(null,{status:409})}
 }}
 return Response.json(await col.find({tenantId}).sort({_id:-1}).toArray())
}
export {handle as GET,handle as POST}