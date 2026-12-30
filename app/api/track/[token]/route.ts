import {enabled} from "@/lib/access"
import {getDb} from "@/lib/db"
import {hostOf,isPlatformHost} from "@/lib/hosts"
import {NextRequest} from "next/server"
import {limited} from "@/lib/throttle"
export async function GET(req:NextRequest,{params}:{params:Promise<{token:string}>}){
 const {token}=await params
 if(!/^[0-9a-f]{64}$/.test(token))return new Response(null,{status:404})
 if(await limited(req,"track",240))return new Response(null,{status:429})
 const db=await getDb()
 const o=await db.collection("orders").findOne({trackingToken:token})
 if(!o||(!isPlatformHost(hostOf(req))&&req.headers.get("x-mapped-store")!==o.tenantId))return new Response(null,{status:404})
 const {orderNumber,status,createdAt,updatedAt,total,history,prepTimeMinutes,paymentMethod,paymentStatus,discount}=o
 const canReview=status==="completed"&&!o.review&&await enabled(o.tenantId,"reviews")
 if(req.method==="POST"){
 const b=await req.json().catch(()=>null)
 if(!canReview||!Number.isInteger(b?.score)||b.score<1||b.score>5||typeof b.comment!=="string"||b.comment.length>500)return new Response(null,{status:400})
 const result=await db.collection("orders").updateOne({_id:o._id,tenantId:o.tenantId,status:"completed",review:{$exists:false}},{$set:{review:{score:b.score,comment:b.comment.trim(),at:new Date()}}})
 return new Response(null,{status:result.modifiedCount?204:409})
 }
 return Response.json({canReview,orderNumber,status,createdAt,updatedAt,total,history,prepTimeMinutes,paymentMethod,paymentStatus,discount,slug:o.tenantId,items:o.items.map(({name,quantity,price,choices}:any)=>({name,quantity,price,choices}))},{headers:{"Cache-Control":"private, no-store"}})
}
export const POST=GET
