import {access} from "@/lib/access"
import {NextRequest,NextResponse} from "next/server";import {getDb} from "@/lib/db";import {getAdminTenantId} from "@/lib/auth";
export const runtime="nodejs";export const dynamic="force-dynamic";
export async function GET(req:NextRequest){const tenantId=await getAdminTenantId();if(!tenantId)return NextResponse.json({error:"Unauthorized"},{status:401});const q=req.nextUrl.searchParams,from=q.get("from"),to=q.get("to"),status=q.get("status")||"all",filter:any={tenantId};if(from||to){filter.createdAt={};if(from)filter.createdAt.$gte=new Date(from+"T00:00:00+03:00");if(to)filter.createdAt.$lte=new Date(to+"T23:59:59.999+03:00")}if(status!=="all")filter.status=status;const orders=await(await getDb()).collection("orders").find(filter).project({trackingToken:0,requestId:0,pushSubscription:0}).sort({createdAt:-1}).limit(5001).toArray();const truncated=orders.length>5000;if(truncated)orders.pop();const accepted=orders.filter(o=>["confirmed","preparing","ready","out_for_delivery","completed"].includes(String(o.status))),pending=orders.filter(o=>o.status==="new"),cancelled=orders.filter(o=>o.status==="cancelled"),revenue=accepted.reduce((s,o)=>s+Number(o.total||0),0);const stats:Record<string,Map<string,number>>={}
 if((await access(tenantId)).features.analytics){
 const add=(k:string,v:string,n:number)=>{const m=stats[k]??=new Map();m.set(v,(m.get(v)||0)+n)}
 for(const o of accepted){
 const d=new Date(+new Date(o.createdAt)+10800000);if(isNaN(+d))continue
 const day=d.toISOString();add("ساعات الذروة",day.slice(11,13)+":00",1);add("المبيعات اليومية",day.slice(0,10),o.total);add("المبيعات الشهرية",day.slice(0,7),o.total);d.setUTCDate(d.getUTCDate()-d.getUTCDay());add("أسبوع يبدأ في",d.toISOString().slice(0,10),o.total);add("الدفع",String(o.paymentMethod||"cash"),o.total);add("الخصومات","الإجمالي",o.discount||0)
 for(const i of o.items||[]){add("الأصناف",i.name,i.quantity);add("الفئات",i.category||"أخرى",i.quantity)}
 }}
 const analytics=Object.entries(stats).map(([label,m])=>({label,rows:[...m].sort((a,b)=>b[1]-a[1]).slice(0,10)}))
 return NextResponse.json({analytics,truncated,orders:orders.map(o=>({...o,_id:String(o._id)})),summary:{orders:accepted.length,acceptedOrders:accepted.length,pending:pending.length,revenue,average:accepted.length?revenue/accepted.length:0,cancelled:cancelled.length,allOrders:orders.length}},{headers:{"Cache-Control":"no-store"}})}
