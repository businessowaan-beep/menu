import type {NextRequest} from "next/server";
const PLATFORM_HOSTS=new Set(["qmenu.com.de","www.qmenu.com.de","menu.sowwanjo.online","menustore.vercel.app","menustore-sow13.vercel.app"]);
export function hostOf(req:NextRequest){return (req.headers.get("x-forwarded-host")||req.headers.get("host")||req.nextUrl.hostname).split(",")[0].trim().toLowerCase().replace(/:\d+$/,"");}
export function isPlatformHost(host:string){return PLATFORM_HOSTS.has(host)||(host.endsWith(".vercel.app")&&host.startsWith("menustore-"))||host==="localhost"||host==="127.0.0.1";}

