import {getDb} from "./db"
import {overrides} from "./features"
export async function access(slug:string){
 const db=await getDb(),t=await db.collection("tenants").findOne({slug}),p=t?.planId?await db.collection("platform_plans").findOne({_id:t.planId,active:{$ne:false},deletedAt:{$exists:false}}):null
 const features:Record<string,boolean>={...overrides(p?.features),...overrides(t?.overrides)}
 return {features,limit:Number(p?.limits?.items)||0}
}
export async function enabled(tenantId:string,key:string){
 const cfg=await (await getDb()).collection("store_tools").findOne({tenantId})
 return Boolean(cfg?.[key]&&(await access(tenantId)).features[key])
}
