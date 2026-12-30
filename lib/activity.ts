import type {ClientSession,Db} from "mongodb"

export async function loggedWrite<T>(db:Db,slug:string,type:string,details:Record<string,unknown>,write:(session:ClientSession)=>Promise<T>){
 return db.client.withSession(session=>session.withTransaction(async()=>{
  const result=await write(session)
  if(!result)return result
  const store=await db.collection("tenants").findOne({slug},{session,projection:{adminUsername:1}})
  await db.collection("platform_activity").insertOne({slug,type,details,actor:store?.adminUsername||"مدير المتجر",createdAt:new Date()},{session})
  return result
 }))
}
