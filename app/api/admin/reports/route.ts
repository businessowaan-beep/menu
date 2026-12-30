import {access} from "@/lib/access"
import {NextRequest,NextResponse} from "next/server";import {getDb} from "@/lib/db";import {getAdminTenantId} from "@/lib/auth";
export const runtime="nodejs";export const dynamic="force-dynamic";
export async function GET(req:NextRequest){const tenantId=await getAdminTenantId();if(!tenantId)return NextResponse.json({error:"Unauthorized"},{status:401});const q=req.nextUrl.searchParams,from=q.get("from"),to=q.get("to"),status=q.get("status")||"all",filter:any={tenantId};if(from||to){filter.createdAt={};if(from)filter.createdAt.$gte=new Date(from+"T00:00:00+03:00");if(to)filter.createdAt.$lte=new Date(to+"T23:59:59.999+03:00")}if(status!=="all")filter.status=status;
const page=Number(q.get("page")||1),size=250
if(!Number.isSafeInteger(page)||page<1||Object.values(filter.createdAt||{}).some(d=>isNaN(Number(d)))||(from&&to&&from>to))return NextResponse.json({error:"راجع الفترة والصفحة"},{status:400})
const {features}=await access(tenantId),db=await getDb()
const orders:any[]=[],stats:Record<string,Map<string,number>>={}
const add=(k:string,v:string,n:number)=>{const m=stats[k]??=new Map();m.set(v,(m.get(v)||0)+Number(n||0))}
let allOrders=0,accepted=0,completed=0,cancelled=0,pending=0,revenue=0,ratings=0,stars=0,discounts=0,gross=0
const cursor=db.collection("orders").find(filter).sort({createdAt:-1,_id:-1}).project({
 orderNumber:1,createdAt:1,customerName:1,customerPhone:1,status:1,total:1,discount:1,subtotal:1,fulfillmentType:1,tableNumber:1,paymentMethod:1,coupon:1,offerId:1,
 "items.name":1,"items.quantity":1,"items.category":1,...(features.reviews?{review:1}:{})
})
for await(const o of cursor){
 if(Math.floor(allOrders++/size)===page-1)orders.push(o)
 if(o.status==="cancelled")cancelled++
 if(o.status==="new")pending++
 if(!["confirmed","preparing","ready","out_for_delivery","completed"].includes(o.status))continue
 if(o.status==="completed"){
 completed++
 if(o.review?.score){ratings++;stars+=Number(o.review.score);add("توزيع التقييمات",o.review.score+" ★",1)}
 }
 accepted++
 revenue+=Math.round(Number(o.total||0)*1000)
 discounts+=Math.round(Number(o.discount||0)*1000)
 gross+=Math.round(Number(o.subtotal??(Number(o.total||0)+Number(o.discount||0)))*1000)
 if(!features.analytics)continue
 if(o.discount){const deal=o.coupon||"عرض تلقائي "+String(o.offerId||"").slice(-6);add("مرات استخدام العروض",deal,1);add("قيمة خصم العروض",deal,o.discount)}
 const d=new Date(+new Date(o.createdAt)+10800000);if(isNaN(+d))continue
 const day=d.toISOString();add("ساعات الذروة",day.slice(11,13)+":00",1);add("المبيعات اليومية",day.slice(0,10),o.total);add("المبيعات الشهرية",day.slice(0,7),o.total);d.setUTCDate(d.getUTCDate()-d.getUTCDay());add("أسبوع يبدأ في",d.toISOString().slice(0,10),o.total);add("الدفع",String(o.paymentMethod||"cash"),o.total);add("الخصومات","الإجمالي",o.discount||0)
 for(const i of o.items||[]){add("الأصناف",i.name,i.quantity);add("الفئات",i.category||"أخرى",i.quantity)}

}
const analytics=Object.entries(stats).map(([label,m])=>({label,rows:[...m].sort((a,b)=>b[1]-a[1]).slice(0,10)}))
if(stats["الأصناف"])analytics.push({label:"الأقل طلباً بين الأصناف المباعة",rows:[...stats["الأصناف"]].sort((a,b)=>a[1]-b[1]).slice(0,10)})
return NextResponse.json({page,pages:Math.ceil(allOrders/size),analytics,orders,summary:{orders:accepted,acceptedOrders:accepted,completed,pending,revenue:revenue/1000,gross:gross/1000,discounts:discounts/1000,average:accepted?revenue/1000/accepted:0,cancelled,allOrders,ratings,averageRating:ratings?stars/ratings:null}},{headers:{"Cache-Control":"no-store"}})
}
