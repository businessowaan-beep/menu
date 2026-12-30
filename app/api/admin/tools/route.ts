import {getAdminTenantId} from "@/lib/auth"
import {getDb} from "@/lib/db"
import {access} from "@/lib/access"
async function handle(req:Request){
 const tenantId=await getAdminTenantId();if(!tenantId)return new Response(null,{status:401})
 const db=await getDb(),{features}=await access(tenantId),col=db.collection("store_tools")
 const cfg=await col.findOne({tenantId})
 const mode=new URL(req.url).searchParams.get("mode")
 if(mode==="activity"){
 const items=await db.collection("platform_activity").find({slug:tenantId,actor:{$exists:true}},{projection:{actor:1,type:1,createdAt:1,details:1}}).sort({createdAt:-1}).limit(100).toArray()
 return Response.json({items},{headers:{"Cache-Control":"no-store"}})
 }
 if(mode==="kds"){
 if(!features.kds||!cfg?.kds)return new Response(null,{status:403})
 const orders=await db.collection("orders").find({tenantId,status:{$in:["new","confirmed","preparing","ready"]}},{projection:{orderNumber:1,status:1,createdAt:1,items:1,notes:1,tableNumber:1,fulfillmentType:1}}).sort({createdAt:1}).limit(200).toArray()
 return Response.json({orders},{headers:{"Cache-Control":"no-store"}})
 }
 if(req.method==="POST"){
 const b=await req.json().catch(()=>null)
 if(!b)return new Response(null,{status:400})
 const patch:any={}
 for(const k of ["kds","reviews","printing","promotions"]){
 if(!(k in b))continue
 if(!features[k])return new Response(null,{status:403})
 if(k==="printing"){
 const {width,margin,font}=b.printing||{}
 if(!["58","80","A4"].includes(width)||!Number.isInteger(margin)||margin<0||margin>12||!Number.isInteger(font)||font<9||font>24)return new Response(null,{status:400})
 patch.printing={width,margin,font}
 }else patch[k]=b[k]===true
 }
 await col.updateOne({tenantId},{$set:patch,$setOnInsert:{_id:tenantId as any}},{upsert:true})
 }
 return Response.json({features,config:await col.findOne({tenantId})},{headers:{"Cache-Control":"no-store"}})
}
export {handle as GET,handle as POST}