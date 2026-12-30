import {getDb} from "./db";
import {createHash} from "node:crypto";
export async function limited(req:Request,key:string,max:number){
 const ip=req.headers.get("x-real-ip")||req.headers.get("x-forwarded-for")?.split(",")[0]||"local";
 const _id=createHash("sha256").update([key,ip,Math.floor(Date.now()/60000)].join("|")).digest("hex");
 const r=await(await getDb()).collection("adminLoginAttempts").findOneAndUpdate({_id:_id as any},{$inc:{count:1},$setOnInsert:{expireAt:new Date(Date.now()+120000)}},{upsert:true,returnDocument:"after"});
 return (r?.count||0)>max
}