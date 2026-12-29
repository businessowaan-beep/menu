"use client";
import {useEffect,useMemo,useState} from "react";
import {createPortal} from "react-dom";
import {LayoutDashboard,Store,Wallet,Settings,Activity,Plus,Search,RefreshCw,LogOut,ArrowRight,ArrowLeft,ExternalLink,Save,ShieldCheck,CalendarClock,Users,Eye,EyeOff,CheckCircle2,AlertTriangle,Globe,Phone,Mail,Link2,Package,Palette,BarChart3,Megaphone,Ticket,Crown,QrCode,Menu,X,PanelLeftClose,PanelLeftOpen} from "lucide-react";
type StoreRow={_id:string;slug:string;name:string;nameAr?:string;nameEn?:string;adminEmail?:string;phone?:string;city?:string;logoUrl?:string;planId?:string;industry?:string;status:string;adminUsername:string;subscription?:{durationMonths:number;startsAt:string;endsAt:string;status:string}};
const emptyForm={name:"",nameAr:"",nameEn:"",slug:"",industry:"general",adminEmail:"",phone:"",city:"",logoUrl:"",planId:"",username:"",password:"",months:"1",customMonths:"1"};
const industries=[{value:"restaurant",label:"مطعم"},{value:"supermarket",label:"سوبرماركت وبقالة"},{value:"cafe",label:"كافيه ومقهى"},{value:"sweets_bakery",label:"حلويات ومخابز"},{value:"clothing",label:"ملابس وأزياء"},{value:"electronics",label:"إلكترونيات وأجهزة"},{value:"beauty",label:"عطور ومستحضرات تجميل"},{value:"pharmacy",label:"صيدلية"},{value:"produce",label:"خضار وفواكه"},{value:"meat_poultry",label:"لحوم ودواجن"},{value:"furniture",label:"أثاث ومفروشات"},{value:"flowers_gifts",label:"ورد وهدايا"},{value:"books_stationery",label:"مكتبة وقرطاسية"},{value:"services",label:"خدمات ومهن"},{value:"general",label:"متجر عام"}];
const field:React.CSSProperties={width:"100%",padding:"12px 14px",border:"1px solid #e2e8f0",borderRadius:12,background:"#fff",fontSize:14,outline:"none",boxSizing:"border-box",color:"#172033"};
const label:React.CSSProperties={display:"block",fontSize:13,fontWeight:700,color:"#475569",marginBottom:7};
export default function SuperAdminPage(){
 const[auth,A]=useState(false),[checking,C]=useState(true),[username,U]=useState(""),[password,P]=useState(""),[showPass,SP]=useState(false),[error,E]=useState(""),[notice,N]=useState(""),[stores,S]=useState<StoreRow[]>([]),[settings,SS]=useState<any>({platformName:"SOWWAN MENU STORE",supportEmail:"",supportPhone:"",currency:"JOD",defaultSubscriptionMonths:1,maintenanceMode:false}),[tab,T]=useState("overview"),[mobileMenuOpen,MM]=useState(false),[sidebarCollapsed,SC]=useState(false),[busy,B]=useState(false),[query,Q]=useState(""),[statusFilter,SF]=useState("all"),[editing,ED]=useState(""),[cloneSource,CS]=useState(""),[form,F]=useState<any>(emptyForm),[activity,ACT]=useState<any[]>([]),[consoleData,CD]=useState<any>({metrics:{},plans:[],domains:[],themes:[],tickets:[],announcements:[]}),[planForm,PF]=useState<any>({id:"basic",name:"أساسي",price:0,billingPeriod:"monthly",limits:{items:100,branches:1,languages:1,users:1},features:{onlineOrders:false,qr:true,reports:false,customDomain:false,multipleLanguages:false},active:true}),[domainForm,DF]=useState<any>({slug:"",domain:""}),[themeForm,TF]=useState<any>({id:"default",name:"القالب الافتراضي",direction:"rtl",colors:{primary:"#267448",accent:"#F4D35E",background:"#EFF8F0",card:"#FFFFFF",text:"#173326"}}),[announcementForm,AF]=useState<any>({title:"",message:""});
 async function load(){const [r,cr]=await Promise.all([fetch("/api/platform/stores",{cache:"no-store"}),fetch("/api/platform/console",{cache:"no-store"})]);if(r.status===401){A(false);return}if(r.ok){const d=await r.json();S(d.stores||[]);SS(d.settings||settings);A(true)}if(cr.ok)CD(await cr.json())}
 async function loadActivity(){const r=await fetch("/api/platform/activity",{cache:"no-store"});if(r.ok)ACT((await r.json()).items||[])}
 useEffect(()=>{fetch("/api/platform/auth").then(r=>r.json()).then(async d=>{if(d.authenticated){await load();await loadActivity()}C(false)}).catch(()=>C(false))},[]);
 useEffect(()=>{if(!mobileMenuOpen)return;const oldOverflow=document.body.style.overflow;document.body.style.overflow="hidden";const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape")MM(false)};window.addEventListener("keydown",onKey);return()=>{document.body.style.overflow=oldOverflow;window.removeEventListener("keydown",onKey)}},[mobileMenuOpen]);
 useEffect(()=>{const allowed=["overview","stores","subscriptions","plans","domains","themes","reports","users","support","announcements","activity","settings","editor"];const syncFromUrl=()=>{const requestedTab=new URLSearchParams(window.location.search).get("tab");T(allowed.includes(requestedTab||"")?requestedTab!:"overview");MM(false)};syncFromUrl();window.addEventListener("popstate",syncFromUrl);return()=>window.removeEventListener("popstate",syncFromUrl)},[]);
 function navigateTab(id:string,context?:{store?:string;source?:string}){T(id);MM(false);const u=new URL(window.location.href);u.searchParams.set("tab",id);u.searchParams.delete("store");u.searchParams.delete("source");if(context?.store)u.searchParams.set("store",context.store);if(context?.source)u.searchParams.set("source",context.source);window.history.replaceState({}, "",u.toString())}
 useEffect(()=>{if(tab!=="editor"||!stores.length)return;const params=new URLSearchParams(window.location.search);const storeSlug=params.get("store");const sourceSlug=params.get("source");if(storeSlug){const st=stores.find(x=>x.slug===storeSlug);if(st){ED(st.slug);CS("");F({name:st.name,nameAr:st.nameAr||st.name,nameEn:st.nameEn||"",slug:st.slug,industry:st.industry||"general",adminEmail:st.adminEmail||"",phone:st.phone||"",city:st.city||"",logoUrl:st.logoUrl||"",planId:st.planId||"",username:st.adminUsername,password:"",months:"",customMonths:"1"})}}else if(sourceSlug){const st=stores.find(x=>x.slug===sourceSlug);if(st){ED("");CS(st.slug);F({...emptyForm,name:st.name+" - نسخة",nameAr:(st.nameAr||st.name)+" - نسخة",nameEn:st.nameEn||"",slug:st.slug+"-copy",industry:st.industry||"general",planId:st.planId||"",months:"1",customMonths:"1"})}}},[tab,stores]);
  async function login(){B(true);E("");try{const r=await fetch("/api/platform/auth",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username,password})});const d=await r.json();if(!r.ok){E(d.error||"بيانات الدخول غير صحيحة");return}A(true);await load();await loadActivity()}catch{E("تعذر الاتصال بالخادم")}finally{B(false)}}
 function startNew(){ED("");CS("");F({...emptyForm,months:String(settings.defaultSubscriptionMonths||1)});navigateTab("editor");E("");N("")}
 function startEdit(s:StoreRow){ED(s.slug);CS("");F({name:s.name,nameAr:s.nameAr||s.name,nameEn:s.nameEn||"",slug:s.slug,industry:s.industry||"general",adminEmail:s.adminEmail||"",phone:s.phone||"",city:s.city||"",logoUrl:s.logoUrl||"",planId:s.planId||"",username:s.adminUsername,password:"",months:"",customMonths:"1"});navigateTab("editor",{store:s.slug});E("");N("")}
 function startClone(s:StoreRow){ED("");CS(s.slug);F({...emptyForm,name:s.name+" - نسخة",nameAr:(s.nameAr||s.name)+" - نسخة",nameEn:s.nameEn||"",slug:s.slug+"-copy",industry:s.industry||"general",planId:s.planId||"",months:"1",customMonths:"1"});navigateTab("editor",{source:s.slug});E("");N("")}
 async function saveStore(){E("");N("");if(!form.name?.trim()){E("اسم المتجر مطلوب.");return}if(!form.slug?.trim()){E("الرابط المختصر مطلوب.");return}if(!form.username?.trim()){E("اسم مستخدم مدير المتجر مطلوب.");return}if((!editing||form.password)&&String(form.password||"").length<10){E("كلمة المرور يجب أن تكون 10 أحرف على الأقل.");return}B(true);try{const monthsValue=form.months==="custom"?Number(form.customMonths):Number(form.months);const payload=cloneSource?{action:"clone",sourceSlug:cloneSource,...form,industry:form.industry||"general",months:monthsValue}:editing?{slug:editing,name:form.name,industry:form.industry,planId:form.planId,username:form.username,password:form.password||undefined}:{...form,industry:form.industry||"general",months:monthsValue};const r=await fetch("/api/platform/stores",{method:editing?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const d=await r.json();if(!r.ok){E(d.error||"تعذر حفظ المتجر");return}N(cloneSource?"تم إنشاء متجر جديد بإعدادات مستقلة ومن دون نسخ الأصناف أو التصنيفات":editing?"تم حفظ تعديلات المتجر بنجاح":"تم إنشاء المتجر بنجاح");await load();if(!editing){F({...emptyForm});ED("");CS("")}else await loadActivity()}catch{E("تعذر الاتصال بالخادم")}finally{B(false)}}
 async function renew(){if(!editing||!form.months)return;const months=form.months==="custom"?Number(form.customMonths):Number(form.months);if(!Number.isInteger(months)||months<1||months>60){E("مدة التجديد يجب أن تكون بين شهر و60 شهراً.");return}await updateStore(editing,{months});F((v:any)=>({...v,months:""}))}
 async function updateStore(slug:string,patch:any){B(true);E("");N("");try{const r=await fetch("/api/platform/stores",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({slug,...patch})});const d=await r.json();if(!r.ok){E(d.error||"تعذر تنفيذ العملية");return}N("تم حفظ التغيير بنجاح");await load();await loadActivity();if(patch.months)navigateTab("stores")}catch{E("تعذر الاتصال")}finally{B(false)}}
 async function saveSettings(){B(true);E("");N("");try{const r=await fetch("/api/platform/settings",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(settings)});const d=await r.json();if(!r.ok){E(d.error||"تعذر حفظ الإعدادات");return}N("تم حفظ إعدادات المنصة");await load();await loadActivity();}catch{E("تعذر الاتصال")}finally{B(false)}}
 async function logout(){await fetch("/api/platform/auth",{method:"DELETE"});A(false);P("");}
 const filtered=useMemo(()=>stores.filter(s=>(s.name+" "+s.slug+" "+s.adminUsername).toLowerCase().includes(query.toLowerCase())&&(statusFilter==="all"||(statusFilter==="expired"&&!!s.subscription?.endsAt&&new Date(s.subscription.endsAt)<new Date())||(statusFilter==="trial"&&(s.status==="trial"||s.subscription?.status==="trial"))||(statusFilter==="active"&&s.status==="active"&&(!s.subscription?.endsAt||new Date(s.subscription.endsAt)>=new Date()))||(statusFilter==="disabled"&&(s.status==="disabled"||s.status==="archived")))),[stores,query,statusFilter]);
 const active=stores.filter(s=>s.status==="active").length,expired=stores.filter(s=>s.subscription?.endsAt&&new Date(s.subscription.endsAt)<new Date()).length;
 const nav=[{id:"overview",name:"الرئيسية",icon:LayoutDashboard},{id:"stores",name:"العملاء والمتاجر",icon:Store},{id:"subscriptions",name:"الاشتراكات",icon:Wallet},{id:"plans",name:"الباقات والميزات",icon:Package},{id:"domains",name:"الدومينات و QR",icon:Globe},{id:"themes",name:"القوالب والتصميم",icon:Palette},{id:"reports",name:"التقارير والإحصائيات",icon:BarChart3},{id:"users",name:"المستخدمون والصلاحيات",icon:Users},{id:"support",name:"الدعم الفني",icon:Ticket},{id:"announcements",name:"الإعلانات",icon:Megaphone},{id:"activity",name:"سجل النشاط",icon:Activity},{id:"settings",name:"إعدادات المنصة",icon:Settings}];
  const renderSidebar=(extraClass="")=><aside className={"superadmin-sidebar "+extraClass} style={{width:250,background:"#10100e",color:"#fff",padding:"24px 16px",display:"flex",flexDirection:"column",flexShrink:0,minHeight:"100vh",position:"sticky",top:0,alignSelf:"flex-start"}}>
   <div className="superadmin-sidebar-brand" style={{display:"flex",alignItems:"center",gap:11,padding:"4px 8px 28px",borderBottom:"1px solid #26344a"}}><div className="superadmin-sidebar-brand-icon" style={{width:40,height:40,borderRadius:13,background:"#d4b36a",color:"#171510",display:"grid",placeItems:"center"}}><Store size={21}/></div><div className="superadmin-sidebar-brand-copy"><b style={{fontSize:15}}>SOWWAN MENU STORE</b><div style={{fontSize:11,color:"#8fa0b8",marginTop:4}}>SUPER ADMIN</div></div><button type="button" className="superadmin-sidebar-close" aria-label="إغلاق القائمة" onClick={()=>MM(false)}><X size={19}/></button></div>
   <div style={{fontSize:10,color:"#71829b",fontWeight:800,margin:"26px 10px 10px",letterSpacing:1}}>القائمة الرئيسية</div>
   <nav style={{display:"grid",gap:6}}>{nav.map(item=><button key={item.id} className={tab===item.id?"is-active":""} title={sidebarCollapsed?item.name:undefined} aria-label={item.name} onClick={()=>navigateTab(item.id)} style={{display:"flex",alignItems:"center",gap:12,padding:"13px 14px",border:0,borderRadius:12,textAlign:"right",background:tab===item.id?"#d4b36a":"transparent",color:tab===item.id?"#171510":"#e5e1d8",fontWeight:tab===item.id?800:600,cursor:"pointer"}}><item.icon size={18}/>{item.name}{tab===item.id&&<span style={{marginRight:"auto",width:6,height:6,borderRadius:8,background:"#F4D35E"}}/>}</button>)}</nav>
   <div style={{marginTop:"auto",padding:14,borderRadius:14,background:"#1b5a3b",fontSize:12,color:"#aab7ca"}}><div style={{display:"flex",alignItems:"center",gap:8,color:"#fff",fontWeight:700}}><ShieldCheck size={16} color="#F4D35E"/> حساب مدير المنصة</div><p style={{lineHeight:1.7,margin:"8px 0 0"}}>تحكم كامل بالمتاجر والاشتراكات.</p></div>
   <button onClick={()=>{MM(false);logout()}} style={{display:"flex",alignItems:"center",gap:10,padding:13,marginTop:14,border:"1px solid #35435a",borderRadius:12,background:"transparent",color:"#d8e0eb",cursor:"pointer"}}><LogOut size={17}/> تسجيل الخروج</button>
  </aside>;

 if(checking)return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",background:"#f4f6fb",fontFamily:"Arial"}}>جارٍ التحقق من الجلسة…</main>;
 if(!auth)return <main className="superadmin-login-v2" dir="rtl">
  <div className="login-v2-glow login-v2-glow-one"/><div className="login-v2-glow login-v2-glow-two"/>
  <section className="login-v2-layout">
   <div className="login-v2-brand">
    <div className="login-v2-logo"><Store size={25}/></div>
    <div><b>SOWWAN MENU STORE</b><span>PLATFORM CONTROL CENTER</span></div>
   </div>
   <div className="login-v2-copy"><span className="login-v2-kicker"><ShieldCheck size={15}/> بوابة الإدارة المركزية</span><h1>إدارة متاجرك<br/><em>بسهولة وثقة.</em></h1><p>مكان واحد لإدارة المتاجر والعملاء والاشتراكات والباقات، مع تحكم واضح وآمن بكل تفاصيل المنصة.</p><div className="login-v2-points"><span><CheckCircle2 size={16}/> إدارة جميع المتاجر</span><span><CheckCircle2 size={16}/> متابعة الاشتراكات والباقات</span><span><CheckCircle2 size={16}/> تحكم مركزي بصلاحيات المنصة</span></div></div>
   <div className="login-v2-foot">SOWWAN MENU STORE · PLATFORM ADMINISTRATION</div>
   <div className="login-v2-card">
    <div className="login-v2-card-icon"><ShieldCheck size={25}/></div>
    <span className="login-v2-overline">SECURE SIGN IN</span>
    <h2>أهلاً بعودتك</h2><p className="login-v2-subtitle">سجّل الدخول للمتابعة إلى لوحة السوبر أدمن.</p>
    <form onSubmit={e=>{e.preventDefault();login()}}>
     <label className="login-v2-label">اسم المستخدم</label>
     <div className="login-v2-input-wrap"><Users size={18}/><input autoComplete="username" value={username} onChange={e=>U(e.target.value)} placeholder="أدخل اسم المستخدم" required/></div>
     <label className="login-v2-label">كلمة المرور</label>
     <div className="login-v2-input-wrap"><ShieldCheck size={18}/><input type={showPass?"text":"password"} autoComplete="current-password" value={password} onChange={e=>P(e.target.value)} placeholder="أدخل كلمة المرور" required/><button type="button" onClick={()=>SP(!showPass)} aria-label={showPass?"إخفاء كلمة المرور":"إظهار كلمة المرور"}>{showPass?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>
     {error&&<div className="login-v2-error"><AlertTriangle size={16}/>{error}</div>}
     <button className="login-v2-submit" type="submit" disabled={busy}>{busy?<><RefreshCw size={17} className="login-v2-spin"/> جارٍ التحقق…</>:<>تسجيل الدخول <ArrowRight size={18}/></>}</button>
    </form>
    <div className="login-v2-secure"><ShieldCheck size={14}/> دخول آمن ومخصص لمدير المنصة</div>
   </div>
  </section>
 </main>;
 return <><main className={"superadmin-shell"+(mobileMenuOpen?" menu-open":"")+(sidebarCollapsed?" sidebar-collapsed":"")} dir="rtl" style={{minHeight:"100vh",background:"#f3f6fb",fontFamily:"Arial,sans-serif",color:"#172033",display:"flex"}}>
  {renderSidebar("superadmin-desktop-sidebar")}
  <section className="superadmin-content" style={{flex:1,minWidth:0,padding:"26px clamp(16px,3vw,38px) 50px"}}>
   <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,flexWrap:"wrap",marginBottom:28}}><div><div style={{fontSize:11,color:"#267448",fontWeight:800,letterSpacing:1.5}}>SOWWAN MENU STORE / CONTROL PANEL</div><h1 style={{fontSize:26,margin:"8px 0 4px"}}>{nav.find(x=>x.id===tab)?.name||"لوحة التحكم"}</h1><div style={{fontSize:13,color:"#8290a3"}}>إدارة المنصة والمتاجر من لوحة واحدة</div></div><div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:12,color:"#7b8798"}}>مرحباً، مدير المنصة</span><button className="superadmin-collapse-trigger" type="button" title={sidebarCollapsed?"توسيع القائمة":"طي القائمة"} aria-label={sidebarCollapsed?"توسيع القائمة":"طي القائمة"} onClick={()=>SC(v=>!v)}>{sidebarCollapsed?<PanelLeftOpen size={17}/>:<PanelLeftClose size={17}/>}</button><button className="superadmin-refresh" onClick={()=>{load();loadActivity()}} style={{border:"1px solid #e1e7ef",background:"#fff",borderRadius:11,padding:10,cursor:"pointer",color:"#475569"}}><RefreshCw size={17}/></button><button className="superadmin-menu-trigger" aria-label="فتح القائمة" onClick={()=>MM(true)}><Menu size={19}/></button></div></header>
   {(error||notice)&&<div style={{padding:"13px 16px",borderRadius:12,marginBottom:18,background:error?"#fff1f1":"#effaf3",color:error?"#b42318":"#237448",border:"1px solid "+(error?"#ffd3d3":"#cdebd8"),fontSize:13}}>{error||notice}</div>}
   {tab==="overview"&&<>
     <div className="sa-overview-intro"><span>نظرة عامة</span><h2>ملخص المنصة</h2><p>متابعة سريعة لأداء المتاجر والاشتراكات من مكان واحد.</p></div>
     <div className="sa-stats-grid">
      {[{name:"إجمالي المتاجر",value:stores.length,icon:Store,kind:"total"},{name:"متاجر نشطة",value:active,icon:CheckCircle2,kind:"active"},{name:"اشتراكات منتهية",value:expired,icon:AlertTriangle,kind:"expired"},{name:"متاجر تجريبية",value:stores.filter(s=>s.status==="trial"||s.subscription?.status==="trial").length,icon:Users,kind:"accounts"}].map((x)=><article className={"sa-stat-card "+x.kind} key={x.kind}><div className="sa-stat-top"><span>{x.name}</span><i><x.icon size={20}/></i></div><strong>{x.value}</strong><small>{x.kind==="expired"?(x.value?"تحتاج إلى متابعة":"لا توجد اشتراكات منتهية"):"ضمن لوحة إدارة المنصة"}</small></article>)}
     </div>
     <div className="sa-overview-panels">
      <section className="sa-latest-panel"><div className="sa-panel-heading"><div><span>آخر التحديثات</span><h2>أحدث المتاجر</h2></div><button className="sa-text-action" onClick={()=>navigateTab("stores")}>عرض كل المتاجر <ArrowLeft size={15}/></button></div>
       <div className="sa-latest-list">{stores.slice(0,5).map(s=><div className="sa-latest-row" key={s.slug}><div className="sa-store-avatar"><Store size={19}/></div><div className="sa-store-info"><b>{s.name}</b><small dir="ltr">/{s.slug}</small></div><span className={"sa-store-status "+(s.status==="active"?"is-active":"is-paused")}>{s.status==="active"?"نشط":"موقوف"}</span></div>)}
       {!stores.length&&<div className="sa-empty-state"><Store size={25}/><b>لا توجد متاجر بعد</b><span>ابدأ بإنشاء أول متجر على المنصة.</span><button onClick={startNew}>إنشاء متجر جديد <Plus size={16}/></button></div>}</div>
      </section>
      <section className="sa-subscription-panel"><div className="sa-subscription-icon"><CalendarClock size={23}/></div><span className="sa-subscription-kicker">إدارة الاشتراكات</span><h2>كل اشتراكاتك تحت السيطرة</h2><p>تابع تواريخ الانتهاء، جدّد الخطط، وحدّث حسابات أصحاب المتاجر من شاشة واحدة.</p><button onClick={()=>navigateTab("subscriptions")}>متابعة الاشتراكات <ArrowLeft size={16}/></button></section>
     </div>
    </>}{tab==="stores"&&<><div style={{display:"flex",gap:12,alignItems:"center",flexWrap:"wrap",marginBottom:18}}><div style={{position:"relative",flex:1,minWidth:220}}><Search size={17} style={{position:"absolute",right:13,top:13,color:"#9aa5b5"}}/><input style={{...field,paddingRight:40}} placeholder="ابحث باسم المتجر أو الرابط أو المستخدم…" value={query} onChange={e=>Q(e.target.value)}/></div><select style={{...field,width:"auto",minWidth:160}} value={statusFilter} onChange={e=>SF(e.target.value)}><option value="all">كل الحالات</option><option value="active">فعّال</option><option value="disabled">موقوف / مؤرشف</option><option value="trial">تجريبي</option><option value="expired">منتهي</option></select><button onClick={startNew} style={{display:"flex",alignItems:"center",gap:8,padding:"12px 17px",border:0,borderRadius:12,background:"#124B32",color:"#fff",fontWeight:800,cursor:"pointer"}}><Plus size={17}/> إنشاء متجر جديد</button></div><div style={{display:"grid",gap:12}}>{filtered.map(s=><article key={s.slug} style={{background:"#fff",border:"1px solid #e6ebf2",borderRadius:16,padding:17,display:"flex",alignItems:"center",gap:14,flexWrap:"wrap"}}><div style={{width:54,height:54,borderRadius:13,background:"#EFF8F0",display:"grid",placeItems:"center",color:"#267448"}}><Store size={22}/></div><div style={{flex:1,minWidth:170}}><b>{s.name}</b><div style={{fontSize:12,color:"#8290a3",direction:"ltr",textAlign:"right",marginTop:4}}>/{s.slug}</div><div style={{fontSize:11,color:"#8290a3",marginTop:5}}>اسم المستخدم: {s.adminUsername||"غير محدد"}</div></div><div style={{minWidth:125}}><div style={{fontSize:11,color:"#8290a3"}}>حالة المتجر</div><b style={{fontSize:13,color:s.status==="active"?"#238451":"#bd4545"}}>{s.status==="active"?"نشط":s.status==="trial"?"تجريبي":s.status==="expired"?"منتهي":s.status==="archived"?"مؤرشف":"موقوف"}</b></div><div style={{minWidth:140}}><div style={{fontSize:11,color:"#8290a3"}}>ينتهي الاشتراك</div><b style={{fontSize:13}}>{s.subscription?.endsAt?new Date(s.subscription.endsAt).toLocaleDateString("ar-JO"):"—"}</b></div><div style={{display:"flex",gap:7,flexWrap:"wrap"}}><button onClick={()=>startEdit(s)} style={{padding:"9px 12px",border:"1px solid #dfe6ef",borderRadius:10,background:"#fff",color:"#124B32",fontWeight:700,cursor:"pointer"}}>إدارة المتجر</button><button onClick={()=>startClone(s)} style={{padding:"9px 12px",border:"1px solid #dfe6ef",borderRadius:10,background:"#f3f8f4",color:"#267448",fontWeight:700,cursor:"pointer"}}>متجر جديد بنفس القطاع</button><button onClick={()=>updateStore(s.slug,{status:s.status==="active"?"disabled":"active"})} style={{padding:"9px 12px",border:"1px solid #dfe6ef",borderRadius:10,background:"#fff",color:"#6b7789",cursor:"pointer"}}>{s.status==="active"?"إيقاف":"تفعيل"}</button>{s.status!=="archived"&&<button onClick={()=>updateStore(s.slug,{status:"archived"})} style={{padding:"9px 12px",border:"1px solid #f0dddd",borderRadius:10,background:"#fffafa",color:"#a34b4b",cursor:"pointer"}}>أرشفة</button>}<a href={"/"+s.slug} target="_blank" rel="noopener noreferrer" title="فتح المتجر" style={{padding:"9px 12px",border:"1px solid #dfe6ef",borderRadius:10,color:"#52647d",fontSize:12,textDecoration:"none"}}>فتح المتجر</a><a href={"/"+s.slug+"/admin"} target="_blank" rel="noopener noreferrer" title="فتح لوحة الأدمن" style={{padding:"9px 12px",border:"1px solid #dfe6ef",borderRadius:10,color:"#52647d",fontSize:12,textDecoration:"none"}}>لوحة الأدمن</a></div></article>)}{!filtered.length&&<div style={{background:"#fff",padding:30,textAlign:"center",borderRadius:16,color:"#8290a3"}}>لا توجد متاجر مطابقة للبحث.</div>}</div></>}
   {tab==="editor"&&<section className="superadmin-editor-panel" style={{background:"#fff",border:"1px solid #e6ebf2",borderRadius:18,padding:"clamp(16px,3vw,28px)",maxWidth:980}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:22}}><div><h2 style={{fontSize:20,margin:"0 0 6px"}}>{cloneSource?"إنشاء متجر جديد بنفس القطاع":editing?"تعديل وإدارة المتجر":"إنشاء متجر جديد"}</h2><p style={{fontSize:12,color:"#8290a3",margin:0}}>إعداد الرابط وحساب المدير والاشتراك فقط. هوية المتجر يضبطها صاحبه من لوحة متجره.</p></div><button onClick={()=>navigateTab("stores")} style={{display:"flex",alignItems:"center",gap:6,border:0,background:"transparent",color:"#64748b",cursor:"pointer"}}><ArrowRight size={16}/> رجوع</button></div><h3 style={{fontSize:15,borderBottom:"1px solid #edf0f4",paddingBottom:12}}>معلومات المتجر والنشاط</h3><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14}}><label><span style={label}>الاسم الظاهر</span><input style={field} value={form.name} onChange={e=>F({...form,name:e.target.value})} placeholder="اسم المتجر"/></label><label><span style={label}>الباقة</span><select style={field} value={form.planId||""} onChange={e=>F({...form,planId:e.target.value})}><option value="">بدون باقة محددة</option>{(consoleData.plans||[]).map((pl:any)=><option key={pl._id} value={pl._id}>{pl.name}</option>)}</select></label><label><span style={label}>قطاع النشاط</span><select style={field} value={form.industry||"general"} onChange={e=>F({...form,industry:e.target.value})}>{industries.map(x=><option value={x.value} key={x.value}>{x.label}</option>)}</select></label><label><span style={label}>الرابط المختصر (Slug)</span><input style={{...field,direction:"ltr"}} value={form.slug} disabled={!!editing} onChange={e=>F({...form,slug:e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"-")})} placeholder="my-store"/>{editing&&<small style={{color:"#94a3b8"}}>الرابط لا يتغير بعد إنشاء المتجر.</small>}</label></div><h3 style={{fontSize:15,borderBottom:"1px solid #edf0f4",paddingBottom:12,marginTop:25}}>حساب صاحب المتجر</h3><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14}}><label><span style={label}>اسم المستخدم</span><input style={field} value={form.username} onChange={e=>F({...form,username:e.target.value})}/></label><label><span style={label}>{editing?"كلمة مرور جديدة (اختياري)":"كلمة المرور"}</span><input style={field} type="password" value={form.password} onChange={e=>F({...form,password:e.target.value})} placeholder={editing?"اتركها فارغة للإبقاء على الحالية":"10 أحرف على الأقل"}/></label></div>{editing&&<div style={{fontSize:12,color:"#64748b",background:"#f6f8fb",padding:12,borderRadius:10,marginTop:12}}>لتغيير كلمة مرور المشترك، اكتب كلمة مرور جديدة هنا ثم احفظ. لا يتم عرض كلمة المرور الحالية لأسباب أمنية.</div>}<h3 style={{fontSize:15,borderBottom:"1px solid #edf0f4",paddingBottom:12,marginTop:25}}>الاشتراك</h3><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14}}>{!editing?<label><span style={label}>مدة الاشتراك</span><select style={field} value={form.months} onChange={e=>F({...form,months:e.target.value})}>{[1,2,3,6,9,12,18,24,36,48,60].map(n=><option value={n} key={n}>{n===12?"سنة واحدة":n===24?"سنتان":n+" شهر"}</option>)}<option value="custom">مدة مخصصة</option></select>{form.months==="custom"&&<input style={{...field,marginTop:8}} type="number" min="1" max="60" placeholder="عدد الأشهر (1–60)" value={form.customMonths} onChange={e=>F({...form,customMonths:e.target.value})}/>}</label>:<><div><span style={label}>تاريخ الانتهاء الحالي</span><div style={{...field,background:"#f8fafc"}}>{stores.find(s=>s.slug===editing)?.subscription?.endsAt?new Date(stores.find(s=>s.slug===editing)!.subscription!.endsAt).toLocaleDateString("ar-JO"):"غير محدد"}</div></div><label><span style={label}>تجديد الاشتراك لمدة</span><select style={field} value={form.months} onChange={e=>F({...form,months:e.target.value})}><option value="">اختر المدة</option>{[1,2,3,6,9,12,18,24,36,48,60].map(n=><option value={n} key={n}>{n===12?"سنة واحدة":n===24?"سنتان":n+" شهر"}</option>)}<option value="custom">مدة مخصصة</option></select>{form.months==="custom"&&<input style={{...field,marginTop:8}} type="number" min="1" max="60" placeholder="عدد الأشهر (1–60)" value={form.customMonths} onChange={e=>F({...form,customMonths:e.target.value})}/>}</label><button onClick={renew} disabled={!form.months||busy} style={{alignSelf:"end",padding:12,border:0,borderRadius:11,background:"#eaf5ee",color:"#237448",fontWeight:800,cursor:"pointer"}}>تجديد الاشتراك</button></>}</div><div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:28}}><button onClick={saveStore} disabled={busy} style={{display:"flex",alignItems:"center",gap:8,padding:"13px 20px",border:0,borderRadius:12,background:"#124B32",color:"#fff",fontWeight:800,cursor:"pointer"}}><Save size={17}/>{busy?"جارٍ الحفظ…":editing?"حفظ كل التعديلات":"إنشاء المتجر"}</button>{editing&&<button onClick={()=>updateStore(editing,{status:stores.find(s=>s.slug===editing)?.status==="active"?"disabled":"active"})} style={{padding:"13px 18px",border:"1px solid #e0e6ee",borderRadius:12,background:"#fff",color:"#52647d",cursor:"pointer"}}>{stores.find(s=>s.slug===editing)?.status==="active"?"إيقاف المتجر":"تفعيل المتجر"}</button>}</div></section>}
   {tab==="subscriptions"&&<section style={{background:"#fff",border:"1px solid #e6ebf2",borderRadius:17,padding:20}}><h2 style={{fontSize:18,marginTop:0}}>متابعة الاشتراكات</h2><div style={{display:"grid",gap:10}}>{stores.map(s=>{const end=s.subscription?.endsAt?new Date(s.subscription.endsAt):null;const isExpired=!!end&&end<new Date();const days=end?Math.ceil((end.getTime()-Date.now())/86400000):null;return <div key={s.slug} style={{display:"flex",alignItems:"center",gap:14,flexWrap:"wrap",padding:14,border:"1px solid #edf0f4",borderRadius:13}}><div style={{flex:1,minWidth:150}}><b>{s.name}</b><div style={{fontSize:11,color:"#8491a4",marginTop:4}}>/{s.slug}</div></div><div><small style={{display:"block",color:"#8793a4"}}>ينتهي في</small><b style={{fontSize:13}}>{end?end.toLocaleDateString("ar-JO"):"غير محدد"}</b></div><div><small style={{display:"block",color:"#8793a4"}}>الحالة</small><b style={{fontSize:13,color:isExpired?"#bd4545":days!==null&&days<=7?"#b7791f":"#238451"}}>{isExpired?"منتهي":days!==null&&days<=7?"قارب على الانتهاء":"ساري"}</b></div><button onClick={()=>startEdit(s)} style={{padding:"9px 12px",border:0,borderRadius:10,background:"#edf2f8",color:"#124B32",fontWeight:700,cursor:"pointer"}}>إدارة وتجديد</button></div>})}</div></section>}

   {tab==="plans"&&<section className="plans-workspace">
    <div className="plans-heading"><div><span className="plans-kicker">SUBSCRIPTION MANAGEMENT</span><h2>باقات الاشتراك</h2><p>أنشئ باقاتك الخاصة، وحدد السعر والمدة والميزات وحدود الاستخدام، ثم عدّلها متى احتجت.</p></div><button className="plans-add" onClick={()=>PF({id:"",name:"",price:0,currency:"JOD",billingPeriod:"monthly",limits:{items:100,branches:1,languages:1,users:1},features:{onlineOrders:false,qr:true,reports:false,customDomain:false,multipleLanguages:false},active:true,sortOrder:0})}><Plus size={18}/> إضافة باقة جديدة</button></div>
    <div className="plans-editor">
     <div className="plans-editor-title"><div><b>{(consoleData.plans||[]).some((p:any)=>p._id===planForm.id)?"تعديل بيانات الباقة":"إنشاء باقة جديدة"}</b><small>املأ تفاصيل الباقة ثم احفظها لتُسجّل في قاعدة البيانات</small></div><span className="plans-db-pill"><CheckCircle2 size={14}/> حفظ مباشر</span></div>
     <div className="plans-fields">
      <label><span>معرّف الباقة (بالإنجليزية)</span><input style={field} value={planForm.id} onChange={e=>PF({...planForm,id:e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"-")})} placeholder="مثال: professional"/></label>
      <label><span>اسم الباقة</span><input style={field} value={planForm.name} onChange={e=>PF({...planForm,name:e.target.value})} placeholder="مثال: الباقة الاحترافية"/></label>
      <label><span>السعر</span><input style={field} type="number" min="0" value={planForm.price} onChange={e=>PF({...planForm,price:Number(e.target.value)})}/></label>
      <label><span>العملة</span><select style={field} value={planForm.currency||"JOD"} onChange={e=>PF({...planForm,currency:e.target.value})}><option value="JOD">دينار أردني JOD</option><option value="USD">دولار USD</option><option value="SAR">ريال سعودي SAR</option></select></label>
      <label><span>دورة الفوترة</span><select style={field} value={planForm.billingPeriod} onChange={e=>PF({...planForm,billingPeriod:e.target.value})}><option value="monthly">شهري</option><option value="yearly">سنوي</option></select></label>
      <label><span>حد الأصناف</span><input style={field} type="number" min="0" value={planForm.limits.items} onChange={e=>PF({...planForm,limits:{...planForm.limits,items:Number(e.target.value)}})}/></label>
      <label><span>عدد الفروع</span><input style={field} type="number" min="1" value={planForm.limits.branches} onChange={e=>PF({...planForm,limits:{...planForm.limits,branches:Number(e.target.value)}})}/></label>
      <label><span>عدد اللغات</span><input style={field} type="number" min="1" value={planForm.limits.languages} onChange={e=>PF({...planForm,limits:{...planForm.limits,languages:Number(e.target.value)}})}/></label>
      <label><span>عدد المستخدمين</span><input style={field} type="number" min="1" value={planForm.limits.users} onChange={e=>PF({...planForm,limits:{...planForm.limits,users:Number(e.target.value)}})}/></label>
     </div>
     <div className="plans-features"><b>الميزات المشمولة</b>{[["onlineOrders","طلبات أونلاين"],["qr","QR Code"],["reports","التقارير"],["customDomain","دومين خاص"],["multipleLanguages","لغات متعددة"]].map(([k,v])=><label key={k}><input type="checkbox" checked={!!planForm.features[k]} onChange={e=>PF({...planForm,features:{...planForm.features,[k]:e.target.checked}})}/>{v}</label>)}</div>
     <div className="plans-editor-footer"><label className="plans-active"><input type="checkbox" checked={planForm.active!==false} onChange={e=>PF({...planForm,active:e.target.checked})}/> الباقة متاحة للاستخدام</label><div><button className="plans-reset" onClick={()=>PF({id:"",name:"",price:0,currency:"JOD",billingPeriod:"monthly",limits:{items:100,branches:1,languages:1,users:1},features:{onlineOrders:false,qr:true,reports:false,customDomain:false,multipleLanguages:false},active:true,sortOrder:0})}>تفريغ النموذج</button><button className="plans-save" disabled={busy||!planForm.id||!planForm.name} onClick={async()=>{B(true);E("");N("");try{const r=await fetch("/api/platform/console",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"savePlan",...planForm})});const d=await r.json();if(!r.ok)throw new Error(d.error);N("تم حفظ الباقة في قاعدة البيانات");await load();}catch(e:any){E(e.message||"تعذر حفظ الباقة")}finally{B(false)}}}><Save size={17}/> حفظ الباقة</button></div></div>
    </div>
    <div className="plans-list-heading"><h3>الباقات المحفوظة</h3><span>{(consoleData.plans||[]).length} باقة</span></div>
    {(consoleData.plans||[]).length===0?<div className="plans-empty"><Package size={32}/><b>ما في باقات محفوظة حالياً</b><span>أنشئ أول باقة من النموذج أعلاه.</span></div>:<div className="plans-grid">{(consoleData.plans||[]).map((p:any)=><article className={"plan-card"+(p.active===false?" plan-card-disabled":"")} key={p._id}><div className="plan-card-top"><span className="plan-card-icon"><Package size={18}/></span><span className={p.active===false?"plan-status-off":"plan-status-on"}>{p.active===false?"موقوفة":"نشطة"}</span></div><h3>{p.name}</h3><div className="plan-card-price">{p.price} <small>{p.currency||"JOD"}</small><span> / {p.billingPeriod==="yearly"?"سنة":"شهر"}</span></div><div className="plan-card-meta">المعرّف: <b>{p._id}</b></div><div className="plan-card-limits"><span>الأصناف <b>{p.limits?.items??0}</b></span><span>الفروع <b>{p.limits?.branches??1}</b></span><span>اللغات <b>{p.limits?.languages??1}</b></span><span>المستخدمون <b>{p.limits?.users??1}</b></span></div><div className="plan-card-actions"><button onClick={()=>PF({...p,id:p._id})}><Settings size={15}/> تعديل</button><button className="plan-toggle" onClick={async()=>{B(true);try{const r=await fetch("/api/platform/console",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"savePlan",...p,id:p._id,active:p.active===false})});const d=await r.json();if(!r.ok)throw new Error(d.error);await load();N("تم تحديث حالة الباقة")}catch(e:any){E(e.message||"تعذر تحديث الباقة")}finally{B(false)}}}>{p.active===false?"تفعيل":"إيقاف"}</button><button className="plan-delete" onClick={async()=>{if(!window.confirm("سيتم أرشفة الباقة وإخفاؤها من القائمة. هل تريد المتابعة؟"))return;B(true);try{const r=await fetch("/api/platform/console",{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:p._id})});const d=await r.json();if(!r.ok)throw new Error(d.error);await load();N("تمت أرشفة الباقة")}catch(e:any){E(e.message||"تعذر أرشفة الباقة")}finally{B(false)}}}><X size={15}/> حذف</button></div></article>)}</div>}
   </section>}
   {tab==="domains"&&<section style={{background:"#fff",border:"1px solid #e6ebf2",borderRadius:17,padding:22,maxWidth:1000}}>
    <h2 style={{fontSize:19,marginTop:0}}>الدومينات والروابط و QR</h2><p style={{fontSize:12,color:"#8290a3",lineHeight:1.8}}>إضافة الدومين تربطه بمشروع SOWWAN MENU STORE في Vercel تلقائياً. بعد ضبط DNS عند شركة الدومين، استخدم فحص الدومين لتفعيل عرضه كمنيو مستقل. SSL تتم إدارته تلقائياً من Vercel.</p>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:12}}><label><span style={label}>المتجر</span><select style={field} value={domainForm.slug} onChange={e=>DF({...domainForm,slug:e.target.value})}><option value="">اختر المتجر</option>{stores.map(s=><option key={s.slug} value={s.slug}>{s.name} / {s.slug}</option>)}</select></label><label><span style={label}>الدومين الخاص</span><input style={{...field,direction:"ltr"}} value={domainForm.domain} onChange={e=>DF({...domainForm,domain:e.target.value})} placeholder="menu.example.com"/></label></div>
    <button disabled={busy} onClick={async()=>{B(true);E("");N("");try{const r=await fetch("/api/platform/console",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"saveDomain",...domainForm})});const d=await r.json();if(!r.ok)throw new Error(d.error);N(d.note||"تم حفظ الدومين");DF({slug:"",domain:""});await load()}catch(e:any){E(e.message||"تعذر حفظ الدومين")}finally{B(false)}}} style={{marginTop:14,padding:"11px 17px",border:0,borderRadius:10,background:"#124B32",color:"#fff",fontWeight:800}}>إضافة الدومين</button>
    <div style={{display:"grid",gap:9,marginTop:20}}>{(consoleData.domains||[]).map((d:any)=><div key={d._id} style={{display:"grid",gap:10,padding:13,border:"1px solid #e8edf0",borderRadius:12}}><div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap",alignItems:"center"}}><div><b style={{direction:"ltr",display:"block"}}>{d.domain}</b><small style={{color:"#8290a3"}}>المتجر: {d.slug} · {d.vercelConfigured?"مضاف إلى Vercel":"غير مضاف إلى Vercel"}</small></div><div style={{fontSize:12,color:d.status==="active"?"#267448":"#a16b18"}}>{d.status==="active"?"الدومين متحقق ونشط":d.status==="pending_dns"?"بانتظار DNS والتحقق":"بانتظار الإعداد"} · SSL: {d.sslStatus==="vercel_managed"?"إدارة Vercel":"بانتظار التفعيل"}</div><button disabled={busy||!d.vercelConfigured} onClick={async()=>{B(true);E("");N("");try{const r=await fetch("/api/platform/domains/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({domain:d.domain})});const x=await r.json();if(!r.ok)throw new Error(x.error||"تعذر فحص الدومين");N(x.message||"تم فحص الدومين");await load()}catch(e:any){E(e.message||"تعذر فحص الدومين")}finally{B(false)}}} style={{padding:"9px 13px",border:"1px solid #d8e6dc",borderRadius:9,background:"#f5faf6",color:"#17623d",fontWeight:800}}>فحص DNS والتحقق</button></div>{[...(d.vercelDomains||[]).flatMap((x:any)=>(x.verification||[]).map((v:any,i:number)=>({...v,domain:x.domain,key:x.domain+"-"+i}))),...(d.vercelVerification||[]).map((v:any,i:number)=>({...v,key:"latest-"+i}))].map((v:any,i:number)=><div key={v.key||"verification-"+i} style={{padding:10,background:"#f7f9fb",borderRadius:9,direction:"ltr",textAlign:"left",fontSize:11,overflowWrap:"anywhere"}}><b>{v.domain||d.domain} · {v.type||"TXT"} · {v.name||v.domain||"@"}</b><div>{v.value||v.reason||"أكمل سجلات DNS المطلوبة من لوحة Vercel."}</div></div>)}</div>)}</div><div style={{marginTop:20,padding:14,borderRadius:12,background:"#f3f8f4",fontSize:12,color:"#46644d"}}><b>روابط المنيو ورموز QR:</b><div style={{display:"grid",gap:9,marginTop:10}}>{stores.map(s=><div key={s.slug} style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}><a href={"/"+s.slug} target="_blank" rel="noreferrer" style={{textDecoration:"underline",fontWeight:800}}>{s.name} / {s.slug}</a><a href={"/api/platform/qr?slug="+encodeURIComponent(s.slug)+"&format=png"} style={{textDecoration:"underline"}}>تحميل QR PNG</a><a href={"/api/platform/qr?slug="+encodeURIComponent(s.slug)+"&format=svg"} style={{textDecoration:"underline"}}>تحميل QR SVG</a></div>)}</div></div>
   </section>}
   {tab==="themes"&&<section style={{background:"#fff",border:"1px solid #e6ebf2",borderRadius:17,padding:22,maxWidth:1000}}>
    <h2 style={{fontSize:19,marginTop:0}}>مكتبة القوالب والتصميم</h2><p style={{fontSize:12,color:"#8290a3",lineHeight:1.8}}>يتم حفظ القوالب وألوانها هنا. تعيين قالب لمتجر وتطبيقه تلقائياً على واجهته يحتاج ربطاً إضافياً قبل تفعيله للعملاء.</p><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:12}}><label><span style={label}>معرّف القالب</span><input style={field} value={themeForm.id} onChange={e=>TF({...themeForm,id:e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"-")})}/></label><label><span style={label}>اسم القالب</span><input style={field} value={themeForm.name} onChange={e=>TF({...themeForm,name:e.target.value})}/></label><label><span style={label}>اتجاه الكتابة</span><select style={field} value={themeForm.direction} onChange={e=>TF({...themeForm,direction:e.target.value})}><option value="rtl">RTL - عربي</option><option value="ltr">LTR - إنجليزي</option></select></label></div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10,marginTop:14}}>{[["primary","اللون الأساسي"],["accent","لون التمييز"],["background","الخلفية"],["card","البطاقات"],["text","النص"]].map(([k,v])=><label key={k} style={{...field,display:"flex",alignItems:"center",gap:10}}><input type="color" value={themeForm.colors[k]} onChange={e=>TF({...themeForm,colors:{...themeForm.colors,[k]:e.target.value}})}/>{v}</label>)}</div>
    <div style={{padding:18,borderRadius:14,background:themeForm.colors.background,color:themeForm.colors.text,border:"1px solid #e5ece5",marginTop:14}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><b>{themeForm.name}</b><span style={{padding:"6px 10px",borderRadius:20,background:themeForm.colors.primary,color:"#fff"}}>معاينة القالب</span></div><div style={{marginTop:12,padding:15,borderRadius:12,background:themeForm.colors.card}}>بطاقة صنف تجريبية <b style={{color:themeForm.colors.primary}}>5.00 JOD</b></div></div>
    <button disabled={busy} onClick={async()=>{B(true);E("");N("");try{const r=await fetch("/api/platform/console",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"saveTheme",...themeForm})});const d=await r.json();if(!r.ok)throw new Error(d.error);N("تم حفظ القالب");await load()}catch(e:any){E(e.message||"تعذر حفظ القالب")}finally{B(false)}}} style={{marginTop:14,padding:"11px 17px",border:0,borderRadius:10,background:"#124B32",color:"#fff",fontWeight:800}}>حفظ القالب</button>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:12,marginTop:18}}>{(consoleData.themes||[]).map((t:any)=><div key={t._id} style={{border:"1px solid #e7ece9",borderRadius:13,padding:13}}><b>{t.name}</b><div style={{display:"flex",gap:6,marginTop:10}}>{Object.values(t.colors||{}).map((c:any,i)=><span key={i} style={{width:25,height:25,borderRadius:8,background:c,border:"1px solid #ddd"}}/>)}</div><button onClick={()=>TF({...t,id:t._id})} style={{marginTop:10,padding:"7px 10px",border:"1px solid #e1e8e4",borderRadius:8,background:"#fff"}}>تعديل</button></div>)}</div>
   </section>}
   {tab==="reports"&&<section style={{background:"#fff",border:"1px solid #e6ebf2",borderRadius:17,padding:22}}>
    <h2 style={{fontSize:19,marginTop:0}}>التقارير والإحصائيات</h2><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12}}>{[["إجمالي العملاء",consoleData.metrics?.tenants||stores.length],["العملاء الفعّالون",consoleData.metrics?.activeTenants||0],["اشتراكات تنتهي خلال 30 يوم",consoleData.metrics?.expiringSoon||0],["إجمالي الطلبات",consoleData.metrics?.orders||0],["إجمالي المبيعات المسجلة",Number(consoleData.metrics?.revenue||0).toFixed(2)+" JOD"],["مبيعات آخر 30 يوم",Number(consoleData.metrics?.last30DaysRevenue||0).toFixed(2)+" JOD"],["طلبات آخر 30 يوم",consoleData.metrics?.last30DaysOrders||0],["الأصناف المنشورة",consoleData.metrics?.products||0]].map(([k,v])=><div key={String(k)} style={{padding:16,border:"1px solid #e8edf0",borderRadius:13}}><div style={{fontSize:12,color:"#8290a3"}}>{k}</div><b style={{fontSize:23,display:"block",marginTop:10}}>{v}</b></div>)}</div><p style={{fontSize:12,color:"#267448",marginTop:16}}>ملاحظة: الإيرادات محسوبة من إجمالي الطلبات المسجلة حالياً، وليست فواتير اشتراكات المنصة. تتبّع مشاهدات المنيو ومسح QR غير مفعّل بعد.</p>
   </section>}
   {tab==="users"&&<section style={{background:"#fff",border:"1px solid #e6ebf2",borderRadius:17,padding:22}}><h2 style={{fontSize:19,marginTop:0}}>المستخدمون والصلاحيات</h2><p style={{fontSize:13,color:"#8290a3",lineHeight:1.8}}>الحسابات الموجودة حالياً هي حسابات أدمن المتاجر، إضافة إلى حساب السوبر أدمن. نظام الموظفين ومصفوفة الصلاحيات و2FA لم يتم تفعيله بعد، لذلك لا نعرض صلاحيات شكلية غير مطبّقة.</p>{stores.map(s=><div key={s.slug} style={{display:"flex",justifyContent:"space-between",gap:10,padding:12,borderBottom:"1px solid #edf0f4"}}><b>{s.name}</b><span style={{fontSize:12,color:"#8290a3"}}>{s.adminUsername||"بدون مستخدم"} · أدمن متجر</span></div>)}</section>}
   {tab==="support"&&<section style={{background:"#fff",border:"1px solid #e6ebf2",borderRadius:17,padding:22}}><h2 style={{fontSize:19,marginTop:0}}>تذاكر الدعم الفني</h2><p style={{fontSize:12,color:"#8290a3"}}>هذه القائمة تعرض التذاكر الواردة عند ربط نموذج الدعم من لوحات العملاء.</p>{(consoleData.tickets||[]).length?(consoleData.tickets||[]).map((t:any)=><div key={t._id} style={{padding:13,border:"1px solid #e8edf0",borderRadius:12,marginTop:10}}><b>{t.subject||"طلب دعم"}</b><p style={{fontSize:12,color:"#657386"}}>{t.message}</p><small>{t.slug} · {t.status}</small></div>):<div style={{padding:22,textAlign:"center",background:"#f8fafb",borderRadius:12,color:"#8290a3"}}>لا توجد تذاكر محفوظة حالياً. نموذج فتح التذكرة من حساب العميل لم يتم ربطه بعد.</div>}</section>}
   {tab==="announcements"&&<section style={{background:"#fff",border:"1px solid #e6ebf2",borderRadius:17,padding:22,maxWidth:900}}><h2 style={{fontSize:19,marginTop:0}}>إعلانات المنصة</h2><p style={{fontSize:12,color:"#8290a3",lineHeight:1.8}}>تحفظ الإعلانات في قاعدة البيانات كمسودات نشطة. إظهارها داخل لوحة العميل يحتاج ربط واجهة الإعلانات في لوحة المتجر.</p><div style={{display:"grid",gap:12}}><label><span style={label}>عنوان الإعلان</span><input style={field} value={announcementForm.title} onChange={e=>AF({...announcementForm,title:e.target.value})}/></label><label><span style={label}>نص الإعلان</span><textarea style={{...field,minHeight:110}} value={announcementForm.message} onChange={e=>AF({...announcementForm,message:e.target.value})}/></label></div><button disabled={busy} onClick={async()=>{B(true);E("");N("");try{const r=await fetch("/api/platform/console",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"announcement",...announcementForm})});const d=await r.json();if(!r.ok)throw new Error(d.error);AF({title:"",message:""});N("تم حفظ الإعلان");await load()}catch(e:any){E(e.message||"تعذر حفظ الإعلان")}finally{B(false)}}} style={{marginTop:14,padding:"11px 17px",border:0,borderRadius:10,background:"#124B32",color:"#fff",fontWeight:800}}>حفظ الإعلان</button><div style={{display:"grid",gap:10,marginTop:20}}>{(consoleData.announcements||[]).map((a:any)=><div key={a._id} style={{padding:13,border:"1px solid #e8edf0",borderRadius:12}}><div style={{display:"flex",justifyContent:"space-between",gap:10}}><b>{a.title}</b><span style={{fontSize:11,color:a.active?"#267448":"#a0a9b4"}}>{a.active?"منشور":"موقوف"}</span></div><p style={{fontSize:12,lineHeight:1.8,color:"#657386"}}>{a.message}</p><button onClick={async()=>{await fetch("/api/platform/console",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"announcement",id:a._id,active:!a.active})});await load()}} style={{padding:"7px 10px",border:"1px solid #e1e8e4",borderRadius:8,background:"#fff"}}>{a.active?"إيقاف الإعلان":"تفعيل الإعلان"}</button></div>)}</div></section>}
   {tab==="activity"&&<section style={{background:"#fff",border:"1px solid #e6ebf2",borderRadius:17,padding:20}}><h2 style={{fontSize:18,marginTop:0}}>سجل نشاط المنصة</h2>{activity.map((a,i)=><div key={a._id||i} style={{display:"flex",gap:12,padding:"13px 0",borderBottom:"1px solid #eef1f5"}}><div style={{width:34,height:34,borderRadius:10,background:"#EFF8F0",display:"grid",placeItems:"center",color:"#267448"}}><Activity size={16}/></div><div><b style={{fontSize:13}}>{a.storeName||a.slug||"المنصة"}</b><div style={{fontSize:12,color:"#77859a",marginTop:4}}>{a.type==="subscription_renewed"?"تجديد اشتراك":a.type==="store_created"?"إنشاء متجر":"تعديل بيانات المتجر"}</div><small style={{color:"#9aa5b5"}}>{a.createdAt?new Date(a.createdAt).toLocaleString("ar-JO"):""}</small></div></div>)}{!activity.length&&<p style={{color:"#8290a3"}}>لا يوجد نشاط مسجل حالياً.</p>}</section>}
   {tab==="settings"&&<section style={{background:"#fff",border:"1px solid #e6ebf2",borderRadius:17,padding:22,maxWidth:850}}><h2 style={{fontSize:18,marginTop:0}}>الإعدادات العامة للمنصة</h2><p style={{fontSize:13,color:"#8290a3",lineHeight:1.7}}>هذه الإعدادات تخص منصة SOWWAN MENU STORE نفسها، ولا تغيّر بيانات المتاجر الفردية.</p><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:16,marginTop:20}}><label><span style={label}>اسم المنصة</span><input style={field} value={settings.platformName||""} onChange={e=>SS({...settings,platformName:e.target.value})}/></label><label><span style={label}>بريد الدعم</span><input style={field} value={settings.supportEmail||""} onChange={e=>SS({...settings,supportEmail:e.target.value})}/></label><label><span style={label}>هاتف الدعم</span><input style={field} value={settings.supportPhone||""} onChange={e=>SS({...settings,supportPhone:e.target.value})}/></label><label><span style={label}>مدة الاشتراك الافتراضية (شهر)</span><input style={field} type="number" min="1" max="60" value={settings.defaultSubscriptionMonths||1} onChange={e=>SS({...settings,defaultSubscriptionMonths:Number(e.target.value)})}/></label></div><label style={{display:"flex",alignItems:"center",gap:10,marginTop:22,fontSize:13,fontWeight:700}}><input type="checkbox" checked={!!settings.maintenanceMode} onChange={e=>SS({...settings,maintenanceMode:e.target.checked})}/> وضع الصيانة: إيقاف ظهور المتاجر مؤقتاً مع إبقاء لوحة السوبر أدمن متاحة</label><label style={{display:"block",marginTop:16}}><span style={label}>رسالة الصيانة التي تظهر للزوار</span><input style={field} value={settings.maintenanceMessage||""} onChange={e=>SS({...settings,maintenanceMessage:e.target.value})} placeholder="نعمل على تحسين الخدمة، عودوا قريباً"/></label><button onClick={saveSettings} disabled={busy} style={{marginTop:22,padding:"12px 20px",border:0,borderRadius:11,background:"#124B32",color:"#fff",fontWeight:800,cursor:"pointer"}}>حفظ إعدادات المنصة</button></section>}
   {tab!=="editor"&&typeof document!=="undefined"&&createPortal(<nav className="superadmin-mobile-dock superadmin-app-nav" aria-label="التنقل الرئيسي"><button className={tab==="overview"?"active":""} onClick={()=>navigateTab("overview")}><LayoutDashboard size={19}/><span>الرئيسية</span></button><button className={tab==="stores"?"active":""} onClick={()=>navigateTab("stores")}><Store size={19}/><span>المتاجر</span></button><button className="app-nav-create" onClick={startNew} aria-label="إنشاء متجر جديد"><Plus size={25}/></button><button className={tab==="subscriptions"?"active":""} onClick={()=>navigateTab("subscriptions")}><Wallet size={19}/><span>الاشتراكات</span></button><button className="app-nav-more" onClick={()=>MM(true)} aria-label="المزيد"><Menu size={19}/><span>المزيد</span></button></nav>,document.body)}
  </section>
  <style jsx global>{`

/* App-like mobile shell and navigation */
.superadmin-menu-trigger{display:none;border:1px solid #dcecdf;background:#fff;color:#17623d;border-radius:12px;width:42px;height:42px;align-items:center;justify-content:center}
.superadmin-drawer-overlay{display:none}
.superadmin-mobile-dock,.superadmin-create-fab{display:none}
.superadmin-editor-panel{position:relative}
@media(max-width:760px){
 .superadmin-shell{display:block!important;min-height:100dvh;padding-bottom:calc(76px + env(safe-area-inset-bottom))!important}
 .superadmin-sidebar{position:fixed!important;z-index:110!important;top:0!important;right:0!important;bottom:0!important;width:min(84vw,330px)!important;height:100dvh!important;min-height:100dvh!important;overflow-y:auto!important;padding:18px 14px!important;transform:translateX(110%);transition:transform .24s ease;box-shadow:-18px 0 50px #0b172a30}
 .superadmin-shell.menu-open .superadmin-sidebar{transform:translateX(0)}
 .superadmin-drawer-overlay{display:block;position:fixed;inset:0;z-index:105;border:0;background:#081b12a8;backdrop-filter:blur(3px)}
 .superadmin-sidebar nav{display:grid!important;overflow:visible!important;padding:12px 0!important}
 .superadmin-sidebar nav button{width:100%;justify-content:flex-start!important;min-height:46px!important;padding:12px 14px!important;font-size:14px!important}
 .superadmin-sidebar nav button span{display:block!important}
 .superadmin-sidebar>div:nth-child(2){display:block!important}
 .superadmin-sidebar>div[style*="#1b5a3b"]{display:block!important}
 .superadmin-sidebar>button{position:static!important;width:100%!important;height:auto!important;min-height:46px!important;margin-top:14px!important;font-size:14px!important;justify-content:flex-start!important}
 .superadmin-content{width:100%!important;max-width:100vw!important;padding:16px 13px 28px!important}
 .superadmin-content header{align-items:center!important;margin-bottom:18px!important}
 .superadmin-menu-trigger{display:inline-flex!important;flex:0 0 42px}
 .superadmin-refresh{width:42px;height:42px;display:grid;place-items:center}
 .superadmin-mobile-dock{display:flex;position:fixed;z-index:90;bottom:0;right:0;left:0;justify-content:space-around;align-items:center;gap:2px;padding:7px 8px max(7px,env(safe-area-inset-bottom));background:#fff;border-top:1px solid #dcecdf;box-shadow:0 -8px 28px #17452f12}
 .superadmin-mobile-dock button{display:flex;flex:1;min-width:0;min-height:54px;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:0;border-radius:12px;background:transparent;color:#718477;font-size:10px;font-weight:700}
 .superadmin-mobile-dock button.active{background:#eaf5ec;color:#17623d}
 .superadmin-create-fab{display:flex;position:fixed;z-index:95;left:16px;bottom:calc(88px + env(safe-area-inset-bottom));align-items:center;gap:8px;padding:13px 17px;border:0;border-radius:999px;background:#17623d;color:white;font-size:13px;font-weight:800;box-shadow:0 9px 28px #124b3245}
 .superadmin-content section.superadmin-editor-panel{position:fixed!important;z-index:130!important;inset:8px 8px calc(8px + env(safe-area-inset-bottom))!important;width:auto!important;max-width:none!important;max-height:none!important;overflow-y:auto!important;margin:0!important;border-radius:20px!important;box-shadow:0 0 0 100vmax #07170fc9,0 20px 70px #0003!important;padding:18px!important}
 .superadmin-content section.superadmin-editor-panel>div:first-child{align-items:flex-start!important;gap:12px!important}
 .superadmin-content section.superadmin-editor-panel>div:first-child h2{font-size:19px!important}
 .superadmin-content section.superadmin-editor-panel input,.superadmin-content section.superadmin-editor-panel select{font-size:16px!important;min-height:48px!important}
 .superadmin-content section.superadmin-editor-panel>div:last-child{position:sticky;bottom:-18px;background:#fff;padding:12px 0 max(8px,env(safe-area-inset-bottom));z-index:2}
 .superadmin-content:has(.superadmin-editor-panel){padding-bottom:12px!important}
 .superadmin-content:has(.superadmin-editor-panel)~.superadmin-mobile-dock,.superadmin-shell:has(.superadmin-editor-panel) .superadmin-mobile-dock{display:none!important}
 .superadmin-login{display:flex!important;flex-direction:column!important;justify-content:center!important;min-height:100dvh!important;padding:18px!important;gap:18px}
 .superadmin-login>section:first-child{display:block!important;min-height:auto!important;padding:8px 4px!important;background:transparent!important}
 .superadmin-login>section:first-child>div>div:nth-child(2),.superadmin-login>section:first-child>div:last-child{display:none!important}
 .superadmin-login>section:last-child{display:grid!important;place-items:center!important;min-height:auto!important;padding:0!important;background:transparent!important}
 .superadmin-login>section:last-child>div{width:100%!important;max-width:460px!important;padding:25px!important;border-radius:24px!important}
 .superadmin-login h1{font-size:24px!important}
}
@media(max-width:380px){.superadmin-content{padding-left:10px!important;padding-right:10px!important}.superadmin-create-fab{left:12px;padding:12px 14px}}

/* Super admin responsive layout */
.superadmin-shell{min-width:0}
.superadmin-sidebar{box-sizing:border-box}
.superadmin-content{min-width:0;overflow-x:hidden}
.superadmin-content *{box-sizing:border-box}
.superadmin-content button,.superadmin-sidebar button{touch-action:manipulation}
.superadmin-content input,.superadmin-content select,.superadmin-content textarea{min-width:0;max-width:100%}
.superadmin-content article{min-width:0}
.superadmin-content a{display:inline-flex;align-items:center;justify-content:center}
@media(max-width:760px){
 .superadmin-shell{display:flex!important;flex-direction:column!important;min-height:100dvh}
 .superadmin-sidebar{position:sticky!important;top:0!important;z-index:40;width:100%!important;min-height:0!important;height:auto!important;max-height:none!important;padding:10px 12px 8px!important;align-self:stretch!important;box-shadow:0 5px 18px #0b172a20}
 .superadmin-sidebar>div:first-child{padding:1px 3px 9px!important;min-height:42px}
 .superadmin-sidebar>div:first-child>div:first-child{width:34px!important;height:34px!important;border-radius:10px!important}
 .superadmin-sidebar>div:nth-child(2){display:none!important}
 .superadmin-sidebar nav{display:flex!important;gap:7px!important;overflow-x:auto!important;overflow-y:hidden!important;padding:8px 1px 3px!important;scrollbar-width:none!important;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
 .superadmin-sidebar nav::-webkit-scrollbar{display:none}
 .superadmin-sidebar nav button{flex:0 0 auto!important;white-space:nowrap!important;min-height:40px;padding:9px 12px!important;font-size:12px!important;border-radius:10px!important}
 .superadmin-sidebar nav button svg{width:16px;height:16px;flex-shrink:0}
 .superadmin-sidebar nav button span{display:none!important}
 .superadmin-sidebar>div:nth-last-of-type(1){display:none!important}
 .superadmin-sidebar>button{position:absolute!important;left:12px!important;top:10px!important;margin:0!important;width:36px;height:36px;justify-content:center;padding:8px!important;font-size:0!important;border:1px solid #35435a!important;border-radius:10px!important}
 .superadmin-sidebar>button svg{width:17px;height:17px}
 .superadmin-content{width:100%!important;max-width:100vw!important;overflow-x:hidden!important;padding:16px 12px 30px!important}
 .superadmin-content header{align-items:flex-start!important;gap:10px!important;margin-bottom:17px!important}
 .superadmin-content header>div:first-child{min-width:0;flex:1}
 .superadmin-content header h1{font-size:21px!important;line-height:1.35}
 .superadmin-content header>div:last-child{gap:6px!important;flex-wrap:wrap;justify-content:flex-end}
 .superadmin-content header>div:last-child>span{display:none!important}
 .superadmin-content header button{min-width:40px;min-height:40px}
 .superadmin-content section{max-width:100%!important;min-width:0!important;padding:15px!important}
 .superadmin-content [style*="grid-template-columns"]{grid-template-columns:minmax(0,1fr)!important}
 .superadmin-content>div[style*="grid-template-columns"]{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .superadmin-content article{display:grid!important;grid-template-columns:44px minmax(0,1fr)!important;gap:10px!important;padding:13px!important}
 .superadmin-content article>div:first-child{width:42px!important;height:42px!important;grid-row:1 / span 2}
 .superadmin-content article>div:nth-child(2){min-width:0!important;overflow-wrap:anywhere}
 .superadmin-content article>div:nth-child(3),.superadmin-content article>div:nth-child(4){grid-column:2;min-width:0!important;display:flex;align-items:center;justify-content:space-between;gap:8px}
 .superadmin-content article>div:last-child{grid-column:1 / -1;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));width:100%}
 .superadmin-content article>div:last-child button,.superadmin-content article>div:last-child a{min-height:40px;padding:9px!important;text-align:center;justify-content:center}
 .superadmin-content section>div[style*="display: flex"]{min-width:0}
 .superadmin-content input,.superadmin-content select{font-size:16px!important;min-height:44px}
 .superadmin-content button{min-height:40px}
 .superadmin-content label{min-width:0}
 .superadmin-content h2{font-size:17px!important;line-height:1.4}
 .superadmin-content h3{font-size:14px!important}
 .superadmin-content .superadmin-editor-actions{display:grid;grid-template-columns:1fr}
 .superadmin-login{grid-template-columns:minmax(0,1fr)!important;min-height:100dvh!important}
 .superadmin-login>section:first-child{display:none!important}
 .superadmin-login>section:last-child{min-height:100dvh;box-sizing:border-box;padding:18px!important}
 .superadmin-login>section:last-child>div{max-width:440px;width:100%;box-sizing:border-box}
}
@media(max-width:380px){
 .superadmin-content{padding-left:9px!important;padding-right:9px!important}
 .superadmin-content>div[style*="grid-template-columns"]{gap:8px!important}
 .superadmin-content>div[style*="grid-template-columns"]>div{padding:12px!important}
 .superadmin-content>div[style*="grid-template-columns"]>div>div:last-child{font-size:25px!important}
 .superadmin-sidebar nav button{padding:8px 10px!important;font-size:11px!important}
 .superadmin-content article>div:last-child{grid-template-columns:1fr!important}
}
@media(min-width:761px) and (max-width:1020px){
 .superadmin-sidebar{width:210px!important;padding:20px 12px!important}
 .superadmin-content{padding:22px 18px 40px!important}
 .superadmin-content>div[style*="grid-template-columns"]{grid-template-columns:repeat(2,minmax(0,1fr))!important}
}

/* SOWWAN MENU STORE Super Admin — fresh green / soft yellow identity */
.superadmin-shell{background:#eff8f0!important;color:#173b2a!important}
.superadmin-sidebar{background:#124b32!important;color:#f5fff7!important}
.superadmin-sidebar>div:first-child{border-bottom-color:#2b6849!important}
.superadmin-sidebar>div:first-child>div:first-child{background:#f4d35e!important;color:#17452f!important}
.superadmin-sidebar>div:nth-child(2){color:#a8cbb4!important}
.superadmin-sidebar nav button{transition:background .18s ease,color .18s ease,transform .18s ease}
.superadmin-sidebar nav button[style*="#267448"]{background:#267448!important;color:#fff!important;box-shadow:inset -3px 0 #f4d35e}
.superadmin-sidebar nav button[style*="transparent"]{color:#d1e5d6!important}
.superadmin-sidebar nav button:hover{background:#1d6240!important;color:#fff!important}
.superadmin-sidebar nav button span{background:#f4d35e!important}
.superadmin-sidebar>div[style*="#1b5a3b"]{background:#1b603d!important;color:#d4e8d9!important}
.superadmin-sidebar>button{border-color:#4b8060!important;color:#f1f8f2!important}
.superadmin-sidebar>button:hover{background:#1b603d!important}
.superadmin-content header>div:first-child>div:first-child{color:#a27b16!important}
.superadmin-content header>div:first-child h1{color:#17452f!important}
.superadmin-content header>div:first-child>div:last-child{color:#64806d!important}
.superadmin-content header button{border-color:#d5e8d8!important;color:#286342!important}
.superadmin-content header button:hover{background:#f1f8e8!important}
.superadmin-content section{border-color:#dcecdf!important}
.superadmin-content button[style*="#124B32"]{background:#17623d!important;color:#fff!important;box-shadow:0 5px 14px #17623d20}
.superadmin-content button[style*="#124B32"]:hover{background:#104d30!important}
.superadmin-content button[style*="#F4D35E"]{background:#f4d35e!important;color:#24452f!important}
.superadmin-content button[style*="#F4D35E"]:hover{background:#eac342!important}
.superadmin-content button[style*="#edf2f8"]{background:#eaf5ec!important;color:#24613e!important}
.superadmin-content button[style*="#eaf5ee"]{background:#e8f5e9!important;color:#1d7042!important}
.superadmin-content a{border-color:#d8e9da!important;color:#286342!important}
.superadmin-content article,.superadmin-content section[style*="background: rgb(255, 255, 255)"]{border-color:#dcecdf!important}
.superadmin-content input:focus,.superadmin-content select:focus{border-color:#78ad83!important;box-shadow:0 0 0 3px #dff0e2!important}
.superadmin-login{background:#103d2b!important}
.superadmin-login>section:first-child{background:radial-gradient(circle at 20% 20%,#397c50 0,#1b5b3a 43%,#103d2b 82%)!important}
.superadmin-login>section:first-child span{background:#f4d35e!important;color:#17452f!important}
.superadmin-login>section:first-child span:last-child,.superadmin-login>section:first-child>div>div:nth-child(2)>div:first-child{color:#f4d35e!important}
.superadmin-login>section:last-child{background:#eff8f0!important}
.superadmin-login>section:last-child>div{border:1px solid #dcecdf!important;box-shadow:0 25px 80px #124b3218!important}
.superadmin-login>section:last-child>div>div:first-child{background:#fff5c9!important;color:#8a6a0a!important}
.superadmin-login>section:last-child button[style*="#124B32"]{background:#17623d!important;color:#fff!important}
.superadmin-login>section:last-child button[style*="#124B32"]:hover{background:#104d30!important}
.superadmin-login input:focus{border-color:#78ad83!important;box-shadow:0 0 0 3px #dff0e2!important}
@media(max-width:760px){
 .superadmin-sidebar{background:#124b32!important}
 .superadmin-sidebar nav button[style*="#267448"]{background:#267448!important}
}

/* Final mobile shell overrides */
@media(max-width:760px){
 .superadmin-shell{display:block!important;min-height:100dvh;padding-bottom:calc(76px + env(safe-area-inset-bottom))!important}
 .superadmin-sidebar{position:fixed!important;z-index:110!important;top:0!important;right:0!important;bottom:0!important;width:min(84vw,330px)!important;height:100dvh!important;min-height:100dvh!important;overflow-y:auto!important;padding:18px 14px!important;transform:translateX(110%);transition:transform .24s ease;box-shadow:-18px 0 50px #0b172a30}
 .superadmin-shell.menu-open .superadmin-sidebar{transform:translateX(0)}
 .superadmin-drawer-overlay{display:block;position:fixed;inset:0;z-index:105;border:0;background:#081b12a8;backdrop-filter:blur(3px)}
 .superadmin-sidebar nav{display:grid!important;overflow:visible!important;padding:12px 0!important}
 .superadmin-sidebar nav button{width:100%;justify-content:flex-start!important;min-height:46px!important;padding:12px 14px!important;font-size:14px!important}
 .superadmin-sidebar nav button span{display:block!important}
 .superadmin-sidebar>div:nth-child(2){display:block!important}
 .superadmin-sidebar>div[style*="#1b5a3b"]{display:block!important}
 .superadmin-sidebar>button{position:static!important;width:100%!important;height:auto!important;min-height:46px!important;margin-top:14px!important;font-size:14px!important;justify-content:flex-start!important}
 .superadmin-content{width:100%!important;max-width:100vw!important;padding:16px 13px 28px!important}
 .superadmin-menu-trigger{display:inline-flex!important;flex:0 0 42px}
 .superadmin-mobile-dock{display:flex;position:fixed;z-index:90;bottom:0;right:0;left:0;justify-content:space-around;align-items:center;gap:2px;padding:7px 8px max(7px,env(safe-area-inset-bottom));background:#fff;border-top:1px solid #dcecdf;box-shadow:0 -8px 28px #17452f12}
 .superadmin-mobile-dock button{display:flex;flex:1;min-width:0;min-height:54px;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:0;border-radius:12px;background:transparent;color:#718477;font-size:10px;font-weight:700}
 .superadmin-mobile-dock button.active{background:#eaf5ec;color:#17623d}
 .superadmin-create-fab{display:flex;position:fixed;z-index:95;left:16px;bottom:calc(88px + env(safe-area-inset-bottom));align-items:center;gap:8px;padding:13px 17px;border:0;border-radius:999px;background:#17623d;color:white;font-size:13px;font-weight:800;box-shadow:0 9px 28px #124b3245}
 .superadmin-content section.superadmin-editor-panel{position:fixed!important;z-index:130!important;inset:8px 8px calc(8px + env(safe-area-inset-bottom))!important;width:auto!important;max-width:none!important;max-height:none!important;overflow-y:auto!important;margin:0!important;border-radius:20px!important;box-shadow:0 0 0 100vmax #07170fc9,0 20px 70px #0003!important;padding:18px!important}
 .superadmin-content:has(.superadmin-editor-panel) .superadmin-mobile-dock,.superadmin-content:has(.superadmin-editor-panel)~.superadmin-mobile-dock{display:none!important}
 .superadmin-shell:has(.superadmin-editor-panel) .superadmin-create-fab{display:none!important}
 .superadmin-login{display:flex!important;flex-direction:column!important;justify-content:center!important;min-height:100dvh!important;padding:18px!important;gap:18px}
 .superadmin-login>section:first-child{display:block!important;min-height:auto!important;padding:8px 4px!important;background:transparent!important}
 .superadmin-login>section:first-child>div>div:nth-child(2),.superadmin-login>section:first-child>div:last-child{display:none!important}
 .superadmin-login>section:last-child{display:grid!important;place-items:center!important;min-height:auto!important;padding:0!important;background:transparent!important}
 .superadmin-login>section:last-child>div{width:100%!important;max-width:460px!important;padding:25px!important;border-radius:24px!important}
}

.superadmin-content section.superadmin-editor-panel{position:fixed;z-index:130;inset:30px;width:min(980px,calc(100vw - 60px));max-height:calc(100dvh - 60px);overflow-y:auto;margin:auto;box-shadow:0 0 0 100vmax #07170f88,0 24px 70px #0003}
@media(max-width:760px){.superadmin-content section.superadmin-editor-panel{inset:8px 8px calc(8px + env(safe-area-inset-bottom))!important;width:auto!important;max-height:none!important}}

/* Redesigned super-admin sign-in */
.superadmin-login-v2{min-height:100dvh;position:relative;overflow:hidden;display:grid;place-items:center;padding:clamp(18px,4vw,56px);background:radial-gradient(ellipse at 12% 8%,#235b3e 0%,transparent 36%),radial-gradient(ellipse at 90% 90%,#c49a3d30 0%,transparent 34%),linear-gradient(135deg,#0b2419,#123d2a 58%,#0b2118);font-family:Arial,sans-serif;color:#fff}
.login-v2-glow{position:absolute;border-radius:50%;filter:blur(1px);pointer-events:none}.login-v2-glow-one{width:360px;height:360px;top:-170px;left:-100px;border:1px solid #f2d47a28;box-shadow:0 0 0 35px #f2d47a08,0 0 0 75px #f2d47a05}.login-v2-glow-two{width:460px;height:460px;bottom:-270px;right:-160px;border:1px solid #ffffff16;box-shadow:0 0 0 45px #ffffff08,0 0 0 90px #ffffff05}
.login-v2-layout{position:relative;z-index:1;width:min(1120px,100%);min-height:min(720px,calc(100dvh - 50px));display:grid;grid-template-columns:1fr minmax(360px,450px);grid-template-rows:auto 1fr auto;column-gap:clamp(35px,8vw,110px);align-items:center}
.login-v2-brand{grid-column:1;grid-row:1;display:flex;align-items:center;gap:13px;align-self:start}.login-v2-logo{width:48px;height:48px;border-radius:15px;display:grid;place-items:center;background:linear-gradient(145deg,#ffe69a,#d4a83e);color:#173a27;box-shadow:0 8px 25px #0002}.login-v2-brand b,.login-v2-brand span{display:block}.login-v2-brand b{font-size:20px;letter-spacing:.3px}.login-v2-brand span{font-size:9px;letter-spacing:2px;color:#d6c69d;margin-top:4px}
.login-v2-copy{grid-column:1;grid-row:2;max-width:550px;padding:35px 0}.login-v2-kicker{display:inline-flex;align-items:center;gap:8px;padding:9px 13px;border:1px solid #ffffff26;border-radius:99px;background:#ffffff0b;color:#f4d77e;font-size:12px;font-weight:700}.login-v2-copy h1{font-size:clamp(42px,5vw,68px);line-height:1.25;letter-spacing:-1.5px;margin:25px 0 14px}.login-v2-copy h1 em{font-style:normal;color:#f4d77e}.login-v2-copy p{max-width:470px;color:#c4d2c8;font-size:16px;line-height:2}.login-v2-points{display:grid;gap:13px;margin-top:30px;color:#e3ebdf;font-size:13px}.login-v2-points span{display:flex;align-items:center;gap:10px}.login-v2-points svg{color:#f4d77e}
.login-v2-foot{grid-column:1;grid-row:3;align-self:end;color:#94ad9b;font-size:10px;letter-spacing:1.5px}
.login-v2-card{grid-column:2;grid-row:1/4;align-self:center;background:#fff;color:#172b20;border:1px solid #ffffffb8;border-radius:28px;padding:clamp(26px,4vw,42px);box-shadow:0 35px 100px #06170f66}.login-v2-card-icon{width:54px;height:54px;border-radius:17px;background:#f7efd7;color:#8e6c22;display:grid;place-items:center}.login-v2-overline{display:block;margin-top:25px;color:#a27b2a;font-size:10px;font-weight:800;letter-spacing:2px}.login-v2-card h2{font-size:30px;margin:9px 0 5px;color:#173d29}.login-v2-subtitle{font-size:13px;color:#819087;margin:0 0 27px;line-height:1.8}.login-v2-label{display:block;margin:17px 0 8px;font-size:12px;font-weight:800;color:#405a49}.login-v2-input-wrap{height:54px;display:flex;align-items:center;gap:11px;padding:0 14px;border:1px solid #dce7dd;border-radius:13px;background:#f9fbf8;color:#829889}.login-v2-input-wrap:focus-within{border-color:#5b9b6a;box-shadow:0 0 0 3px #e2f1e4}.login-v2-input-wrap input{width:100%;min-width:0;border:0;outline:0;background:transparent;color:#193b29;font-size:14px}.login-v2-input-wrap input::placeholder{color:#a5b1a8}.login-v2-input-wrap button{border:0;background:transparent;color:#7e9183;padding:5px;display:grid;place-items:center}.login-v2-error{display:flex;gap:8px;align-items:center;padding:11px;margin-top:14px;border-radius:10px;background:#fff0ed;color:#b43d2e;font-size:12px}.login-v2-submit{width:100%;height:54px;display:flex;justify-content:center;align-items:center;gap:11px;margin-top:24px;border:0;border-radius:13px;background:linear-gradient(110deg,#1d6840,#12442c);color:#fff;font-size:14px;font-weight:800;box-shadow:0 9px 22px #174d3028}.login-v2-submit:disabled{opacity:.65}.login-v2-secure{display:flex;align-items:center;justify-content:center;gap:7px;margin-top:21px;color:#92a197;font-size:10px}.login-v2-spin{animation:login-spin 1s linear infinite}@keyframes login-spin{to{transform:rotate(360deg)}}
@media(max-width:760px){.superadmin-login-v2{padding:18px 14px;min-height:100dvh}.login-v2-layout{width:100%;min-height:0;display:flex;flex-direction:column;align-items:stretch;gap:22px}.login-v2-brand{align-self:flex-start}.login-v2-copy{padding:0;max-width:none}.login-v2-copy h1{font-size:clamp(34px,9vw,47px);margin:15px 0 8px}.login-v2-copy p{font-size:13px;line-height:1.8;margin:0}.login-v2-points{display:none}.login-v2-foot{display:none}.login-v2-card{width:100%;padding:25px 21px;border-radius:22px}.login-v2-overline{margin-top:18px}.login-v2-card h2{font-size:25px}.login-v2-subtitle{margin-bottom:18px}.login-v2-label{margin-top:14px}.login-v2-submit{margin-top:20px}}
/* Super-admin mobile app navigation: bottom tabs + slide-out menu */
@media(max-width:760px){
 .superadmin-shell{display:block!important;padding-bottom:calc(82px + env(safe-area-inset-bottom))!important}
 .superadmin-sidebar{position:fixed!important;inset:0 0 0 auto!important;z-index:210!important;width:min(84vw,330px)!important;height:100dvh!important;min-height:100dvh!important;max-height:none!important;overflow-y:auto!important;padding:18px 14px!important;transform:translateX(110%);transition:transform .22s ease;box-shadow:-18px 0 50px #06170f45}
 .superadmin-shell.menu-open .superadmin-sidebar{transform:translateX(0)}
 .superadmin-sidebar>div:nth-child(2){display:block!important}
 .superadmin-sidebar nav{display:grid!important;overflow:visible!important;padding:12px 0!important}
 .superadmin-sidebar nav button{width:100%!important;min-height:47px!important;justify-content:flex-start!important;font-size:13px!important}
 .superadmin-sidebar nav button span{display:block!important}
 .superadmin-sidebar>div[style*="#1b5a3b"]{display:block!important}
 .superadmin-sidebar>button{position:static!important;width:100%!important;min-height:46px!important}
 .superadmin-drawer-overlay{display:block;position:fixed;inset:0;z-index:205;border:0;background:#06170f9c;backdrop-filter:blur(3px)}
 .superadmin-content{width:100%!important;max-width:100vw!important;padding:15px 13px 25px!important}
 .superadmin-content header{display:flex!important;justify-content:space-between!important;flex-wrap:nowrap!important;gap:8px!important}
 .superadmin-content header>div:first-child h1{font-size:21px!important}
 .superadmin-content header>div:last-child>span{display:none!important}
 .superadmin-menu-trigger{display:inline-flex!important}
 .superadmin-mobile-dock{display:flex!important;position:fixed!important;z-index:190!important;right:0!important;left:0!important;bottom:0!important;justify-content:space-around!important;align-items:center!important;gap:3px!important;padding:7px 8px max(7px,env(safe-area-inset-bottom))!important;background:#fff!important;border-top:1px solid #dcecdf!important;box-shadow:0 -8px 28px #17452f12!important}
 .superadmin-mobile-dock button{display:flex!important;flex:1!important;min-width:0!important;min-height:54px!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:4px!important;border:0!important;border-radius:12px!important;background:transparent!important;color:#718477!important;font-size:10px!important;font-weight:700!important}
 .superadmin-mobile-dock button.active{background:#eaf5ec!important;color:#17623d!important}
 .superadmin-create-fab{display:flex!important;position:fixed!important;z-index:195!important;left:14px!important;bottom:calc(88px + env(safe-area-inset-bottom))!important}
 .superadmin-content section{padding:16px!important;max-width:100%!important}
 .plans-heading{display:flex;flex-direction:column;align-items:stretch!important}
 .plans-heading .plans-add{width:100%;justify-content:center}
 .plans-fields{grid-template-columns:1fr 1fr!important}
 .plans-editor-footer{align-items:stretch!important;flex-direction:column!important}
 .plans-editor-footer>div{display:flex;gap:8px}
 .plans-editor-footer button{flex:1}
 .plans-grid{grid-template-columns:1fr!important}
}
@media(max-width:390px){.plans-fields{grid-template-columns:1fr!important}.login-v2-card{padding:22px 18px}}
.plans-workspace{max-width:1120px;display:grid;gap:20px}.plans-heading{display:flex;justify-content:space-between;align-items:center;gap:16px}.plans-heading h2{font-size:23px;margin:6px 0}.plans-heading p{margin:0;color:#788a7e;font-size:13px;line-height:1.8}.plans-kicker{font-size:10px;letter-spacing:1.5px;color:#a27b2a;font-weight:800}.plans-add,.plans-save{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:12px;padding:13px 17px;background:#17623d;color:#fff;font-weight:800}.plans-editor{background:#fff;border:1px solid #dcecdf;border-radius:19px;padding:21px;box-shadow:0 10px 35px #17452f08}.plans-editor-title{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:18px}.plans-editor-title b,.plans-editor-title small{display:block}.plans-editor-title b{font-size:16px;color:#173d29}.plans-editor-title small{font-size:11px;color:#89988e;margin-top:5px}.plans-db-pill{display:flex;align-items:center;gap:5px;border-radius:99px;background:#edf7ee;color:#367349;padding:7px 10px;font-size:10px;font-weight:700}.plans-fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}.plans-fields label span{display:block;font-size:12px;font-weight:700;color:#405a49;margin-bottom:7px}.plans-features{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:18px;padding:15px 0;border-top:1px solid #edf2ed;border-bottom:1px solid #edf2ed}.plans-features>b{width:100%;font-size:12px;color:#405a49}.plans-features label,.plans-active{display:flex;align-items:center;gap:7px;font-size:12px;color:#52675a}.plans-features input,.plans-active input{accent-color:#17623d;width:17px;height:17px}.plans-editor-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:17px}.plans-editor-footer>div{display:flex;align-items:center;gap:9px}.plans-reset{border:1px solid #dce7dd;border-radius:11px;padding:12px 15px;background:#fff;color:#52675a;font-weight:700}.plans-save:disabled{opacity:.5}.plans-list-heading{display:flex;align-items:center;justify-content:space-between}.plans-list-heading h3{margin:0;color:#173d29;font-size:17px}.plans-list-heading span{font-size:11px;color:#839188}.plans-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:13px}.plan-card{background:#fff;border:1px solid #dcecdf;border-radius:17px;padding:17px;min-width:0}.plan-card-disabled{opacity:.65}.plan-card-top{display:flex;align-items:center;justify-content:space-between}.plan-card-icon{width:36px;height:36px;border-radius:11px;background:#edf7ee;color:#267448;display:grid;place-items:center}.plan-status-on,.plan-status-off{font-size:10px;font-weight:800;padding:6px 9px;border-radius:99px}.plan-status-on{background:#e9f6eb;color:#267448}.plan-status-off{background:#f1f2f1;color:#788078}.plan-card h3{font-size:17px;margin:14px 0 5px;color:#173d29}.plan-card-price{font-size:27px;font-weight:800;color:#1c5535}.plan-card-price small{font-size:12px}.plan-card-price span{font-size:11px;font-weight:500;color:#849187}.plan-card-meta{font-size:10px;color:#839188;margin-top:7px}.plan-card-limits{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:14px;padding:12px 0;border-top:1px solid #edf2ed;border-bottom:1px solid #edf2ed}.plan-card-limits span{display:flex;justify-content:space-between;gap:5px;font-size:10px;color:#738176}.plan-card-limits b{color:#294e36}.plan-card-actions{display:flex;gap:8px;margin-top:12px}.plan-card-actions button{display:flex;align-items:center;justify-content:center;gap:5px;flex:1;border:1px solid #dce7dd;border-radius:9px;padding:9px;background:#f8fbf8;color:#245a38;font-size:11px;font-weight:800}.plan-card-actions .plan-toggle{background:#fff;color:#8b6a24}.plan-card-actions .plan-delete{background:#fff7f5;color:#a33b2b;border-color:#f2d8d3}

/* SOWWAN luxury platform redesign — scoped to Super Admin only */
.superadmin-shell{
 --sa-ink:#25253a;--sa-muted:#85859a;--sa-line:#ece8e5;--sa-paper:#fffdfa;
 --sa-plum:#45304f;--sa-plum-deep:#2b2439;--sa-jade:#34796b;--sa-gold:#c9a66b;
 --sa-rose:#d78f8a;--sa-lilac:#eee8f4;
 background:
 radial-gradient(ellipse at 88% 3%,rgba(215,143,138,.14),transparent 27%),
 radial-gradient(ellipse at 5% 70%,rgba(201,166,107,.12),transparent 30%),
 #f7f4f1!important;color:var(--sa-ink)!important;
 font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif!important;
}
.superadmin-sidebar{
 background:linear-gradient(165deg,#30283e 0%,#463451 54%,#315c56 120%)!important;
 border:0!important;box-shadow:10px 0 36px rgba(50,37,59,.12)!important;
}
.superadmin-sidebar>div:first-child{border-bottom:1px solid rgba(255,255,255,.13)!important}
.superadmin-sidebar>div:first-child>div:first-child{
 background:linear-gradient(145deg,#f0d9ad,#c9a66b)!important;color:#3a2d40!important;
 box-shadow:0 8px 22px rgba(201,166,107,.22)
}
.superadmin-sidebar nav button{border-radius:14px!important;min-height:45px;transition:all .2s ease!important}
.superadmin-sidebar nav button[style*="#267448"]{
 background:linear-gradient(100deg,rgba(201,166,107,.23),rgba(255,255,255,.09))!important;
 color:#fff!important;box-shadow:inset -3px 0 #e3c58f,0 7px 18px rgba(12,10,20,.08)!important
}
.superadmin-sidebar nav button[style*="transparent"]{color:#e1dbe5!important}
.superadmin-sidebar nav button:hover{background:rgba(255,255,255,.1)!important;color:#fff!important}
.superadmin-sidebar>div[style*="#1b5a3b"]{background:rgba(255,255,255,.075)!important;border:1px solid rgba(255,255,255,.12)!important}
.superadmin-sidebar>button{border-color:rgba(255,255,255,.2)!important;color:#f7edf1!important}
.superadmin-content{padding:30px clamp(18px,3vw,42px) 55px!important}
.superadmin-content>header{border:0!important;padding:0 0 22px!important;margin-bottom:26px!important;align-items:center!important}
.superadmin-content header>div:first-child>div:first-child{color:#a17e4e!important;letter-spacing:1.6px!important;font-size:10px!important}
.superadmin-content header h1{font-size:clamp(25px,2.4vw,34px)!important;letter-spacing:-.8px!important;color:#342a40!important;font-weight:850!important}
.superadmin-content header>div:first-child>div:last-child{color:#8b8792!important;font-size:13px!important}
.superadmin-refresh,.superadmin-menu-trigger{border:1px solid #e8e0dc!important;background:rgba(255,255,255,.8)!important;color:#574660!important;border-radius:14px!important;box-shadow:0 5px 16px rgba(60,42,55,.05)}
.superadmin-content section{
 border:1px solid rgba(230,221,216,.88)!important;border-radius:23px!important;
 background:rgba(255,253,250,.92)!important;box-shadow:0 12px 32px rgba(66,48,57,.055)!important;
}
.superadmin-content article{border:1px solid #eee7e2!important;border-radius:18px!important;background:#fffdfa!important;box-shadow:0 6px 18px rgba(66,48,57,.035)}
.superadmin-content input,.superadmin-content select,.superadmin-content textarea{
 border:1px solid #e7dfdb!important;border-radius:13px!important;background:#fff!important;color:#302a39!important;
 box-shadow:0 2px 8px rgba(66,48,57,.025)!important;
}
.superadmin-content input:focus,.superadmin-content select:focus,.superadmin-content textarea:focus{
 outline:0!important;border-color:#b79b78!important;box-shadow:0 0 0 4px rgba(201,166,107,.15)!important
}
.superadmin-content label{color:#675d6a!important}
.superadmin-content table{border-radius:16px!important;overflow:hidden}
.superadmin-content th{background:#f3eee9!important;color:#67596a!important}
.superadmin-content td{border-color:#f0eae6!important;color:#4a4350!important}
.superadmin-content button[style*="#124B32"]{background:linear-gradient(115deg,#4b3557,#34796b)!important;color:#fff!important;box-shadow:0 7px 18px rgba(69,48,79,.16)!important;border-radius:13px!important}
.superadmin-content button[style*="#F4D35E"]{background:linear-gradient(115deg,#e9d3a8,#c9a66b)!important;color:#392d3d!important;border-radius:13px!important}
.superadmin-content button[style*="#edf2f8"],.superadmin-content button[style*="#eaf5ee"]{background:#f0eaf3!important;color:#594365!important;border-radius:12px!important}
.superadmin-content a{color:#557b70!important}
.superadmin-content>div[style*="background: rgb(255, 241, 241)"],.superadmin-content>div[style*="background: rgb(239, 250, 243)"]{border-radius:15px!important}
.superadmin-content section[style*="#142640"]{background:linear-gradient(145deg,#45304f,#315c56)!important;color:#fff!important;border:0!important}
.superadmin-content section[style*="#142640"] p{color:#eee5ef!important}
.superadmin-content section[style*="#142640"] button{background:linear-gradient(115deg,#e9d3a8,#c9a66b)!important;color:#382b3c!important}
.superadmin-create-fab{background:linear-gradient(120deg,#4b3557,#34796b)!important}
.login-v2-layout{max-width:1180px!important}
.superadmin-login-v2{
 background:
 radial-gradient(ellipse at 12% 12%,rgba(201,166,107,.28),transparent 32%),
 radial-gradient(ellipse at 88% 88%,rgba(215,143,138,.22),transparent 34%),
 linear-gradient(135deg,#2b2439 0%,#45304f 48%,#315c56 100%)!important;
}
.login-v2-logo{background:linear-gradient(145deg,#f2dfbd,#c9a66b)!important;color:#3b2e42!important}
.login-v2-brand span{color:#e8d9c4!important}
.login-v2-kicker{color:#f0d9ad!important;border-color:#ffffff30!important;background:#ffffff10!important}
.login-v2-copy h1 em{color:#e8c995!important}
.login-v2-card{border:1px solid rgba(255,255,255,.8)!important;box-shadow:0 35px 100px rgba(24,16,32,.35)!important}
.login-v2-card-icon{background:#f3e9dc!important;color:#9c7648!important}
.login-v2-overline{color:#9c7648!important}
.login-v2-card h2{color:#382d40!important}
.login-v2-input-wrap:focus-within{border-color:#b79b78!important;box-shadow:0 0 0 4px rgba(201,166,107,.15)!important}
.login-v2-submit{background:linear-gradient(110deg,#4b3557,#34796b)!important;box-shadow:0 10px 24px rgba(69,48,79,.2)!important}
.plans-add,.plans-save{background:linear-gradient(110deg,#4b3557,#34796b)!important}
.plan-card-price{color:#806044!important}
.plan-card-icon{background:#f2e9f1!important;color:#60496a!important}
.superadmin-mobile-dock,.superadmin-create-fab{display:none}
@media(min-width:761px){
 .superadmin-sidebar{width:258px!important;padding:26px 17px!important}
 .superadmin-content{max-width:calc(100vw - 258px)}
 .superadmin-content>div[style*="grid-template-columns"]>div{border-radius:21px!important}
 .superadmin-content>div[style*="grid-template-columns"]>div:nth-child(1){background:linear-gradient(145deg,#fffdfa,#f4edf4)!important}
 .superadmin-content>div[style*="grid-template-columns"]>div:nth-child(2){background:linear-gradient(145deg,#fffdfa,#eaf3ef)!important}
 .superadmin-content>div[style*="grid-template-columns"]>div:nth-child(3){background:linear-gradient(145deg,#fffdfa,#fbefec)!important}
 .superadmin-content>div[style*="grid-template-columns"]>div:nth-child(4){background:linear-gradient(145deg,#fffdfa,#f6f0e4)!important}
}
@media(max-width:760px){
 .superadmin-shell{display:block!important;min-height:100dvh!important;padding-bottom:calc(112px + env(safe-area-inset-bottom))!important}
 .superadmin-sidebar{position:fixed!important;inset:0 0 0 auto!important;z-index:230!important;width:min(86vw,340px)!important;height:100dvh!important;min-height:100dvh!important;padding:20px 15px!important;transform:translateX(110%);transition:transform .25s cubic-bezier(.2,.75,.25,1)!important}
 .superadmin-shell.menu-open .superadmin-sidebar{transform:translateX(0)!important}
 .superadmin-drawer-overlay{z-index:225!important;background:rgba(35,27,42,.56)!important;backdrop-filter:blur(5px)!important}
 .superadmin-content{padding:20px 14px calc(125px + env(safe-area-inset-bottom))!important;overflow:visible!important}
 .superadmin-content>header{padding:4px 2px 18px!important;margin-bottom:20px!important}
 .superadmin-content header h1{font-size:23px!important}
 .superadmin-content header>div:first-child>div:last-child{font-size:11px!important}
 .superadmin-content section{padding:16px!important;border-radius:20px!important}
 .superadmin-content article{display:grid!important;grid-template-columns:46px minmax(0,1fr)!important;gap:10px!important;padding:14px!important}
 .superadmin-content article>div:last-child{grid-column:1/-1;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:100%}
 .superadmin-content article>div:last-child button,.superadmin-content article>div:last-child a{min-height:42px!important}
 .superadmin-content [style*="grid-template-columns"]{grid-template-columns:minmax(0,1fr)!important}
 .superadmin-content>div[style*="grid-template-columns"]{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}
 .superadmin-content>div[style*="grid-template-columns"]>div{padding:15px!important;border-radius:18px!important;min-width:0}
 .superadmin-content>div[style*="grid-template-columns"]>div>div:last-child{font-size:27px!important}
 .superadmin-content table{display:block!important;max-width:100%;overflow-x:auto!important;white-space:nowrap}
 .superadmin-content input,.superadmin-content select,.superadmin-content textarea{font-size:16px!important;min-height:46px!important}
 .superadmin-menu-trigger{display:inline-flex!important;min-width:42px!important}
 .superadmin-app-nav{
  display:flex!important;position:fixed!important;z-index:190!important;
  right:12px!important;left:12px!important;bottom:calc(9px + env(safe-area-inset-bottom))!important;
  height:78px!important;min-height:78px!important;align-items:center!important;justify-content:space-around!important;
  gap:3px!important;padding:8px 10px max(8px,env(safe-area-inset-bottom))!important;
  border:1px solid rgba(255,255,255,.78)!important;border-radius:27px 27px 22px 22px!important;
  background:linear-gradient(135deg,rgba(255,253,250,.97),rgba(246,239,244,.97))!important;
  box-shadow:0 14px 38px rgba(50,37,59,.18),inset 0 1px 0 #fff!important;
  backdrop-filter:blur(22px) saturate(1.4)!important;
 }
 .superadmin-app-nav:before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(110deg,rgba(255,255,255,.65),transparent 48%,rgba(201,166,107,.08))}
 .superadmin-app-nav button{
  position:relative!important;z-index:1!important;display:flex!important;flex:1 1 0!important;min-width:0!important;
  min-height:57px!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;
  gap:5px!important;padding:5px 2px!important;border:0!important;border-radius:16px!important;
  background:transparent!important;color:#928796!important;font-size:10px!important;font-weight:750!important;
 }
 .superadmin-app-nav button svg{width:19px!important;height:19px!important;stroke-width:1.9}
 .superadmin-app-nav button span{display:block!important;line-height:1.1!important;white-space:nowrap!important}
 .superadmin-app-nav button.active{color:#4c3656!important;background:rgba(233,224,237,.78)!important}
 .superadmin-app-nav button.active svg{color:#a47b4e!important;stroke-width:2.4}
 .superadmin-app-nav button.app-nav-create{
  flex:0 0 58px!important;width:58px!important;height:58px!important;min-height:58px!important;
  margin-top:-28px!important;border:4px solid #f8f4f1!important;border-radius:21px!important;
  background:linear-gradient(145deg,#c9a66b,#e8cfa0)!important;color:#382b40!important;
  box-shadow:0 9px 22px rgba(131,96,56,.28)!important;
 }
 .superadmin-app-nav button.app-nav-create svg{width:27px!important;height:27px!important;stroke-width:2.5}
 .superadmin-app-nav button.app-nav-more.active{background:rgba(233,224,237,.78)!important}
 .superadmin-create-fab{display:none!important}
 .superadmin-content:has(.superadmin-editor-panel){padding-bottom:18px!important}
 .superadmin-content:has(.superadmin-editor-panel) .superadmin-app-nav{display:none!important}
 .superadmin-content section.superadmin-editor-panel{inset:8px 8px calc(8px + env(safe-area-inset-bottom))!important;border-radius:22px!important}
 .login-v2-layout{gap:22px!important}
 .login-v2-brand b{font-size:17px!important}
 .login-v2-card{border-radius:24px!important}
}
@media(max-width:390px){
 .superadmin-content{padding-right:11px!important;padding-left:11px!important}
 .superadmin-content>div[style*="grid-template-columns"]>div{padding:12px!important}
 .superadmin-app-nav{right:9px!important;left:9px!important;height:75px!important;min-height:75px!important}
 .superadmin-app-nav button{font-size:9px!important}
 .superadmin-app-nav button.app-nav-create{flex-basis:54px!important;width:54px!important;height:54px!important;min-height:54px!important}
}
@media(prefers-reduced-motion:reduce){
 .superadmin-sidebar,.superadmin-app-nav,.superadmin-app-nav button{transition:none!important}
}

/* Motion language: confident, soft and restrained */
@keyframes sa-content-enter{
 from{opacity:0;transform:translateY(13px) scale(.992);filter:blur(3px)}
 to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}
}
@keyframes sa-nav-pop{
 0%{transform:translateY(5px) scale(.94);opacity:.55}
 65%{transform:translateY(-2px) scale(1.025)}
 100%{transform:translateY(0) scale(1);opacity:1}
}
@keyframes sa-gold-glow{
 0%,100%{box-shadow:0 8px 20px rgba(131,96,56,.2)}
 50%{box-shadow:0 10px 28px rgba(201,166,107,.4)}
}
.superadmin-sidebar nav button{
 position:relative!important;overflow:hidden!important;
 transition:background .24s ease,color .24s ease,transform .24s cubic-bezier(.2,.8,.2,1),box-shadow .24s ease!important;
}
.superadmin-sidebar nav button:after{
 content:"";position:absolute;right:0;top:20%;bottom:20%;width:3px;border-radius:8px;
 background:linear-gradient(180deg,#f0d9ad,#c9a66b);opacity:0;transform:scaleY(.3);
 transition:opacity .22s ease,transform .22s ease;
}
.superadmin-sidebar nav button[style*="#267448"]:after{opacity:1;transform:scaleY(1)}
.superadmin-sidebar nav button[style*="#267448"]{transform:translateX(-2px)!important}
.superadmin-sidebar nav button:hover{transform:translateX(-3px)!important}
.superadmin-sidebar nav button svg{transition:transform .24s ease,color .24s ease}
.superadmin-sidebar nav button[style*="#267448"] svg{transform:scale(1.08);color:#f0d9ad}
.superadmin-content>section>div,.superadmin-content>section>article,
.superadmin-content>section>table,.superadmin-content>div:not(header){
 animation:sa-content-enter .38s cubic-bezier(.2,.75,.25,1) both;
}
.superadmin-content article,.superadmin-content section{
 transition:transform .24s ease,box-shadow .24s ease,border-color .24s ease!important;
}
.superadmin-content article:hover{
 transform:translateY(-2px)!important;
 box-shadow:0 14px 30px rgba(66,48,57,.09)!important;
}
.superadmin-app-nav button:not(.app-nav-create){transition:color .22s ease,background .22s ease,transform .22s cubic-bezier(.2,.8,.2,1)!important}
.superadmin-app-nav button.active{animation:sa-nav-pop .3s cubic-bezier(.2,.8,.2,1) both}
.superadmin-app-nav button.active svg{filter:drop-shadow(0 2px 4px rgba(164,123,78,.22))}
.superadmin-app-nav button.app-nav-create{animation:sa-gold-glow 3.6s ease-in-out infinite;transition:transform .2s ease!important}
.superadmin-app-nav button.app-nav-create:active{transform:scale(.92) translateY(2px)!important}
.superadmin-app-nav button:not(.app-nav-create):active{transform:scale(.92)!important}
.superadmin-refresh svg{transition:transform .45s ease}
.superadmin-refresh:hover svg{transform:rotate(90deg)}
.superadmin-content button{transition:transform .18s ease,box-shadow .2s ease,background .2s ease!important}
.superadmin-content button:active{transform:scale(.975)}
@media(max-width:760px){
 .superadmin-content>section,.superadmin-content>div:not(header){animation:sa-content-enter .34s cubic-bezier(.2,.75,.25,1) both}
 .superadmin-app-nav button.active{border-radius:17px!important}
 .superadmin-app-nav button.app-nav-create{animation:sa-gold-glow 3.6s ease-in-out infinite}
}
@media(prefers-reduced-motion:reduce){
 .superadmin-content>section,.superadmin-content>div:not(header),.superadmin-content article,
 .superadmin-sidebar nav button,.superadmin-app-nav button,.superadmin-refresh svg{
  animation:none!important;transition:none!important;transform:none!important;filter:none!important
 }
}

/* SOWWAN PLATFORM — full mobile-first visual rebuild, v2 */
.superadmin-shell{
 background:
  radial-gradient(ellipse at 88% 0%,rgba(224,198,164,.23),transparent 32%),
  linear-gradient(145deg,#f7f4f1 0%,#f1edf2 52%,#f6f3ed 100%)!important;
 color:#282333!important;
}
.superadmin-sidebar{
 background:linear-gradient(165deg,#34263f 0%,#47334e 54%,#244c43 100%)!important;
 border:0!important;border-radius:0 0 0 0!important;
 box-shadow:10px 0 40px rgba(44,31,54,.11)!important;
}
.superadmin-sidebar>div:first-child{border-bottom:1px solid rgba(255,255,255,.13)!important;padding-bottom:24px!important}
.superadmin-sidebar>div:first-child>div:first-child{
 background:linear-gradient(145deg,#e7c994,#c69a61)!important;color:#34263f!important;
 box-shadow:0 8px 20px rgba(211,174,117,.25)!important;border-radius:14px!important;
}
.superadmin-sidebar nav button{
 border-radius:14px!important;min-height:47px!important;
 transition:all .22s cubic-bezier(.2,.8,.2,1)!important;
}
.superadmin-sidebar nav button[style*="#267448"]{
 background:linear-gradient(100deg,rgba(222,193,145,.22),rgba(222,193,145,.08))!important;
 color:#fff!important;box-shadow:inset -3px 0 #e2c18c,0 5px 18px rgba(12,10,18,.08)!important;
}
.superadmin-sidebar nav button[style*="transparent"]{color:#d5cbdc!important}
.superadmin-sidebar nav button:hover{background:rgba(255,255,255,.12)!important;color:#fff!important;transform:translateX(-3px)!important}
.superadmin-sidebar nav button span{background:#e6c58f!important}
.superadmin-sidebar>div[style*="#1b5a3b"]{
 background:rgba(255,255,255,.09)!important;border:1px solid rgba(255,255,255,.12)!important;
 border-radius:17px!important;color:#f3eaf5!important;
}
.superadmin-sidebar>button{border-color:rgba(255,255,255,.2)!important;border-radius:13px!important}
.superadmin-content{
 padding:30px clamp(18px,3vw,44px) 60px!important;
}
.superadmin-content header{
 position:relative!important;display:flex!important;align-items:center!important;
 padding:20px 22px!important;margin:0 0 24px!important;
 border:1px solid rgba(255,255,255,.9)!important;border-radius:23px!important;
 background:rgba(255,255,255,.78)!important;backdrop-filter:blur(18px)!important;
 box-shadow:0 12px 34px rgba(57,43,63,.055)!important;
}
.superadmin-content header>div:first-child>div:first-child{
 color:#9c774b!important;font-size:10px!important;letter-spacing:1.7px!important;
}
.superadmin-content header h1{font-size:clamp(22px,2vw,29px)!important;color:#35283e!important;letter-spacing:-.6px}
.superadmin-content header>div:first-child>div:last-child{color:#8c8290!important}
.superadmin-content header button{
 width:43px;height:43px;border-radius:14px!important;border:1px solid #eee5ec!important;
 background:#fff!important;color:#59465f!important;
}
.superadmin-content section{
 border:1px solid rgba(255,255,255,.92)!important;border-radius:22px!important;
 background:rgba(255,255,255,.86)!important;
 box-shadow:0 12px 35px rgba(54,41,61,.055)!important;
}
.superadmin-content article{
 border:1px solid #eee8ee!important;border-radius:19px!important;
 background:linear-gradient(145deg,#fff,#fcfafc)!important;
 box-shadow:0 7px 22px rgba(57,43,63,.045)!important;
}
.superadmin-content input,.superadmin-content select,.superadmin-content textarea{
 border:1px solid #e7dfe8!important;border-radius:13px!important;background:#fff!important;
 color:#35283e!important;min-height:46px!important;
}
.superadmin-content input:focus,.superadmin-content select:focus,.superadmin-content textarea:focus{
 border-color:#b99570!important;box-shadow:0 0 0 4px rgba(185,149,112,.13)!important;
}
.superadmin-content button[style*="#124B32"],.superadmin-content button[style*="#17623d"]{
 background:linear-gradient(110deg,#4d3857,#31584c)!important;color:#fff!important;
 border-radius:13px!important;box-shadow:0 7px 18px rgba(63,47,71,.16)!important;
}
.superadmin-content button[style*="#F4D35E"]{
 background:linear-gradient(120deg,#e9d0a4,#d2ad76)!important;color:#3c3043!important;
 border-radius:13px!important;
}
.superadmin-content a{border-radius:12px!important}
.superadmin-content>div[style*="grid-template-columns"]>div{
 border:1px solid rgba(255,255,255,.95)!important;border-radius:20px!important;
 background:linear-gradient(145deg,#fff,#f8f3f7)!important;
 box-shadow:0 10px 27px rgba(57,43,63,.055)!important;
}
.superadmin-content>div[style*="grid-template-columns"]>div:nth-child(2){
 background:linear-gradient(145deg,#f1f8f2,#fff)!important;
}
.superadmin-content>div[style*="grid-template-columns"]>div:nth-child(3){
 background:linear-gradient(145deg,#fff7eb,#fff)!important;
}
.superadmin-content>div[style*="grid-template-columns"]>div:nth-child(4){
 background:linear-gradient(145deg,#f4eff8,#fff)!important;
}
.superadmin-content h2,.superadmin-content h3{color:#3d3045!important}
.superadmin-content section[style*="#142640"]{
 background:linear-gradient(145deg,#45324d,#285244)!important;color:#fff!important;
}
.superadmin-app-nav{display:none}
@media(min-width:761px){
 .superadmin-sidebar{width:270px!important;padding:28px 18px!important}
 .superadmin-content{max-width:calc(100vw - 270px)!important}
 .superadmin-content article:hover{transform:translateY(-3px)!important}
}
@media(max-width:760px){
 .superadmin-shell{
  display:block!important;min-height:100dvh!important;
  padding:0 0 calc(105px + env(safe-area-inset-bottom))!important;
  background:linear-gradient(180deg,#f4eef4 0,#f8f5f1 34%,#f5f2f5 100%)!important;
 }
 .superadmin-sidebar{
  position:fixed!important;z-index:220!important;top:0!important;right:0!important;bottom:0!important;
  width:min(86vw,340px)!important;height:100dvh!important;min-height:100dvh!important;
  padding:22px 16px!important;overflow-y:auto!important;border-radius:0 0 0 0!important;
  transform:translateX(110%)!important;transition:transform .32s cubic-bezier(.2,.8,.2,1)!important;
 }
 .superadmin-shell.menu-open .superadmin-sidebar{transform:translateX(0)!important}
 .superadmin-sidebar>div:first-child{padding:8px 5px 22px!important}
 .superadmin-sidebar>div:nth-child(2){display:block!important}
 .superadmin-sidebar nav{display:grid!important;gap:7px!important;overflow:visible!important;padding:14px 0!important}
 .superadmin-sidebar nav button{display:flex!important;width:100%!important;min-height:49px!important;padding:12px 14px!important;font-size:14px!important}
 .superadmin-sidebar nav button span{display:block!important}
 .superadmin-sidebar>div[style*="#1b5a3b"]{display:block!important}
 .superadmin-sidebar>button{position:static!important;width:100%!important;height:auto!important;margin-top:15px!important;font-size:14px!important}
 .superadmin-drawer-overlay{display:block!important;position:fixed!important;inset:0!important;z-index:210!important;background:rgba(31,22,38,.48)!important;backdrop-filter:blur(5px)!important}
 .superadmin-content{
  width:100%!important;max-width:100%!important;min-width:0!important;
  padding:calc( max(14px, env(safe-area-inset-top)) + 5px) 15px 28px!important;
  overflow:visible!important;
 }
 .superadmin-content header{
  display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;
  align-items:center!important;gap:12px!important;
  padding:17px 15px!important;margin:0 0 17px!important;
  border-radius:21px!important;background:rgba(255,255,255,.88)!important;
 }
 .superadmin-content header>div:first-child{min-width:0!important}
 .superadmin-content header>div:first-child>div:first-child{font-size:9px!important;letter-spacing:1px!important}
 .superadmin-content header h1{font-size:21px!important;line-height:1.35!important;margin:6px 0 3px!important}
 .superadmin-content header>div:first-child>div:last-child{font-size:11px!important;line-height:1.5!important}
 .superadmin-content header>div:last-child{gap:7px!important;flex-wrap:nowrap!important}
 .superadmin-content header>div:last-child>span{display:none!important}
 .superadmin-menu-trigger{display:inline-flex!important;order:2!important;width:42px!important;height:42px!important;border-radius:14px!important}
 .superadmin-refresh{display:grid!important;place-items:center!important;width:42px!important;height:42px!important}
 .superadmin-content>div[style*="grid-template-columns"]{
  display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;
 }
 .superadmin-content>div[style*="grid-template-columns"]>div{
  min-width:0!important;padding:14px!important;border-radius:18px!important;
 }
 .superadmin-content>div[style*="grid-template-columns"]>div>div:first-child{
  font-size:10px!important;gap:5px!important;align-items:flex-start!important;
 }
 .superadmin-content>div[style*="grid-template-columns"]>div>div:first-child svg{width:17px!important;height:17px!important;flex-shrink:0}
 .superadmin-content>div[style*="grid-template-columns"]>div>div:last-child{
  font-size:27px!important;margin-top:10px!important;color:#43334b!important;
 }
 .superadmin-content section{
  padding:16px!important;margin-bottom:14px!important;border-radius:20px!important;
 }
 .superadmin-content article{
  display:grid!important;grid-template-columns:44px minmax(0,1fr)!important;
  gap:9px 11px!important;padding:13px!important;margin-bottom:10px!important;
 }
 .superadmin-content article>div:first-child{width:42px!important;height:42px!important;grid-row:1/span 2}
 .superadmin-content article>div:nth-child(2){min-width:0!important;overflow-wrap:anywhere}
 .superadmin-content article>div:nth-child(3),.superadmin-content article>div:nth-child(4){
  grid-column:2!important;min-width:0!important;display:flex!important;justify-content:space-between!important;gap:7px!important;
 }
 .superadmin-content article>div:last-child{
  grid-column:1/-1!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;
  gap:7px!important;width:100%!important;
 }
 .superadmin-content article>div:last-child button,.superadmin-content article>div:last-child a{
  min-height:40px!important;padding:9px 7px!important;font-size:11px!important;
 }
 .superadmin-content section>div[style*="grid-template-columns"]{
  grid-template-columns:minmax(0,1fr)!important;
 }
 .superadmin-content input,.superadmin-content select,.superadmin-content textarea{
  font-size:16px!important;min-height:48px!important;
 }
 .superadmin-content label{min-width:0!important}
 .superadmin-content h2{font-size:17px!important}
 .superadmin-content h3{font-size:14px!important}
 .superadmin-app-nav{
  display:flex!important;position:fixed!important;z-index:190!important;
  right:12px!important;left:12px!important;bottom:calc(9px + env(safe-area-inset-bottom))!important;
  height:77px!important;min-height:77px!important;align-items:center!important;justify-content:space-around!important;
  gap:3px!important;padding:7px 9px max(7px,env(safe-area-inset-bottom))!important;
  border:1px solid rgba(255,255,255,.9)!important;border-radius:25px!important;
  background:rgba(255,252,250,.94)!important;box-shadow:0 13px 38px rgba(52,38,61,.19),inset 0 1px #fff!important;
  backdrop-filter:blur(24px) saturate(1.45)!important;
 }
 .superadmin-app-nav:before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(110deg,rgba(255,255,255,.7),transparent 55%,rgba(199,164,116,.12))}
 .superadmin-app-nav button{
  position:relative!important;z-index:1!important;display:flex!important;flex:1 1 0!important;min-width:0!important;
  min-height:56px!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;
  gap:5px!important;padding:4px 2px!important;border:0!important;border-radius:15px!important;
  background:transparent!important;color:#948b98!important;font-size:10px!important;font-weight:800!important;
 }
 .superadmin-app-nav button svg{width:19px!important;height:19px!important}
 .superadmin-app-nav button span{display:block!important;white-space:nowrap!important}
 .superadmin-app-nav button.active{background:#eee6ef!important;color:#4b3653!important}
 .superadmin-app-nav button.active svg{color:#b18a5b!important}
 .superadmin-app-nav button.app-nav-create{
  flex:0 0 57px!important;width:57px!important;height:57px!important;min-height:57px!important;
  margin-top:-26px!important;border:4px solid #f8f4f1!important;border-radius:20px!important;
  background:linear-gradient(145deg,#e7c994,#c99d65)!important;color:#392c42!important;
  box-shadow:0 9px 24px rgba(131,96,56,.3)!important;
 }
 .superadmin-app-nav button.app-nav-create svg{width:26px!important;height:26px!important}
 .superadmin-content section.superadmin-editor-panel{
  position:fixed!important;z-index:230!important;inset:8px 8px calc(8px + env(safe-area-inset-bottom))!important;
  width:auto!important;max-width:none!important;max-height:none!important;overflow-y:auto!important;
  border-radius:22px!important;padding:18px!important;
 }
 .superadmin-content:has(.superadmin-editor-panel) .superadmin-app-nav{display:none!important}
 .superadmin-content:has(.superadmin-editor-panel){padding-bottom:12px!important}
 .superadmin-login-v2{padding:22px 16px!important}
 .login-v2-layout{display:flex!important;flex-direction:column!important;gap:18px!important;min-height:0!important}
 .login-v2-brand{margin-bottom:4px!important}
 .login-v2-copy{display:none!important}
 .login-v2-card{width:100%!important;padding:25px 20px!important;border-radius:23px!important}
 .login-v2-card h2{font-size:25px!important}
}
@media(max-width:390px){
 .superadmin-content{padding-right:11px!important;padding-left:11px!important}
 .superadmin-content>div[style*="grid-template-columns"]{gap:8px!important}
 .superadmin-content>div[style*="grid-template-columns"]>div{padding:12px!important}
 .superadmin-app-nav{right:9px!important;left:9px!important}
 .superadmin-app-nav button{font-size:9px!important}
 .superadmin-app-nav button.app-nav-create{flex-basis:53px!important;width:53px!important;height:53px!important;min-height:53px!important}
}
@media(prefers-reduced-motion:no-preference){
 .superadmin-content header{animation:sa-content-enter .42s cubic-bezier(.2,.75,.25,1) both}
 .superadmin-content section,.superadmin-content article{animation:sa-content-enter .42s cubic-bezier(.2,.75,.25,1) both}
 .superadmin-app-nav button.active{animation:sa-nav-pop .3s ease both}
}


/* SOWWAN monochrome + gold identity — strict palette override */
:root{
 --sowwan-black:#101010;--sowwan-ink:#171717;--sowwan-white:#fff;
 --sowwan-paper:#f6f6f4;--sowwan-gold:#c6a15b;--sowwan-gold-light:#ead6a5;
 --sowwan-gold-dark:#92713b;
}
.superadmin-shell{
 color:var(--sowwan-ink)!important;
 background:linear-gradient(145deg,#f8f8f7 0%,#efefed 100%)!important;
}
.superadmin-sidebar{
 background:linear-gradient(165deg,#101010 0%,#1b1b1b 72%,#29251e 100%)!important;
 color:#fff!important;border:0!important;
 box-shadow:10px 0 38px #00000016!important;
}
.superadmin-sidebar>div:first-child{border-color:#ffffff20!important}
.superadmin-sidebar>div:first-child>div:first-child{
 background:linear-gradient(145deg,#f1dfb5,#c6a15b)!important;
 color:#111!important;box-shadow:0 8px 24px #c6a15b30!important;
}
.superadmin-sidebar nav button{color:#d5d5d5!important;background:transparent!important}
.superadmin-sidebar nav button[style*="#267448"],
.superadmin-sidebar nav button[style*="transparent"]{
 color:#fff!important;
}
.superadmin-sidebar nav button[style*="#267448"]{
 background:linear-gradient(100deg,#c6a15b35,#c6a15b12)!important;
 box-shadow:inset -3px 0 #d9b96f,0 5px 18px #0003!important;
}
.superadmin-sidebar nav button:hover{background:#ffffff14!important;color:#fff!important}
.superadmin-sidebar nav button span{background:#d8b66c!important}
.superadmin-sidebar>div[style*="#1b5a3b"]{
 background:#ffffff0d!important;border:1px solid #ffffff20!important;color:#e8e8e8!important;
}
.superadmin-sidebar>div[style*="#1b5a3b"] *{color:#e8e8e8!important}
.superadmin-sidebar>button{border-color:#ffffff30!important;color:#eee!important}
.superadmin-content{color:#171717!important}
.superadmin-content header{
 background:#fff!important;border:1px solid #e7e7e5!important;
 box-shadow:0 12px 34px #00000008!important;
}
.superadmin-content header>div:first-child>div:first-child{color:#92713b!important}
.superadmin-content header h1,.superadmin-content h2,.superadmin-content h3{color:#171717!important}
.superadmin-content header>div:first-child>div:last-child{color:#777!important}
.superadmin-content header button{
 color:#171717!important;background:#fff!important;border:1px solid #e6e6e4!important;
}
.superadmin-content section{
 background:#fff!important;border:1px solid #e8e8e6!important;
 box-shadow:0 12px 32px #00000008!important;color:#171717!important;
}
.superadmin-content article,.superadmin-content>div[style*="grid-template-columns"]>div{
 background:#fff!important;border:1px solid #e8e8e6!important;
 box-shadow:0 8px 24px #00000007!important;color:#171717!important;
}
.superadmin-content>div[style*="grid-template-columns"]>div:nth-child(n){
 background:linear-gradient(145deg,#fff,#f7f7f5)!important;
}
.superadmin-content>div[style*="grid-template-columns"]>div>div:last-child{color:#171717!important}
.superadmin-content input,.superadmin-content select,.superadmin-content textarea{
 color:#171717!important;background:#fff!important;border-color:#dededb!important;
}
.superadmin-content input:focus,.superadmin-content select:focus,.superadmin-content textarea:focus{
 border-color:#c6a15b!important;box-shadow:0 0 0 4px #c6a15b20!important;
}
.superadmin-content button[style*="#124B32"],
.superadmin-content button[style*="#17623d"],
.superadmin-content button[style*="#267448"]{
 background:linear-gradient(115deg,#1a1a1a,#050505)!important;color:#fff!important;
 border:1px solid #c6a15b!important;border-radius:13px!important;
 box-shadow:0 7px 18px #00000018!important;
}
.superadmin-content button[style*="#F4D35E"]{
 background:linear-gradient(120deg,#ead6a5,#c6a15b)!important;color:#111!important;
 border:1px solid #b58e4a!important;
}
.superadmin-content section[style*="#142640"],
.superadmin-content section[style*="#124B32"]{
 background:linear-gradient(140deg,#171717,#29251e)!important;color:#fff!important;
}
.superadmin-content section[style*="#142640"] *{color:#fff!important}
.superadmin-menu-trigger,.superadmin-refresh{
 color:#171717!important;background:#fff!important;border-color:#e4e4e1!important;
}
.superadmin-app-nav{
 background:#111!important;border:1px solid #c6a15b70!important;
 box-shadow:0 13px 38px #0003,inset 0 1px #ffffff24!important;
}
.superadmin-app-nav button{color:#cfcfcf!important}
.superadmin-app-nav button.active{
 background:#c6a15b24!important;color:#f1dcae!important;
}
.superadmin-app-nav button.active svg{color:#d8b66c!important}
.superadmin-app-nav button.app-nav-create{
 background:linear-gradient(145deg,#f0dfb9,#c6a15b)!important;
 color:#111!important;border-color:#111!important;
 box-shadow:0 9px 24px #0005!important;
}
.superadmin-drawer-overlay{background:#0009!important}
.superadmin-editor-panel{background:#fff!important;color:#171717!important}

/* Login screen: black, white, gold, with a bespoke platform illustration */
.superadmin-login-v2{
 isolation:isolate!important;position:relative!important;overflow:hidden!important;
 color:#fff!important;
 background:
  radial-gradient(ellipse at 76% 44%,#c6a15b24 0%,transparent 37%),
  radial-gradient(ellipse at 8% 90%,#ffffff0b 0%,transparent 30%),
  linear-gradient(135deg,#080808 0%,#171717 55%,#090909 100%)!important;
}
.superadmin-login-v2:before{
 content:"";position:absolute;z-index:-1;inset:0;opacity:.48;pointer-events:none;
 background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='700' viewBox='0 0 900 700'%3E%3Cg fill='none' stroke='%23c6a15b' stroke-opacity='.42' stroke-width='1.4'%3E%3Cpath d='M450 90 760 210v270L450 610 140 480V210z'/%3E%3Cpath d='M450 145 700 242v205L450 550 200 447V242z'/%3E%3Cpath d='M450 90v520M140 210l310 130 310-130M140 480l310-140 310 140'/%3E%3Crect x='320' y='250' width='260' height='210' rx='8'/%3E%3Cpath d='M320 305h260M370 305v155m80-155v155m80-155v155M300 250l150-90 150 90M410 460v-85h80v85'/%3E%3Ccircle cx='450' cy='355' r='18'/%3E%3C/g%3E%3Cg fill='%23c6a15b' fill-opacity='.45'%3E%3Ccircle cx='140' cy='210' r='4'/%3E%3Ccircle cx='760' cy='210' r='4'/%3E%3Ccircle cx='450' cy='90' r='4'/%3E%3Ccircle cx='450' cy='610' r='4'/%3E%3C/g%3E%3C/svg%3E");
 background-position:center;background-size:min(82vw,900px) auto;background-repeat:no-repeat;
 mask-image:radial-gradient(ellipse at 62% 50%,#000 0%,transparent 78%);
}
.superadmin-login-v2:after{
 content:"";position:absolute;z-index:-1;inset:0;pointer-events:none;opacity:.15;
 background-image:linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px);
 background-size:56px 56px;mask-image:linear-gradient(90deg,transparent,#000 80%);
}
.login-v2-glow-one,.login-v2-glow-two{
 border-color:#c6a15b55!important;box-shadow:0 0 0 35px #c6a15b0d,0 0 0 75px #c6a15b08!important;
}
.login-v2-brand b{color:#fff!important;letter-spacing:1px!important}
.login-v2-brand span{color:#d6bd88!important}
.login-v2-logo{
 background:linear-gradient(145deg,#f0dfb9,#c6a15b)!important;color:#111!important;
 box-shadow:0 10px 30px #c6a15b28!important;
}
.login-v2-kicker{
 color:#e7cd96!important;border-color:#c6a15b55!important;background:#c6a15b12!important;
}
.login-v2-copy h1{color:#fff!important}
.login-v2-copy h1 em{color:#d9b66d!important}
.login-v2-copy p,.login-v2-points{color:#dedede!important}
.login-v2-points svg{color:#d9b66d!important}
.login-v2-foot{color:#bda36e!important}
.login-v2-card{
 color:#171717!important;background:rgba(255,255,255,.97)!important;
 border:1px solid #c6a15b80!important;box-shadow:0 35px 100px #0009!important;
}
.login-v2-card-icon{background:linear-gradient(145deg,#f1e2c1,#c6a15b)!important;color:#111!important}
.login-v2-overline{color:#92713b!important}
.login-v2-card h2{color:#111!important}
.login-v2-subtitle{color:#666!important}
.login-v2-label{color:#292929!important}
.login-v2-input-wrap{
 background:#fafafa!important;border-color:#dedbd4!important;color:#8b7449!important;
}
.login-v2-input-wrap:focus-within{border-color:#c6a15b!important;box-shadow:0 0 0 3px #c6a15b26!important}
.login-v2-input-wrap input{color:#111!important}
.login-v2-input-wrap input::placeholder{color:#999!important}
.login-v2-input-wrap button{color:#555!important}
.login-v2-submit{
 color:#fff!important;background:linear-gradient(110deg,#111,#29251e)!important;
 border:1px solid #c6a15b!important;box-shadow:0 9px 25px #0002!important;
 transition:transform .22s ease,box-shadow .22s ease,background .22s ease!important;
}
.login-v2-submit:hover{transform:translateY(-3px)!important;box-shadow:0 14px 30px #c6a15b30!important}
.login-v2-secure{color:#777!important}
.login-v2-secure svg{color:#a88649!important}
.login-v2-error{background:#f5f5f5!important;color:#222!important;border:1px solid #ddd!important}
@keyframes sowwan-login-rise{
 from{opacity:0;transform:translateY(24px) scale(.985);filter:blur(5px)}
 to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}
}
@keyframes sowwan-login-shimmer{
 0%,100%{box-shadow:0 9px 25px #c6a15b18}
 50%{box-shadow:0 13px 34px #c6a15b38}
}
@keyframes sowwan-gold-drift{
 0%,100%{transform:translate3d(0,0,0) rotate(0deg)}
 50%{transform:translate3d(-12px,14px,0) rotate(2deg)}
}
@media(prefers-reduced-motion:no-preference){
 .login-v2-brand{animation:sowwan-login-rise .65s .04s both}
 .login-v2-copy{animation:sowwan-login-rise .75s .12s both}
 .login-v2-card{animation:sowwan-login-rise .78s .2s both,sowwan-login-shimmer 5s 1s ease-in-out infinite}
 .login-v2-glow-one{animation:sowwan-gold-drift 12s ease-in-out infinite}
 .login-v2-glow-two{animation:sowwan-gold-drift 15s ease-in-out infinite reverse}
 .superadmin-sidebar nav button,.superadmin-content article,.superadmin-app-nav button{
  transition:transform .22s ease,background .22s ease,color .22s ease,box-shadow .22s ease!important;
 }
 .superadmin-content article:hover{transform:translateY(-3px)!important;box-shadow:0 14px 30px #00000012!important}
 .superadmin-app-nav button.active{animation:sa-nav-pop .3s ease both}
}
@media(max-width:760px){
 .superadmin-login-v2{background:radial-gradient(ellipse at 50% 5%,#c6a15b2b,transparent 42%),linear-gradient(160deg,#080808,#1a1a1a 58%,#090909)!important}
 .superadmin-login-v2:before{background-size:120% auto;background-position:center 36%;opacity:.3}
 .login-v2-layout{gap:20px!important}
 .login-v2-brand{align-self:center!important}
 .login-v2-copy{padding:8px 3px 0!important;text-align:center!important}
 .login-v2-kicker{margin:auto!important}
 .login-v2-copy h1{font-size:clamp(34px,9vw,45px)!important}
 .login-v2-copy p{color:#ddd!important}
 .login-v2-card{backdrop-filter:blur(12px)!important}
}
@media(prefers-reduced-motion:reduce){
 .login-v2-brand,.login-v2-copy,.login-v2-card,.login-v2-glow-one,.login-v2-glow-two{
  animation:none!important;transition:none!important
 }
}


/* Sidebar redesign: desktop rail + polished mobile drawer */
.superadmin-sidebar{
 width:276px!important;min-width:276px!important;
 padding:25px 17px 20px!important;
 background:linear-gradient(165deg,#0b0b0b 0%,#171717 68%,#211d16 100%)!important;
 border-left:1px solid #c6a15b35!important;
 box-shadow:8px 0 36px #00000014!important;
}
.superadmin-sidebar-brand{
 position:relative!important;gap:13px!important;
 padding:7px 7px 23px!important;margin-bottom:13px!important;
 border-bottom:1px solid #ffffff1c!important;
}
.superadmin-sidebar-brand-icon{
 width:46px!important;height:46px!important;flex:0 0 46px!important;
 border-radius:15px!important;
 background:linear-gradient(145deg,#f2e2bf,#c6a15b)!important;color:#111!important;
 box-shadow:0 8px 23px #c6a15b30!important;
}
.superadmin-sidebar-brand-copy{min-width:0!important}
.superadmin-sidebar-brand-copy b{
 display:block!important;color:#fff!important;font-size:13px!important;
 letter-spacing:.45px!important;white-space:nowrap!important;
}
.superadmin-sidebar-brand-copy div{
 color:#c6a15b!important;font-size:9px!important;
 letter-spacing:2px!important;font-weight:800!important;
}
.superadmin-sidebar-close{display:none!important}
.superadmin-sidebar>div:nth-child(2){
 margin:17px 10px 9px!important;color:#b99b62!important;
 font-size:9px!important;letter-spacing:1.8px!important;font-weight:900!important;
}
.superadmin-sidebar nav{
 display:grid!important;gap:6px!important;padding:7px 0!important;
}
.superadmin-sidebar nav button{
 position:relative!important;display:flex!important;align-items:center!important;
 width:100%!important;min-height:48px!important;padding:0 14px!important;
 gap:13px!important;border:1px solid transparent!important;border-radius:13px!important;
 color:#c5c5c5!important;background:transparent!important;
 font-size:13px!important;font-weight:650!important;text-align:right!important;
 transition:background .22s ease,border-color .22s ease,color .22s ease,transform .22s ease!important;
}
.superadmin-sidebar nav button svg{
 width:18px!important;height:18px!important;flex:0 0 18px!important;
 color:#b8a174!important;stroke-width:1.8!important;
}
.superadmin-sidebar nav button span{
 margin-right:auto!important;width:7px!important;height:7px!important;
 border-radius:50%!important;background:#d9b66d!important;
 box-shadow:0 0 0 4px #c6a15b18!important;
}
.superadmin-sidebar nav button[style*="#267448"]{
 color:#fff!important;background:linear-gradient(100deg,#c6a15b24,#c6a15b0b)!important;
 border-color:#c6a15b55!important;
 box-shadow:inset -3px 0 #d8b66c,0 7px 18px #0002!important;
}
.superadmin-sidebar nav button[style*="#267448"] svg{color:#e5c985!important}
.superadmin-sidebar nav button:hover{
 color:#fff!important;background:#ffffff10!important;border-color:#ffffff18!important;
 transform:translateX(-2px)!important;
}
.superadmin-sidebar>div[style*="#1b5a3b"]{
 margin:18px 0 0!important;padding:15px!important;
 border-radius:15px!important;background:linear-gradient(135deg,#ffffff10,#ffffff06)!important;
 border:1px solid #ffffff20!important;color:#e6e6e6!important;
}
.superadmin-sidebar>div[style*="#1b5a3b"]>div{color:#fff!important;font-size:12px!important}
.superadmin-sidebar>div[style*="#1b5a3b"] p{color:#aaa!important;font-size:11px!important}
.superadmin-sidebar>button{
 min-height:46px!important;display:flex!important;align-items:center!important;
 justify-content:flex-start!important;gap:11px!important;padding:0 14px!important;
 border:1px solid #ffffff24!important;border-radius:13px!important;
 background:#ffffff08!important;color:#e5e5e5!important;font-size:12px!important;
 transition:all .2s ease!important;
}
.superadmin-sidebar>button:hover{background:#c6a15b18!important;border-color:#c6a15b70!important;color:#fff!important}
@media(min-width:761px){
 .superadmin-sidebar{position:sticky!important;top:0!important;height:100vh!important;overflow-y:auto!important}
 .superadmin-sidebar::-webkit-scrollbar{width:4px}
 .superadmin-sidebar::-webkit-scrollbar-thumb{background:#c6a15b55;border-radius:8px}
}
@media(max-width:760px){
 .superadmin-sidebar{
  display:flex!important;flex-direction:column!important;
  width:min(88vw,370px)!important;min-width:0!important;
  padding:calc(17px + env(safe-area-inset-top)) 17px calc(18px + env(safe-area-inset-bottom))!important;
  top:0!important;right:0!important;bottom:0!important;left:auto!important;
  height:100dvh!important;min-height:100dvh!important;max-height:100dvh!important;
  overflow-x:hidden!important;overflow-y:auto!important;
  border:1px solid #c6a15b65!important;border-left:0!important;
  border-radius:0 22px 22px 0!important;
  box-shadow:18px 0 70px #0009!important;
  transform:translateX(110%)!important;
  transition:transform .32s cubic-bezier(.2,.8,.2,1)!important;
 }
 .superadmin-shell.menu-open .superadmin-sidebar{transform:translateX(0)!important}
 .superadmin-sidebar-brand{
  display:flex!important;align-items:center!important;
  padding:8px 3px 20px!important;margin-bottom:9px!important;
 }
 .superadmin-sidebar-brand-icon{width:44px!important;height:44px!important;flex-basis:44px!important}
 .superadmin-sidebar-brand-copy b{font-size:12px!important}
 .superadmin-sidebar-close{
  display:grid!important;place-items:center!important;flex:0 0 38px!important;
  width:38px!important;height:38px!important;margin-right:auto!important;
  border:1px solid #c6a15b55!important;border-radius:12px!important;
  background:#c6a15b16!important;color:#f0d9a5!important;
 }
 .superadmin-sidebar>div:nth-child(2){margin:15px 8px 8px!important}
 .superadmin-sidebar nav{gap:7px!important;padding:7px 0 13px!important}
 .superadmin-sidebar nav button{
  min-height:51px!important;padding:0 14px!important;border-radius:14px!important;
  font-size:13px!important;gap:13px!important;
 }
 .superadmin-sidebar nav button svg{width:19px!important;height:19px!important}
 .superadmin-sidebar nav button[style*="#267448"]{
  background:linear-gradient(100deg,#c6a15b2e,#c6a15b0d)!important;
  border-color:#c6a15b66!important;
  box-shadow:inset -3px 0 #d8b66d,0 6px 16px #0003!important;
 }
 .superadmin-sidebar>div[style*="#1b5a3b"]{
  display:block!important;margin-top:auto!important;padding:14px!important;
 }
 .superadmin-sidebar>button{
  position:static!important;width:100%!important;height:auto!important;
  margin-top:12px!important;min-height:48px!important;
 }
 .superadmin-drawer-overlay{
  z-index:205!important;background:#050505b8!important;
  backdrop-filter:blur(5px)!important;
 }
 .superadmin-shell.menu-open .superadmin-sidebar{z-index:220!important}
}
@media(prefers-reduced-motion:reduce){
 .superadmin-sidebar,.superadmin-sidebar nav button{transition:none!important}
}



/* FINAL SUPER ADMIN CONTRAST AUDIT — black / white / gold only */
.superadmin-shell{
 --sa-black:#101010;--sa-ink:#202020;--sa-muted:#686868;
 --sa-white:#fff;--sa-paper:#f7f7f5;--sa-line:#e5e2da;
 --sa-gold:#c6a15b;--sa-gold-soft:#f3ead7;--sa-gold-deep:#8b6934;
 background:var(--sa-paper)!important;color:var(--sa-ink)!important;
}
.superadmin-content{background:transparent!important;color:var(--sa-ink)!important}
.superadmin-content :is(h1,h2,h3,h4,strong,b){color:#171717!important}
.superadmin-content :is(p,small,label,th,td,li){color:#343434}
.superadmin-content :is(p,small){line-height:1.75}
.superadmin-content header{
 background:#fff!important;border:1px solid var(--sa-line)!important;
 border-radius:18px!important;padding:18px 20px!important;
}
.superadmin-content header h1{color:#111!important}
.superadmin-content header>div:first-child>div:first-child{color:var(--sa-gold-deep)!important}
.superadmin-content header>div:first-child>div:last-child,
.superadmin-content header>div:last-child>span{color:#686868!important}
.superadmin-content :is(section,article){
 background:#fff!important;color:#202020!important;
 border-color:#e6e3dc!important;
}
.superadmin-content section[style*="#142640"],
.superadmin-content section[style*="rgb(20, 38, 64)"]{
 background:linear-gradient(145deg,#111,#28241d)!important;
 color:#fff!important;border:1px solid #c6a15b!important;
}
.superadmin-content section[style*="#142640"] :is(h1,h2,h3,p,span,div,small){
 color:#f5f5f5!important;
}
.superadmin-content section[style*="#142640"] h2,
.superadmin-content section[style*="#142640"] svg{color:#e2c27e!important}
.superadmin-content section[style*="#142640"] button{
 background:linear-gradient(120deg,#ead6a5,#c6a15b)!important;
 color:#171717!important;border:1px solid #9a773d!important;
}
.superadmin-content :is(input:not([type="checkbox"]):not([type="color"]),select,textarea){
 background:#fff!important;color:#171717!important;
 border:1px solid #d8d5ce!important;border-radius:11px!important;
 caret-color:#9a773d!important;
}
.superadmin-content :is(input,textarea)::placeholder{color:#858585!important;opacity:1!important}
.superadmin-content select option{background:#fff!important;color:#171717!important}
.superadmin-content :is(input,select,textarea):focus{
 outline:none!important;border-color:#b88e48!important;
 box-shadow:0 0 0 3px #c6a15b25!important;
}
.superadmin-content label,.superadmin-content label span{color:#292929!important}
.superadmin-content input[type="checkbox"]{accent-color:#9b783e!important}
.superadmin-content input[type="color"]{background:#fff!important;border:1px solid #d8d5ce!important}
.superadmin-content button{
 color:#fff!important;background:linear-gradient(115deg,#171717,#080808)!important;
 border:1px solid #c6a15b!important;border-radius:11px!important;
 box-shadow:0 5px 14px #00000012!important;
}
.superadmin-content button:hover{filter:brightness(1.08)!important}
.superadmin-content button:disabled{opacity:.48!important;cursor:not-allowed!important}
.superadmin-content button[style*="#124B32"],
.superadmin-content button[style*="#17623d"],
.superadmin-content button[style*="#267448"],
.superadmin-content button[style*="rgb(18, 75, 50)"]{
 color:#fff!important;background:linear-gradient(115deg,#171717,#050505)!important;
 border:1px solid #c6a15b!important;
}
.superadmin-content button[style*="#F4D35E"],
.superadmin-content button[style*="#c6a15b"],
.superadmin-content button[style*="rgb(244, 211, 94)"]{
 color:#171717!important;background:linear-gradient(120deg,#f0dfb9,#c6a15b)!important;
 border:1px solid #a98443!important;
}
.superadmin-content button[style*="transparent"]{
 color:#8b6934!important;background:transparent!important;
 border-color:transparent!important;box-shadow:none!important;
}
.superadmin-content button[style*="background: \"#fff\""],
.superadmin-content button[style*="background:#fff"],
.superadmin-content button[style*="background: \"#f3f8f4\""],
.superadmin-content button[style*="background: \"#f5faf6\""],
.superadmin-content button[style*="background: \"#fffafa\""]{
 color:#252525!important;background:#fff!important;
 border:1px solid #d8d5ce!important;box-shadow:none!important;
}
.superadmin-content a{
 color:#765a2d!important;background:transparent!important;
 border-color:#ded8ca!important;text-decoration-color:#b18c4d!important;
}
.superadmin-content a:hover{color:#171717!important}
.superadmin-content table{background:#fff!important;color:#222!important}
.superadmin-content th{background:#f1eee7!important;color:#292929!important}
.superadmin-content td{background:#fff!important;color:#333!important}
.superadmin-content tr:nth-child(even) td{background:#faf9f6!important}
.superadmin-content :is([style*="#8290a3"],[style*="#8995a7"],[style*="#8290a3"]){
 color:#686868!important;
}
.superadmin-content [style*="background: rgb(239, 250, 243)"],
.superadmin-content [style*="background: rgb(243, 248, 244)"],
.superadmin-content [style*="#effaf3"],
.superadmin-content [style*="#f3f8f4"]{
 background:#f4f1e9!important;color:#55452b!important;border-color:#e4d8bd!important;
}
.superadmin-content [style*="#fff1f1"],
.superadmin-content [style*="rgb(255, 241, 241)"]{
 background:#f5f2ef!important;color:#4a332d!important;border-color:#e5d6cd!important;
}
.superadmin-content article :is(b,strong){color:#171717!important}
.superadmin-content article [style*="color: rgb(130, 144, 163)"],
.superadmin-content article [style*="color: rgb(137, 149, 167)"]{color:#707070!important}
.superadmin-content .plan-card-actions button,
.superadmin-content .plan-card-actions button.plan-toggle{
 color:#222!important;background:#fff!important;border:1px solid #d8d2c5!important;
}
.superadmin-content .plan-card-actions button.plan-delete{
 color:#5b3028!important;background:#f7f2ef!important;border-color:#e5d4cb!important;
}
.superadmin-menu-trigger,.superadmin-refresh{
 color:#171717!important;background:#fff!important;border:1px solid #d9d5cc!important;
}
.superadmin-app-nav{background:#101010!important;border:1px solid #c6a15b80!important}
.superadmin-app-nav button{color:#ddd!important;background:transparent!important;border:0!important}
.superadmin-app-nav button.active{color:#f0d9a5!important;background:#c6a15b25!important}
.superadmin-app-nav button.app-nav-create{
 color:#111!important;background:linear-gradient(145deg,#f0dfb9,#c6a15b)!important;
 border:1px solid #a98443!important;
}
.superadmin-sidebar{background:linear-gradient(165deg,#090909,#1b1b1b 75%,#282319)!important;color:#fff!important}
.superadmin-sidebar :is(b,div,p,span){color:inherit}
.superadmin-sidebar nav button{color:#dedede!important}
.superadmin-sidebar nav button[style*="#267448"]{color:#fff!important}
.superadmin-sidebar nav button svg{color:#d1b477!important}
.superadmin-sidebar-brand-copy b{color:#fff!important}
.superadmin-sidebar-brand-copy div{color:#d5b979!important}
.superadmin-sidebar>div[style*="#1b5a3b"] *{color:#eee!important}
.superadmin-sidebar>button{color:#eee!important}
.superadmin-sidebar-close{color:#f0d9a5!important;background:#c6a15b16!important}
.superadmin-login-v2 .login-v2-error{color:#292929!important;background:#f5f2ed!important}
.superadmin-content :is(.status,.badge,[role="status"]){text-shadow:none!important}
@media(max-width:760px){
 .superadmin-content header{padding:14px!important;border-radius:15px!important}
 .superadmin-content :is(section,article){border-radius:15px!important}
 .superadmin-content button{min-height:40px}
 .superadmin-content input:not([type="checkbox"]):not([type="color"]),
 .superadmin-content select,.superadmin-content textarea{color:#171717!important}
}



/* Navigation rebuild v2: distinct floating dock + genuinely redesigned sidebar */
.superadmin-shell{--nav-ink:#11110f;--nav-gold:#d6b56f;--nav-gold-light:#f2dfb4;--nav-paper:#fbfaf7}
.superadmin-sidebar{
 width:276px!important;min-width:276px!important;min-height:100dvh!important;
 height:100dvh!important;position:sticky!important;top:0!important;
 padding:25px 17px 20px!important;gap:0!important;overflow-y:auto!important;
 background:radial-gradient(ellipse at 10% 0%,#393124 0%,transparent 38%),linear-gradient(180deg,#171715 0%,#0d0d0c 100%)!important;
 color:#f7f3e9!important;border:0!important;border-left:1px solid #d2ae6840!important;
 box-shadow:12px 0 34px #00000012!important;
}
.superadmin-sidebar-brand{
 position:relative!important;min-height:68px!important;padding:4px 5px 20px!important;
 margin-bottom:20px!important;border-bottom:1px solid #ffffff18!important;
 gap:12px!important;
}
.superadmin-sidebar-brand-icon{
 width:44px!important;height:44px!important;border-radius:14px!important;
 background:linear-gradient(145deg,#f4dfb1,#bd954d)!important;color:#181611!important;
 box-shadow:0 7px 20px #d6b56f30!important;
}
.superadmin-sidebar-brand-copy{display:flex!important;flex-direction:column!important;gap:3px!important;min-width:0}
.superadmin-sidebar-brand-copy b{font-size:13px!important;letter-spacing:.35px!important;color:#fff!important}
.superadmin-sidebar-brand-copy div{font-size:10px!important;letter-spacing:2px!important;color:#d6b56f!important}
.superadmin-sidebar-close{display:none!important}
.superadmin-sidebar>div:nth-child(2){
 margin:5px 9px 12px!important;color:#a99d83!important;font-size:10px!important;
 letter-spacing:1.8px!important;font-weight:800!important;
}
.superadmin-sidebar nav{display:grid!important;gap:7px!important;padding:0!important}
.superadmin-sidebar nav button{
 position:relative!important;width:100%!important;min-height:49px!important;
 display:flex!important;align-items:center!important;gap:13px!important;
 padding:0 14px!important;border:1px solid transparent!important;border-radius:13px!important;
 color:#c7c2b7!important;background:transparent!important;text-align:right!important;
 font-size:13px!important;font-weight:650!important;letter-spacing:0!important;
 transition:background .2s ease,border-color .2s ease,color .2s ease,transform .2s ease!important;
}
.superadmin-sidebar nav button svg{width:18px!important;height:18px!important;color:#bca16c!important;flex:0 0 18px!important}
.superadmin-sidebar nav button span{
 display:block!important;margin-right:auto!important;width:7px!important;height:7px!important;
 border-radius:50%!important;background:#f0d69e!important;box-shadow:0 0 0 4px #d6b56f20!important;
}
.superadmin-sidebar nav button[style*="#267448"],
.superadmin-sidebar nav button[style*="rgb(38, 116, 72)"]{
 color:#f5dfad!important;background:linear-gradient(100deg,#d6b56f20,#d6b56f0b)!important;
 border-color:#d6b56f55!important;box-shadow:inset -3px 0 #d6b56f,0 6px 16px #00000020!important;
}
.superadmin-sidebar nav button[style*="#267448"] svg{color:#f0d69e!important}
.superadmin-sidebar nav button:hover{
 color:#fff!important;background:#ffffff0d!important;border-color:#ffffff12!important;
 transform:translateX(-2px)!important;
}
.superadmin-sidebar>div[style*="#1b5a3b"]{
 margin-top:auto!important;padding:15px!important;border-radius:15px!important;
 background:linear-gradient(145deg,#29251d,#1c1b17)!important;
 border:1px solid #d6b56f35!important;color:#c9c1b1!important;
}
.superadmin-sidebar>div[style*="#1b5a3b"] div{color:#f4e4c2!important}
.superadmin-sidebar>div[style*="#1b5a3b"] p{color:#bdb5a5!important}
.superadmin-sidebar>button{
 min-height:47px!important;margin-top:12px!important;padding:0 14px!important;
 border:1px solid #ffffff20!important;border-radius:13px!important;
 background:#ffffff08!important;color:#e8e2d7!important;font-size:13px!important;
}
.superadmin-sidebar>button:hover{background:#d6b56f18!important;border-color:#d6b56f65!important;color:#f4dfb1!important}
.superadmin-sidebar>button svg{color:#d6b56f!important}

/* Bottom navigation: floating dark glass dock with legible labels and clear active state */
.superadmin-app-nav{
 display:none!important;position:fixed!important;z-index:180!important;
 left:50%!important;right:auto!important;bottom:calc(12px + env(safe-area-inset-bottom))!important;
 transform:translateX(-50%)!important;width:min(520px,calc(100vw - 28px))!important;
 min-height:76px!important;padding:9px 10px!important;gap:5px!important;
 align-items:center!important;justify-content:space-between!important;
 border:1px solid #d6b56f65!important;border-radius:23px!important;
 background:linear-gradient(145deg,#24221d 0%,#11110f 75%)!important;
 box-shadow:0 14px 38px #00000038,0 2px 9px #00000024,inset 0 1px #ffffff16!important;
 backdrop-filter:blur(22px)!important;-webkit-backdrop-filter:blur(22px)!important;
}
.superadmin-app-nav button{
 position:relative!important;flex:1 1 0!important;min-width:0!important;height:56px!important;
 min-height:56px!important;padding:7px 3px!important;margin:0!important;
 display:flex!important;flex-direction:column!important;align-items:center!important;
 justify-content:center!important;gap:4px!important;border:1px solid transparent!important;
 border-radius:15px!important;background:transparent!important;color:#c5c0b4!important;
 box-shadow:none!important;font-size:10px!important;font-weight:700!important;
 line-height:1.15!important;white-space:nowrap!important;
 transition:background .2s ease,color .2s ease,transform .2s ease!important;
}
.superadmin-app-nav button svg{width:19px!important;height:19px!important;flex:0 0 auto!important;color:currentColor!important}
.superadmin-app-nav button span{display:block!important;color:inherit!important;font-size:10px!important}
.superadmin-app-nav button.active{
 color:#f2dcae!important;background:linear-gradient(180deg,#d6b56f26,#d6b56f0d)!important;
 border-color:#d6b56f35!important;box-shadow:inset 0 -2px #d6b56f!important;
}
.superadmin-app-nav button.active svg{color:#f2dcae!important}
.superadmin-app-nav button:active{transform:scale(.94)!important}
.superadmin-app-nav button.app-nav-create{
 flex:0 0 58px!important;width:58px!important;height:58px!important;min-height:58px!important;
 margin-top:-23px!important;border:3px solid #171612!important;border-radius:19px!important;
 background:linear-gradient(145deg,#f2dfb4,#c29a52)!important;color:#171510!important;
 box-shadow:0 7px 19px #00000055,0 0 0 1px #d6b56f!important;
}
.superadmin-app-nav button.app-nav-create svg{width:26px!important;height:26px!important;color:#171510!important}
.superadmin-app-nav button.app-nav-more{color:#c5c0b4!important}
.superadmin-app-nav button.app-nav-more:active{background:#d6b56f20!important}

/* Responsive sidebar becomes a proper slide-in drawer, not a cramped top strip */
@media(max-width:760px){
 .superadmin-shell{display:block!important;min-height:100dvh!important;padding-bottom:calc(104px + env(safe-area-inset-bottom))!important}
 .superadmin-sidebar{
  position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:auto!important;
  z-index:230!important;width:min(86vw,350px)!important;min-width:0!important;
  height:100dvh!important;min-height:100dvh!important;max-height:100dvh!important;
  padding:calc(20px + env(safe-area-inset-top)) 17px calc(20px + env(safe-area-inset-bottom))!important;
  overflow-y:auto!important;overscroll-behavior:contain!important;
  transform:translateX(110%)!important;transition:transform .34s cubic-bezier(.2,.8,.2,1)!important;
  box-shadow:-24px 0 70px #0008!important;border-left:1px solid #d6b56f70!important;
 }
 .superadmin-shell.menu-open .superadmin-sidebar{transform:translateX(0)!important}
 .superadmin-sidebar-brand{padding:4px 3px 18px!important;margin-bottom:18px!important}
 .superadmin-sidebar-close{
  display:grid!important;place-items:center!important;flex:0 0 36px!important;
  width:36px!important;height:36px!important;margin-right:auto!important;
  border:1px solid #d6b56f50!important;border-radius:11px!important;
  background:#d6b56f18!important;color:#f2dfb4!important;
 }
 .superadmin-sidebar nav{display:grid!important;gap:7px!important;overflow:visible!important;padding:0!important}
 .superadmin-sidebar nav button{
  width:100%!important;min-height:51px!important;height:51px!important;
  justify-content:flex-start!important;padding:0 15px!important;font-size:14px!important;
 }
 .superadmin-sidebar nav button span{display:block!important}
 .superadmin-sidebar>div:nth-child(2){display:block!important}
 .superadmin-sidebar>div[style*="#1b5a3b"]{display:block!important}
 .superadmin-sidebar>button{
  position:static!important;width:100%!important;height:48px!important;min-height:48px!important;
  margin-top:14px!important;justify-content:flex-start!important;font-size:14px!important;
 }
 .superadmin-drawer-overlay{
  display:block!important;position:fixed!important;inset:0!important;z-index:220!important;
  width:100vw!important;height:100dvh!important;padding:0!important;margin:0!important;
  border:0!important;border-radius:0!important;background:#090907a8!important;
  backdrop-filter:blur(4px)!important;-webkit-backdrop-filter:blur(4px)!important;
 }
 .superadmin-app-nav{display:flex!important}
 .superadmin-content{width:100%!important;max-width:100vw!important;padding-bottom:22px!important}
 .superadmin-menu-trigger{display:inline-flex!important}
 .superadmin-content:has(.superadmin-editor-panel) .superadmin-app-nav,
 .superadmin-shell:has(.superadmin-editor-panel) .superadmin-app-nav{display:none!important}
}
@media(min-width:761px){
 .superadmin-app-nav{display:none!important}
 .superadmin-sidebar-close{display:none!important}
}
@media(max-width:380px){
 .superadmin-app-nav{width:calc(100vw - 20px)!important;bottom:calc(8px + env(safe-area-inset-bottom))!important;padding:7px 6px!important;min-height:70px!important}
 .superadmin-app-nav button{height:52px!important;min-height:52px!important}
 .superadmin-app-nav button.app-nav-create{width:53px!important;flex-basis:53px!important;height:53px!important;min-height:53px!important}
 .superadmin-app-nav button span{font-size:9px!important}
 .superadmin-sidebar{width:min(90vw,340px)!important}
}
@media(prefers-reduced-motion:reduce){
 .superadmin-sidebar,.superadmin-sidebar nav button,.superadmin-app-nav button{transition:none!important}
}



/* Purpose-built Super Admin overview — cohesive mobile-first visual system */
.sa-overview-intro{margin:0 0 18px;padding:0 2px}
.sa-overview-intro>span,.sa-panel-heading>div>span{
 display:inline-block;color:#96733c;font-size:10px;font-weight:900;letter-spacing:1.5px;margin-bottom:5px
}
.sa-overview-intro h2{font-size:22px!important;line-height:1.25!important;margin:0 0 6px!important;color:#171612!important}
.sa-overview-intro p{margin:0!important;color:#77736b!important;font-size:12px!important}
.sa-stats-grid{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:13px!important;margin:0 0 17px!important}
.sa-stat-card{
 min-width:0!important;position:relative!important;overflow:hidden!important;
 padding:17px 16px 15px!important;border:1px solid #e8e3d9!important;border-radius:17px!important;
 background:linear-gradient(155deg,#fff 0%,#fbfaf7 100%)!important;
 box-shadow:0 5px 18px #211b1008!important;transition:transform .2s ease,box-shadow .2s ease!important;
}
.sa-stat-card:after{content:"";position:absolute;inset:auto 0 0;height:3px;background:#c5a15d;opacity:.75}
.sa-stat-top{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;color:#68645c!important;font-size:11px!important;font-weight:700!important}
.sa-stat-top i{width:38px!important;height:38px!important;flex:0 0 38px!important;display:grid!important;place-items:center!important;border-radius:12px!important;background:#f3ead9!important;color:#8e6b32!important;font-style:normal!important}
.sa-stat-card strong{display:block!important;margin-top:13px!important;color:#171612!important;font-size:32px!important;font-weight:850!important;line-height:1!important;letter-spacing:-.7px!important}
.sa-stat-card small{display:block!important;margin-top:9px!important;color:#89847a!important;font-size:10px!important;line-height:1.5!important}
.sa-stat-card.active:after{background:#8f7b50}
.sa-stat-card.expired:after{background:#9a6756}
.sa-stat-card.accounts:after{background:#b8a27b}
.sa-overview-panels{display:grid!important;grid-template-columns:minmax(0,1.45fr) minmax(260px,.85fr)!important;gap:15px!important;align-items:stretch!important}
.sa-latest-panel,.sa-subscription-panel{
 min-width:0!important;border-radius:19px!important;padding:20px!important;
 box-shadow:0 6px 22px #211b1009!important;
}
.sa-latest-panel{background:#fff!important;border:1px solid #e8e3d9!important;color:#1b1915!important}
.sa-panel-heading{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;margin-bottom:12px!important}
.sa-panel-heading h2{margin:0!important;color:#191713!important;font-size:17px!important;font-weight:800!important}
.sa-text-action{
 display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;
 min-height:36px!important;padding:0 10px!important;border:1px solid #e7decd!important;border-radius:10px!important;
 background:#fbf8f1!important;color:#74572c!important;font-size:11px!important;font-weight:800!important;
 box-shadow:none!important;white-space:nowrap!important
}
.sa-latest-list{display:grid!important}
.sa-latest-row{display:flex!important;align-items:center!important;gap:11px!important;min-width:0!important;padding:12px 0!important;border-bottom:1px solid #f0ede7!important}
.sa-latest-row:last-child{border-bottom:0!important}
.sa-store-avatar{width:40px!important;height:40px!important;flex:0 0 40px!important;display:grid!important;place-items:center!important;border-radius:13px!important;background:#f3ead9!important;color:#87652f!important}
.sa-store-info{flex:1!important;min-width:0!important;display:flex!important;flex-direction:column!important;gap:4px!important}
.sa-store-info b{color:#24211b!important;font-size:12px!important;font-weight:800!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important}
.sa-store-info small{color:#89847a!important;font-size:10px!important;text-align:right!important}
.sa-store-status{flex:0 0 auto!important;padding:6px 10px!important;border-radius:999px!important;font-size:10px!important;font-weight:800!important}
.sa-store-status.is-active{background:#f1eee6!important;color:#66512d!important;border:1px solid #e4dac5!important}
.sa-store-status.is-paused{background:#f5eeeb!important;color:#784b3e!important;border:1px solid #eadbd4!important}
.sa-subscription-panel{
 display:flex!important;flex-direction:column!important;align-items:flex-start!important;
 background:radial-gradient(circle at 100% 0%,#4b3b20 0%,transparent 43%),linear-gradient(145deg,#24221d,#11110f)!important;
 border:1px solid #b18b4b!important;color:#fff!important;
}
.sa-subscription-icon{width:46px!important;height:46px!important;display:grid!important;place-items:center!important;border-radius:14px!important;background:#d6b56f20!important;color:#f0d8a5!important;border:1px solid #d6b56f50!important;margin-bottom:15px!important}
.sa-subscription-kicker{color:#d8bd85!important;font-size:10px!important;font-weight:900!important;letter-spacing:1.2px!important}
.sa-subscription-panel h2{color:#fff!important;font-size:20px!important;line-height:1.4!important;margin:8px 0!important}
.sa-subscription-panel p{color:#d0cbc0!important;font-size:12px!important;line-height:1.9!important;margin:0 0 20px!important}
.sa-subscription-panel button{
 display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;
 width:100%!important;min-height:45px!important;padding:0 14px!important;border:1px solid #f1dcae!important;
 border-radius:12px!important;background:linear-gradient(120deg,#f0dfb9,#c6a15b)!important;
 color:#171510!important;font-size:12px!important;font-weight:900!important;box-shadow:0 7px 18px #0003!important;
}
.sa-empty-state{display:flex!important;flex-direction:column!important;align-items:center!important;gap:8px!important;padding:28px 10px!important;text-align:center!important;color:#8b806d!important}
.sa-empty-state b{color:#24211b!important;font-size:13px!important}
.sa-empty-state span{color:#77736b!important;font-size:11px!important}
.sa-empty-state button{display:inline-flex!important;align-items:center!important;gap:7px!important;min-height:38px!important;padding:0 13px!important;background:#171612!important;color:#f5e5c3!important;border:1px solid #c6a15b!important;border-radius:10px!important;font-size:11px!important;font-weight:800!important;margin-top:6px!important}
@media(max-width:900px){.sa-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}.sa-overview-panels{grid-template-columns:minmax(0,1fr)!important}}
@media(max-width:600px){
 .superadmin-content{padding:15px 13px 28px!important}
 .superadmin-content>header{margin-bottom:20px!important;padding:13px 14px!important}
 .superadmin-content>header h1{font-size:21px!important}
 .superadmin-content>header>div:first-child>div:last-child{font-size:11px!important}
 .sa-overview-intro{margin:0 2px 15px!important}
 .sa-overview-intro h2{font-size:20px!important}
 .sa-overview-intro p{font-size:11px!important;line-height:1.7!important}
 .sa-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:9px!important;margin-bottom:12px!important}
 .sa-stat-card{padding:13px 12px 12px!important;border-radius:15px!important;min-height:126px!important}
 .sa-stat-top{font-size:10px!important;gap:5px!important;align-items:flex-start!important}
 .sa-stat-top i{width:32px!important;height:32px!important;flex-basis:32px!important;border-radius:10px!important}
 .sa-stat-top i svg{width:17px!important;height:17px!important}
 .sa-stat-card strong{font-size:29px!important;margin-top:12px!important}
 .sa-stat-card small{font-size:9px!important;margin-top:7px!important}
 .sa-overview-panels{gap:11px!important}
 .sa-latest-panel,.sa-subscription-panel{padding:15px!important;border-radius:16px!important}
 .sa-panel-heading{align-items:center!important;margin-bottom:8px!important}
 .sa-panel-heading h2{font-size:15px!important}
 .sa-text-action{font-size:10px!important;min-height:34px!important;padding:0 8px!important}
 .sa-latest-row{gap:9px!important;padding:11px 0!important}
 .sa-store-avatar{width:36px!important;height:36px!important;flex-basis:36px!important;border-radius:11px!important}
 .sa-store-info b{font-size:11px!important}
 .sa-store-status{font-size:9px!important;padding:5px 8px!important}
 .sa-subscription-icon{width:42px!important;height:42px!important;margin-bottom:12px!important}
 .sa-subscription-panel h2{font-size:18px!important}
 .sa-subscription-panel p{font-size:11px!important;margin-bottom:15px!important}
 .sa-subscription-panel button{min-height:44px!important}
}
@media(max-width:360px){
 .sa-stats-grid{gap:7px!important}
 .sa-stat-card{padding:11px 10px!important}
 .sa-stat-top{font-size:9px!important}
 .sa-stat-card strong{font-size:26px!important}
 .sa-stat-card small{font-size:8px!important}
}
@media(prefers-reduced-motion:no-preference){
 .sa-stat-card:hover{transform:translateY(-3px)!important;box-shadow:0 12px 26px #211b1014!important}
}


/* Drawer interaction hotfix: keep the drawer above the dimmer and fully interactive */
@media(max-width:760px){
 .superadmin-shell{position:relative!important;isolation:isolate!important}
 .superadmin-drawer-overlay{
  position:fixed!important;inset:0!important;z-index:410!important;
  display:block!important;pointer-events:auto!important;
  background:rgba(8,8,7,.58)!important;
  -webkit-backdrop-filter:none!important;backdrop-filter:none!important;
 }
 .superadmin-sidebar{
  position:fixed!important;z-index:420!important;
  pointer-events:auto!important;visibility:visible!important;opacity:1!important;
  filter:none!important;-webkit-filter:none!important;
  background:radial-gradient(ellipse at 10% 0%,#393124 0%,transparent 38%),linear-gradient(180deg,#171715 0%,#0d0d0c 100%)!important;
 }
 .superadmin-shell.menu-open .superadmin-sidebar{
  z-index:420!important;pointer-events:auto!important;
  transform:translateX(0)!important;visibility:visible!important;opacity:1!important;
 }
 .superadmin-sidebar nav,.superadmin-sidebar nav button,
 .superadmin-sidebar-brand,.superadmin-sidebar-close,
 .superadmin-sidebar>button{pointer-events:auto!important;filter:none!important}
 .superadmin-sidebar nav button{position:relative!important;z-index:1!important;cursor:pointer!important}
}


/* SOWWAN CREATE / EDIT STORE DIALOG — unified black, white and gold system */
.superadmin-content section.superadmin-editor-panel{
 position:fixed!important;z-index:500!important;inset:24px!important;
 width:min(940px,calc(100vw - 48px))!important;max-width:940px!important;
 max-height:calc(100dvh - 48px)!important;height:auto!important;
 margin:auto!important;overflow-y:auto!important;overscroll-behavior:contain!important;
 padding:clamp(22px,3vw,34px)!important;
 border:1px solid #c6a15b!important;border-radius:24px!important;
 background:linear-gradient(180deg,#fff 0%,#fcfbf8 100%)!important;
 color:#171612!important;
 box-shadow:0 0 0 100vmax rgba(8,8,7,.76),0 28px 90px rgba(0,0,0,.32)!important;
 scrollbar-width:thin;scrollbar-color:#c6a15b #f1eee8;
}
.superadmin-content section.superadmin-editor-panel>div:first-child{
 position:sticky!important;top:calc(-1 * clamp(22px,3vw,34px))!important;z-index:5!important;
 display:flex!important;align-items:center!important;justify-content:space-between!important;
 gap:18px!important;margin:calc(-1 * clamp(22px,3vw,34px)) calc(-1 * clamp(22px,3vw,34px)) 24px!important;
 padding:22px clamp(22px,3vw,34px) 18px!important;
 background:rgba(255,255,255,.97)!important;
 border-bottom:1px solid #eee8dc!important;
 -webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);
}
.superadmin-content section.superadmin-editor-panel>div:first-child h2{
 color:#171612!important;font-size:clamp(20px,2.2vw,25px)!important;
 font-weight:850!important;letter-spacing:-.35px!important;line-height:1.35!important;
}
.superadmin-content section.superadmin-editor-panel>div:first-child p{
 color:#77736b!important;font-size:12px!important;line-height:1.8!important;max-width:620px!important;
}
.superadmin-content section.superadmin-editor-panel>div:first-child button{
 flex:0 0 auto!important;min-height:40px!important;padding:0 13px!important;
 border:1px solid #e5ddcf!important;border-radius:11px!important;
 background:#faf8f3!important;color:#72572e!important;font-size:12px!important;font-weight:800!important;
}
.superadmin-content section.superadmin-editor-panel h3{
 display:flex!important;align-items:center!important;gap:10px!important;
 margin:25px 0 15px!important;padding:0 0 11px!important;
 border-bottom:1px solid #eae5da!important;
 color:#28251e!important;font-size:15px!important;font-weight:850!important;
}
.superadmin-content section.superadmin-editor-panel h3:before{
 content:"";width:4px;height:19px;flex:0 0 4px;border-radius:5px;background:#c6a15b;
}
.superadmin-content section.superadmin-editor-panel label{
 display:block!important;min-width:0!important;color:#363229!important;
}
.superadmin-content section.superadmin-editor-panel label>span{
 display:block!important;margin:0 0 8px!important;
 color:#4b463b!important;font-size:12px!important;font-weight:800!important;
 line-height:1.5!important;
}
.superadmin-content section.superadmin-editor-panel input:not([type="checkbox"]),
.superadmin-content section.superadmin-editor-panel select{
 display:block!important;width:100%!important;min-width:0!important;max-width:100%!important;
 min-height:49px!important;height:49px!important;padding:0 14px!important;
 border:1px solid #ded9ce!important;border-radius:12px!important;
 background:#fff!important;color:#191813!important;
 font-family:inherit!important;font-size:14px!important;font-weight:600!important;
 line-height:1.4!important;box-shadow:0 2px 6px rgba(30,25,15,.035)!important;
 outline:none!important;box-sizing:border-box!important;
}
.superadmin-content section.superadmin-editor-panel input::placeholder{
 color:#a09a8e!important;opacity:1!important;font-weight:400!important;
}
.superadmin-content section.superadmin-editor-panel select{
 appearance:auto!important;-webkit-appearance:menulist!important;
 color-scheme:light!important;padding-inline-end:12px!important;
}
.superadmin-content section.superadmin-editor-panel input:focus,
.superadmin-content section.superadmin-editor-panel select:focus{
 border-color:#b18b4b!important;box-shadow:0 0 0 3px rgba(198,161,91,.17)!important;
}
.superadmin-content section.superadmin-editor-panel input:disabled{
 background:#f2f0eb!important;color:#77736b!important;opacity:1!important;
}
.superadmin-content section.superadmin-editor-panel small{
 display:block!important;margin-top:7px!important;color:#817a6e!important;font-size:11px!important;
}
.superadmin-content section.superadmin-editor-panel>div[style*="grid-template-columns"]{
 align-items:start!important;column-gap:16px!important;row-gap:17px!important;
}
.superadmin-content section.superadmin-editor-panel>div[style*="background:#f6f8fb"],
.superadmin-content section.superadmin-editor-panel>div[style*="background: #f6f8fb"]{
 border:1px solid #e8e1d4!important;background:#f8f6f1!important;
 color:#5c5548!important;border-radius:12px!important;line-height:1.8!important;
}
.superadmin-content section.superadmin-editor-panel>div:last-child{
 display:flex!important;align-items:center!important;gap:11px!important;flex-wrap:wrap!important;
 margin-top:28px!important;padding-top:18px!important;
 border-top:1px solid #eee8dc!important;
}
.superadmin-content section.superadmin-editor-panel>div:last-child button{
 display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:9px!important;
 min-height:49px!important;padding:0 22px!important;border:1px solid #c6a15b!important;
 border-radius:12px!important;background:linear-gradient(135deg,#e8d5a9,#c6a15b)!important;
 color:#171510!important;font-size:13px!important;font-weight:900!important;
 box-shadow:0 7px 18px rgba(130,96,38,.16)!important;cursor:pointer!important;
}
.superadmin-content section.superadmin-editor-panel>div:last-child button:hover{
 background:linear-gradient(135deg,#f0dfb9,#d2ae69)!important;
 transform:translateY(-1px)!important;
}
.superadmin-content section.superadmin-editor-panel>div:last-child button:disabled{
 opacity:.58!important;cursor:wait!important;transform:none!important;
}
.superadmin-content section.superadmin-editor-panel>div:last-child button+button{
 border:1px solid #ded9ce!important;background:#fff!important;color:#4e493f!important;
 box-shadow:none!important;
}
@media(max-width:760px){
 .superadmin-content section.superadmin-editor-panel{
  position:fixed!important;inset:calc(8px + env(safe-area-inset-top)) 8px calc(8px + env(safe-area-inset-bottom))!important;
  width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;
  padding:18px 16px calc(16px + env(safe-area-inset-bottom))!important;
  border-radius:20px!important;overflow-y:auto!important;
 }
 .superadmin-content section.superadmin-editor-panel>div:first-child{
  top:-18px!important;margin:-18px -16px 20px!important;
  padding:17px 16px 14px!important;gap:10px!important;
 }
 .superadmin-content section.superadmin-editor-panel>div:first-child h2{font-size:19px!important}
 .superadmin-content section.superadmin-editor-panel>div:first-child p{font-size:11px!important;line-height:1.7!important}
 .superadmin-content section.superadmin-editor-panel>div:first-child button{
  min-height:37px!important;padding:0 9px!important;font-size:11px!important;
 }
 .superadmin-content section.superadmin-editor-panel h3{
  margin:21px 0 12px!important;font-size:14px!important;
 }
 .superadmin-content section.superadmin-editor-panel>div[style*="grid-template-columns"]{
  grid-template-columns:minmax(0,1fr)!important;gap:13px!important;
 }
 .superadmin-content section.superadmin-editor-panel label>span{font-size:12px!important}
 .superadmin-content section.superadmin-editor-panel input:not([type="checkbox"]),
 .superadmin-content section.superadmin-editor-panel select{
  min-height:48px!important;height:48px!important;font-size:16px!important;
 }
 .superadmin-content section.superadmin-editor-panel>div:last-child{
  position:sticky!important;bottom:-16px!important;z-index:6!important;
  margin:22px -16px -16px!important;padding:13px 16px calc(10px + env(safe-area-inset-bottom))!important;
  background:rgba(255,255,255,.97)!important;
  border-top:1px solid #eae4d8!important;
  -webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);
 }
 .superadmin-content section.superadmin-editor-panel>div:last-child button{
  flex:1 1 100%!important;width:100%!important;min-height:49px!important;
 }
}
@media(min-width:761px) and (max-height:760px){
 .superadmin-content section.superadmin-editor-panel{inset:14px!important;max-height:calc(100dvh - 28px)!important}
}



/* FINAL MOBILE DRAWER FIX: one opaque, top-layer, touchable drawer */
@media(max-width:760px){
 .superadmin-shell{position:relative!important;isolation:isolate!important;overflow:visible!important}
 .superadmin-drawer-overlay{
  display:block!important;position:fixed!important;inset:0!important;
  z-index:9998!important;opacity:1!important;visibility:visible!important;
  pointer-events:auto!important;border:0!important;border-radius:0!important;
  background:rgba(0,0,0,.66)!important;
  -webkit-backdrop-filter:none!important;backdrop-filter:none!important;
  filter:none!important;transform:none!important;
 }
 .superadmin-sidebar{
  display:flex!important;position:fixed!important;
  top:0!important;right:0!important;bottom:0!important;left:auto!important;
  width:min(86vw,340px)!important;height:100dvh!important;max-height:100dvh!important;
  min-height:100dvh!important;max-width:calc(100vw - 24px)!important;
  z-index:9999!important;visibility:hidden!important;opacity:1!important;
  pointer-events:none!important;overflow-x:hidden!important;overflow-y:auto!important;
  transform:translate3d(110%,0,0)!important;transition:transform .22s ease,visibility .22s ease!important;
  background:#10100e!important;color:#fff!important;
  filter:none!important;-webkit-filter:none!important;
  -webkit-backdrop-filter:none!important;backdrop-filter:none!important;
  box-shadow:-18px 0 48px rgba(0,0,0,.42)!important;
  isolation:isolate!important;will-change:transform!important;
 }
 .superadmin-shell.menu-open .superadmin-sidebar{
  transform:translate3d(0,0,0)!important;visibility:visible!important;
  opacity:1!important;pointer-events:auto!important;z-index:9999!important;
 }
 .superadmin-sidebar *{pointer-events:auto!important;filter:none!important;-webkit-filter:none!important}
 .superadmin-sidebar .superadmin-sidebar-brand{position:relative!important;min-height:58px!important;padding:5px 4px 16px!important}
 .superadmin-sidebar .superadmin-sidebar-brand-copy b{color:#fff!important}
 .superadmin-sidebar .superadmin-sidebar-brand-copy div{color:#c6a15b!important}
 .superadmin-sidebar nav{display:grid!important;grid-template-columns:minmax(0,1fr)!important;
  gap:7px!important;overflow:visible!important;padding:15px 0!important}
 .superadmin-sidebar nav button{
  display:flex!important;width:100%!important;min-height:49px!important;
  justify-content:flex-start!important;align-items:center!important;gap:12px!important;
  padding:12px 14px!important;border:1px solid rgba(255,255,255,.09)!important;
  border-radius:12px!important;background:transparent!important;color:#eee!important;
  opacity:1!important;visibility:visible!important;font-size:14px!important;
  text-align:right!important;white-space:normal!important;cursor:pointer!important;
  touch-action:manipulation!important;position:relative!important;z-index:2!important;
 }
 .superadmin-sidebar nav button[style*="#267448"]{
  background:linear-gradient(135deg,#e8d5a9,#c6a15b)!important;
  border-color:#c6a15b!important;color:#171510!important;
 }
 .superadmin-sidebar nav button span{display:block!important}
 .superadmin-sidebar>div:nth-child(2){display:block!important;color:#c6a15b!important;margin:18px 10px 8px!important}
 .superadmin-sidebar>div:last-of-type{display:block!important;background:#1b1a17!important;color:#c9c2b5!important}
 .superadmin-sidebar>button{display:flex!important;position:static!important;width:100%!important;
  min-height:48px!important;margin:12px 0 18px!important;padding:12px 14px!important;
  justify-content:flex-start!important;color:#eee!important;border-color:#48443b!important;
  background:transparent!important;font-size:14px!important}
 .superadmin-sidebar .superadmin-sidebar-close{
  display:grid!important;place-items:center!important;position:absolute!important;
  left:0!important;top:0!important;width:38px!important;height:38px!important;
  padding:0!important;margin:0!important;border:1px solid #514a3d!important;
  border-radius:10px!important;background:#24221d!important;color:#f4dcae!important;
 }
}

/* SOWWAN SUPER ADMIN — clean, isolated layout system */
.superadmin-shell{--sa-black:#11110f;--sa-black-2:#1b1a17;--sa-gold:#c6a15b;--sa-paper:#f7f6f2;--sa-ink:#1b1a17;--sa-muted:#77736b;display:flex!important;min-height:100dvh!important;background:var(--sa-paper)!important;color:var(--sa-ink)!important;font-family:Arial,Tahoma,sans-serif!important}
.superadmin-shell>.superadmin-desktop-sidebar{display:flex!important;position:sticky!important;top:0!important;align-self:flex-start!important;width:264px!important;min-width:264px!important;height:100dvh!important;min-height:100dvh!important;padding:23px 16px!important;overflow-y:auto!important;background:linear-gradient(180deg,#171715,#0d0d0c)!important;color:#fff!important;border:0!important;border-left:1px solid #2b2923!important;box-shadow:8px 0 28px #0000000b!important;transform:none!important;filter:none!important;opacity:1!important;visibility:visible!important}
.superadmin-desktop-sidebar .superadmin-sidebar-brand{padding:4px 6px 22px!important;border-bottom:1px solid #343128!important}
.superadmin-desktop-sidebar .superadmin-sidebar-brand-icon{background:linear-gradient(145deg,#f0dfb9,#c6a15b)!important;color:#171510!important}
.superadmin-desktop-sidebar .superadmin-sidebar-brand-copy b{color:#fff!important}
.superadmin-desktop-sidebar .superadmin-sidebar-brand-copy div{color:#c6a15b!important}
.superadmin-desktop-sidebar>div:nth-child(2){color:#c6a15b!important;margin:23px 10px 9px!important}
.superadmin-desktop-sidebar nav{display:grid!important;gap:6px!important;padding:0!important;overflow:visible!important}
.superadmin-desktop-sidebar nav button{width:100%!important;min-height:46px!important;display:flex!important;align-items:center!important;gap:11px!important;padding:11px 13px!important;border:1px solid transparent!important;border-radius:11px!important;background:transparent!important;color:#c9c5bb!important;text-align:right!important;font-size:12px!important;font-weight:650!important;cursor:pointer!important;transition:background .18s ease,color .18s ease!important}
.superadmin-desktop-sidebar nav button:hover{background:#24221d!important;color:#fff!important}
.superadmin-desktop-sidebar nav button[style*="#267448"]{background:linear-gradient(110deg,#e8d5a9,#c6a15b)!important;color:#171510!important;border-color:#c6a15b!important;box-shadow:0 7px 18px #c6a15b22!important}
.superadmin-desktop-sidebar nav button[style*="#267448"] span{background:#171510!important}
.superadmin-desktop-sidebar>div[style*="#1b5a3b"]{background:#201e19!important;border:1px solid #383329!important;color:#c8c1b3!important}
.superadmin-desktop-sidebar>button{min-height:45px!important;background:transparent!important;border:1px solid #383329!important;color:#eee!important;border-radius:11px!important}
.superadmin-content{flex:1 1 auto!important;min-width:0!important;width:calc(100% - 264px)!important;max-width:none!important;overflow-x:clip!important;padding:30px clamp(20px,3vw,42px) 54px!important;background:linear-gradient(180deg,#f8f7f3 0%,#f5f4ef 100%)!important}
.superadmin-content>header{min-height:72px!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:16px!important;margin:0 0 28px!important;padding:0 0 19px!important;border-bottom:1px solid #e6e1d7!important;animation:none!important}
.superadmin-content>header h1{font-size:26px!important;line-height:1.35!important;color:#191814!important;font-weight:850!important}
.superadmin-content>header>div:first-child>div:first-child{color:#a17b3e!important;font-size:10px!important;letter-spacing:1.2px!important;font-weight:800!important}
.superadmin-content>header>div:first-child>div:last-child{color:#77736b!important;font-size:12px!important}
.superadmin-refresh,.superadmin-menu-trigger{width:42px!important;height:42px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;border:1px solid #e3ded3!important;border-radius:11px!important;background:#fff!important;color:#5b513f!important}
.superadmin-menu-trigger{display:none!important}
.superadmin-content .sa-overview-intro{margin:0 0 19px!important;padding:0!important}
.superadmin-content .sa-overview-intro>span,.superadmin-content .sa-panel-heading>div>span{color:#9a763b!important;font-size:10px!important;letter-spacing:1px!important}
.superadmin-content .sa-overview-intro h2{font-size:24px!important;line-height:1.4!important;margin:0 0 5px!important;color:#191814!important}
.superadmin-content .sa-overview-intro p{font-size:12px!important;color:#77736b!important;line-height:1.8!important}
.superadmin-content .sa-stats-grid{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:14px!important;width:100%!important;margin:0 0 17px!important;padding:0!important}
.superadmin-content .sa-stat-card{display:block!important;min-width:0!important;min-height:142px!important;position:relative!important;margin:0!important;padding:18px!important;border:1px solid #e7e2d8!important;border-radius:17px!important;background:#fff!important;color:#191814!important;box-shadow:0 5px 18px #1d180d08!important;overflow:hidden!important}
.superadmin-content .sa-stat-top{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;color:#625d53!important;font-size:11px!important;line-height:1.6!important;font-weight:750!important}
.superadmin-content .sa-stat-top i{display:grid!important;place-items:center!important;width:38px!important;height:38px!important;flex:0 0 38px!important;border-radius:12px!important;background:#f5efdf!important;color:#9a763b!important}
.superadmin-content .sa-stat-card strong{display:block!important;margin:15px 0 0!important;font-size:34px!important;line-height:1!important;color:#191814!important;font-weight:850!important}
.superadmin-content .sa-stat-card small{display:block!important;margin:9px 0 0!important;font-size:10px!important;line-height:1.6!important;color:#858075!important;white-space:normal!important}
.superadmin-content .sa-stat-card:after{content:""!important;position:absolute!important;inset:auto 0 0!important;height:3px!important;background:#c6a15b!important}
.superadmin-content .sa-overview-panels{display:grid!important;grid-template-columns:minmax(0,1.35fr) minmax(260px,.85fr)!important;gap:15px!important;align-items:stretch!important}
.superadmin-content .sa-latest-panel,.superadmin-content .sa-subscription-panel{display:block!important;min-width:0!important;min-height:100%!important;margin:0!important;padding:21px!important;border:1px solid #e7e2d8!important;border-radius:18px!important;background:#fff!important;color:#191814!important;box-shadow:0 5px 18px #1d180d08!important;overflow:hidden!important}
.superadmin-content .sa-panel-heading{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;margin:0 0 12px!important}
.superadmin-content .sa-panel-heading h2{margin:2px 0 0!important;font-size:17px!important;line-height:1.5!important;color:#191814!important}
.superadmin-content .sa-text-action{min-height:38px!important;display:inline-flex!important;align-items:center!important;gap:7px!important;padding:0 11px!important;border:1px solid #e8dfcc!important;border-radius:10px!important;background:#faf7f0!important;color:#80612f!important;font-size:11px!important;font-weight:800!important;white-space:nowrap!important}
.superadmin-content .sa-latest-row{display:flex!important;align-items:center!important;gap:11px!important;padding:13px 0!important;border-bottom:1px solid #f0ede7!important}
.superadmin-content .sa-store-avatar{width:40px!important;height:40px!important;flex:0 0 40px!important;display:grid!important;place-items:center!important;border-radius:12px!important;background:#f5efdf!important;color:#98733a!important}
.superadmin-content .sa-store-info{flex:1!important;min-width:0!important}
.superadmin-content .sa-store-info b{display:block!important;font-size:12px!important;color:#211f1a!important;overflow-wrap:anywhere}
.superadmin-content .sa-store-info small{display:block!important;font-size:10px!important;color:#898477!important;margin-top:4px!important}
.superadmin-content .sa-store-status{flex:0 0 auto!important;border-radius:99px!important;padding:6px 9px!important;background:#f4f0e6!important;color:#76603b!important;font-size:10px!important;font-weight:800!important}
.superadmin-content .sa-subscription-panel{background:linear-gradient(145deg,#1b1a17,#11110f)!important;border-color:#343128!important;color:#fff!important}
.superadmin-content .sa-subscription-panel *{color:inherit}
.superadmin-content .sa-subscription-panel .sa-subscription-icon{width:46px!important;height:46px!important;display:grid!important;place-items:center!important;margin-bottom:15px!important;border-radius:14px!important;background:#c6a15b!important;color:#171510!important}
.superadmin-content .sa-subscription-panel .sa-subscription-kicker{font-size:10px!important;font-weight:850!important;color:#e4c98f!important}
.superadmin-content .sa-subscription-panel h2{font-size:20px!important;line-height:1.55!important;margin:8px 0!important;color:#fff!important}
.superadmin-content .sa-subscription-panel p{font-size:11px!important;line-height:1.9!important;color:#d0c9ba!important;margin:0 0 18px!important}
.superadmin-content .sa-subscription-panel button{min-height:43px!important;padding:0 14px!important;border:0!important;border-radius:11px!important;background:#c6a15b!important;color:#171510!important;font-size:11px!important;font-weight:850!important}
.superadmin-content .sa-empty-state{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:9px!important;min-height:170px!important;color:#7a7468!important;text-align:center!important}
.superadmin-content .sa-empty-state b{font-size:13px!important;color:#25231e!important}
.superadmin-content .sa-empty-state span{font-size:11px!important}
.superadmin-content .sa-empty-state button{min-height:40px!important;padding:0 14px!important;border:0!important;border-radius:10px!important;background:#c6a15b!important;color:#171510!important;font-size:11px!important;font-weight:850!important}
.superadmin-content section:not(.sa-latest-panel):not(.sa-subscription-panel){min-width:0!important;max-width:100%!important}
.superadmin-content input,.superadmin-content select,.superadmin-content textarea{color:#1b1a17!important}
.superadmin-content input::placeholder{color:#969083!important}
.superadmin-content button{touch-action:manipulation!important}
.superadmin-content table{max-width:100%!important}
.superadmin-app-nav{display:none!important}
body>.sa-drawer-overlay{display:block!important;position:fixed!important;inset:0!important;z-index:2147483000!important;width:100vw!important;height:100dvh!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:rgba(0,0,0,.62)!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;filter:none!important;-webkit-filter:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
body>aside.superadmin-sidebar.sa-mobile-drawer{display:flex!important;position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:auto!important;z-index:2147483001!important;width:min(86vw,340px)!important;max-width:calc(100vw - 18px)!important;height:100dvh!important;min-height:100dvh!important;max-height:100dvh!important;margin:0!important;padding:22px 15px calc(20px + env(safe-area-inset-bottom))!important;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain!important;transform:translate3d(0,0,0)!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;filter:none!important;-webkit-filter:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:#11110f!important;color:#fff!important;border:0!important;border-left:1px solid #403a2c!important;box-shadow:-20px 0 55px rgba(0,0,0,.36)!important;isolation:isolate!important}
body>aside.superadmin-sidebar.sa-mobile-drawer *{pointer-events:auto!important;filter:none!important;opacity:1!important;visibility:visible!important}
body>aside.superadmin-sidebar.sa-mobile-drawer nav{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:7px!important;padding:17px 0!important;overflow:visible!important}
body>aside.superadmin-sidebar.sa-mobile-drawer nav button{display:flex!important;width:100%!important;min-height:49px!important;align-items:center!important;justify-content:flex-start!important;gap:12px!important;padding:12px 14px!important;border:1px solid #343128!important;border-radius:12px!important;background:#1c1b18!important;color:#eee9de!important;font-size:13px!important;font-weight:700!important;text-align:right!important;white-space:normal!important;cursor:pointer!important;touch-action:manipulation!important}
body>aside.superadmin-sidebar.sa-mobile-drawer nav button[style*="#267448"]{background:linear-gradient(110deg,#e8d5a9,#c6a15b)!important;color:#171510!important;border-color:#c6a15b!important}
body>aside.superadmin-sidebar.sa-mobile-drawer nav button span{display:block!important}
body>aside.superadmin-sidebar.sa-mobile-drawer .superadmin-sidebar-close{display:grid!important;place-items:center!important;position:absolute!important;left:0!important;top:0!important;width:38px!important;height:38px!important;padding:0!important;margin:0!important;border:1px solid #514a3d!important;border-radius:10px!important;background:#24221d!important;color:#f4dcae!important}
@media(min-width:761px){.superadmin-menu-trigger{display:none!important}.superadmin-shell>.superadmin-desktop-sidebar{display:flex!important}}
@media(max-width:760px){
 .superadmin-shell{display:block!important;min-height:100dvh!important;padding:0 0 calc(84px + env(safe-area-inset-bottom))!important;overflow:visible!important}
 .superadmin-shell>.superadmin-desktop-sidebar{display:none!important}
 .superadmin-content{display:block!important;width:100%!important;max-width:100%!important;padding:18px 14px 28px!important;overflow:visible!important}
 .superadmin-content>header{min-height:62px!important;align-items:center!important;gap:10px!important;margin:0 0 23px!important;padding:0 0 15px!important;flex-wrap:nowrap!important}
 .superadmin-content>header>div:first-child{min-width:0!important;flex:1!important}
 .superadmin-content>header h1{font-size:20px!important;line-height:1.4!important}
 .superadmin-content>header>div:first-child>div:first-child{font-size:8px!important;letter-spacing:.6px!important}
 .superadmin-content>header>div:first-child>div:last-child{font-size:10px!important}
 .superadmin-content>header>div:last-child{display:flex!important;flex:0 0 auto!important;gap:7px!important}
 .superadmin-content>header>div:last-child>span{display:none!important}
 .superadmin-menu-trigger{display:inline-flex!important;min-width:42px!important}
 .superadmin-content .sa-overview-intro{margin-bottom:15px!important}
 .superadmin-content .sa-overview-intro h2{font-size:21px!important}
 .superadmin-content .sa-overview-intro p{font-size:11px!important}
 .superadmin-content .sa-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;margin-bottom:13px!important}
 .superadmin-content .sa-stat-card{min-height:126px!important;padding:13px!important;border-radius:15px!important}
 .superadmin-content .sa-stat-top{align-items:flex-start!important;font-size:10px!important;gap:6px!important}
 .superadmin-content .sa-stat-top i{width:33px!important;height:33px!important;flex-basis:33px!important;border-radius:10px!important}
 .superadmin-content .sa-stat-card strong{font-size:29px!important;margin-top:13px!important}
 .superadmin-content .sa-stat-card small{font-size:9px!important;margin-top:7px!important}
 .superadmin-content .sa-overview-panels{grid-template-columns:minmax(0,1fr)!important;gap:11px!important}
 .superadmin-content .sa-latest-panel,.superadmin-content .sa-subscription-panel{min-height:0!important;padding:16px!important;border-radius:16px!important}
 .superadmin-content .sa-panel-heading{align-items:flex-start!important}
 .superadmin-content .sa-panel-heading h2{font-size:15px!important}
 .superadmin-content .sa-text-action{min-height:34px!important;padding:0 8px!important;font-size:9px!important}
 .superadmin-content .sa-subscription-panel h2{font-size:18px!important}
 .superadmin-content .sa-subscription-panel p{font-size:10px!important}
 .superadmin-app-nav{display:flex!important;position:fixed!important;right:10px!important;left:10px!important;bottom:max(8px,env(safe-area-inset-bottom))!important;z-index:500!important;min-height:65px!important;align-items:center!important;justify-content:space-around!important;gap:3px!important;padding:6px!important;border:1px solid #e6dfd0!important;border-radius:17px!important;background:rgba(255,255,255,.98)!important;box-shadow:0 9px 32px rgba(20,17,10,.15)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
 .superadmin-app-nav button{display:flex!important;flex:1 1 0!important;min-width:0!important;min-height:51px!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:4px!important;padding:5px 2px!important;border:0!important;border-radius:12px!important;background:transparent!important;color:#777064!important;font-size:9px!important;font-weight:800!important;white-space:nowrap!important}
 .superadmin-app-nav button.active{background:#f4eddf!important;color:#8c682e!important}
 .superadmin-app-nav button.app-nav-create{flex:0 0 49px!important;width:49px!important;height:49px!important;min-height:49px!important;border-radius:15px!important;background:linear-gradient(145deg,#ead8ae,#c6a15b)!important;color:#171510!important;box-shadow:0 5px 14px #9a77372b!important}
 .superadmin-app-nav button.app-nav-create svg{width:23px!important;height:23px!important}
 .superadmin-app-nav button svg{width:18px!important;height:18px!important}
}
@media(max-width:360px){.superadmin-content{padding-inline:11px!important}.superadmin-content .sa-stats-grid{gap:8px!important}.superadmin-content .sa-stat-card{padding:11px!important}.superadmin-content .sa-stat-top{font-size:9px!important}.superadmin-content .sa-stat-card strong{font-size:26px!important}.superadmin-app-nav{right:7px!important;left:7px!important}}
@media(prefers-reduced-motion:reduce){body>.sa-mobile-drawer,.superadmin-app-nav,.superadmin-content .sa-stat-card{transition:none!important;animation:none!important}}




/* Mobile-only Super Admin refresh: login, dashboard and navigation */
@media(max-width:760px){
 .superadmin-login-v2{min-height:100svh!important;height:auto!important;overflow-y:auto!important;display:block!important;padding:calc(22px + env(safe-area-inset-top)) 18px calc(26px + env(safe-area-inset-bottom))!important;background:#f5f3ee!important;color:#171613!important}
 .superadmin-login-v2 .login-v2-glow{display:none!important}
 .superadmin-login-v2 .login-v2-layout{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:0!important;width:100%!important;max-width:460px!important;min-height:0!important;margin:0 auto!important}
 .superadmin-login-v2 .login-v2-brand{align-self:center!important;justify-content:center!important;gap:12px!important;margin:8px 0 38px!important}
 .superadmin-login-v2 .login-v2-logo{width:46px!important;height:46px!important;border-radius:14px!important;background:#171613!important;color:#d4b36a!important;box-shadow:none!important}
 .superadmin-login-v2 .login-v2-brand b{font-size:15px!important;color:#171613!important;letter-spacing:.5px!important}
 .superadmin-login-v2 .login-v2-brand span{font-size:8px!important;letter-spacing:1.5px!important;color:#88764f!important}
 .superadmin-login-v2 .login-v2-copy,.superadmin-login-v2 .login-v2-foot{display:none!important}
 .superadmin-login-v2 .login-v2-card{display:block!important;width:100%!important;box-sizing:border-box!important;align-self:stretch!important;padding:27px 22px 24px!important;border-radius:23px!important;border:1px solid #e5dfd2!important;background:#fff!important;color:#171613!important;box-shadow:0 14px 38px rgba(30,25,15,.08)!important}
 .superadmin-login-v2 .login-v2-card-icon{width:48px!important;height:48px!important;border-radius:14px!important;background:#f4eddd!important;color:#9a7738!important}
 .superadmin-login-v2 .login-v2-overline{margin-top:19px!important;color:#9a7738!important;letter-spacing:1.7px!important}
 .superadmin-login-v2 .login-v2-card h2{font-size:28px!important;line-height:1.35!important;margin:8px 0 6px!important;color:#171613!important}
 .superadmin-login-v2 .login-v2-subtitle{font-size:13px!important;color:#77736a!important;line-height:1.8!important;margin:0 0 22px!important}
 .superadmin-login-v2 .login-v2-label{font-size:13px!important;color:#333027!important;margin:17px 0 8px!important}
 .superadmin-login-v2 .login-v2-input-wrap{height:56px!important;box-sizing:border-box!important;padding:0 14px!important;gap:10px!important;border:1px solid #dedbd3!important;border-radius:13px!important;background:#faf9f6!important;color:#88764f!important}
 .superadmin-login-v2 .login-v2-input-wrap:focus-within{border-color:#b99a5b!important;box-shadow:0 0 0 3px #d4b36a24!important}
 .superadmin-login-v2 .login-v2-input-wrap input{font-size:16px!important;color:#171613!important}
 .superadmin-login-v2 .login-v2-input-wrap input::placeholder{color:#a6a196!important}
 .superadmin-login-v2 .login-v2-submit{height:56px!important;margin-top:23px!important;border-radius:13px!important;background:#171613!important;color:#e6c985!important;box-shadow:none!important;font-size:15px!important}
 .superadmin-login-v2 .login-v2-secure{margin-top:20px!important;color:#8b867a!important;font-size:11px!important}
 .superadmin-shell{background:#f5f3ee!important;padding-top:env(safe-area-inset-top)!important}
 .superadmin-content{padding:17px 14px 30px!important}
 .superadmin-content>header{position:sticky!important;top:0!important;z-index:70!important;margin:0 -14px 20px!important;padding:10px 14px 13px!important;background:#f5f3ee!important;border-bottom:1px solid #e8e3d8!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
 .superadmin-content>header h1{font-size:20px!important;color:#191814!important}
 .superadmin-content>header>div:first-child>div:first-child{color:#96783e!important}
 .superadmin-menu-trigger{display:inline-flex!important;width:44px!important;height:44px!important;flex:0 0 44px!important;align-items:center!important;justify-content:center!important;border:1px solid #ded6c6!important;border-radius:13px!important;background:#171613!important;color:#e6c985!important}
 .superadmin-refresh{width:44px!important;height:44px!important;border:1px solid #ded6c6!important;border-radius:13px!important;background:#fff!important;color:#4c4639!important}
 .sa-overview-intro{margin:0 0 16px!important;padding:0!important}
 .sa-overview-intro>span{font-size:11px!important;color:#9a7738!important;font-weight:800!important}
 .sa-overview-intro h2{font-size:22px!important;line-height:1.4!important;color:#191814!important;margin:5px 0!important}
 .sa-overview-intro p{font-size:12px!important;line-height:1.8!important;color:#77736a!important;margin:0!important}
 .superadmin-content .sa-stats-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;margin:17px 0 18px!important}
 .superadmin-content .sa-stat-card{min-width:0!important;min-height:132px!important;box-sizing:border-box!important;padding:14px 13px!important;border:1px solid #e7e1d6!important;border-radius:17px!important;background:#fff!important;box-shadow:0 5px 18px rgba(35,29,18,.035)!important}
 .superadmin-content .sa-stat-top{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:6px!important;font-size:11px!important;line-height:1.5!important;color:#716b5f!important}
 .superadmin-content .sa-stat-top i{width:31px!important;height:31px!important;flex:0 0 31px!important;display:grid!important;place-items:center!important;border-radius:10px!important;background:#f5efdf!important;color:#98763b!important}
 .superadmin-content .sa-stat-top i svg{width:16px!important;height:16px!important}
 .superadmin-content .sa-stat-card strong{display:block!important;font-size:29px!important;line-height:1.2!important;color:#191814!important;margin:11px 0 5px!important}
 .superadmin-content .sa-stat-card small{display:block!important;font-size:10px!important;line-height:1.6!important;color:#8c867a!important}
 .superadmin-content .sa-overview-panels{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:13px!important;margin-top:14px!important}
 .superadmin-content .sa-latest-panel,.superadmin-content .sa-subscription-panel{min-width:0!important;box-sizing:border-box!important;padding:16px!important;border:1px solid #e7e1d6!important;border-radius:18px!important;background:#fff!important;box-shadow:0 5px 18px rgba(35,29,18,.035)!important}
 .superadmin-content .sa-panel-heading{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;flex-wrap:wrap!important}
 .superadmin-content .sa-panel-heading h2{font-size:16px!important;color:#191814!important}
 .superadmin-content .sa-panel-heading>div>span,.superadmin-content .sa-subscription-kicker{font-size:10px!important;color:#9a7738!important}
 .superadmin-content .sa-latest-row{min-width:0!important;gap:9px!important;padding:12px 0!important}
 .superadmin-content .sa-store-info{min-width:0!important;flex:1!important}
 .superadmin-content .sa-store-info b{display:block!important;overflow-wrap:anywhere!important;font-size:12px!important}
 .superadmin-content .sa-store-info small{font-size:10px!important}
 .superadmin-content .sa-store-status{flex:0 0 auto!important;font-size:10px!important}
 .superadmin-content .sa-subscription-panel{background:#191814!important;color:#fff!important;border-color:#343026!important}
 .superadmin-content .sa-subscription-panel h2{font-size:18px!important;line-height:1.5!important;color:#f5e7c5!important}
 .superadmin-content .sa-subscription-panel p{font-size:12px!important;line-height:1.8!important;color:#c7c0b2!important}
 .superadmin-content .sa-subscription-panel button{min-height:44px!important;border-radius:11px!important;background:#d4b36a!important;color:#171510!important}
 .superadmin-mobile-dock,.superadmin-app-nav{display:flex!important;position:fixed!important;box-sizing:border-box!important;z-index:10000!important;left:12px!important;right:12px!important;width:auto!important;max-width:520px!important;margin-left:auto!important;margin-right:auto!important;transform:none!important;inset-inline:12px!important;bottom:calc(8px + env(safe-area-inset-bottom))!important;min-height:66px!important;padding:6px 8px!important;gap:4px!important;direction:rtl!important;flex-flow:row nowrap!important;align-items:center!important;justify-content:space-between!important;overflow:visible!important;border:1px solid #4a4437!important;border-radius:19px!important;background:#171613!important;box-shadow:0 8px 28px rgba(0,0,0,.22)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
 .superadmin-app-nav button{display:flex!important;flex:1 1 0!important;width:auto!important;max-width:none!important;min-width:0!important;min-height:52px!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:4px!important;padding:4px 1px!important;white-space:nowrap!important;overflow:visible!important;border:0!important;border-radius:12px!important;background:transparent!important;color:#c5beaf!important;font-size:clamp(9px,2.7vw,11px)!important;line-height:1.15!important}
 .superadmin-app-nav button.active{background:#2b2923!important;color:#e6c985!important}
 .superadmin-app-nav button.app-nav-create{flex:0 0 46px!important;width:46px!important;min-width:46px!important;max-width:46px!important;height:48px!important;min-height:48px!important;border-radius:14px!important;background:#d4b36a!important;color:#171510!important}
 .superadmin-app-nav button.app-nav-more{color:#e6c985!important}
 .superadmin-content input,.superadmin-content select,.superadmin-content textarea{max-width:100%!important;box-sizing:border-box!important;font-size:16px!important}
 .superadmin-content table{display:block!important;width:100%!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch!important}
 .superadmin-content article{max-width:100%!important;box-sizing:border-box!important}
}
@media(max-width:390px){
 .superadmin-login-v2{padding-inline:13px!important}
 .superadmin-login-v2 .login-v2-brand{margin-bottom:28px!important}
 .superadmin-login-v2 .login-v2-card{padding:23px 17px!important}
 .superadmin-content .sa-stat-card{min-height:124px!important;padding:12px 10px!important}
 .superadmin-content .sa-stat-top{font-size:10px!important}
 .superadmin-content .sa-stat-card strong{font-size:26px!important}
}
@media(prefers-reduced-motion:no-preference) and (max-width:760px){
 .superadmin-mobile-dock{animation:sa-dock-fade-in .35s ease both}
 .superadmin-content .sa-stat-card{animation:sa-card-in .35s ease both}
 body>aside.superadmin-sidebar.sa-mobile-drawer{animation:sa-drawer-in .22s ease both}
 @keyframes sa-dock-fade-in{from{opacity:0}to{opacity:1}}
 @keyframes sa-card-in{from{transform:translateY(7px);opacity:.65}to{transform:translateY(0);opacity:1}}
 @keyframes sa-drawer-in{from{transform:translate3d(24px,0,0)}to{transform:translate3d(0,0,0)}}
}



/* SOWWAN Super Admin — Premium Glassmorphism V2 design system */
.superadmin-shell{
 --sa-night:#081725;--sa-night-2:#102b43;--sa-blue:#173653;--sa-petrol:#15536a;
 --sa-teal:#168a9b;--sa-cyan:#42c6d9;--sa-ice:#d8edf5;--sa-paper:#edf7fa;
 --sa-ink:#10283b;--sa-muted:#607b8b;--sa-gold:#c6a15b;
 position:relative!important;isolation:isolate!important;display:flex!important;gap:0!important;
 min-height:100dvh!important;padding:14px!important;box-sizing:border-box!important;
 color:var(--sa-ink)!important;
 background:
  radial-gradient(ellipse at 7% 7%,rgba(22,138,155,.42),transparent 33%),
  radial-gradient(ellipse at 94% 86%,rgba(66,198,217,.25),transparent 31%),
  radial-gradient(ellipse at 52% 48%,rgba(14,47,72,.94),transparent 62%),
  linear-gradient(135deg,#071523 0%,#102d46 52%,#0b2438 100%)!important;
}
.superadmin-shell:before,.superadmin-shell:after{
 content:"";position:fixed;z-index:-1;pointer-events:none;border-radius:50%;filter:blur(70px);
}
.superadmin-shell:before{width:340px;height:340px;top:-150px;right:24%;background:rgba(22,138,155,.19)}
.superadmin-shell:after{width:420px;height:420px;bottom:-250px;left:12%;background:rgba(66,198,217,.14)}
.superadmin-shell,.superadmin-shell *{box-sizing:border-box}
.superadmin-shell button,.superadmin-login-v2 button{font-family:inherit}
.superadmin-desktop-sidebar{
 width:248px!important;min-height:calc(100dvh - 28px)!important;height:calc(100dvh - 28px)!important;
 position:sticky!important;top:14px!important;align-self:flex-start!important;overflow:hidden auto!important;
 padding:22px 14px!important;margin:0 0 0 14px!important;flex:0 0 248px!important;
 border:1px solid rgba(190,231,242,.15)!important;border-radius:24px!important;
 background:linear-gradient(165deg,rgba(12,34,53,.88),rgba(7,23,37,.78))!important;
 box-shadow:0 18px 55px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.08)!important;
 backdrop-filter:blur(22px) saturate(140%)!important;-webkit-backdrop-filter:blur(22px) saturate(140%)!important;
 transition:width .28s ease,flex-basis .28s ease,margin .28s ease!important;
}
.superadmin-sidebar-brand{border-bottom:1px solid rgba(203,235,244,.13)!important;padding:4px 7px 22px!important}
.superadmin-sidebar-brand-icon{background:linear-gradient(145deg,#e4c98d,#b88e48)!important;color:#142a3c!important;box-shadow:0 7px 20px rgba(198,161,91,.18)!important}
.superadmin-sidebar-brand-copy b{font-size:13px!important;letter-spacing:.35px!important;color:#f2f8fb!important}
.superadmin-sidebar-brand-copy div{color:#8eb9c8!important;letter-spacing:1.4px!important}
.superadmin-desktop-sidebar>div:nth-of-type(2){color:#7fa9ba!important;letter-spacing:1.4px!important}
.superadmin-sidebar nav{gap:5px!important;padding:0 1px!important}
.superadmin-sidebar nav button{
 min-height:46px!important;padding:11px 13px!important;border:1px solid transparent!important;
 border-radius:13px!important;background:transparent!important;color:#c5d9e2!important;
 font-size:12px!important;font-weight:650!important;text-align:right!important;
 transition:background .2s ease,border-color .2s ease,color .2s ease,transform .2s ease!important;
}
.superadmin-sidebar nav button:hover{background:rgba(83,180,201,.12)!important;border-color:rgba(113,205,222,.15)!important;color:#fff!important;transform:translateX(-2px)}
.superadmin-sidebar nav button[style*="#d4b36a"]{
 background:linear-gradient(110deg,rgba(66,198,217,.22),rgba(22,138,155,.25))!important;
 border-color:rgba(91,213,226,.28)!important;color:#e8fbff!important;
 box-shadow:inset 0 0 22px rgba(66,198,217,.07),0 5px 18px rgba(0,0,0,.1)!important;
}
.superadmin-sidebar nav button span{background:var(--sa-cyan)!important;box-shadow:0 0 10px rgba(66,198,217,.7)!important}
.superadmin-sidebar>div[style*="margin-top: auto"]{
 background:rgba(66,198,217,.08)!important;border:1px solid rgba(123,205,220,.17)!important;
 color:#9fbec9!important;border-radius:15px!important;
}
.superadmin-sidebar>div[style*="margin-top: auto"] div{color:#e4f6fa!important}
.superadmin-sidebar>button:last-child{border-color:rgba(197,224,232,.17)!important;color:#c3dce5!important;background:rgba(255,255,255,.035)!important}
.superadmin-sidebar-close{color:#e4f6fa!important}
.superadmin-content{
 position:relative!important;flex:1 1 auto!important;min-width:0!important;
 margin:0!important;padding:22px 24px 34px!important;border-radius:27px!important;
 border:1px solid rgba(205,238,246,.48)!important;
 background:linear-gradient(145deg,rgba(229,245,250,.96),rgba(210,233,241,.91))!important;
 box-shadow:0 22px 70px rgba(0,0,0,.2),inset 0 1px 0 rgba(255,255,255,.9)!important;
 backdrop-filter:blur(24px) saturate(135%)!important;-webkit-backdrop-filter:blur(24px) saturate(135%)!important;
 overflow:visible!important;
}
.superadmin-content>header{
 position:relative!important;display:flex!important;align-items:center!important;justify-content:space-between!important;
 gap:14px!important;min-height:60px!important;margin:0 0 22px!important;padding:0 0 16px!important;
 border-bottom:1px solid rgba(37,99,122,.14)!important;
}
.superadmin-content>header h1{font-size:23px!important;font-weight:850!important;letter-spacing:-.5px!important;color:#102c42!important}
.superadmin-content>header>div:first-child>div:first-child{color:#168a9b!important;font-size:9px!important;letter-spacing:1.4px!important}
.superadmin-content>header>div:first-child>div:last-child{color:#688493!important;font-size:12px!important}
.superadmin-content>header>div:last-child>span{color:#587889!important}
.superadmin-collapse-trigger,.superadmin-refresh{
 width:39px!important;height:39px!important;min-width:39px!important;padding:0!important;
 display:inline-flex!important;align-items:center!important;justify-content:center!important;
 border:1px solid rgba(44,112,134,.18)!important;border-radius:12px!important;
 background:rgba(255,255,255,.55)!important;color:#22536a!important;
 transition:transform .18s ease,background .18s ease,border-color .18s ease!important;
}
.superadmin-collapse-trigger:hover,.superadmin-refresh:hover{background:#fff!important;border-color:rgba(22,138,155,.4)!important;transform:translateY(-2px)}
.superadmin-menu-trigger{display:none!important}
.superadmin-content>div[style*="border-radius: 12px"][style*="margin-bottom"]{border-radius:14px!important;box-shadow:0 6px 18px rgba(16,55,77,.05)!important}
.superadmin-content .sa-overview-intro{padding:3px 2px 0!important;margin:0 0 17px!important}
.superadmin-content .sa-overview-intro>span,.superadmin-content .sa-panel-heading>div>span{color:#168a9b!important;letter-spacing:1.3px!important;font-size:10px!important;font-weight:850!important}
.superadmin-content .sa-overview-intro h2{color:#102c42!important;font-size:25px!important;letter-spacing:-.6px!important}
.superadmin-content .sa-overview-intro p{color:#648291!important;font-size:12px!important}
.superadmin-content .sa-stats-grid{gap:13px!important;margin-bottom:15px!important}
.superadmin-content .sa-stat-card{
 min-width:0!important;min-height:138px!important;padding:17px!important;border-radius:18px!important;
 border:1px solid rgba(255,255,255,.92)!important;
 background:linear-gradient(145deg,rgba(255,255,255,.91),rgba(227,245,250,.78))!important;
 box-shadow:0 9px 25px rgba(24,78,101,.07),inset 0 1px 0 #fff!important;
 transition:transform .2s ease,box-shadow .2s ease,border-color .2s ease!important;
}
.superadmin-content .sa-stat-card:hover{transform:translateY(-3px)!important;border-color:rgba(66,198,217,.55)!important;box-shadow:0 14px 28px rgba(24,78,101,.12),inset 0 1px 0 #fff!important}
.superadmin-content .sa-stat-top{color:#547182!important;font-size:11px!important}
.superadmin-content .sa-stat-top i{background:linear-gradient(145deg,#e0f5f8,#c9eaf0)!important;color:#147b8e!important;border:1px solid rgba(22,138,155,.12)!important}
.superadmin-content .sa-stat-card strong{color:#102c42!important;font-size:33px!important}
.superadmin-content .sa-stat-card small{color:#79909a!important}
.superadmin-content .sa-stat-card:after{background:linear-gradient(90deg,#168a9b,#42c6d9)!important;height:3px!important}
.superadmin-content .sa-overview-panels{gap:14px!important}
.superadmin-content .sa-latest-panel,.superadmin-content .sa-subscription-panel{
 border-radius:19px!important;padding:19px!important;min-width:0!important;
}
.superadmin-content .sa-latest-panel{
 background:rgba(255,255,255,.77)!important;border:1px solid rgba(255,255,255,.94)!important;
 box-shadow:0 9px 25px rgba(24,78,101,.055),inset 0 1px 0 #fff!important;
}
.superadmin-content .sa-panel-heading h2{color:#15364b!important}
.superadmin-content .sa-text-action{color:#168a9b!important;background:rgba(22,138,155,.08)!important;border:1px solid rgba(22,138,155,.14)!important;border-radius:10px!important}
.superadmin-content .sa-latest-row{border-color:rgba(37,99,122,.1)!important}
.superadmin-content .sa-store-avatar{background:#e1f3f6!important;color:#147d90!important}
.superadmin-content .sa-store-info b{color:#18394d!important}
.superadmin-content .sa-store-info small{color:#76909b!important}
.superadmin-content .sa-store-status.is-active{background:#e3f5ef!important;color:#24735c!important;border-color:#c9e9dc!important}
.superadmin-content .sa-store-status.is-paused{background:#fff0e9!important;color:#9b573b!important;border-color:#f1d7c9!important}
.superadmin-content .sa-subscription-panel{
 background:linear-gradient(145deg,rgba(14,54,78,.97),rgba(12,90,105,.94))!important;
 border:1px solid rgba(122,219,230,.24)!important;box-shadow:0 13px 30px rgba(9,47,69,.17),inset 0 1px 0 rgba(255,255,255,.1)!important;
}
.superadmin-content .sa-subscription-panel button{background:linear-gradient(120deg,#42c6d9,#168a9b)!important;color:#062337!important;box-shadow:0 7px 18px rgba(4,24,37,.16)!important}
.superadmin-content .sa-empty-state{color:#648493!important}
.superadmin-content .sa-empty-state b{color:#15384d!important}
.superadmin-content .sa-empty-state button{background:linear-gradient(120deg,#42c6d9,#168a9b)!important;color:#08283b!important;border:0!important}
.superadmin-content>section:not(.sa-latest-panel):not(.sa-subscription-panel){
 background:rgba(255,255,255,.76)!important;border:1px solid rgba(255,255,255,.9)!important;
 border-radius:19px!important;padding:20px!important;
 box-shadow:0 10px 28px rgba(24,78,101,.065),inset 0 1px 0 #fff!important;
}
.superadmin-content h2,.superadmin-content h3{color:#15364b}
.superadmin-content p{color:#668291}
.superadmin-content input,.superadmin-content select,.superadmin-content textarea{
 border:1px solid rgba(73,132,151,.22)!important;border-radius:12px!important;
 background:rgba(249,254,255,.88)!important;color:#15364b!important;
 box-shadow:inset 0 1px 2px rgba(15,55,75,.025)!important;
 transition:border-color .18s ease,box-shadow .18s ease,background .18s ease!important;
}
.superadmin-content input:focus,.superadmin-content select:focus,.superadmin-content textarea:focus{
 outline:none!important;border-color:#28a7b9!important;background:#fff!important;
 box-shadow:0 0 0 3px rgba(66,198,217,.16)!important;
}
.superadmin-content input::placeholder,.superadmin-content textarea::placeholder{color:#8ba2ac!important}
.superadmin-content label{color:#31596b!important}
.superadmin-content button{
 border-radius:11px!important;transition:transform .18s ease,box-shadow .18s ease,background .18s ease,border-color .18s ease!important;
}
.superadmin-content button:hover{filter:brightness(1.025)}
.superadmin-content button:active{transform:scale(.985)}
.superadmin-content button[style*="#124B32"],.superadmin-content button[style*="#124b32"],
.superadmin-content .plans-add,.superadmin-content .plans-save{
 background:linear-gradient(120deg,#42c6d9,#168a9b)!important;color:#08283b!important;
 border:1px solid rgba(22,138,155,.25)!important;box-shadow:0 7px 18px rgba(22,138,155,.16)!important;
}
.superadmin-content button[style*="#fff"],.superadmin-content button[style*="background: white"]{
 border-color:rgba(73,132,151,.2)!important;
}
.superadmin-content a{color:#147e91}
.superadmin-content table{border-collapse:separate!important;border-spacing:0!important}
.superadmin-content th{background:rgba(211,238,244,.75)!important;color:#315d70!important}
.superadmin-content td{border-color:rgba(55,111,132,.12)!important;color:#24485b!important}
.superadmin-content tr:hover td{background:rgba(66,198,217,.055)!important}
.superadmin-content .plans-workspace{background:transparent!important}
.superadmin-content .plans-editor,.superadmin-content .plan-card{
 background:rgba(255,255,255,.82)!important;border:1px solid rgba(255,255,255,.95)!important;
 box-shadow:0 9px 25px rgba(24,78,101,.065)!important;border-radius:18px!important;
}
.superadmin-content .plans-kicker,.superadmin-content .plans-list-heading span{color:#168a9b!important}
.superadmin-content .plans-save,.superadmin-content .plans-add{border-radius:12px!important}
.superadmin-content .plans-features label{background:rgba(225,244,248,.75)!important;border:1px solid rgba(22,138,155,.13)!important;border-radius:11px!important}
.superadmin-content .plans-db-pill{background:#e4f5f7!important;color:#147b8e!important}
.superadmin-content .plans-empty{background:rgba(255,255,255,.65)!important;border:1px dashed rgba(22,138,155,.3)!important;color:#648493!important}
.superadmin-content .plans-heading h2,.superadmin-content .plans-editor-title b,.superadmin-content .plans-list-heading h3{color:#15364b!important}
.superadmin-content .plans-heading p,.superadmin-content .plans-editor-title small{color:#668291!important}
.superadmin-content .plans-fields label>span{color:#31596b!important}
.superadmin-content .plans-reset{background:rgba(255,255,255,.72)!important;border:1px solid rgba(73,132,151,.2)!important;color:#31596b!important}
.superadmin-content .plan-card h3{color:#15364b!important}
.superadmin-content .plan-card-price{color:#147e91!important}
.superadmin-content .superadmin-editor-panel{max-width:100%!important}
.superadmin-content .superadmin-editor-panel h3{color:#168a9b!important}
.superadmin-content .superadmin-editor-panel [style*="background: rgb(246, 248, 251)"],
.superadmin-content .superadmin-editor-panel [style*="background: rgb(248, 250, 252)"]{background:rgba(221,242,247,.7)!important}
.superadmin-content .sa-empty-state,.superadmin-content [style*="text-align: center"][style*="padding: 22px"]{
 background:rgba(226,244,248,.5)!important;border:1px dashed rgba(22,138,155,.2)!important;border-radius:14px!important;
}
.superadmin-content .superadmin-mobile-dock{display:none!important}
.superadmin-mobile-dock,.superadmin-app-nav{display:none}
.superadmin-collapse-trigger{display:inline-flex!important}
.superadmin-shell.sidebar-collapsed>.superadmin-desktop-sidebar{
 width:74px!important;flex-basis:74px!important;padding-inline:9px!important;
}
.superadmin-shell.sidebar-collapsed .superadmin-sidebar-brand{justify-content:center!important;padding-inline:0!important}
.superadmin-shell.sidebar-collapsed .superadmin-sidebar-brand-copy,
.superadmin-shell.sidebar-collapsed .superadmin-desktop-sidebar>div:nth-of-type(2),
.superadmin-shell.sidebar-collapsed .superadmin-sidebar nav button:not(svg),
.superadmin-shell.sidebar-collapsed .superadmin-desktop-sidebar>div[style*="margin-top: auto"] p,
.superadmin-shell.sidebar-collapsed .superadmin-desktop-sidebar>div[style*="margin-top: auto"] div{display:none!important}
.superadmin-shell.sidebar-collapsed .superadmin-sidebar nav button{justify-content:center!important;padding:12px 8px!important;font-size:0!important}
.superadmin-shell.sidebar-collapsed .superadmin-sidebar nav button svg{width:20px!important;height:20px!important}
.superadmin-shell.sidebar-collapsed .superadmin-sidebar nav button span{display:none!important}
.superadmin-shell.sidebar-collapsed .superadmin-desktop-sidebar>div[style*="margin-top: auto"]{display:none!important}
.superadmin-shell.sidebar-collapsed .superadmin-desktop-sidebar>button:last-child{justify-content:center!important;font-size:0!important;padding:13px 8px!important}
.superadmin-shell.sidebar-collapsed .superadmin-desktop-sidebar>button:last-child svg{flex:none!important}
.superadmin-content .superadmin-collapse-trigger{margin-inline-start:auto}
@media(min-width:761px){
 .superadmin-shell>.superadmin-desktop-sidebar{display:flex!important}
 .superadmin-content{min-height:calc(100dvh - 28px)!important}
 .superadmin-content>header{position:relative!important}
}
@media(max-width:1100px) and (min-width:761px){
 .superadmin-shell{padding:10px!important}
 .superadmin-desktop-sidebar{width:218px!important;flex-basis:218px!important;margin-left:10px!important;padding:18px 11px!important}
 .superadmin-content{padding:18px!important}
 .superadmin-content .sa-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
}
@media(max-width:760px){
 .superadmin-shell{
  display:block!important;min-height:100dvh!important;padding:calc(7px + env(safe-area-inset-top)) 8px calc(91px + env(safe-area-inset-bottom))!important;
  background:
   radial-gradient(ellipse at 8% 0%,rgba(22,138,155,.44),transparent 35%),
   radial-gradient(ellipse at 96% 80%,rgba(66,198,217,.2),transparent 35%),
   linear-gradient(155deg,#081725,#12344e 60%,#0a2539)!important;
 }
 .superadmin-shell>.superadmin-desktop-sidebar{display:none!important}
 .superadmin-content{
  width:100%!important;max-width:100%!important;min-height:calc(100dvh - 110px)!important;
  margin:0!important;padding:13px!important;border-radius:21px!important;
  background:linear-gradient(145deg,rgba(229,245,250,.97),rgba(210,233,241,.94))!important;
 }
 .superadmin-content>header{
  position:sticky!important;top:0!important;z-index:60!important;min-height:56px!important;
  margin:-13px -13px 17px!important;padding:11px 13px 12px!important;
  border-radius:21px 21px 0 0!important;border-bottom:1px solid rgba(37,99,122,.15)!important;
  background:rgba(222,241,247,.93)!important;backdrop-filter:blur(18px)!important;-webkit-backdrop-filter:blur(18px)!important;
 }
 .superadmin-content>header h1{font-size:18px!important;line-height:1.35!important;color:#102c42!important}
 .superadmin-content>header>div:first-child>div:first-child{font-size:8px!important;letter-spacing:.7px!important}
 .superadmin-content>header>div:first-child>div:last-child{font-size:10px!important}
 .superadmin-content>header>div:last-child{gap:6px!important}
 .superadmin-content>header>div:last-child>span{display:none!important}
 .superadmin-collapse-trigger{display:none!important}
 .superadmin-refresh,.superadmin-menu-trigger{width:42px!important;height:42px!important;min-width:42px!important;flex:0 0 42px!important;border-radius:13px!important}
 .superadmin-menu-trigger{display:inline-flex!important;align-items:center!important;justify-content:center!important;background:linear-gradient(145deg,#123b55,#0a2438)!important;color:#bcecf2!important;border:1px solid rgba(66,198,217,.25)!important}
 .superadmin-content .sa-overview-intro{margin:0 0 15px!important;padding:0 2px!important}
 .superadmin-content .sa-overview-intro h2{font-size:21px!important}
 .superadmin-content .sa-overview-intro p{font-size:11px!important;line-height:1.75!important}
 .superadmin-content .sa-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:9px!important;margin:0 0 13px!important}
 .superadmin-content .sa-stat-card{min-height:121px!important;padding:12px!important;border-radius:15px!important}
 .superadmin-content .sa-stat-top{font-size:10px!important;gap:5px!important}
 .superadmin-content .sa-stat-top i{width:31px!important;height:31px!important;flex-basis:31px!important;border-radius:10px!important}
 .superadmin-content .sa-stat-card strong{font-size:27px!important;margin-top:10px!important}
 .superadmin-content .sa-stat-card small{font-size:9px!important;margin-top:6px!important}
 .superadmin-content .sa-overview-panels{grid-template-columns:minmax(0,1fr)!important;gap:10px!important}
 .superadmin-content .sa-latest-panel,.superadmin-content .sa-subscription-panel{padding:15px!important;border-radius:16px!important}
 .superadmin-content .sa-panel-heading{gap:7px!important;flex-wrap:wrap!important}
 .superadmin-content .sa-panel-heading h2{font-size:15px!important}
 .superadmin-content>section:not(.sa-latest-panel):not(.sa-subscription-panel){padding:15px!important;border-radius:16px!important}
 .superadmin-content .plans-fields{grid-template-columns:minmax(0,1fr)!important}
 .superadmin-content .plans-heading{align-items:flex-start!important;gap:12px!important;flex-wrap:wrap!important}
 .superadmin-content .plans-heading h2{font-size:21px!important}
 .superadmin-content .plans-add{min-height:42px!important}
 .superadmin-content .plans-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:9px!important}
 .superadmin-content .plan-card{padding:13px!important;min-width:0!important}
 .superadmin-content input,.superadmin-content select,.superadmin-content textarea{font-size:16px!important;min-width:0!important;max-width:100%!important}
 .superadmin-content table{display:block!important;width:100%!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch!important}
 .superadmin-content>div[style*="display: grid"]>article{
  display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:11px!important;
  padding:14px!important;border-radius:16px!important;background:rgba(255,255,255,.86)!important;
 }
 .superadmin-content>div[style*="display: grid"]>article>div{min-width:0!important;width:100%!important}
 .superadmin-content>div[style*="display: grid"]>article>div:last-child{display:flex!important;flex-wrap:wrap!important;gap:7px!important}
 .superadmin-content>div[style*="display: grid"]>article>div:last-child button,
 .superadmin-content>div[style*="display: grid"]>article>div:last-child a{min-height:42px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:1 1 auto!important}
 .superadmin-app-nav{
  display:flex!important;position:fixed!important;z-index:10000!important;
  left:12px!important;right:12px!important;inset-inline:12px!important;width:auto!important;max-width:520px!important;
  margin-inline:auto!important;transform:none!important;bottom:calc(8px + env(safe-area-inset-bottom))!important;
  min-height:66px!important;padding:6px 7px!important;gap:4px!important;
  align-items:center!important;justify-content:space-between!important;flex-flow:row nowrap!important;direction:rtl!important;
  border:1px solid rgba(132,210,224,.26)!important;border-radius:19px!important;
  background:rgba(7,26,42,.94)!important;color:#e8f7fa!important;
  box-shadow:0 13px 36px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.1)!important;
  backdrop-filter:blur(22px) saturate(145%)!important;-webkit-backdrop-filter:blur(22px) saturate(145%)!important;
 }
 .superadmin-app-nav button{
  display:flex!important;flex:1 1 0!important;min-width:0!important;min-height:52px!important;
  flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:4px!important;
  padding:4px 1px!important;border:0!important;border-radius:12px!important;background:transparent!important;
  color:#a9c8d2!important;font-size:9px!important;line-height:1.1!important;font-weight:750!important;white-space:nowrap!important;
 }
 .superadmin-app-nav button svg{width:18px!important;height:18px!important}
 .superadmin-app-nav button span{display:block!important;font-size:9px!important}
 .superadmin-app-nav button.active{background:rgba(66,198,217,.17)!important;color:#dffaff!important}
 .superadmin-app-nav button.app-nav-create{flex:0 0 46px!important;width:46px!important;min-width:46px!important;max-width:46px!important;height:48px!important;min-height:48px!important;border-radius:14px!important;background:linear-gradient(145deg,#f0d89f,#c6a15b)!important;color:#132b3e!important;box-shadow:0 6px 17px rgba(198,161,91,.22)!important}
 body>.sa-drawer-overlay{background:rgba(3,13,23,.65)!important;backdrop-filter:blur(7px)!important;-webkit-backdrop-filter:blur(7px)!important}
 body>aside.superadmin-sidebar.sa-mobile-drawer{
  width:min(86vw,340px)!important;max-width:calc(100vw - 22px)!important;height:100dvh!important;
  padding:calc(22px + env(safe-area-inset-top)) 15px calc(20px + env(safe-area-inset-bottom))!important;
  background:linear-gradient(165deg,rgba(11,34,53,.98),rgba(5,21,35,.99))!important;
  border-left:1px solid rgba(132,210,224,.2)!important;box-shadow:-20px 0 55px rgba(0,0,0,.38)!important;
  backdrop-filter:blur(24px)!important;-webkit-backdrop-filter:blur(24px)!important;
 }
 body>aside.superadmin-sidebar.sa-mobile-drawer nav button{min-height:48px!important;background:rgba(255,255,255,.035)!important;border:1px solid rgba(165,215,227,.1)!important;color:#d6e9ee!important}
 body>aside.superadmin-sidebar.sa-mobile-drawer nav button[style*="#d4b36a"]{background:rgba(66,198,217,.19)!important;border-color:rgba(66,198,217,.28)!important;color:#e9fcff!important}
 body>aside.superadmin-sidebar.sa-mobile-drawer .superadmin-sidebar-close{background:rgba(255,255,255,.08)!important;border:1px solid rgba(165,215,227,.16)!important;color:#dffaff!important}
 .superadmin-login-v2{min-height:100svh!important;height:auto!important;overflow-x:hidden!important;overflow-y:auto!important;padding:calc(24px + env(safe-area-inset-top)) 16px calc(28px + env(safe-area-inset-bottom))!important}
 .superadmin-login-v2 .login-v2-layout{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:0!important;width:100%!important;max-width:460px!important;min-height:0!important;margin:0 auto!important}
 .superadmin-login-v2 .login-v2-brand{align-self:center!important;justify-content:center!important;margin:5px 0 28px!important}
 .superadmin-login-v2 .login-v2-copy{display:block!important;padding:0!important;margin:0 0 22px!important}
 .superadmin-login-v2 .login-v2-copy h1{font-size:clamp(26px,7vw,34px)!important;margin:12px 0 7px!important}
 .superadmin-login-v2 .login-v2-copy p{font-size:12px!important;line-height:1.8!important}
 .superadmin-login-v2 .login-v2-points,.superadmin-login-v2 .login-v2-foot{display:none!important}
 .superadmin-login-v2 .login-v2-card{
  width:100%!important;max-width:none!important;padding:24px 20px!important;align-self:stretch!important;
  border-radius:21px!important;background:rgba(12,34,52,.78)!important;
  border:1px solid rgba(171,224,235,.23)!important;box-shadow:0 18px 45px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.1)!important;
  backdrop-filter:blur(22px)!important;-webkit-backdrop-filter:blur(22px)!important;color:#f1fbfd!important;
 }
 .superadmin-login-v2 .login-v2-card h2{font-size:25px!important;color:#f3fbfd!important}
 .superadmin-login-v2 .login-v2-subtitle{color:#a9c8d2!important}
 .superadmin-login-v2 .login-v2-label{color:#d6e9ee!important}
 .superadmin-login-v2 .login-v2-input-wrap{height:54px!important;background:rgba(4,20,34,.58)!important;border:1px solid rgba(165,215,227,.2)!important;color:#73cbd8!important}
 .superadmin-login-v2 .login-v2-input-wrap input{font-size:16px!important;color:#f1fbfd!important}
 .superadmin-login-v2 .login-v2-input-wrap input::placeholder{color:#86a6b2!important}
 .superadmin-login-v2 .login-v2-submit{height:54px!important;background:linear-gradient(115deg,#42c6d9,#168a9b)!important;color:#08283b!important;box-shadow:0 8px 22px rgba(22,138,155,.24)!important}
 .superadmin-login-v2 .login-v2-secure{color:#91b2bd!important}
}
@media(max-width:390px){
 .superadmin-content .sa-stats-grid{gap:8px!important}
 .superadmin-content .sa-stat-card{min-height:116px!important;padding:10px!important}
 .superadmin-content .sa-stat-card strong{font-size:25px!important}
 .superadmin-app-nav{left:9px!important;right:9px!important;inset-inline:9px!important}
 .superadmin-login-v2 .login-v2-card{padding:21px 16px!important}
}
@media(max-width:340px){
 .superadmin-content .sa-stats-grid{grid-template-columns:minmax(0,1fr)!important}
 .superadmin-app-nav button span{font-size:8px!important}
 .superadmin-app-nav button.app-nav-create{flex-basis:42px!important;width:42px!important;min-width:42px!important;max-width:42px!important}
}
@media(prefers-reduced-motion:no-preference){
 .superadmin-content>section,.superadmin-content>.sa-overview-intro,.superadmin-content>.sa-stats-grid,.superadmin-content>.sa-overview-panels{animation:sa-v2-enter .38s cubic-bezier(.2,.72,.25,1) both}
 .superadmin-content .sa-stat-card:nth-child(2){animation-delay:35ms}
 .superadmin-content .sa-stat-card:nth-child(3){animation-delay:70ms}
 .superadmin-content .sa-stat-card:nth-child(4){animation-delay:105ms}
 .superadmin-sidebar nav button{transition:all .2s ease!important}
 .superadmin-sidebar nav button:active{transform:scale(.975)!important}
 .superadmin-login-v2 .login-v2-card{animation:sa-v2-login .55s cubic-bezier(.2,.72,.25,1) both}
 .superadmin-login-v2 .login-v2-brand,.superadmin-login-v2 .login-v2-copy{animation:sa-v2-enter .55s cubic-bezier(.2,.72,.25,1) both}
 @keyframes sa-v2-enter{from{opacity:0;transform:translate3d(0,13px,0)}to{opacity:1;transform:translate3d(0,0,0)}}
 @keyframes sa-v2-login{from{opacity:0;transform:translate3d(0,10px,0) scale(.985)}to{opacity:1;transform:translate3d(0,0,0) scale(1)}}
}
@media(prefers-reduced-motion:reduce){
 .superadmin-shell,.superadmin-shell *,.superadmin-login-v2,.superadmin-login-v2 *{animation:none!important;transition:none!important;scroll-behavior:auto!important}
}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){
 .superadmin-desktop-sidebar,body>aside.superadmin-sidebar.sa-mobile-drawer{background:#0b2032!important}
 .superadmin-content{background:#e7f2f6!important}
 .superadmin-login-v2 .login-v2-card{background:#102a40!important}
}

.superadmin-sidebar nav button.is-active{
 background:linear-gradient(110deg,rgba(66,198,217,.22),rgba(22,138,155,.25))!important;
 border-color:rgba(91,213,226,.28)!important;color:#e8fbff!important;
 box-shadow:inset 0 0 22px rgba(66,198,217,.07),0 5px 18px rgba(0,0,0,.1)!important;
}
.superadmin-sidebar nav button.is-active span{background:var(--sa-cyan)!important;box-shadow:0 0 10px rgba(66,198,217,.7)!important}
body>aside.superadmin-sidebar.sa-mobile-drawer nav button.is-active{
 background:rgba(66,198,217,.19)!important;border-color:rgba(66,198,217,.28)!important;color:#e9fcff!important;
}

/* Login surface: match the dashboard's deep-blue glass language */
.superadmin-login-v2{
 background:
  radial-gradient(ellipse at 12% 12%,rgba(22,138,155,.42),transparent 34%),
  radial-gradient(ellipse at 88% 88%,rgba(66,198,217,.2),transparent 32%),
  radial-gradient(ellipse at 50% 48%,rgba(13,48,73,.82),transparent 68%),
  linear-gradient(135deg,#071523 0%,#102f49 55%,#081b2b 100%)!important;
 color:#f2fbfd!important;
}
.superadmin-login-v2 .login-v2-glow-one{border-color:rgba(66,198,217,.28)!important;box-shadow:0 0 0 35px rgba(66,198,217,.06),0 0 0 75px rgba(66,198,217,.035)!important}
.superadmin-login-v2 .login-v2-glow-two{border-color:rgba(210,242,248,.14)!important;box-shadow:0 0 0 45px rgba(210,242,248,.045),0 0 0 90px rgba(210,242,248,.025)!important}
.superadmin-login-v2 .login-v2-logo{background:linear-gradient(145deg,#e7d19c,#c6a15b)!important;color:#102c42!important;box-shadow:0 8px 25px rgba(0,0,0,.2)!important}
.superadmin-login-v2 .login-v2-brand span{color:#9cc8d2!important}
.superadmin-login-v2 .login-v2-kicker{border-color:rgba(117,208,221,.25)!important;background:rgba(66,198,217,.08)!important;color:#8ce1eb!important}
.superadmin-login-v2 .login-v2-copy h1 em{color:#65d1df!important}
.superadmin-login-v2 .login-v2-copy p{color:#b3ccd5!important}
.superadmin-login-v2 .login-v2-points{color:#d8eaf0!important}
.superadmin-login-v2 .login-v2-points svg{color:#65d1df!important}
.superadmin-login-v2 .login-v2-foot{color:#83aebd!important}
@media(min-width:761px){
 .superadmin-login-v2 .login-v2-card{
  background:linear-gradient(150deg,rgba(14,43,65,.82),rgba(7,27,44,.76))!important;
  color:#f1fbfd!important;border:1px solid rgba(166,224,235,.24)!important;
  box-shadow:0 35px 100px rgba(0,0,0,.36),inset 0 1px 0 rgba(255,255,255,.11)!important;
  backdrop-filter:blur(25px) saturate(145%)!important;-webkit-backdrop-filter:blur(25px) saturate(145%)!important;
 }
 .superadmin-login-v2 .login-v2-card-icon{background:rgba(66,198,217,.14)!important;color:#75dce7!important;border:1px solid rgba(66,198,217,.2)!important}
 .superadmin-login-v2 .login-v2-overline{color:#70d2df!important}
 .superadmin-login-v2 .login-v2-card h2{color:#f3fbfd!important}
 .superadmin-login-v2 .login-v2-subtitle{color:#a9c8d2!important}
 .superadmin-login-v2 .login-v2-label{color:#d6e9ee!important}
 .superadmin-login-v2 .login-v2-input-wrap{background:rgba(4,20,34,.56)!important;border-color:rgba(165,215,227,.2)!important;color:#73cbd8!important}
 .superadmin-login-v2 .login-v2-input-wrap:focus-within{border-color:#42c6d9!important;box-shadow:0 0 0 3px rgba(66,198,217,.15)!important}
 .superadmin-login-v2 .login-v2-input-wrap input{color:#f1fbfd!important}
 .superadmin-login-v2 .login-v2-input-wrap input::placeholder{color:#86a6b2!important}
 .superadmin-login-v2 .login-v2-input-wrap button{color:#9dc4ce!important}
 .superadmin-login-v2 .login-v2-submit{background:linear-gradient(115deg,#42c6d9,#168a9b)!important;color:#08283b!important;box-shadow:0 9px 22px rgba(22,138,155,.22)!important}
 .superadmin-login-v2 .login-v2-secure{color:#91b2bd!important}
}

/* Final mobile navigation anchoring: one physical left edge + explicit viewport width.
   Avoid fixed-position auto margins and mixed logical/physical insets in RTL Safari. */
@media(max-width:760px){
 body>nav.superadmin-mobile-dock.superadmin-app-nav,
 body>nav.superadmin-app-nav{
  display:flex!important;
  position:fixed!important;
  z-index:10000!important;
  box-sizing:border-box!important;
  left:12px!important;
  right:auto!important;
  inset-inline-start:auto!important;
  inset-inline-end:auto!important;
  width:calc(100vw - 24px)!important;
  width:calc(100dvw - 24px)!important;
  max-width:none!important;
  min-width:0!important;
  margin:0!important;
  transform:none!important;
  bottom:calc(8px + env(safe-area-inset-bottom))!important;
  direction:rtl!important;
 }
}

/* AUTHORITATIVE OVERRIDES — must stay last in this component style block.
   This component-level global style is emitted after imported CSS. */
.superadmin-shell{
 --sa-bg:#08121d;--sa-panel:#132437;--sa-edge:rgba(135,195,211,.18);
 background:
  radial-gradient(ellipse at 82% -8%,rgba(51,164,187,.16),transparent 36rem),
  linear-gradient(145deg,#08121d,#0d1d2b 58%,#091521)!important;
 color:#eef7fa!important;
}
.superadmin-shell .superadmin-desktop-sidebar{
 background:linear-gradient(180deg,#102235,#091724)!important;
 border-inline-start:1px solid var(--sa-edge)!important;
 box-shadow:8px 0 38px rgba(0,0,0,.24)!important;
}
.superadmin-shell .superadmin-sidebar-brand{border-color:var(--sa-edge)!important}
.superadmin-shell .superadmin-sidebar nav button{
 color:#c5d5df!important;border:1px solid transparent!important;
 background:transparent!important;border-radius:12px!important;
}
.superadmin-shell .superadmin-sidebar nav button.is-active{
 background:linear-gradient(100deg,rgba(66,198,217,.2),rgba(66,198,217,.055))!important;
 color:#e8fbff!important;border-color:rgba(66,198,217,.26)!important;
 box-shadow:inset -3px 0 #55cddd!important;
}
.superadmin-shell .superadmin-sidebar nav button:hover{background:rgba(255,255,255,.07)!important;color:#fff!important}
.superadmin-shell .superadmin-content{
 background:transparent!important;color:#edf6f9!important;
}
.superadmin-shell .superadmin-content>header{border-color:var(--sa-edge)!important}
.superadmin-shell .superadmin-content>header h1,
.superadmin-shell .superadmin-content h2,
.superadmin-shell .superadmin-content h3{color:#f1f8fa!important}
.superadmin-shell .superadmin-content>header>div:first-child>div:first-child{color:#65cddd!important}
.superadmin-shell .superadmin-content>header>div:first-child>div:last-child,
.superadmin-shell .superadmin-content p,
.superadmin-shell .superadmin-content small,
.superadmin-shell .superadmin-content label{color:#afc2ce!important}
.superadmin-shell .superadmin-content .sa-overview-intro,
.superadmin-shell .superadmin-content .sa-stat-card,
.superadmin-shell .superadmin-content .sa-latest-panel,
.superadmin-shell .superadmin-content .sa-subscription-panel,
.superadmin-shell .superadmin-content section:not(.sa-latest-panel):not(.sa-subscription-panel),
.superadmin-shell .superadmin-content article,
.superadmin-shell .superadmin-content [class*="panel"],
.superadmin-shell .superadmin-content [class*="card"]{
 background:linear-gradient(145deg,rgba(21,42,59,.94),rgba(12,29,44,.96))!important;
 color:#edf6f9!important;border:1px solid var(--sa-edge)!important;
 border-radius:17px!important;box-shadow:0 14px 36px rgba(0,0,0,.2),inset 0 1px rgba(255,255,255,.035)!important;
}
.superadmin-shell .superadmin-content .sa-stat-top,
.superadmin-shell .superadmin-content .sa-stat-card strong,
.superadmin-shell .superadmin-content .sa-stat-card small,
.superadmin-shell .superadmin-content .sa-store-info b,
.superadmin-shell .superadmin-content .sa-panel-heading h2{color:#edf6f9!important}
.superadmin-shell .superadmin-content .sa-stat-top i{background:rgba(66,198,217,.12)!important;color:#71d4e0!important}
.superadmin-shell .superadmin-content input,
.superadmin-shell .superadmin-content select,
.superadmin-shell .superadmin-content textarea{
 background:rgba(4,17,29,.82)!important;color:#f0f8fa!important;
 border:1px solid rgba(159,196,211,.25)!important;border-radius:11px!important;
}
.superadmin-shell .superadmin-content input::placeholder,
.superadmin-shell .superadmin-content textarea::placeholder{color:#819cab!important}
.superadmin-shell .superadmin-content input:focus,
.superadmin-shell .superadmin-content select:focus,
.superadmin-shell .superadmin-content textarea:focus{
 border-color:#55cddd!important;box-shadow:0 0 0 3px rgba(66,198,217,.14)!important;
}
.superadmin-shell .superadmin-content table{background:#102438!important;border-color:var(--sa-edge)!important}
.superadmin-shell .superadmin-content table th{background:#19364b!important;color:#8be2eb!important}
.superadmin-shell .superadmin-content table td{background:#102438!important;color:#e1edf2!important;border-color:var(--sa-edge)!important}
.superadmin-shell .superadmin-content button{
 border-color:rgba(132,197,211,.2)!important;
}
.superadmin-login-v2{
 background:
  radial-gradient(ellipse at 12% 12%,rgba(22,138,155,.42),transparent 34%),
  radial-gradient(ellipse at 88% 88%,rgba(66,198,217,.2),transparent 32%),
  linear-gradient(135deg,#071523,#102f49 55%,#081b2b)!important;
 color:#f2fbfd!important;
}
.superadmin-login-v2 .login-v2-layout{width:min(1120px,100%)!important}
.superadmin-login-v2 .login-v2-card{
 background:linear-gradient(150deg,rgba(14,43,65,.88),rgba(7,27,44,.82))!important;
 color:#f1fbfd!important;border:1px solid rgba(166,224,235,.27)!important;
 box-shadow:0 35px 100px rgba(0,0,0,.38),inset 0 1px 0 rgba(255,255,255,.11)!important;
 backdrop-filter:blur(25px) saturate(145%)!important;
}
.superadmin-login-v2 .login-v2-card h2{color:#f3fbfd!important}
.superadmin-login-v2 .login-v2-subtitle,
.superadmin-login-v2 .login-v2-secure{color:#a9c8d2!important}
.superadmin-login-v2 .login-v2-label{color:#d6e9ee!important}
.superadmin-login-v2 .login-v2-input-wrap{background:rgba(4,20,34,.65)!important;border-color:rgba(165,215,227,.25)!important;color:#73cbd8!important}
.superadmin-login-v2 .login-v2-input-wrap input{color:#f1fbfd!important}
.superadmin-login-v2 .login-v2-input-wrap input::placeholder{color:#86a6b2!important}
.superadmin-login-v2 .login-v2-submit{background:linear-gradient(115deg,#42c6d9,#168a9b)!important;color:#08283b!important}
@media(max-width:760px){
 .superadmin-shell{
  display:block!important;min-height:100svh!important;padding:env(safe-area-inset-top) 0 78px!important;
  background:linear-gradient(155deg,#081725,#12344e 60%,#0a2539)!important;
 }
 .superadmin-shell>.superadmin-desktop-sidebar{display:none!important}
 .superadmin-content{
  display:block!important;width:100%!important;max-width:100%!important;min-height:calc(100svh - 90px)!important;
  margin:0!important;padding:14px 12px 28px!important;border-radius:0!important;
  background:transparent!important;box-shadow:none!important;
 }
 .superadmin-content>header{
  position:relative!important;top:auto!important;margin:0 0 18px!important;padding:10px 0 14px!important;
  border-bottom:1px solid rgba(135,195,211,.2)!important;background:transparent!important;
 }
 .superadmin-content>header h1{font-size:20px!important;color:#f2fbfd!important}
 .superadmin-content>header>div:first-child>div:first-child{color:#68d0df!important}
 .superadmin-content>header>div:first-child>div:last-child{color:#a9c8d2!important}
 .superadmin-content .sa-overview-intro{padding:16px!important;background:rgba(12,34,52,.72)!important;border:1px solid var(--sa-edge)!important;border-radius:16px!important}
 .superadmin-content .sa-overview-intro h2{color:#f2fbfd!important}
 .superadmin-content .sa-overview-intro p{color:#b4cbd5!important}
 .superadmin-content .sa-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}
 .superadmin-content .sa-stat-card{min-height:120px!important;padding:13px!important;background:linear-gradient(145deg,rgba(18,48,69,.96),rgba(10,31,48,.98))!important}
 .superadmin-content .sa-stat-top,.superadmin-content .sa-stat-card strong,.superadmin-content .sa-stat-card small{color:#eaf6f9!important}
 .superadmin-content .sa-overview-panels{grid-template-columns:minmax(0,1fr)!important;gap:11px!important}
 .superadmin-content .sa-latest-panel,.superadmin-content .sa-subscription-panel{padding:15px!important;background:linear-gradient(145deg,rgba(18,48,69,.96),rgba(10,31,48,.98))!important}
 .superadmin-content input,.superadmin-content select,.superadmin-content textarea{font-size:16px!important;min-width:0!important;max-width:100%!important}
 .superadmin-content table{display:block!important;width:100%!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch!important}
 .superadmin-login-v2{
  display:block!important;min-height:100svh!important;height:auto!important;overflow-y:auto!important;
  padding:calc(22px + env(safe-area-inset-top)) 16px calc(26px + env(safe-area-inset-bottom))!important;
 }
 .superadmin-login-v2 .login-v2-layout{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:0!important;width:100%!important;max-width:460px!important;min-height:0!important;margin:0 auto!important}
 .superadmin-login-v2 .login-v2-brand{align-self:center!important;justify-content:center!important;margin:8px 0 25px!important}
 .superadmin-login-v2 .login-v2-copy{display:block!important;margin:0 0 20px!important}
 .superadmin-login-v2 .login-v2-copy h1{font-size:clamp(28px,7vw,36px)!important;color:#f2fbfd!important}
 .superadmin-login-v2 .login-v2-copy p{color:#b3ccd5!important}
 .superadmin-login-v2 .login-v2-points,.superadmin-login-v2 .login-v2-foot{display:none!important}
 .superadmin-login-v2 .login-v2-card{
  width:100%!important;max-width:none!important;padding:24px 19px!important;border-radius:20px!important;
  background:linear-gradient(150deg,rgba(14,43,65,.9),rgba(7,27,44,.88))!important;
 }
 .superadmin-login-v2 .login-v2-card h2{font-size:25px!important}
 .superadmin-login-v2 .login-v2-input-wrap{height:54px!important}
 .superadmin-login-v2 .login-v2-input-wrap input{font-size:16px!important}
 .superadmin-login-v2 .login-v2-submit{height:54px!important;margin-top:20px!important}
 /* Dock is flush to the physical bottom edge, full viewport width, not a floating pill. */
 body>nav.superadmin-mobile-dock.superadmin-app-nav,
 body>nav.superadmin-app-nav{
  display:flex!important;position:fixed!important;z-index:2147482000!important;
  left:0!important;right:0!important;inset-inline:0!important;
  bottom:0!important;top:auto!important;transform:none!important;
  width:100vw!important;max-width:100vw!important;min-width:0!important;
  margin:0!important;box-sizing:border-box!important;
  min-height:calc(64px + env(safe-area-inset-bottom))!important;
  padding:7px 8px calc(7px + env(safe-area-inset-bottom))!important;
  gap:3px!important;justify-content:space-around!important;align-items:center!important;
  border:1px solid rgba(132,210,224,.24)!important;border-bottom:0!important;
  border-radius:15px 15px 0 0!important;background:rgba(7,26,42,.98)!important;
  box-shadow:0 -8px 26px rgba(0,0,0,.32)!important;
  backdrop-filter:blur(18px)!important;-webkit-backdrop-filter:blur(18px)!important;
 }
 body>nav.superadmin-mobile-dock.superadmin-app-nav button,
 body>nav.superadmin-app-nav button{
  display:flex!important;flex:1 1 0!important;min-width:0!important;max-width:none!important;
  min-height:48px!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;
  gap:3px!important;margin:0!important;padding:4px 2px!important;border:1px solid transparent!important;
  border-radius:10px!important;background:transparent!important;color:#a9c8d2!important;
  font-size:9px!important;line-height:1.15!important;white-space:nowrap!important;
 }
 body>nav.superadmin-mobile-dock.superadmin-app-nav button.active,
 body>nav.superadmin-app-nav button.active{background:rgba(66,198,217,.16)!important;color:#e5fbff!important}
 body>nav.superadmin-mobile-dock.superadmin-app-nav button.app-nav-create,
 body>nav.superadmin-app-nav button.app-nav-create{
  flex:0 0 45px!important;width:45px!important;max-width:45px!important;min-height:45px!important;height:45px!important;
  border-radius:13px!important;background:linear-gradient(145deg,#f0d89f,#c6a15b)!important;color:#132b3e!important;
 }
}



/* ============================================================
   SOWWAN DESIGN INTELLIGENCE v1.0 — SUPER ADMIN ONLY
   Premium / Balanced / Dynamic. Authoritative final layer.
   Store Admin and customer storefront are intentionally untouched.
   ============================================================ */
.superadmin-shell{
  --sdi-ink:#14283f;
  --sdi-navy:#10263d;
  --sdi-navy-2:#17334f;
  --sdi-blue:#2477b8;
  --sdi-cyan:#12a6b5;
  --sdi-teal:#078779;
  --sdi-coral:#d97757;
  --sdi-gold:#c99b4b;
  --sdi-paper:#f3f6fa;
  --sdi-white:#ffffff;
  --sdi-line:#dce5ee;
  --sdi-muted:#66798d;
  --sdi-soft:#eaf1f7;
  background:var(--sdi-paper)!important;
  color:var(--sdi-ink)!important;
  font-family:Inter,"Segoe UI",Tahoma,Arial,sans-serif!important;
  min-height:100dvh!important;
  overflow-x:clip!important;
}
.superadmin-shell>.superadmin-desktop-sidebar,
.superadmin-shell .superadmin-desktop-sidebar{
  width:258px!important;min-width:258px!important;flex:0 0 258px!important;
  height:100dvh!important;min-height:100dvh!important;position:sticky!important;top:0!important;
  align-self:flex-start!important;overflow-y:auto!important;overflow-x:hidden!important;
  padding:25px 17px 20px!important;box-sizing:border-box!important;
  background:var(--sdi-navy)!important;color:#edf5fc!important;
  border:0!important;border-inline-start:1px solid #29435d!important;
  box-shadow:none!important;backdrop-filter:none!important;
  transition:width .28s ease,flex-basis .28s ease!important;
}
.superadmin-shell .superadmin-sidebar-brand{
  align-items:center!important;gap:12px!important;
  padding:4px 8px 22px!important;margin-bottom:3px!important;
  border-bottom:1px solid #2b435b!important;
}
.superadmin-shell .superadmin-sidebar-brand-icon{
  width:42px!important;height:42px!important;border-radius:13px!important;
  background:#dcecf6!important;color:#145276!important;
  border:1px solid #b7d4e5!important;box-shadow:none!important;
}
.superadmin-shell .superadmin-sidebar-brand-copy b{
  color:#f7fbff!important;font-size:12px!important;font-weight:850!important;
  letter-spacing:.65px!important;
}
.superadmin-shell .superadmin-sidebar-brand-copy div{
  color:#78cbd4!important;font-size:9px!important;font-weight:800!important;
  letter-spacing:1.65px!important;
}
.superadmin-shell .superadmin-sidebar>div:nth-child(2){
  margin:22px 10px 11px!important;color:#8fa9bf!important;
  font-size:10px!important;font-weight:800!important;letter-spacing:1.1px!important;
}
.superadmin-shell .superadmin-sidebar nav{display:grid!important;gap:5px!important}
.superadmin-shell .superadmin-sidebar nav button{
  position:relative!important;min-height:44px!important;width:100%!important;
  display:flex!important;align-items:center!important;gap:12px!important;
  padding:10px 12px!important;border-radius:10px!important;
  border:1px solid transparent!important;background:transparent!important;
  color:#c4d2df!important;font-size:12px!important;font-weight:650!important;
  box-shadow:none!important;backdrop-filter:none!important;
  transition:background .2s ease,color .2s ease,border-color .2s ease,transform .2s ease!important;
}
.superadmin-shell .superadmin-sidebar nav button svg{
  width:17px!important;height:17px!important;color:#89a8c0!important;flex:0 0 17px!important;
}
.superadmin-shell .superadmin-sidebar nav button:hover{
  background:#1b3a57!important;color:#fff!important;border-color:#31516c!important;
  transform:translateX(-3px)!important;
}
.superadmin-shell .superadmin-sidebar nav button.is-active,
.superadmin-shell .superadmin-sidebar nav button[style*="background"]{
  background:#e7f3f9!important;color:#0b5d83!important;
  border-color:#c5e1ed!important;box-shadow:inset -3px 0 var(--sdi-cyan)!important;
}
.superadmin-shell .superadmin-sidebar nav button.is-active svg{color:#087da1!important}
.superadmin-shell .superadmin-sidebar>div:nth-last-child(2){
  margin-top:auto!important;background:#193750!important;color:#c0d3e2!important;
  border:1px solid #31516b!important;border-radius:12px!important;padding:13px!important;
}
.superadmin-shell .superadmin-sidebar>div:nth-last-child(2) p{color:#b6cadb!important}
.superadmin-shell .superadmin-sidebar>button:last-child{
  margin-top:12px!important;background:#24384c!important;color:#f4d7d6!important;
  border:1px solid #40566a!important;border-radius:10px!important;
}
.superadmin-shell .superadmin-content{
  flex:1 1 auto!important;min-width:0!important;width:auto!important;max-width:none!important;
  padding:27px clamp(18px,2.8vw,40px) 48px!important;
  background:var(--sdi-paper)!important;color:var(--sdi-ink)!important;
  overflow-x:clip!important;box-sizing:border-box!important;
}
.superadmin-shell .superadmin-content>header{
  min-height:76px!important;display:flex!important;align-items:center!important;
  justify-content:space-between!important;gap:18px!important;flex-wrap:wrap!important;
  margin:0 0 25px!important;padding:0 0 19px!important;
  border:0!important;border-bottom:1px solid var(--sdi-line)!important;
  border-radius:0!important;background:transparent!important;box-shadow:none!important;
}
.superadmin-shell .superadmin-content>header>div:first-child>div:first-child{
  color:var(--sdi-teal)!important;font-size:10px!important;font-weight:850!important;
  letter-spacing:1.75px!important;
}
.superadmin-shell .superadmin-content>header h1{
  margin:6px 0 3px!important;color:var(--sdi-ink)!important;
  font-size:clamp(23px,2.2vw,30px)!important;line-height:1.25!important;
  font-weight:850!important;letter-spacing:-.65px!important;
}
.superadmin-shell .superadmin-content>header>div:first-child>div:last-child{
  color:var(--sdi-muted)!important;font-size:12px!important;
}
.superadmin-shell .superadmin-content>header>div:last-child{
  display:flex!important;align-items:center!important;gap:8px!important;
}
.superadmin-shell .superadmin-content>header>div:last-child>span{
  color:#64798d!important;font-size:12px!important;font-weight:650!important;
  padding-inline:4px!important;
}
.superadmin-shell .superadmin-menu-trigger,
.superadmin-shell .superadmin-refresh,
.superadmin-shell .superadmin-collapse-trigger{
  display:grid!important;place-items:center!important;width:41px!important;height:41px!important;
  min-height:41px!important;padding:0!important;border-radius:10px!important;
  color:#315b78!important;background:#fff!important;border:1px solid var(--sdi-line)!important;
  box-shadow:none!important;backdrop-filter:none!important;
  transition:background .2s ease,border-color .2s ease,color .2s ease,transform .2s ease!important;
}
.superadmin-shell .superadmin-content button{
  border-radius:10px!important;box-shadow:none!important;backdrop-filter:none!important;
  font-weight:700!important;transition:background .2s ease,border-color .2s ease,color .2s ease,transform .2s ease!important;
}
.superadmin-shell .superadmin-content button:hover{
  filter:none!important;transform:translateY(-1px)!important;
}
.superadmin-shell .superadmin-content button:active{transform:translateY(0) scale(.985)!important}
.superadmin-shell .superadmin-content button:disabled{opacity:.55!important;cursor:not-allowed!important}
.superadmin-shell .superadmin-content h1,
.superadmin-shell .superadmin-content h2,
.superadmin-shell .superadmin-content h3,
.superadmin-shell .superadmin-content h4{color:var(--sdi-ink)!important}
.superadmin-shell .superadmin-content p,
.superadmin-shell .superadmin-content small,
.superadmin-shell .superadmin-content label{color:var(--sdi-muted)!important}
.superadmin-shell .superadmin-content .sa-overview-intro{
  position:relative!important;overflow:hidden!important;
  display:flex!important;flex-direction:column!important;align-items:flex-start!important;
  justify-content:center!important;min-height:142px!important;
  margin:0 0 18px!important;padding:25px 29px!important;
  border:1px solid #d7e5ef!important;border-radius:16px!important;
  background:linear-gradient(105deg,#fff 0%,#f8fbfd 72%,#eaf5f7 100%)!important;
  box-shadow:none!important;backdrop-filter:none!important;
}
.superadmin-shell .superadmin-content .sa-overview-intro:after{
  content:"";position:absolute;inset-block:0;inset-inline-start:0;width:5px;
  background:linear-gradient(180deg,var(--sdi-cyan),var(--sdi-blue));
}
.superadmin-shell .superadmin-content .sa-overview-intro>span{
  color:var(--sdi-teal)!important;font-size:10px!important;font-weight:850!important;
  letter-spacing:1.4px!important;
}
.superadmin-shell .superadmin-content .sa-overview-intro h2{
  margin:7px 0 5px!important;font-size:23px!important;font-weight:850!important;
  letter-spacing:-.4px!important;color:var(--sdi-ink)!important;
}
.superadmin-shell .superadmin-content .sa-overview-intro p{
  margin:0!important;color:#6b7f91!important;font-size:12px!important;line-height:1.8!important;
}
.superadmin-shell .superadmin-content .sa-stats-grid{
  display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;
  gap:13px!important;margin:0 0 18px!important;
}
.superadmin-shell .superadmin-content .sa-stat-card{
  position:relative!important;min-width:0!important;min-height:142px!important;
  padding:17px 18px!important;border:1px solid #dce5ed!important;
  border-radius:14px!important;background:#fff!important;color:var(--sdi-ink)!important;
  box-shadow:none!important;backdrop-filter:none!important;overflow:hidden!important;
  transition:transform .24s cubic-bezier(.2,.7,.2,1),border-color .24s ease,background .24s ease!important;
}
.superadmin-shell .superadmin-content .sa-stat-card:after{
  content:"";position:absolute;inset-block:0;inset-inline-start:0;width:3px;
  background:var(--sdi-blue);opacity:.8;
}
.superadmin-shell .superadmin-content .sa-stat-card.active:after{background:var(--sdi-teal)}
.superadmin-shell .superadmin-content .sa-stat-card.expired:after{background:var(--sdi-coral)}
.superadmin-shell .superadmin-content .sa-stat-card.accounts:after{background:var(--sdi-gold)}
.superadmin-shell .superadmin-content .sa-stat-card:hover{
  transform:translateY(-3px)!important;border-color:#b9d4e2!important;background:#fcfeff!important;
}
.superadmin-shell .superadmin-content .sa-stat-top{
  display:flex!important;align-items:center!important;justify-content:space-between!important;
  gap:9px!important;color:#60758a!important;font-size:11px!important;font-weight:750!important;
}
.superadmin-shell .superadmin-content .sa-stat-top i{
  display:grid!important;place-items:center!important;width:38px!important;height:38px!important;
  border-radius:11px!important;background:#eaf4f9!important;color:#147da5!important;
}
.superadmin-shell .superadmin-content .sa-stat-card.active .sa-stat-top i{background:#e7f6f1!important;color:#13846e!important}
.superadmin-shell .superadmin-content .sa-stat-card.expired .sa-stat-top i{background:#fff0ec!important;color:#c5654c!important}
.superadmin-shell .superadmin-content .sa-stat-card.accounts .sa-stat-top i{background:#fbf4e6!important;color:#a77a2d!important}
.superadmin-shell .superadmin-content .sa-stat-card strong{
  display:block!important;margin:12px 0 3px!important;color:var(--sdi-ink)!important;
  font-size:32px!important;line-height:1!important;font-weight:850!important;letter-spacing:-1px!important;
}
.superadmin-shell .superadmin-content .sa-stat-card small{
  color:#8494a4!important;font-size:10px!important;font-weight:600!important;
}
.superadmin-shell .superadmin-content .sa-overview-panels{
  display:grid!important;grid-template-columns:minmax(0,1.15fr) minmax(300px,.85fr)!important;
  gap:14px!important;align-items:stretch!important;
}
.superadmin-shell .superadmin-content .sa-latest-panel,
.superadmin-shell .superadmin-content .sa-subscription-panel{
  min-width:0!important;padding:20px!important;border:1px solid #dce5ed!important;
  border-radius:15px!important;background:#fff!important;color:var(--sdi-ink)!important;
  box-shadow:none!important;backdrop-filter:none!important;
}
.superadmin-shell .superadmin-content .sa-panel-heading{
  display:flex!important;align-items:center!important;justify-content:space-between!important;
  gap:12px!important;margin-bottom:13px!important;
}
.superadmin-shell .superadmin-content .sa-panel-heading span,
.superadmin-shell .superadmin-content .sa-subscription-kicker{
  color:var(--sdi-teal)!important;font-size:10px!important;font-weight:850!important;letter-spacing:.8px!important;
}
.superadmin-shell .superadmin-content .sa-panel-heading h2,
.superadmin-shell .superadmin-content .sa-subscription-panel h2{
  margin:5px 0 0!important;color:var(--sdi-ink)!important;font-size:17px!important;font-weight:850!important;
}
.superadmin-shell .superadmin-content .sa-text-action{
  min-height:36px!important;padding:7px 10px!important;background:#f0f7fa!important;
  color:#176b8b!important;border:1px solid #d6e9f0!important;font-size:11px!important;
}
.superadmin-shell .superadmin-content .sa-latest-list{display:grid!important;gap:0!important}
.superadmin-shell .superadmin-content .sa-latest-row{
  display:flex!important;align-items:center!important;gap:11px!important;
  min-height:61px!important;padding:10px 2px!important;border-bottom:1px solid #edf1f5!important;
}
.superadmin-shell .superadmin-content .sa-latest-row:last-child{border-bottom:0!important}
.superadmin-shell .superadmin-content .sa-store-avatar{
  display:grid!important;place-items:center!important;width:39px!important;height:39px!important;
  flex:0 0 39px!important;border-radius:11px!important;background:#eaf4f8!important;color:#147ca2!important;
}
.superadmin-shell .superadmin-content .sa-store-info{display:grid!important;gap:4px!important;min-width:0!important}
.superadmin-shell .superadmin-content .sa-store-info b{color:#213b54!important;font-size:12px!important;font-weight:800!important}
.superadmin-shell .superadmin-content .sa-store-info small{color:#8494a4!important;font-size:10px!important}
.superadmin-shell .superadmin-content .sa-store-status{
  margin-inline-start:auto!important;padding:5px 9px!important;border-radius:999px!important;
  font-size:10px!important;font-weight:800!important;white-space:nowrap!important;
}
.superadmin-shell .superadmin-content .sa-store-status.is-active{background:#e7f6ef!important;color:#147553!important;border:1px solid #c8eadb!important}
.superadmin-shell .superadmin-content .sa-store-status.is-paused{background:#fff0ee!important;color:#b54e48!important;border:1px solid #f3d6d1!important}
.superadmin-shell .superadmin-content .sa-subscription-panel{
  position:relative!important;overflow:hidden!important;display:flex!important;
  flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;
  background:#edf6f8!important;border-color:#d2e7eb!important;
}
.superadmin-shell .superadmin-content .sa-subscription-icon{
  display:grid!important;place-items:center!important;width:43px!important;height:43px!important;
  margin-bottom:14px!important;border-radius:12px!important;background:#d7eef0!important;color:#087f80!important;
}
.superadmin-shell .superadmin-content .sa-subscription-panel p{
  max-width:440px!important;color:#607c89!important;font-size:12px!important;line-height:1.9!important;
}
.superadmin-shell .superadmin-content .sa-subscription-panel button{
  margin-top:8px!important;min-height:40px!important;padding:9px 14px!important;
  color:#fff!important;background:var(--sdi-navy-2)!important;border:1px solid var(--sdi-navy-2)!important;
}
.superadmin-shell .superadmin-content>section:not(.sa-latest-panel):not(.sa-subscription-panel),
.superadmin-shell .superadmin-content .plans-workspace,
.superadmin-shell .superadmin-content .superadmin-editor-panel{
  background:#fff!important;color:var(--sdi-ink)!important;
  border:1px solid var(--sdi-line)!important;border-radius:15px!important;
  box-shadow:none!important;backdrop-filter:none!important;
}
.superadmin-shell .superadmin-content input,
.superadmin-shell .superadmin-content select,
.superadmin-shell .superadmin-content textarea{
  min-height:43px!important;max-width:100%!important;box-sizing:border-box!important;
  border:1px solid #cfdbe6!important;border-radius:9px!important;
  background:#fff!important;color:#1b344d!important;box-shadow:none!important;
  font-family:inherit!important;font-size:13px!important;outline:none!important;
  transition:border-color .18s ease,box-shadow .18s ease,background .18s ease!important;
}
.superadmin-shell .superadmin-content textarea{min-height:105px!important}
.superadmin-shell .superadmin-content input::placeholder,
.superadmin-shell .superadmin-content textarea::placeholder{color:#91a0ae!important;opacity:1!important}
.superadmin-shell .superadmin-content input:focus,
.superadmin-shell .superadmin-content select:focus,
.superadmin-shell .superadmin-content textarea:focus{
  border-color:#2b98b9!important;box-shadow:0 0 0 3px rgba(43,152,185,.12)!important;
}
.superadmin-shell .superadmin-content select option{background:#fff!important;color:#1b344d!important}
.superadmin-shell .superadmin-content button[style*="#124B32"],
.superadmin-shell .superadmin-content button[style*="rgb(18, 75, 50)"]{
  background:#126d83!important;color:#fff!important;border:1px solid #126d83!important;
  box-shadow:none!important;
}
.superadmin-shell .superadmin-content button[style*="#F4D35E"],
.superadmin-shell .superadmin-content button[style*="rgb(244, 211, 94)"]{
  background:#eaf3f8!important;color:#185c79!important;border:1px solid #d3e4ed!important;
}
.superadmin-shell .superadmin-content a{color:#176f91!important}
.superadmin-shell .superadmin-content table{
  width:100%!important;border-collapse:separate!important;border-spacing:0!important;
  overflow:hidden!important;border:1px solid var(--sdi-line)!important;border-radius:11px!important;background:#fff!important;
}
.superadmin-shell .superadmin-content table th{
  background:#edf3f8!important;color:#35516b!important;border-color:#dce5ed!important;
  font-size:11px!important;font-weight:800!important;
}
.superadmin-shell .superadmin-content table td{
  background:#fff!important;color:#3d5369!important;border-color:#e9eef3!important;font-size:12px!important;
}
.superadmin-shell .superadmin-content table tbody tr:hover td{background:#f5fafc!important}
.superadmin-shell .superadmin-content .plans-heading h2,
.superadmin-shell .superadmin-content .plans-editor-title b,
.superadmin-shell .superadmin-content .plan-card h3{color:var(--sdi-ink)!important}
.superadmin-shell .superadmin-content .plans-kicker{color:var(--sdi-teal)!important}
.superadmin-shell .superadmin-content .plan-card{
  border:1px solid var(--sdi-line)!important;border-radius:13px!important;
  background:#fff!important;box-shadow:none!important;transition:transform .22s ease,border-color .22s ease!important;
}
.superadmin-shell .superadmin-content .plan-card:hover{transform:translateY(-3px)!important;border-color:#b7d3e1!important}
.superadmin-shell .superadmin-content .plans-add{
  background:var(--sdi-navy-2)!important;color:#fff!important;border:1px solid var(--sdi-navy-2)!important;
}
.superadmin-shell .superadmin-content .superadmin-editor-panel h2,
.superadmin-shell .superadmin-content .superadmin-editor-panel h3{color:var(--sdi-ink)!important}
.superadmin-shell .superadmin-content .superadmin-editor-panel label{color:#425970!important}
.superadmin-shell .superadmin-content .superadmin-editor-panel p{color:#718396!important}
.superadmin-shell .superadmin-content .sa-empty-state{
  padding:28px!important;border:1px dashed #cbdbe6!important;border-radius:13px!important;
  background:#f8fbfd!important;color:#6c8193!important;
}
.superadmin-shell .superadmin-content .sa-empty-state b{color:var(--sdi-ink)!important}
.superadmin-shell .superadmin-content .sa-empty-state button{
  background:var(--sdi-navy-2)!important;color:#fff!important;border:1px solid var(--sdi-navy-2)!important;
}
.superadmin-shell .superadmin-content .sa-create-fab,
.superadmin-shell .superadmin-content .superadmin-create-fab{box-shadow:none!important}
.superadmin-shell .superadmin-content .sa-create-fab:hover,
.superadmin-shell .superadmin-content .superadmin-create-fab:hover{transform:translateY(-3px)!important}

/* Login is intentionally solid and editorial, not glassmorphism. */
.superadmin-login-v2{
  min-height:100svh!important;padding:clamp(22px,4vw,58px)!important;
  background:linear-gradient(115deg,#10283f 0%,#173d58 52%,#edf3f7 52%,#f5f8fb 100%)!important;
  color:#fff!important;backdrop-filter:none!important;
}
.superadmin-login-v2:before{display:none!important}
.superadmin-login-v2 .login-v2-glow{display:none!important}
.superadmin-login-v2 .login-v2-layout{width:min(1120px,100%)!important;min-height:620px!important}
.superadmin-login-v2 .login-v2-brand b{color:#fff!important}
.superadmin-login-v2 .login-v2-brand span{color:#8bd8df!important}
.superadmin-login-v2 .login-v2-copy h1{color:#fff!important;font-weight:850!important;letter-spacing:-1.2px!important}
.superadmin-login-v2 .login-v2-copy h1 em{color:#68d0d5!important}
.superadmin-login-v2 .login-v2-copy>p{color:#c4d5e2!important}
.superadmin-login-v2 .login-v2-kicker{background:#1c405c!important;border:1px solid #365c78!important;color:#bceaf0!important;backdrop-filter:none!important}
.superadmin-login-v2 .login-v2-card{
  background:#fff!important;color:var(--sdi-ink)!important;border:1px solid #d8e3ec!important;
  border-radius:18px!important;box-shadow:none!important;backdrop-filter:none!important;
}
.superadmin-login-v2 .login-v2-card h2{color:var(--sdi-ink)!important}
.superadmin-login-v2 .login-v2-subtitle,.superadmin-login-v2 .login-v2-secure{color:#718397!important}
.superadmin-login-v2 .login-v2-overline{color:#16869b!important}
.superadmin-login-v2 .login-v2-label{color:#41576d!important}
.superadmin-login-v2 .login-v2-input-wrap{background:#f7fafc!important;border:1px solid #d2dee8!important;color:#147c97!important}
.superadmin-login-v2 .login-v2-input-wrap input{background:transparent!important;color:#19334c!important}
.superadmin-login-v2 .login-v2-input-wrap input::placeholder{color:#91a0ae!important}
.superadmin-login-v2 .login-v2-input-wrap button{color:#147c97!important}
.superadmin-login-v2 .login-v2-submit{
  min-height:50px!important;background:#126d83!important;color:#fff!important;
  border:1px solid #126d83!important;box-shadow:none!important;border-radius:10px!important;
}
.superadmin-login-v2 .login-v2-error{background:#fff0ee!important;color:#b54e48!important}
.superadmin-login-v2 .login-v2-foot{color:#8ca5b9!important}

/* Purposeful motion: short, consistent, and reduced-motion aware. */
@media(prefers-reduced-motion:no-preference){
 .superadmin-content>.sa-overview-intro,
 .superadmin-content>.sa-stats-grid,
 .superadmin-content>.sa-overview-panels,
 .superadmin-content>section{
  animation:sdi-enter .42s cubic-bezier(.2,.72,.25,1) both!important;
 }
 .superadmin-content>.sa-stats-grid{animation-delay:45ms!important}
 .superadmin-content>.sa-overview-panels{animation-delay:90ms!important}
 .superadmin-content .sa-stat-card:nth-child(2){animation-delay:45ms!important}
 .superadmin-content .sa-stat-card:nth-child(3){animation-delay:90ms!important}
 .superadmin-content .sa-stat-card:nth-child(4){animation-delay:135ms!important}
 .superadmin-sidebar nav button{transition:background .2s ease,color .2s ease,border-color .2s ease,transform .2s ease!important}
 .superadmin-login-v2 .login-v2-card{animation:sdi-login .48s cubic-bezier(.2,.72,.25,1) both!important}
 @keyframes sdi-enter{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
 @keyframes sdi-login{from{opacity:0;transform:translateY(12px) scale(.99)}to{opacity:1;transform:translateY(0) scale(1)}}
}
@media(prefers-reduced-motion:reduce){
 .superadmin-shell,.superadmin-shell *,.superadmin-login-v2,.superadmin-login-v2 *{
  animation:none!important;transition:none!important;scroll-behavior:auto!important;
 }
}
@media(max-width:1050px){
 .superadmin-shell .superadmin-desktop-sidebar{width:236px!important;min-width:236px!important;flex-basis:236px!important}
 .superadmin-shell .superadmin-content{padding:22px 18px 38px!important}
 .superadmin-shell .superadmin-content .sa-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
}
@media(max-width:760px){
 .superadmin-shell{
  display:block!important;min-height:100svh!important;padding:env(safe-area-inset-top) 0 calc(72px + env(safe-area-inset-bottom))!important;
  background:var(--sdi-paper)!important;
 }
 .superadmin-shell>.superadmin-desktop-sidebar{display:none!important}
 .superadmin-shell .superadmin-content{
  display:block!important;width:100%!important;max-width:100%!important;min-height:calc(100svh - 90px)!important;
  margin:0!important;padding:14px 13px 28px!important;overflow-x:hidden!important;background:var(--sdi-paper)!important;
 }
 .superadmin-shell .superadmin-content>header{
  min-height:0!important;align-items:center!important;gap:9px!important;
  margin:0 0 17px!important;padding:8px 0 15px!important;border-bottom:1px solid var(--sdi-line)!important;
 }
 .superadmin-shell .superadmin-content>header h1{font-size:20px!important}
 .superadmin-shell .superadmin-content>header>div:first-child>div:first-child{font-size:9px!important}
 .superadmin-shell .superadmin-content>header>div:last-child{gap:6px!important}
 .superadmin-shell .superadmin-content>header>div:last-child>span{display:none!important}
 .superadmin-shell .superadmin-menu-trigger,.superadmin-shell .superadmin-refresh,.superadmin-shell .superadmin-collapse-trigger{
  width:38px!important;height:38px!important;min-height:38px!important;
 }
 .superadmin-shell .superadmin-content .sa-overview-intro{
  min-height:125px!important;padding:19px 20px!important;margin-bottom:12px!important;border-radius:13px!important;
 }
 .superadmin-shell .superadmin-content .sa-overview-intro h2{font-size:20px!important}
 .superadmin-shell .superadmin-content .sa-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:9px!important;margin-bottom:12px!important}
 .superadmin-shell .superadmin-content .sa-stat-card{min-height:120px!important;padding:12px!important;border-radius:12px!important}
 .superadmin-shell .superadmin-content .sa-stat-top{font-size:10px!important;gap:6px!important}
 .superadmin-shell .superadmin-content .sa-stat-top i{width:33px!important;height:33px!important}
 .superadmin-shell .superadmin-content .sa-stat-card strong{font-size:27px!important;margin-top:10px!important}
 .superadmin-shell .superadmin-content .sa-stat-card small{font-size:9px!important}
 .superadmin-shell .superadmin-content .sa-overview-panels{grid-template-columns:minmax(0,1fr)!important;gap:10px!important}
 .superadmin-shell .superadmin-content .sa-latest-panel,.superadmin-shell .superadmin-content .sa-subscription-panel{
  padding:15px!important;border-radius:13px!important;
 }
 .superadmin-shell .superadmin-content>section:not(.sa-latest-panel):not(.sa-subscription-panel){
  width:100%!important;max-width:100%!important;min-width:0!important;padding:15px!important;border-radius:13px!important;
 }
 .superadmin-shell .superadmin-content table{
  display:block!important;width:100%!important;max-width:100%!important;overflow-x:auto!important;
  white-space:nowrap!important;-webkit-overflow-scrolling:touch!important;
 }
 .superadmin-shell .superadmin-content input,.superadmin-shell .superadmin-content select,.superadmin-shell .superadmin-content textarea{
  min-height:46px!important;font-size:16px!important;
 }
 .superadmin-shell .superadmin-content section.superadmin-editor-panel{
  position:fixed!important;z-index:130!important;inset:8px 8px calc(8px + env(safe-area-inset-bottom))!important;
  width:auto!important;max-width:none!important;max-height:none!important;overflow-y:auto!important;
  padding:17px!important;border-radius:15px!important;background:#fff!important;
 }
 .superadmin-shell .superadmin-content:has(.superadmin-editor-panel){padding-bottom:12px!important}
 .superadmin-shell .superadmin-content:has(.superadmin-editor-panel)~.superadmin-mobile-dock,
 .superadmin-shell:has(.superadmin-editor-panel) .superadmin-mobile-dock{display:none!important}
 body>nav.superadmin-mobile-dock.superadmin-app-nav,body>nav.superadmin-app-nav{
  display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;align-items:stretch!important;
  position:fixed!important;z-index:2147482000!important;left:0!important;right:0!important;inset-inline:0!important;
  bottom:0!important;top:auto!important;transform:none!important;width:100vw!important;max-width:100vw!important;
  min-width:0!important;margin:0!important;box-sizing:border-box!important;gap:3px!important;
  min-height:calc(64px + env(safe-area-inset-bottom))!important;padding:7px 8px calc(7px + env(safe-area-inset-bottom))!important;
  border:1px solid #d4e0e9!important;border-bottom:0!important;border-radius:14px 14px 0 0!important;
  background:#fff!important;box-shadow:0 -4px 18px rgba(20,40,63,.07)!important;backdrop-filter:none!important;direction:rtl!important;
 }
 body>nav.superadmin-mobile-dock.superadmin-app-nav button,body>nav.superadmin-app-nav button{
  display:flex!important;min-width:0!important;min-height:47px!important;width:100%!important;max-width:none!important;
  flex:1 1 0!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;
  gap:3px!important;padding:4px 2px!important;margin:0!important;border:1px solid transparent!important;
  border-radius:10px!important;background:transparent!important;color:#6a7d8f!important;
  font-size:9px!important;line-height:1.1!important;white-space:nowrap!important;
 }
 body>nav.superadmin-mobile-dock.superadmin-app-nav button.active,body>nav.superadmin-app-nav button.active{
  background:#e9f4f8!important;border-color:#d3e8ef!important;color:#116c8d!important;
 }
 body>nav.superadmin-mobile-dock.superadmin-app-nav button.app-nav-create,body>nav.superadmin-app-nav button.app-nav-create{
  width:45px!important;max-width:45px!important;min-height:45px!important;height:45px!important;justify-self:center!important;
  border-radius:13px!important;background:#126d83!important;color:#fff!important;
 }
 body>aside.superadmin-sidebar.sa-mobile-drawer{
  position:fixed!important;z-index:2147482500!important;top:0!important;right:0!important;bottom:0!important;left:auto!important;
  width:min(86vw,330px)!important;min-width:0!important;height:100svh!important;min-height:100svh!important;
  padding:22px 16px!important;overflow-y:auto!important;background:var(--sdi-navy)!important;
  border-inline-start:1px solid #29435d!important;box-shadow:none!important;transform:translateX(0)!important;
 }
 body>aside.superadmin-sidebar.sa-mobile-drawer nav button{min-height:46px!important}
 .superadmin-login-v2{
  display:block!important;min-height:100svh!important;padding:calc(22px + env(safe-area-inset-top)) 16px calc(24px + env(safe-area-inset-bottom))!important;
  background:linear-gradient(180deg,#10283f 0%,#173d58 39%,#f3f6fa 39%,#f3f6fa 100%)!important;
 }
 .superadmin-login-v2 .login-v2-layout{
  display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:0!important;
  width:100%!important;max-width:460px!important;min-height:0!important;margin:0 auto!important;
 }
 .superadmin-login-v2 .login-v2-brand{align-self:center!important;margin:8px 0 24px!important}
 .superadmin-login-v2 .login-v2-copy{margin:0 0 20px!important}
 .superadmin-login-v2 .login-v2-copy h1{font-size:clamp(28px,7vw,36px)!important}
 .superadmin-login-v2 .login-v2-copy>p{font-size:12px!important;line-height:1.8!important}
 .superadmin-login-v2 .login-v2-points,.superadmin-login-v2 .login-v2-foot{display:none!important}
 .superadmin-login-v2 .login-v2-card{width:100%!important;padding:23px 19px!important;border-radius:16px!important}
 .superadmin-login-v2 .login-v2-card h2{font-size:24px!important}
 .superadmin-login-v2 .login-v2-input-wrap{height:52px!important}
 .superadmin-login-v2 .login-v2-input-wrap input{font-size:16px!important}
 .superadmin-login-v2 .login-v2-submit{height:52px!important}
}
@media(max-width:390px){
 .superadmin-shell .superadmin-content{padding-inline:10px!important}
 .superadmin-shell .superadmin-content .sa-stats-grid{gap:7px!important}
 .superadmin-shell .superadmin-content .sa-stat-card{padding:10px!important;min-height:114px!important}
 .superadmin-shell .superadmin-content .sa-stat-card strong{font-size:25px!important}
 body>nav.superadmin-mobile-dock.superadmin-app-nav,body>nav.superadmin-app-nav{padding-inline:5px!important;gap:1px!important}
}



/* ============================================================
   SOWWAN SPATIAL CONTROL — reference-led Super Admin direction
   Inspired by HAVEN's layered spatial UI; adapted for SaaS data.
   Scoped strictly to Super Admin.
   ============================================================ */
.superadmin-shell{
 --sp-ink:#f3fbf8;
 --sp-muted:rgba(229,245,239,.68);
 --sp-line:rgba(221,255,245,.17);
 --sp-glass:rgba(20,48,49,.58);
 --sp-glass-strong:rgba(15,38,42,.78);
 --sp-mint:#a9f4d2;
 --sp-teal:#45d7c3;
 --sp-lime:#d8f69a;
 --sp-shadow:0 22px 70px rgba(2,16,20,.25);
 position:relative!important;isolation:isolate!important;overflow-x:clip!important;
 color:var(--sp-ink)!important;
 background:
  radial-gradient(ellipse at 13% 12%,rgba(79,204,179,.22),transparent 34%),
  radial-gradient(ellipse at 84% 76%,rgba(184,222,140,.13),transparent 32%),
  linear-gradient(135deg,#0c1c24 0%,#122c32 48%,#1b3433 100%)!important;
 font-family:Manrope,Inter,"Segoe UI",Tahoma,Arial,sans-serif!important;
}
.superadmin-shell:before,
.superadmin-shell:after{
 content:"";position:fixed;z-index:-1;pointer-events:none;border-radius:50%;
 filter:blur(65px);opacity:.42;
}
.superadmin-shell:before{
 width:36vw;height:36vw;min-width:300px;min-height:300px;
 top:-18vw;left:18vw;background:radial-gradient(circle,#65d9bd 0%,rgba(69,215,195,.18) 43%,transparent 72%);
 animation:sp-aurora-a 18s ease-in-out infinite alternate;
}
.superadmin-shell:after{
 width:30vw;height:30vw;min-width:260px;min-height:260px;
 right:-14vw;bottom:-18vw;background:radial-gradient(circle,#c8e995 0%,rgba(184,222,140,.16) 42%,transparent 72%);
 animation:sp-aurora-b 22s ease-in-out infinite alternate;
}
.superadmin-shell .superadmin-desktop-sidebar{
 position:sticky!important;top:14px!important;align-self:flex-start!important;
 width:252px!important;min-width:252px!important;flex:0 0 252px!important;
 height:calc(100dvh - 28px)!important;min-height:0!important;max-height:calc(100dvh - 28px)!important;
 margin:14px 0 14px 14px!important;padding:20px 15px!important;overflow-y:auto!important;
 border:1px solid rgba(226,255,247,.2)!important;border-radius:25px!important;
 background:linear-gradient(155deg,rgba(35,72,72,.78),rgba(11,30,37,.82))!important;
 color:#f1fcf7!important;box-shadow:0 18px 55px rgba(0,13,17,.24),inset 0 1px 0 rgba(255,255,255,.2)!important;
 backdrop-filter:blur(24px) saturate(1.25)!important;-webkit-backdrop-filter:blur(24px) saturate(1.25)!important;
}
.superadmin-shell .superadmin-sidebar-brand{
 padding:5px 6px 19px!important;margin-bottom:5px!important;
 border-bottom:1px solid rgba(228,255,246,.15)!important;
}
.superadmin-shell .superadmin-sidebar-brand-icon{
 width:42px!important;height:42px!important;border-radius:14px!important;
 background:linear-gradient(135deg,#e4fbb6,#8ef0d6 55%,#42c9b7)!important;
 color:#143b3a!important;border:1px solid rgba(255,255,255,.42)!important;
 box-shadow:0 7px 22px rgba(76,219,190,.2)!important;
}
.superadmin-shell .superadmin-sidebar-brand-copy b{color:#f5fff9!important;font-size:12px!important;letter-spacing:.55px!important}
.superadmin-shell .superadmin-sidebar-brand-copy div{color:#9ce8d8!important;font-size:9px!important;letter-spacing:1.6px!important}
.superadmin-shell .superadmin-sidebar>div:nth-child(2){color:rgba(226,248,239,.52)!important;font-size:10px!important;letter-spacing:1px!important;margin:20px 10px 10px!important}
.superadmin-shell .superadmin-sidebar nav{gap:5px!important}
.superadmin-shell .superadmin-sidebar nav button{
 min-height:44px!important;padding:10px 12px!important;border:1px solid transparent!important;border-radius:13px!important;
 background:transparent!important;color:rgba(235,249,243,.77)!important;font-size:12px!important;font-weight:650!important;
 transition:background .28s cubic-bezier(.16,1,.3,1),border-color .28s ease,color .28s ease,transform .28s cubic-bezier(.34,1.56,.64,1)!important;
}
.superadmin-shell .superadmin-sidebar nav button svg{color:#9ddbcc!important;opacity:.9!important}
.superadmin-shell .superadmin-sidebar nav button:hover{
 transform:translateX(-3px)!important;background:rgba(218,255,241,.09)!important;
 border-color:rgba(218,255,241,.14)!important;color:#fff!important;
}
.superadmin-shell .superadmin-sidebar nav button.is-active{
 color:#143b3b!important;background:linear-gradient(110deg,#e3fbb0 0%,#8ef0d6 58%,#54d6c4 100%)!important;
 border-color:rgba(255,255,255,.48)!important;box-shadow:0 8px 24px rgba(65,213,190,.19),inset 0 1px 0 rgba(255,255,255,.6)!important;
}
.superadmin-shell .superadmin-sidebar nav button.is-active svg{color:#164747!important}
.superadmin-shell .superadmin-sidebar nav button.is-active span{background:#174b49!important}
.superadmin-shell .superadmin-sidebar>div:nth-last-child(2){
 background:rgba(221,255,241,.08)!important;border:1px solid rgba(221,255,241,.14)!important;
 color:rgba(236,250,243,.75)!important;backdrop-filter:blur(12px)!important;
}
.superadmin-shell .superadmin-sidebar>div:nth-last-child(2) p{color:rgba(228,246,237,.62)!important}
.superadmin-shell .superadmin-sidebar>button:last-child{
 background:rgba(255,255,255,.055)!important;border:1px solid rgba(228,255,246,.16)!important;
 color:#e9f7f1!important;border-radius:12px!important;
}
.superadmin-shell .superadmin-content{
 position:relative!important;z-index:1!important;flex:1 1 auto!important;min-width:0!important;
 width:auto!important;padding:27px clamp(18px,3vw,44px) 52px!important;
 color:var(--sp-ink)!important;background:transparent!important;overflow-x:clip!important;
}
.superadmin-shell .superadmin-content>header{
 position:relative!important;display:flex!important;align-items:center!important;justify-content:space-between!important;
 gap:16px!important;flex-wrap:wrap!important;min-height:76px!important;
 margin:0 0 23px!important;padding:15px 19px!important;
 border:1px solid rgba(229,255,247,.17)!important;border-radius:19px!important;
 background:linear-gradient(115deg,rgba(255,255,255,.105),rgba(255,255,255,.035))!important;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.15),0 12px 36px rgba(0,14,18,.12)!important;
 backdrop-filter:blur(22px) saturate(1.25)!important;-webkit-backdrop-filter:blur(22px) saturate(1.25)!important;
}
.superadmin-shell .superadmin-content>header>div:first-child>div:first-child{
 color:#8fe7d6!important;font-size:10px!important;font-weight:850!important;letter-spacing:1.65px!important;
}
.superadmin-shell .superadmin-content>header h1{
 margin:6px 0 3px!important;color:#f4fff9!important;font-size:25px!important;
 font-weight:800!important;letter-spacing:-.5px!important;
}
.superadmin-shell .superadmin-content>header>div:first-child>div:last-child{color:rgba(225,244,236,.62)!important;font-size:12px!important}
.superadmin-shell .superadmin-content>header>div:last-child{display:flex!important;align-items:center!important;gap:8px!important}
.superadmin-shell .superadmin-content>header>div:last-child>span{color:rgba(231,247,239,.68)!important;font-size:11px!important}
.superadmin-shell .superadmin-menu-trigger,
.superadmin-shell .superadmin-refresh,
.superadmin-shell .superadmin-collapse-trigger{
 width:40px!important;height:40px!important;min-height:40px!important;display:grid!important;place-items:center!important;
 padding:0!important;border-radius:13px!important;color:#b6f5e2!important;
 background:rgba(220,255,244,.09)!important;border:1px solid rgba(220,255,244,.2)!important;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.13)!important;backdrop-filter:blur(12px)!important;
}
.superadmin-shell .superadmin-content .sa-overview-intro{
 position:relative!important;overflow:hidden!important;display:flex!important;flex-direction:column!important;
 align-items:flex-start!important;justify-content:center!important;min-height:143px!important;
 margin:0 0 15px!important;padding:24px 27px!important;border-radius:22px!important;
 border:1px solid rgba(236,255,248,.22)!important;
 background:
  radial-gradient(ellipse at 88% 10%,rgba(167,244,210,.18),transparent 42%),
  linear-gradient(120deg,rgba(255,255,255,.15),rgba(255,255,255,.055))!important;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.22),var(--sp-shadow)!important;
 backdrop-filter:blur(25px) saturate(1.3)!important;-webkit-backdrop-filter:blur(25px) saturate(1.3)!important;
}
.superadmin-shell .superadmin-content .sa-overview-intro:after{
 content:"";position:absolute;inset-inline-start:0;inset-block:18px;width:4px;border-radius:5px;
 background:linear-gradient(180deg,#e3fbb0,#55d9c6);box-shadow:0 0 22px rgba(110,235,205,.6);
}
.superadmin-shell .superadmin-content .sa-overview-intro>span,
.superadmin-shell .superadmin-content .sa-panel-heading>div>span{
 color:#9bf0dc!important;font-size:10px!important;font-weight:850!important;letter-spacing:1.2px!important;
}
.superadmin-shell .superadmin-content .sa-overview-intro h2{
 margin:7px 0 5px!important;color:#f4fff9!important;font-size:24px!important;font-weight:850!important;
}
.superadmin-shell .superadmin-content .sa-overview-intro p{margin:0!important;color:rgba(229,246,238,.66)!important;font-size:12px!important}
.superadmin-shell .superadmin-content .sa-stats-grid{
 display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:13px!important;margin:0 0 15px!important;
}
.superadmin-shell .superadmin-content .sa-stat-card{
 position:relative!important;overflow:hidden!important;min-width:0!important;min-height:143px!important;
 padding:17px 18px!important;border-radius:19px!important;
 border:1px solid rgba(235,255,247,.19)!important;
 background:linear-gradient(145deg,rgba(255,255,255,.14),rgba(255,255,255,.045))!important;
 color:#f3fff9!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.19),0 15px 40px rgba(0,15,18,.14)!important;
 backdrop-filter:blur(21px) saturate(1.2)!important;-webkit-backdrop-filter:blur(21px) saturate(1.2)!important;
 transform-style:preserve-3d!important;transition:transform .42s cubic-bezier(.16,1,.3,1),border-color .3s ease,background .3s ease!important;
}
.superadmin-shell .superadmin-content .sa-stat-card:after{
 content:"";position:absolute;inset-inline-start:0;inset-block:17px;width:3px;border-radius:4px;
 background:linear-gradient(180deg,#e3fbb0,#4ad5c1)!important;opacity:.9!important;
}
.superadmin-shell .superadmin-content .sa-stat-card.active:after{background:linear-gradient(180deg,#a9f4d2,#42d1b0)!important}
.superadmin-shell .superadmin-content .sa-stat-card.expired:after{background:linear-gradient(180deg,#ffd29d,#f28c83)!important}
.superadmin-shell .superadmin-content .sa-stat-card.accounts:after{background:linear-gradient(180deg,#d9f49c,#91d5a8)!important}
.superadmin-shell .superadmin-content .sa-stat-card:hover{
 transform:translateY(-5px) rotateX(1deg)!important;border-color:rgba(166,245,220,.4)!important;
 background:linear-gradient(145deg,rgba(255,255,255,.19),rgba(255,255,255,.065))!important;
}
.superadmin-shell .superadmin-content .sa-stat-top{
 display:flex!important;align-items:center!important;justify-content:space-between!important;gap:9px!important;
 color:rgba(230,247,239,.75)!important;font-size:11px!important;font-weight:750!important;
}
.superadmin-shell .superadmin-content .sa-stat-top i{
 display:grid!important;place-items:center!important;width:39px!important;height:39px!important;border-radius:13px!important;
 color:#174b49!important;background:linear-gradient(135deg,#e3fbb0,#8ef0d6 58%,#42c8b7)!important;
 box-shadow:0 7px 20px rgba(76,219,190,.16)!important;
}
.superadmin-shell .superadmin-content .sa-stat-card.active .sa-stat-top i{background:linear-gradient(135deg,#d8f9d8,#73e1bd)!important}
.superadmin-shell .superadmin-content .sa-stat-card.expired .sa-stat-top i{background:linear-gradient(135deg,#ffe1bc,#f2a49a)!important}
.superadmin-shell .superadmin-content .sa-stat-card.accounts .sa-stat-top i{background:linear-gradient(135deg,#e7f5bd,#a6dfb5)!important}
.superadmin-shell .superadmin-content .sa-stat-card strong{
 display:block!important;margin:13px 0 4px!important;color:#f5fff9!important;
 font-size:34px!important;line-height:1!important;font-weight:850!important;letter-spacing:-1px!important;
}
.superadmin-shell .superadmin-content .sa-stat-card small{color:rgba(224,244,235,.58)!important;font-size:10px!important}
.superadmin-shell .superadmin-content .sa-overview-panels{
 display:grid!important;grid-template-columns:minmax(0,1.18fr) minmax(280px,.82fr)!important;
 gap:13px!important;align-items:stretch!important;
}
.superadmin-shell .superadmin-content .sa-latest-panel,
.superadmin-shell .superadmin-content .sa-subscription-panel{
 min-width:0!important;padding:20px!important;border-radius:21px!important;
 border:1px solid rgba(235,255,247,.2)!important;
 background:linear-gradient(145deg,rgba(255,255,255,.135),rgba(255,255,255,.045))!important;
 color:#f4fff9!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 17px 45px rgba(0,14,18,.16)!important;
 backdrop-filter:blur(23px) saturate(1.25)!important;-webkit-backdrop-filter:blur(23px) saturate(1.25)!important;
}
.superadmin-shell .superadmin-content .sa-panel-heading{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;margin-bottom:13px!important}
.superadmin-shell .superadmin-content .sa-panel-heading h2,
.superadmin-shell .superadmin-content .sa-subscription-panel h2{
 margin:5px 0 0!important;color:#f3fff9!important;font-size:17px!important;font-weight:850!important;
}
.superadmin-shell .superadmin-content .sa-text-action{
 min-height:36px!important;padding:7px 11px!important;border-radius:12px!important;
 color:#a9f4df!important;background:rgba(165,243,220,.09)!important;
 border:1px solid rgba(165,243,220,.2)!important;font-size:11px!important;
}
.superadmin-shell .superadmin-content .sa-latest-row{
 display:flex!important;align-items:center!important;gap:11px!important;min-height:62px!important;
 padding:10px 2px!important;border-bottom:1px solid rgba(231,255,246,.1)!important;
}
.superadmin-shell .superadmin-content .sa-latest-row:last-child{border-bottom:0!important}
.superadmin-shell .superadmin-content .sa-store-avatar{
 display:grid!important;place-items:center!important;width:40px!important;height:40px!important;flex:0 0 40px!important;
 border-radius:13px!important;color:#174b49!important;background:linear-gradient(135deg,#e3fbb0,#8ef0d6)!important;
}
.superadmin-shell .superadmin-content .sa-store-info{display:grid!important;gap:4px!important;min-width:0!important}
.superadmin-shell .superadmin-content .sa-store-info b{color:#f4fff9!important;font-size:12px!important;font-weight:800!important}
.superadmin-shell .superadmin-content .sa-store-info small{color:rgba(225,245,236,.57)!important;font-size:10px!important}
.superadmin-shell .superadmin-content .sa-store-status{margin-inline-start:auto!important;padding:5px 9px!important;border-radius:999px!important;font-size:10px!important;font-weight:800!important;white-space:nowrap!important}
.superadmin-shell .superadmin-content .sa-store-status.is-active{background:rgba(100,224,176,.15)!important;color:#a8f3d2!important;border:1px solid rgba(140,240,198,.25)!important}
.superadmin-shell .superadmin-content .sa-store-status.is-paused{background:rgba(247,151,130,.13)!important;color:#ffc0ad!important;border:1px solid rgba(247,151,130,.22)!important}
.superadmin-shell .superadmin-content .sa-subscription-panel{
 position:relative!important;overflow:hidden!important;display:flex!important;flex-direction:column!important;
 align-items:flex-start!important;justify-content:center!important;
 background:linear-gradient(135deg,rgba(163,240,211,.19),rgba(63,191,177,.12) 55%,rgba(255,255,255,.045))!important;
}
.superadmin-shell .superadmin-content .sa-subscription-icon{
 display:grid!important;place-items:center!important;width:45px!important;height:45px!important;margin-bottom:13px!important;
 border-radius:15px!important;color:#174b49!important;background:linear-gradient(135deg,#e3fbb0,#8ef0d6)!important;
 box-shadow:0 9px 24px rgba(89,222,190,.16)!important;
}
.superadmin-shell .superadmin-content .sa-subscription-kicker{color:#a5f1dc!important;font-size:10px!important;font-weight:850!important;letter-spacing:1px!important}
.superadmin-shell .superadmin-content .sa-subscription-panel p{max-width:440px!important;color:rgba(228,246,237,.68)!important;font-size:12px!important;line-height:1.9!important}
.superadmin-shell .superadmin-content .sa-subscription-panel button{
 min-height:41px!important;margin-top:7px!important;padding:9px 14px!important;border-radius:13px!important;
 color:#174846!important;background:linear-gradient(120deg,#e3fbb0,#8ef0d6 58%,#52d2c1)!important;
 border:1px solid rgba(255,255,255,.35)!important;box-shadow:0 8px 22px rgba(73,207,184,.15)!important;
}
.superadmin-shell .superadmin-content>section:not(.sa-latest-panel):not(.sa-subscription-panel),
.superadmin-shell .superadmin-content .plans-workspace,
.superadmin-shell .superadmin-content .superadmin-editor-panel{
 color:#f0fbf5!important;border:1px solid rgba(232,255,246,.19)!important;border-radius:20px!important;
 background:linear-gradient(145deg,rgba(255,255,255,.13),rgba(255,255,255,.045))!important;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 16px 42px rgba(0,14,18,.14)!important;
 backdrop-filter:blur(22px) saturate(1.2)!important;-webkit-backdrop-filter:blur(22px) saturate(1.2)!important;
}
.superadmin-shell .superadmin-content h1,
.superadmin-shell .superadmin-content h2,
.superadmin-shell .superadmin-content h3,
.superadmin-shell .superadmin-content h4{color:#f3fff9!important}
.superadmin-shell .superadmin-content p,
.superadmin-shell .superadmin-content small,
.superadmin-shell .superadmin-content label{color:rgba(228,246,237,.69)!important}
.superadmin-shell .superadmin-content input,
.superadmin-shell .superadmin-content select,
.superadmin-shell .superadmin-content textarea{
 min-height:43px!important;max-width:100%!important;box-sizing:border-box!important;
 border:1px solid rgba(222,250,239,.2)!important;border-radius:12px!important;
 background:rgba(5,25,31,.42)!important;color:#f1fff8!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.06)!important;
 font-family:inherit!important;font-size:13px!important;outline:none!important;
 transition:border-color .22s ease,box-shadow .22s ease,background .22s ease!important;
}
.superadmin-shell .superadmin-content textarea{min-height:105px!important}
.superadmin-shell .superadmin-content input::placeholder,
.superadmin-shell .superadmin-content textarea::placeholder{color:rgba(223,244,234,.4)!important;opacity:1!important}
.superadmin-shell .superadmin-content input:focus,
.superadmin-shell .superadmin-content select:focus,
.superadmin-shell .superadmin-content textarea:focus{
 border-color:rgba(129,238,211,.65)!important;box-shadow:0 0 0 3px rgba(81,216,187,.13)!important;background:rgba(5,25,31,.62)!important;
}
.superadmin-shell .superadmin-content select option{background:#163238!important;color:#f4fff9!important}
.superadmin-shell .superadmin-content table{
 width:100%!important;border-collapse:separate!important;border-spacing:0!important;overflow:hidden!important;
 border:1px solid rgba(229,255,246,.16)!important;border-radius:14px!important;background:rgba(9,29,34,.24)!important;
}
.superadmin-shell .superadmin-content table th{
 background:rgba(212,251,235,.1)!important;color:#c7f5e5!important;border-color:rgba(229,255,246,.13)!important;font-size:11px!important;
}
.superadmin-shell .superadmin-content table td{
 background:rgba(255,255,255,.025)!important;color:rgba(239,251,245,.82)!important;border-color:rgba(229,255,246,.09)!important;font-size:12px!important;
}
.superadmin-shell .superadmin-content table tbody tr:hover td{background:rgba(164,240,215,.075)!important}
.superadmin-shell .superadmin-content button{
 border-radius:12px!important;box-shadow:none!important;
 transition:transform .28s cubic-bezier(.34,1.56,.64,1),background .25s ease,border-color .25s ease,box-shadow .25s ease!important;
}
.superadmin-shell .superadmin-content button:hover{transform:translateY(-2px)!important}
.superadmin-shell .superadmin-content button:active{transform:translateY(0) scale(.98)!important}
.superadmin-shell .superadmin-content button[style*="#124B32"],
.superadmin-shell .superadmin-content button[style*="rgb(18, 75, 50)"]{
 color:#174846!important;background:linear-gradient(120deg,#e3fbb0,#8ef0d6 58%,#52d2c1)!important;
 border:1px solid rgba(255,255,255,.35)!important;box-shadow:0 8px 24px rgba(67,208,183,.13)!important;
}
.superadmin-shell .superadmin-content a{color:#a5efdb!important}
.superadmin-shell .superadmin-content .sa-empty-state{
 padding:26px!important;border:1px dashed rgba(218,250,237,.25)!important;border-radius:16px!important;
 background:rgba(255,255,255,.045)!important;color:rgba(229,246,238,.7)!important;
}
.superadmin-shell .superadmin-content .sa-empty-state b{color:#f3fff9!important}
.superadmin-shell .superadmin-content .sa-empty-state button{
 color:#174846!important;background:linear-gradient(120deg,#e3fbb0,#8ef0d6)!important;
}
.superadmin-shell .superadmin-content .plan-card{
 background:linear-gradient(145deg,rgba(255,255,255,.13),rgba(255,255,255,.04))!important;
 border:1px solid rgba(230,255,246,.17)!important;border-radius:17px!important;box-shadow:none!important;
 backdrop-filter:blur(18px)!important;transition:transform .3s cubic-bezier(.16,1,.3,1),border-color .3s ease!important;
}
.superadmin-shell .superadmin-content .plan-card:hover{transform:translateY(-4px)!important;border-color:rgba(159,243,216,.4)!important}
.superadmin-shell .superadmin-content .plan-card h3,
.superadmin-shell .superadmin-content .plan-card-price,
.superadmin-shell .superadmin-content .plans-heading h2,
.superadmin-shell .superadmin-content .plans-editor-title b{color:#f2fff8!important}
.superadmin-shell .superadmin-content .plans-kicker{color:#9beedb!important}
.superadmin-shell .superadmin-content .plans-add{color:#174846!important;background:linear-gradient(120deg,#e3fbb0,#8ef0d6)!important}
.superadmin-shell .superadmin-content .superadmin-editor-panel h2,
.superadmin-shell .superadmin-content .superadmin-editor-panel h3{color:#f3fff9!important}
.superadmin-shell .superadmin-content .superadmin-editor-panel label{color:rgba(229,246,238,.78)!important}
.superadmin-shell .superadmin-content .superadmin-editor-panel p{color:rgba(229,246,238,.62)!important}
.superadmin-shell .superadmin-content .superadmin-editor-panel input,
.superadmin-shell .superadmin-content .superadmin-editor-panel select{background:rgba(5,25,31,.5)!important;color:#f3fff9!important}
.superadmin-shell .superadmin-content .superadmin-editor-panel>div:last-child{background:rgba(15,38,42,.95)!important}
.superadmin-shell .superadmin-content .superadmin-editor-panel>div:first-child{border-bottom:1px solid rgba(229,255,246,.12)!important;padding-bottom:15px!important}
.superadmin-shell .superadmin-content .superadmin-editor-panel h3{border-color:rgba(229,255,246,.14)!important}
.superadmin-shell .superadmin-content .sa-create-fab,
.superadmin-shell .superadmin-content .superadmin-create-fab{box-shadow:0 12px 28px rgba(56,211,184,.18)!important}
.superadmin-shell .superadmin-drawer-overlay,
.superadmin-shell .sa-drawer-overlay{background:rgba(3,15,19,.62)!important;backdrop-filter:blur(7px)!important}
.superadmin-shell .sa-mobile-drawer{
 background:linear-gradient(155deg,rgba(35,72,72,.96),rgba(11,30,37,.98))!important;
 border-inline-start:1px solid rgba(226,255,247,.18)!important;box-shadow:0 20px 60px rgba(0,0,0,.35)!important;
 backdrop-filter:blur(24px)!important;
}
.superadmin-shell .sa-mobile-drawer nav button.is-active{background:linear-gradient(110deg,#e3fbb0,#8ef0d6)!important;color:#174846!important}
.superadmin-shell .superadmin-sidebar-close{color:#d9f8ed!important;background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,255,255,.14)!important}

/* Login uses the same spatial material language, with readable contrast. */
.superadmin-login-v2{
 min-height:100svh!important;padding:clamp(22px,4vw,58px)!important;
 background:
  radial-gradient(ellipse at 15% 15%,rgba(94,225,194,.24),transparent 36%),
  radial-gradient(ellipse at 85% 85%,rgba(200,238,150,.15),transparent 32%),
  linear-gradient(135deg,#0b1d25,#17383a 58%,#1c4542)!important;
 color:#f3fff9!important;
}
.superadmin-login-v2:before{display:none!important}
.superadmin-login-v2 .login-v2-glow{display:none!important}
.superadmin-login-v2 .login-v2-layout{width:min(1120px,100%)!important;min-height:620px!important}
.superadmin-login-v2 .login-v2-brand b{color:#f5fff9!important}
.superadmin-login-v2 .login-v2-brand span{color:#9cebd8!important}
.superadmin-login-v2 .login-v2-copy h1{color:#f3fff9!important;font-weight:850!important;letter-spacing:-1px!important}
.superadmin-login-v2 .login-v2-copy h1 em{color:#aaf1d6!important}
.superadmin-login-v2 .login-v2-copy>p{color:rgba(231,248,239,.72)!important}
.superadmin-login-v2 .login-v2-kicker{background:rgba(218,255,241,.09)!important;border:1px solid rgba(218,255,241,.2)!important;color:#baf6e5!important;backdrop-filter:blur(14px)!important}
.superadmin-login-v2 .login-v2-card{
 background:linear-gradient(145deg,rgba(238,255,248,.19),rgba(238,255,248,.09))!important;
 color:#f3fff9!important;border:1px solid rgba(239,255,248,.28)!important;border-radius:22px!important;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.24),0 24px 65px rgba(0,13,17,.28)!important;
 backdrop-filter:blur(28px) saturate(1.25)!important;-webkit-backdrop-filter:blur(28px) saturate(1.25)!important;
}
.superadmin-login-v2 .login-v2-card h2{color:#f3fff9!important}
.superadmin-login-v2 .login-v2-subtitle,.superadmin-login-v2 .login-v2-secure{color:rgba(229,246,238,.68)!important}
.superadmin-login-v2 .login-v2-overline{color:#a5efdb!important}
.superadmin-login-v2 .login-v2-label{color:#e4f6ed!important}
.superadmin-login-v2 .login-v2-input-wrap{
 background:rgba(5,25,31,.42)!important;border:1px solid rgba(226,255,246,.2)!important;color:#aaf1dc!important;
}
.superadmin-login-v2 .login-v2-input-wrap input{background:transparent!important;color:#f3fff9!important}
.superadmin-login-v2 .login-v2-input-wrap input::placeholder{color:rgba(228,246,238,.44)!important}
.superadmin-login-v2 .login-v2-input-wrap button{color:#aaf1dc!important}
.superadmin-login-v2 .login-v2-submit{
 min-height:50px!important;background:linear-gradient(120deg,#e3fbb0,#8ef0d6 58%,#52d2c1)!important;
 color:#174846!important;border:1px solid rgba(255,255,255,.38)!important;box-shadow:0 10px 26px rgba(72,212,185,.16)!important;
}
.superadmin-login-v2 .login-v2-error{background:rgba(255,126,111,.14)!important;color:#ffd0c7!important;border:1px solid rgba(255,190,175,.24)!important}
.superadmin-login-v2 .login-v2-foot{color:rgba(220,244,234,.5)!important}

/* Responsive spatial layout: scrollable cards and a stable mobile dock. */
@media(max-width:1050px){
 .superadmin-shell .superadmin-desktop-sidebar{width:224px!important;min-width:224px!important;flex-basis:224px!important}
 .superadmin-shell .superadmin-content{padding:20px 17px 40px!important}
 .superadmin-shell .superadmin-content .sa-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .superadmin-shell .superadmin-content .sa-overview-panels{grid-template-columns:minmax(0,1fr)!important}
}
@media(max-width:760px){
 .superadmin-shell{display:block!important;min-height:100svh!important;padding:env(safe-area-inset-top) 0 calc(72px + env(safe-area-inset-bottom))!important}
 .superadmin-shell>.superadmin-desktop-sidebar{display:none!important}
 .superadmin-shell .superadmin-content{display:block!important;width:100%!important;max-width:100%!important;min-height:calc(100svh - 80px)!important;margin:0!important;padding:13px 12px 28px!important;overflow-x:hidden!important}
 .superadmin-shell .superadmin-content>header{min-height:0!important;gap:9px!important;margin:0 0 14px!important;padding:12px!important;border-radius:16px!important}
 .superadmin-shell .superadmin-content>header h1{font-size:20px!important}
 .superadmin-shell .superadmin-content>header>div:first-child>div:first-child{font-size:8px!important}
 .superadmin-shell .superadmin-content>header>div:last-child{gap:6px!important}
 .superadmin-shell .superadmin-content>header>div:last-child>span{display:none!important}
 .superadmin-shell .superadmin-menu-trigger,.superadmin-shell .superadmin-refresh,.superadmin-shell .superadmin-collapse-trigger{width:37px!important;height:37px!important;min-height:37px!important}
 .superadmin-shell .superadmin-content .sa-overview-intro{min-height:119px!important;padding:18px 19px!important;margin-bottom:11px!important;border-radius:17px!important}
 .superadmin-shell .superadmin-content .sa-overview-intro h2{font-size:20px!important}
 .superadmin-shell .superadmin-content .sa-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:9px!important;margin-bottom:11px!important}
 .superadmin-shell .superadmin-content .sa-stat-card{min-height:118px!important;padding:12px!important;border-radius:15px!important}
 .superadmin-shell .superadmin-content .sa-stat-top{font-size:10px!important;gap:6px!important}
 .superadmin-shell .superadmin-content .sa-stat-top i{width:33px!important;height:33px!important}
 .superadmin-shell .superadmin-content .sa-stat-card strong{font-size:27px!important;margin-top:10px!important}
 .superadmin-shell .superadmin-content .sa-stat-card small{font-size:9px!important}
 .superadmin-shell .superadmin-content .sa-overview-panels{grid-template-columns:minmax(0,1fr)!important;gap:10px!important}
 .superadmin-shell .superadmin-content .sa-latest-panel,.superadmin-shell .superadmin-content .sa-subscription-panel{padding:15px!important;border-radius:17px!important}
 .superadmin-shell .superadmin-content>section:not(.sa-latest-panel):not(.sa-subscription-panel){width:100%!important;max-width:100%!important;min-width:0!important;padding:14px!important;border-radius:16px!important}
 .superadmin-shell .superadmin-content table{display:block!important;width:100%!important;max-width:100%!important;overflow-x:auto!important;white-space:nowrap!important;-webkit-overflow-scrolling:touch!important}
 .superadmin-shell .superadmin-content input,.superadmin-shell .superadmin-content select,.superadmin-shell .superadmin-content textarea{min-height:46px!important;font-size:16px!important}
 .superadmin-shell .superadmin-content section.superadmin-editor-panel{
  position:fixed!important;z-index:130!important;inset:8px 8px calc(8px + env(safe-area-inset-bottom))!important;
  width:auto!important;max-width:none!important;max-height:none!important;overflow-y:auto!important;padding:16px!important;border-radius:17px!important;
  background:linear-gradient(145deg,rgba(24,57,58,.98),rgba(11,31,38,.99))!important;
 }
 .superadmin-shell .superadmin-content:has(.superadmin-editor-panel){padding-bottom:12px!important}
 body>nav.superadmin-mobile-dock.superadmin-app-nav,body>nav.superadmin-app-nav{
  display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;align-items:stretch!important;
  position:fixed!important;z-index:2147482000!important;left:0!important;right:0!important;inset-inline:0!important;
  bottom:0!important;top:auto!important;transform:none!important;width:100vw!important;max-width:100vw!important;min-width:0!important;
  margin:0!important;box-sizing:border-box!important;gap:3px!important;min-height:calc(65px + env(safe-area-inset-bottom))!important;
  padding:7px 8px calc(7px + env(safe-area-inset-bottom))!important;border:1px solid rgba(226,255,246,.2)!important;border-bottom:0!important;
  border-radius:17px 17px 0 0!important;background:rgba(12,34,39,.88)!important;
  box-shadow:0 -8px 30px rgba(0,13,17,.24),inset 0 1px 0 rgba(255,255,255,.14)!important;
  backdrop-filter:blur(24px) saturate(1.3)!important;-webkit-backdrop-filter:blur(24px) saturate(1.3)!important;direction:rtl!important;
 }
 body>nav.superadmin-mobile-dock.superadmin-app-nav button,body>nav.superadmin-app-nav button{
  display:flex!important;min-width:0!important;min-height:47px!important;width:100%!important;max-width:none!important;flex:1 1 0!important;
  flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;padding:4px 2px!important;margin:0!important;
  border:1px solid transparent!important;border-radius:11px!important;background:transparent!important;color:rgba(231,248,240,.7)!important;
  font-size:9px!important;line-height:1.1!important;white-space:nowrap!important;
 }
 body>nav.superadmin-mobile-dock.superadmin-app-nav button.active,body>nav.superadmin-app-nav button.active{
  background:linear-gradient(120deg,#e3fbb0,#8ef0d6)!important;border-color:rgba(255,255,255,.35)!important;color:#174846!important;
 }
 body>nav.superadmin-mobile-dock.superadmin-app-nav button.app-nav-create,body>nav.superadmin-app-nav button.app-nav-create{
  width:45px!important;max-width:45px!important;min-height:45px!important;height:45px!important;justify-self:center!important;
  border-radius:14px!important;background:linear-gradient(120deg,#e3fbb0,#8ef0d6)!important;color:#174846!important;
 }
 body>aside.superadmin-sidebar.sa-mobile-drawer{
  position:fixed!important;z-index:2147482500!important;top:0!important;right:0!important;bottom:0!important;left:auto!important;
  width:min(86vw,330px)!important;min-width:0!important;height:100svh!important;min-height:100svh!important;
  padding:21px 15px!important;overflow-y:auto!important;background:linear-gradient(155deg,rgba(35,72,72,.98),rgba(11,30,37,.99))!important;
  border-inline-start:1px solid rgba(226,255,247,.18)!important;backdrop-filter:blur(25px)!important;transform:translateX(0)!important;
 }
 .superadmin-login-v2{display:block!important;min-height:100svh!important;padding:calc(22px + env(safe-area-inset-top)) 16px calc(24px + env(safe-area-inset-bottom))!important}
 .superadmin-login-v2 .login-v2-layout{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:0!important;width:100%!important;max-width:460px!important;min-height:0!important;margin:0 auto!important}
 .superadmin-login-v2 .login-v2-brand{align-self:center!important;margin:8px 0 24px!important}
 .superadmin-login-v2 .login-v2-copy{margin:0 0 20px!important}
 .superadmin-login-v2 .login-v2-copy h1{font-size:clamp(28px,7vw,36px)!important}
 .superadmin-login-v2 .login-v2-copy>p{font-size:12px!important;line-height:1.8!important}
 .superadmin-login-v2 .login-v2-points,.superadmin-login-v2 .login-v2-foot{display:none!important}
 .superadmin-login-v2 .login-v2-card{width:100%!important;padding:22px 18px!important;border-radius:18px!important}
 .superadmin-login-v2 .login-v2-card h2{font-size:23px!important}
 .superadmin-login-v2 .login-v2-input-wrap{height:52px!important}
 .superadmin-login-v2 .login-v2-input-wrap input{font-size:16px!important}
 .superadmin-login-v2 .login-v2-submit{height:52px!important}
}
@media(max-width:390px){
 .superadmin-shell .superadmin-content{padding-inline:10px!important}
 .superadmin-shell .superadmin-content .sa-stats-grid{gap:7px!important}
 .superadmin-shell .superadmin-content .sa-stat-card{padding:10px!important;min-height:112px!important}
 .superadmin-shell .superadmin-content .sa-stat-card strong{font-size:25px!important}
 body>nav.superadmin-mobile-dock.superadmin-app-nav,body>nav.superadmin-app-nav{padding-inline:5px!important;gap:1px!important}
}
@keyframes sp-aurora-a{0%{transform:translate3d(0,0,0) scale(.92)}100%{transform:translate3d(8vw,7vh,0) scale(1.12)}}
@keyframes sp-aurora-b{0%{transform:translate3d(0,0,0) scale(1)}100%{transform:translate3d(-7vw,-6vh,0) scale(1.14)}}
@media(prefers-reduced-motion:no-preference){
 .superadmin-content>.sa-overview-intro,.superadmin-content>.sa-stats-grid,.superadmin-content>.sa-overview-panels,.superadmin-content>section{
  animation:sp-rise .62s cubic-bezier(.16,1,.3,1) both!important;
 }
 .superadmin-content>.sa-stats-grid{animation-delay:70ms!important}
 .superadmin-content>.sa-overview-panels{animation-delay:140ms!important}
 .superadmin-content .sa-stat-card:nth-child(2){animation-delay:55ms!important}
 .superadmin-content .sa-stat-card:nth-child(3){animation-delay:110ms!important}
 .superadmin-content .sa-stat-card:nth-child(4){animation-delay:165ms!important}
 @keyframes sp-rise{from{opacity:0;transform:translateY(15px) scale(.99);filter:blur(3px)}to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}
}
@media(prefers-reduced-motion:reduce){
 .superadmin-shell:before,.superadmin-shell:after{animation:none!important}
 .superadmin-shell *,.superadmin-login-v2 *{animation:none!important;transition:none!important;scroll-behavior:auto!important}
}



/* ==========================================================
   SPATIAL / HAVEN-INSPIRED SUPER ADMIN — refinement pass
   Final override layer. Scoped to Super Admin only.
   Warm architectural atmosphere + translucent floating UI.
   ========================================================== */
.superadmin-shell{
 --haven-ink:#f7f5ef;
 --haven-muted:rgba(247,245,239,.72);
 --haven-line:rgba(255,248,231,.26);
 --haven-glass:rgba(210,197,174,.25);
 --haven-deep:rgba(37,48,47,.72);
 --haven-mint:#9cf0dc;
 --haven-aqua:#4bd7d0;
 --haven-lime:#dcf49b;
 --haven-sand:#d9c8ac;
 position:relative!important;isolation:isolate!important;overflow-x:clip!important;
 min-height:100svh!important;color:var(--haven-ink)!important;
 background:
  radial-gradient(ellipse at 16% 8%,rgba(234,217,185,.45),transparent 32%),
  radial-gradient(ellipse at 82% 19%,rgba(104,194,180,.32),transparent 35%),
  radial-gradient(ellipse at 68% 90%,rgba(222,237,184,.18),transparent 32%),
  linear-gradient(125deg,#1a2c30 0%,#344442 43%,#5b6255 100%)!important;
 font-family:Inter,Manrope,"Segoe UI",Tahoma,Arial,sans-serif!important;
}
.superadmin-shell:before{
 content:"";position:fixed;z-index:-1;inset:0;pointer-events:none;opacity:.7;
 background:
  linear-gradient(115deg,rgba(255,255,255,.10),transparent 25%,transparent 73%,rgba(255,255,255,.07)),
  radial-gradient(ellipse at 48% 48%,rgba(247,230,199,.13),transparent 54%);
}
.superadmin-shell:after{
 content:"";position:fixed;z-index:-1;pointer-events:none;
 width:min(62vw,820px);height:min(62vw,820px);right:8%;top:12%;
 border-radius:50%;filter:blur(70px);opacity:.22;
 background:radial-gradient(circle,rgba(174,241,219,.65),rgba(210,228,176,.22) 40%,transparent 70%);
 animation:haven-float 20s ease-in-out infinite alternate;
}
.superadmin-shell .superadmin-desktop-sidebar{
 position:sticky!important;top:12px!important;align-self:flex-start!important;
 width:248px!important;min-width:248px!important;flex:0 0 248px!important;
 height:calc(100dvh - 24px)!important;min-height:0!important;max-height:calc(100dvh - 24px)!important;
 margin:12px 0 12px 12px!important;padding:18px 14px!important;overflow-y:auto!important;
 border:1px solid rgba(255,248,231,.28)!important;border-radius:25px!important;
 background:linear-gradient(155deg,rgba(224,211,190,.27),rgba(35,48,48,.78) 54%,rgba(20,35,39,.86))!important;
 color:#f8f6ef!important;box-shadow:0 24px 65px rgba(8,19,20,.24),inset 0 1px 0 rgba(255,255,255,.3)!important;
 backdrop-filter:blur(28px) saturate(1.3)!important;-webkit-backdrop-filter:blur(28px) saturate(1.3)!important;
}
.superadmin-shell .superadmin-sidebar-brand{
 padding:5px 7px 18px!important;margin-bottom:3px!important;
 border-bottom:1px solid rgba(255,248,231,.19)!important;
}
.superadmin-shell .superadmin-sidebar-brand-icon{
 width:43px!important;height:43px!important;border-radius:15px!important;
 background:linear-gradient(145deg,#f4e7ca,#d7c29e 48%,#9debd8)!important;
 color:#314342!important;border:1px solid rgba(255,255,255,.55)!important;
 box-shadow:0 9px 25px rgba(216,202,171,.2)!important;
}
.superadmin-shell .superadmin-sidebar-brand-copy b{color:#fffdf6!important;font-size:12px!important;letter-spacing:.55px!important}
.superadmin-shell .superadmin-sidebar-brand-copy div{color:#d9c79f!important;font-size:9px!important;letter-spacing:1.55px!important}
.superadmin-shell .superadmin-sidebar>div:nth-child(2){color:rgba(245,237,218,.56)!important;font-size:10px!important;letter-spacing:1px!important;margin:20px 10px 9px!important}
.superadmin-shell .superadmin-sidebar nav{gap:5px!important}
.superadmin-shell .superadmin-sidebar nav button{
 min-height:44px!important;padding:10px 12px!important;border:1px solid transparent!important;border-radius:14px!important;
 background:transparent!important;color:rgba(249,247,239,.78)!important;font-size:12px!important;font-weight:650!important;
 transition:background .3s cubic-bezier(.16,1,.3,1),border-color .3s ease,color .3s ease,transform .35s cubic-bezier(.34,1.56,.64,1)!important;
}
.superadmin-shell .superadmin-sidebar nav button svg{color:#c3dfd1!important;opacity:.92!important}
.superadmin-shell .superadmin-sidebar nav button:hover{
 transform:translateX(-3px)!important;background:rgba(255,249,233,.105)!important;
 border-color:rgba(255,249,233,.18)!important;color:#fff!important;
}
.superadmin-shell .superadmin-sidebar nav button.is-active{
 color:#263f3d!important;background:linear-gradient(112deg,#f1e5ca 0%,#c9e8d5 52%,#8ce6d4 100%)!important;
 border-color:rgba(255,255,255,.56)!important;
 box-shadow:0 9px 26px rgba(155,224,201,.19),inset 0 1px 0 rgba(255,255,255,.7)!important;
}
.superadmin-shell .superadmin-sidebar nav button.is-active svg{color:#2b5b55!important}
.superadmin-shell .superadmin-sidebar nav button.is-active span{background:#315b53!important}
.superadmin-shell .superadmin-sidebar>div:nth-last-child(2){
 background:rgba(244,235,214,.11)!important;border:1px solid rgba(255,248,231,.19)!important;
 color:rgba(255,250,237,.82)!important;backdrop-filter:blur(14px)!important;
}
.superadmin-shell .superadmin-sidebar>div:nth-last-child(2) p{color:rgba(246,239,222,.65)!important}
.superadmin-shell .superadmin-sidebar>button:last-child{
 background:rgba(255,250,235,.06)!important;border:1px solid rgba(255,248,231,.17)!important;
 color:#f4efe3!important;border-radius:13px!important;
}
.superadmin-shell .superadmin-content{
 position:relative!important;z-index:1!important;flex:1 1 auto!important;min-width:0!important;
 width:auto!important;padding:25px clamp(18px,3vw,42px) 52px!important;
 color:var(--haven-ink)!important;background:transparent!important;overflow-x:clip!important;
}
.superadmin-shell .superadmin-content>header{
 position:relative!important;display:flex!important;align-items:center!important;justify-content:space-between!important;
 gap:16px!important;flex-wrap:wrap!important;min-height:78px!important;
 margin:0 0 20px!important;padding:13px 19px!important;
 border:1px solid rgba(255,248,231,.27)!important;border-radius:22px!important;
 background:linear-gradient(112deg,rgba(238,224,201,.24),rgba(239,241,220,.10) 48%,rgba(255,255,255,.06))!important;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.26),0 17px 44px rgba(13,23,24,.16)!important;
 backdrop-filter:blur(25px) saturate(1.35)!important;-webkit-backdrop-filter:blur(25px) saturate(1.35)!important;
}
.superadmin-shell .superadmin-content>header>div:first-child>div:first-child{
 color:#a7eee0!important;font-size:10px!important;font-weight:850!important;letter-spacing:1.7px!important;
}
.superadmin-shell .superadmin-content>header h1{
 margin:6px 0 3px!important;color:#fffdf6!important;font-size:25px!important;font-weight:820!important;letter-spacing:-.5px!important;
}
.superadmin-shell .superadmin-content>header>div:first-child>div:last-child{color:rgba(248,243,228,.68)!important;font-size:12px!important}
.superadmin-shell .superadmin-content>header>div:last-child{display:flex!important;align-items:center!important;gap:8px!important}
.superadmin-shell .superadmin-content>header>div:last-child>span{color:rgba(246,239,223,.7)!important;font-size:11px!important}
.superadmin-shell .superadmin-menu-trigger,.superadmin-shell .superadmin-refresh,.superadmin-shell .superadmin-collapse-trigger{
 width:41px!important;height:41px!important;min-height:41px!important;display:grid!important;place-items:center!important;padding:0!important;
 border-radius:14px!important;color:#d4f7e9!important;background:rgba(247,239,219,.12)!important;
 border:1px solid rgba(255,248,231,.25)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.18)!important;
 backdrop-filter:blur(15px)!important;
}
.superadmin-shell .superadmin-content .sa-overview-intro{
 position:relative!important;isolation:isolate!important;overflow:hidden!important;
 display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;
 min-height:190px!important;margin:0 0 15px!important;padding:28px 30px!important;
 border:1px solid rgba(255,248,231,.3)!important;border-radius:25px!important;
 background:
  radial-gradient(ellipse at 82% 20%,rgba(220,244,194,.34),transparent 35%),
  radial-gradient(ellipse at 68% 88%,rgba(83,214,202,.22),transparent 36%),
  linear-gradient(112deg,rgba(230,214,188,.36),rgba(204,222,201,.18) 46%,rgba(42,68,65,.34))!important;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 22px 58px rgba(10,22,22,.2)!important;
 backdrop-filter:blur(28px) saturate(1.35)!important;-webkit-backdrop-filter:blur(28px) saturate(1.35)!important;
}
.superadmin-shell .superadmin-content .sa-overview-intro:before{
 content:"";position:absolute;z-index:-1;inset:0;opacity:.6;pointer-events:none;
 background:
  linear-gradient(110deg,transparent 0 45%,rgba(255,255,255,.12) 58%,transparent 78%),
  radial-gradient(ellipse at 94% 50%,rgba(239,226,196,.24),transparent 42%);
}
.superadmin-shell .superadmin-content .sa-overview-intro:after{
 content:"";position:absolute;inset-inline-start:0;inset-block:23px;width:4px;border-radius:5px;
 background:linear-gradient(180deg,#f3e4bf,#a2f0dc 55%,#50d4cc);box-shadow:0 0 24px rgba(136,236,212,.48);
}
.superadmin-shell .superadmin-content .sa-overview-intro>span,
.superadmin-shell .superadmin-content .sa-panel-heading>div>span{
 color:#aaf1e1!important;font-size:10px!important;font-weight:850!important;letter-spacing:1.3px!important;
}
.superadmin-shell .superadmin-content .sa-overview-intro h2{
 margin:8px 0 6px!important;color:#fffdf6!important;font-size:27px!important;font-weight:850!important;letter-spacing:-.55px!important;
}
.superadmin-shell .superadmin-content .sa-overview-intro p{margin:0!important;color:rgba(250,245,231,.78)!important;font-size:12px!important;line-height:1.9!important}
.superadmin-shell .superadmin-content .sa-stats-grid{
 display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:13px!important;margin:0 0 15px!important;
}
.superadmin-shell .superadmin-content .sa-stat-card{
 position:relative!important;isolation:isolate!important;overflow:hidden!important;min-width:0!important;min-height:150px!important;
 padding:18px 18px!important;border:1px solid rgba(255,249,235,.29)!important;border-radius:21px!important;
 background:linear-gradient(145deg,rgba(243,232,211,.27),rgba(238,242,221,.13) 48%,rgba(29,54,54,.27))!important;
 color:#fffdf5!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 17px 43px rgba(10,22,23,.17)!important;
 backdrop-filter:blur(25px) saturate(1.35)!important;-webkit-backdrop-filter:blur(25px) saturate(1.35)!important;
 transition:transform .42s cubic-bezier(.16,1,.3,1),border-color .3s ease,background .3s ease!important;
}
.superadmin-shell .superadmin-content .sa-stat-card:before{
 content:"";position:absolute;z-index:-1;inset:-40% -15% auto 25%;height:115px;border-radius:50%;
 background:radial-gradient(ellipse,rgba(255,255,255,.2),transparent 70%);pointer-events:none;
}
.superadmin-shell .superadmin-content .sa-stat-card:after{
 content:"";position:absolute;inset-inline-start:0;inset-block:19px;width:3px;border-radius:4px;
 background:linear-gradient(180deg,#f1e3bf,#8fe8dc)!important;opacity:.95!important;
}
.superadmin-shell .superadmin-content .sa-stat-card.active:after{background:linear-gradient(180deg,#d9f5b0,#78e6c4)!important}
.superadmin-shell .superadmin-content .sa-stat-card.expired:after{background:linear-gradient(180deg,#ffd5b4,#ef9d91)!important}
.superadmin-shell .superadmin-content .sa-stat-card.accounts:after{background:linear-gradient(180deg,#f3e5c1,#c7e8a7)!important}
.superadmin-shell .superadmin-content .sa-stat-card:hover{
 transform:translateY(-6px) scale(1.012)!important;border-color:rgba(197,255,231,.52)!important;
 background:linear-gradient(145deg,rgba(249,239,216,.34),rgba(229,248,224,.17) 48%,rgba(31,68,65,.34))!important;
}
.superadmin-shell .superadmin-content .sa-stat-top{
 display:flex!important;align-items:center!important;justify-content:space-between!important;gap:9px!important;
 color:rgba(250,246,232,.84)!important;font-size:11px!important;font-weight:750!important;
}
.superadmin-shell .superadmin-content .sa-stat-top i{
 display:grid!important;place-items:center!important;width:41px!important;height:41px!important;border-radius:15px!important;
 color:#244c48!important;background:linear-gradient(145deg,#f3e8ca,#c7efda 55%,#7ee4d4)!important;
 box-shadow:0 8px 22px rgba(11,27,25,.15),inset 0 1px 0 rgba(255,255,255,.75)!important;
}
.superadmin-shell .superadmin-content .sa-stat-card.active .sa-stat-top i{background:linear-gradient(145deg,#e5f5c9,#a8efcf)!important}
.superadmin-shell .superadmin-content .sa-stat-card.expired .sa-stat-top i{background:linear-gradient(145deg,#ffe4c8,#f3b3a2)!important}
.superadmin-shell .superadmin-content .sa-stat-card.accounts .sa-stat-top i{background:linear-gradient(145deg,#f4e9c9,#c8e8b7)!important}
.superadmin-shell .superadmin-content .sa-stat-card strong{
 display:block!important;margin:14px 0 4px!important;color:#fffdf6!important;font-size:36px!important;
 line-height:1!important;font-weight:850!important;letter-spacing:-1.2px!important;
 text-shadow:0 3px 18px rgba(14,28,27,.16)!important;
}
.superadmin-shell .superadmin-content .sa-stat-card small{color:rgba(247,243,229,.68)!important;font-size:10px!important}
.superadmin-shell .superadmin-content .sa-overview-panels{
 display:grid!important;grid-template-columns:minmax(0,1.18fr) minmax(290px,.82fr)!important;gap:13px!important;align-items:stretch!important;
}
.superadmin-shell .superadmin-content .sa-latest-panel,
.superadmin-shell .superadmin-content .sa-subscription-panel{
 min-width:0!important;padding:21px!important;border:1px solid rgba(255,248,231,.28)!important;border-radius:23px!important;
 background:linear-gradient(145deg,rgba(239,229,208,.24),rgba(229,241,221,.12) 52%,rgba(31,57,56,.3))!important;
 color:#fffdf5!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 19px 48px rgba(10,22,23,.18)!important;
 backdrop-filter:blur(27px) saturate(1.3)!important;-webkit-backdrop-filter:blur(27px) saturate(1.3)!important;
}
.superadmin-shell .superadmin-content .sa-panel-heading{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;margin-bottom:14px!important}
.superadmin-shell .superadmin-content .sa-panel-heading h2,
.superadmin-shell .superadmin-content .sa-subscription-panel h2{margin:5px 0 0!important;color:#fffdf5!important;font-size:18px!important;font-weight:850!important}
.superadmin-shell .superadmin-content .sa-text-action{
 min-height:37px!important;padding:8px 12px!important;border-radius:13px!important;color:#c7f6e8!important;
 background:rgba(197,248,229,.11)!important;border:1px solid rgba(219,255,240,.22)!important;font-size:11px!important;
}
.superadmin-shell .superadmin-content .sa-latest-row{
 display:flex!important;align-items:center!important;gap:11px!important;min-height:64px!important;padding:10px 2px!important;
 border-bottom:1px solid rgba(255,248,231,.15)!important;
}
.superadmin-shell .superadmin-content .sa-latest-row:last-child{border-bottom:0!important}
.superadmin-shell .superadmin-content .sa-store-avatar{
 display:grid!important;place-items:center!important;width:41px!important;height:41px!important;flex:0 0 41px!important;
 border-radius:15px!important;color:#254c48!important;background:linear-gradient(145deg,#f3e7c9,#c2eed9 55%,#7de1d1)!important;
 box-shadow:0 7px 20px rgba(10,26,25,.15)!important;
}
.superadmin-shell .superadmin-content .sa-store-info{display:grid!important;gap:4px!important;min-width:0!important}
.superadmin-shell .superadmin-content .sa-store-info b{color:#fffdf5!important;font-size:12px!important;font-weight:800!important}
.superadmin-shell .superadmin-content .sa-store-info small{color:rgba(246,242,228,.62)!important;font-size:10px!important}
.superadmin-shell .superadmin-content .sa-store-status{
 margin-inline-start:auto!important;padding:5px 10px!important;border-radius:999px!important;font-size:10px!important;font-weight:800!important;white-space:nowrap!important;
}
.superadmin-shell .superadmin-content .sa-store-status.is-active{background:rgba(133,232,190,.17)!important;color:#baf5d9!important;border:1px solid rgba(173,248,210,.28)!important}
.superadmin-shell .superadmin-content .sa-store-status.is-paused{background:rgba(245,155,137,.15)!important;color:#ffd0c2!important;border:1px solid rgba(255,190,171,.25)!important}
.superadmin-shell .superadmin-content .sa-subscription-panel{
 position:relative!important;overflow:hidden!important;display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;
 background:
  radial-gradient(ellipse at 90% 5%,rgba(221,244,184,.3),transparent 42%),
  linear-gradient(135deg,rgba(222,214,187,.3),rgba(107,190,173,.18) 56%,rgba(29,63,61,.28))!important;
}
.superadmin-shell .superadmin-content .sa-subscription-icon{
 display:grid!important;place-items:center!important;width:47px!important;height:47px!important;margin-bottom:14px!important;
 border-radius:16px!important;color:#2a514b!important;background:linear-gradient(145deg,#f3e7c9,#bdeed9 60%,#79dfd1)!important;
 box-shadow:0 9px 24px rgba(9,28,27,.17)!important;
}
.superadmin-shell .superadmin-content .sa-subscription-kicker{color:#b8f1df!important;font-size:10px!important;font-weight:850!important;letter-spacing:1px!important}
.superadmin-shell .superadmin-content .sa-subscription-panel p{max-width:440px!important;color:rgba(247,243,230,.76)!important;font-size:12px!important;line-height:1.95!important}
.superadmin-shell .superadmin-content .sa-subscription-panel button{
 min-height:42px!important;margin-top:8px!important;padding:9px 15px!important;border-radius:14px!important;
 color:#264d48!important;background:linear-gradient(115deg,#f2e5c7,#c6ecd7 58%,#82e2d4)!important;
 border:1px solid rgba(255,255,255,.52)!important;box-shadow:0 9px 23px rgba(12,30,28,.15)!important;
}
.superadmin-shell .superadmin-content>section:not(.sa-latest-panel):not(.sa-subscription-panel),
.superadmin-shell .superadmin-content .plans-workspace,
.superadmin-shell .superadmin-content .superadmin-editor-panel{
 color:#fffdf5!important;border:1px solid rgba(255,248,231,.27)!important;border-radius:22px!important;
 background:linear-gradient(145deg,rgba(237,227,207,.23),rgba(226,240,220,.11) 55%,rgba(28,54,54,.28))!important;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.23),0 18px 45px rgba(10,22,23,.17)!important;
 backdrop-filter:blur(25px) saturate(1.3)!important;-webkit-backdrop-filter:blur(25px) saturate(1.3)!important;
}
.superadmin-shell .superadmin-content h1,.superadmin-shell .superadmin-content h2,
.superadmin-shell .superadmin-content h3,.superadmin-shell .superadmin-content h4{color:#fffdf5!important}
.superadmin-shell .superadmin-content p,.superadmin-shell .superadmin-content small,
.superadmin-shell .superadmin-content label{color:rgba(248,244,231,.75)!important}
.superadmin-shell .superadmin-content input,.superadmin-shell .superadmin-content select,
.superadmin-shell .superadmin-content textarea{
 min-height:44px!important;max-width:100%!important;box-sizing:border-box!important;
 border:1px solid rgba(255,248,231,.24)!important;border-radius:13px!important;
 background:rgba(27,48,48,.44)!important;color:#fffdf5!important;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.08)!important;font-family:inherit!important;font-size:13px!important;outline:none!important;
 transition:border-color .25s ease,box-shadow .25s ease,background .25s ease!important;
}
.superadmin-shell .superadmin-content textarea{min-height:108px!important}
.superadmin-shell .superadmin-content input::placeholder,.superadmin-shell .superadmin-content textarea::placeholder{color:rgba(246,241,225,.48)!important;opacity:1!important}
.superadmin-shell .superadmin-content input:focus,.superadmin-shell .superadmin-content select:focus,
.superadmin-shell .superadmin-content textarea:focus{
 border-color:rgba(160,245,220,.72)!important;box-shadow:0 0 0 3px rgba(117,224,196,.15)!important;background:rgba(25,53,51,.62)!important;
}
.superadmin-shell .superadmin-content select option{background:#344b46!important;color:#fffdf5!important}
.superadmin-shell .superadmin-content table{
 width:100%!important;border-collapse:separate!important;border-spacing:0!important;overflow:hidden!important;
 border:1px solid rgba(255,248,231,.2)!important;border-radius:16px!important;background:rgba(31,52,50,.2)!important;
}
.superadmin-shell .superadmin-content table th{
 background:rgba(239,229,205,.14)!important;color:#e4f5e9!important;border-color:rgba(255,248,231,.14)!important;font-size:11px!important;
}
.superadmin-shell .superadmin-content table td{
 background:rgba(255,255,255,.035)!important;color:rgba(255,252,242,.84)!important;border-color:rgba(255,248,231,.1)!important;font-size:12px!important;
}
.superadmin-shell .superadmin-content table tbody tr:hover td{background:rgba(175,239,213,.09)!important}
.superadmin-shell .superadmin-content button{border-radius:13px!important;transition:transform .3s cubic-bezier(.34,1.56,.64,1),background .25s ease,border-color .25s ease,box-shadow .25s ease!important}
.superadmin-shell .superadmin-content button:hover{transform:translateY(-2px)!important}
.superadmin-shell .superadmin-content button:active{transform:translateY(0) scale(.985)!important}
.superadmin-shell .superadmin-content button[style*="#124B32"],
.superadmin-shell .superadmin-content button[style*="rgb(18, 75, 50)"]{
 color:#294d48!important;background:linear-gradient(115deg,#f2e5c7,#c6ecd7 58%,#82e2d4)!important;
 border:1px solid rgba(255,255,255,.5)!important;box-shadow:0 9px 24px rgba(12,30,28,.15)!important;
}
.superadmin-shell .superadmin-content a{color:#b7f0df!important}
.superadmin-shell .superadmin-content .plan-card{
 background:linear-gradient(145deg,rgba(239,229,207,.24),rgba(224,240,218,.1))!important;
 border:1px solid rgba(255,248,231,.22)!important;border-radius:19px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.18)!important;
 backdrop-filter:blur(20px)!important;transition:transform .34s cubic-bezier(.16,1,.3,1),border-color .3s ease!important;
}
.superadmin-shell .superadmin-content .plan-card:hover{transform:translateY(-5px)!important;border-color:rgba(185,250,220,.45)!important}
.superadmin-shell .superadmin-content .plan-card h3,.superadmin-shell .superadmin-content .plan-card-price,
.superadmin-shell .superadmin-content .plans-heading h2,.superadmin-shell .superadmin-content .plans-editor-title b{color:#fffdf5!important}
.superadmin-shell .superadmin-content .plans-kicker{color:#b0f0df!important}
.superadmin-shell .superadmin-content .plans-add{color:#294d48!important;background:linear-gradient(115deg,#f2e5c7,#c6ecd7)!important}
.superadmin-shell .superadmin-content .superadmin-editor-panel label{color:rgba(248,244,231,.8)!important}
.superadmin-shell .superadmin-content .superadmin-editor-panel p{color:rgba(248,244,231,.68)!important}
.superadmin-shell .superadmin-content .superadmin-editor-panel>div:last-child{background:rgba(37,59,56,.96)!important}
.superadmin-shell .superadmin-drawer-overlay,.superadmin-shell .sa-drawer-overlay{background:rgba(12,23,23,.62)!important;backdrop-filter:blur(8px)!important}
body>aside.superadmin-sidebar.sa-mobile-drawer{
 background:linear-gradient(155deg,rgba(82,98,83,.98),rgba(26,46,47,.99))!important;
 border-inline-start:1px solid rgba(255,248,231,.24)!important;box-shadow:0 22px 65px rgba(0,0,0,.36)!important;
 backdrop-filter:blur(28px)!important;
}
body>aside.superadmin-sidebar.sa-mobile-drawer nav button.is-active{background:linear-gradient(112deg,#f1e5ca,#c9e8d5 52%,#8ce6d4)!important;color:#263f3d!important}
.superadmin-shell .superadmin-sidebar-close{color:#f7f1e2!important;background:rgba(255,255,255,.09)!important;border:1px solid rgba(255,248,231,.2)!important}

/* Login: same warm spatial glass, without sacrificing form contrast. */
.superadmin-login-v2{
 min-height:100svh!important;padding:clamp(22px,4vw,58px)!important;color:#fffdf5!important;
 background:
  radial-gradient(ellipse at 12% 16%,rgba(232,215,185,.38),transparent 36%),
  radial-gradient(ellipse at 84% 82%,rgba(108,212,190,.27),transparent 34%),
  linear-gradient(125deg,#1b2c30,#405149 57%,#6b705c)!important;
}
.superadmin-login-v2:before,.superadmin-login-v2 .login-v2-glow{display:none!important}
.superadmin-login-v2 .login-v2-layout{width:min(1120px,100%)!important;min-height:620px!important}
.superadmin-login-v2 .login-v2-brand b,.superadmin-login-v2 .login-v2-copy h1,
.superadmin-login-v2 .login-v2-card h2{color:#fffdf5!important}
.superadmin-login-v2 .login-v2-brand span,.superadmin-login-v2 .login-v2-overline{color:#b8f1df!important}
.superadmin-login-v2 .login-v2-copy h1 em{color:#baf0d8!important}
.superadmin-login-v2 .login-v2-copy>p,.superadmin-login-v2 .login-v2-subtitle,
.superadmin-login-v2 .login-v2-secure{color:rgba(248,244,231,.73)!important}
.superadmin-login-v2 .login-v2-kicker{background:rgba(244,235,214,.12)!important;border:1px solid rgba(255,248,231,.23)!important;color:#c7f3e4!important;backdrop-filter:blur(15px)!important}
.superadmin-login-v2 .login-v2-card{
 background:linear-gradient(145deg,rgba(239,229,208,.28),rgba(230,243,222,.13))!important;
 color:#fffdf5!important;border:1px solid rgba(255,248,231,.31)!important;border-radius:24px!important;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 25px 70px rgba(8,18,19,.28)!important;
 backdrop-filter:blur(30px) saturate(1.3)!important;-webkit-backdrop-filter:blur(30px) saturate(1.3)!important;
}
.superadmin-login-v2 .login-v2-label{color:#f4f0e3!important}
.superadmin-login-v2 .login-v2-input-wrap{background:rgba(27,48,48,.45)!important;border:1px solid rgba(255,248,231,.23)!important;color:#c1f1e1!important}
.superadmin-login-v2 .login-v2-input-wrap input{background:transparent!important;color:#fffdf5!important}
.superadmin-login-v2 .login-v2-input-wrap input::placeholder{color:rgba(246,241,225,.47)!important}
.superadmin-login-v2 .login-v2-input-wrap button{color:#c1f1e1!important}
.superadmin-login-v2 .login-v2-submit{min-height:51px!important;background:linear-gradient(115deg,#f2e5c7,#c6ecd7 58%,#82e2d4)!important;color:#294d48!important;border:1px solid rgba(255,255,255,.5)!important;box-shadow:0 10px 26px rgba(12,30,28,.17)!important}
.superadmin-login-v2 .login-v2-error{background:rgba(255,126,111,.15)!important;color:#ffd4ca!important;border:1px solid rgba(255,190,175,.25)!important}
.superadmin-login-v2 .login-v2-foot{color:rgba(244,238,220,.55)!important}

/* Desktop/tablet/mobile composition */
@media(max-width:1050px){
 .superadmin-shell .superadmin-desktop-sidebar{width:224px!important;min-width:224px!important;flex-basis:224px!important}
 .superadmin-shell .superadmin-content{padding:19px 16px 40px!important}
 .superadmin-shell .superadmin-content .sa-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .superadmin-shell .superadmin-content .sa-overview-panels{grid-template-columns:minmax(0,1fr)!important}
}
@media(max-width:760px){
 .superadmin-shell{display:block!important;min-height:100svh!important;padding:env(safe-area-inset-top) 0 calc(72px + env(safe-area-inset-bottom))!important}
 .superadmin-shell>.superadmin-desktop-sidebar{display:none!important}
 .superadmin-shell .superadmin-content{display:block!important;width:100%!important;max-width:100%!important;min-height:calc(100svh - 80px)!important;margin:0!important;padding:12px 11px 28px!important;overflow-x:hidden!important}
 .superadmin-shell .superadmin-content>header{min-height:0!important;gap:9px!important;margin:0 0 12px!important;padding:11px 12px!important;border-radius:17px!important}
 .superadmin-shell .superadmin-content>header h1{font-size:19px!important}
 .superadmin-shell .superadmin-content>header>div:first-child>div:first-child{font-size:8px!important}
 .superadmin-shell .superadmin-content>header>div:last-child{gap:6px!important}
 .superadmin-shell .superadmin-content>header>div:last-child>span{display:none!important}
 .superadmin-shell .superadmin-menu-trigger,.superadmin-shell .superadmin-refresh,.superadmin-shell .superadmin-collapse-trigger{width:37px!important;height:37px!important;min-height:37px!important}
 .superadmin-shell .superadmin-content .sa-overview-intro{min-height:145px!important;padding:20px 20px!important;margin-bottom:10px!important;border-radius:19px!important}
 .superadmin-shell .superadmin-content .sa-overview-intro h2{font-size:21px!important}
 .superadmin-shell .superadmin-content .sa-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;margin-bottom:10px!important}
 .superadmin-shell .superadmin-content .sa-stat-card{min-height:119px!important;padding:12px!important;border-radius:16px!important}
 .superadmin-shell .superadmin-content .sa-stat-top{font-size:10px!important;gap:6px!important}
 .superadmin-shell .superadmin-content .sa-stat-top i{width:34px!important;height:34px!important}
 .superadmin-shell .superadmin-content .sa-stat-card strong{font-size:28px!important;margin-top:10px!important}
 .superadmin-shell .superadmin-content .sa-stat-card small{font-size:9px!important}
 .superadmin-shell .superadmin-content .sa-overview-panels{grid-template-columns:minmax(0,1fr)!important;gap:10px!important}
 .superadmin-shell .superadmin-content .sa-latest-panel,.superadmin-shell .superadmin-content .sa-subscription-panel{padding:15px!important;border-radius:18px!important}
 .superadmin-shell .superadmin-content>section:not(.sa-latest-panel):not(.sa-subscription-panel){width:100%!important;max-width:100%!important;min-width:0!important;padding:13px!important;border-radius:17px!important}
 .superadmin-shell .superadmin-content table{display:block!important;width:100%!important;max-width:100%!important;overflow-x:auto!important;white-space:nowrap!important;-webkit-overflow-scrolling:touch!important}
 .superadmin-shell .superadmin-content input,.superadmin-shell .superadmin-content select,.superadmin-shell .superadmin-content textarea{min-height:46px!important;font-size:16px!important}
 .superadmin-shell .superadmin-content section.superadmin-editor-panel{
  position:fixed!important;z-index:130!important;inset:8px 8px calc(8px + env(safe-area-inset-bottom))!important;
  width:auto!important;max-width:none!important;max-height:none!important;overflow-y:auto!important;padding:15px!important;border-radius:18px!important;
  background:linear-gradient(145deg,rgba(73,89,77,.98),rgba(26,46,47,.99))!important;
 }
 .superadmin-shell .superadmin-content:has(.superadmin-editor-panel){padding-bottom:12px!important}
 body>nav.superadmin-mobile-dock.superadmin-app-nav,body>nav.superadmin-app-nav{
  display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;align-items:stretch!important;
  position:fixed!important;z-index:2147482000!important;left:0!important;right:0!important;inset-inline:0!important;
  bottom:0!important;top:auto!important;transform:none!important;width:100vw!important;max-width:100vw!important;min-width:0!important;
  margin:0!important;box-sizing:border-box!important;gap:3px!important;min-height:calc(65px + env(safe-area-inset-bottom))!important;
  padding:7px 8px calc(7px + env(safe-area-inset-bottom))!important;border:1px solid rgba(255,248,231,.24)!important;border-bottom:0!important;
  border-radius:18px 18px 0 0!important;background:rgba(39,58,55,.88)!important;
  box-shadow:0 -8px 30px rgba(8,18,19,.25),inset 0 1px 0 rgba(255,255,255,.18)!important;
  backdrop-filter:blur(27px) saturate(1.35)!important;-webkit-backdrop-filter:blur(27px) saturate(1.35)!important;direction:rtl!important;
 }
 body>nav.superadmin-mobile-dock.superadmin-app-nav button,body>nav.superadmin-app-nav button{
  display:flex!important;min-width:0!important;min-height:47px!important;width:100%!important;max-width:none!important;flex:1 1 0!important;
  flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;padding:4px 2px!important;margin:0!important;
  border:1px solid transparent!important;border-radius:12px!important;background:transparent!important;color:rgba(249,246,235,.76)!important;
  font-size:9px!important;line-height:1.1!important;white-space:nowrap!important;
 }
 body>nav.superadmin-mobile-dock.superadmin-app-nav button.active,body>nav.superadmin-app-nav button.active{
  background:linear-gradient(115deg,#f2e5c7,#c6ecd7 58%,#82e2d4)!important;border-color:rgba(255,255,255,.42)!important;color:#294d48!important;
 }
 body>nav.superadmin-mobile-dock.superadmin-app-nav button.app-nav-create,body>nav.superadmin-app-nav button.app-nav-create{
  width:45px!important;max-width:45px!important;min-height:45px!important;height:45px!important;justify-self:center!important;
  border-radius:15px!important;background:linear-gradient(115deg,#f2e5c7,#c6ecd7)!important;color:#294d48!important;
 }
 body>aside.superadmin-sidebar.sa-mobile-drawer{
  position:fixed!important;z-index:2147482500!important;top:0!important;right:0!important;bottom:0!important;left:auto!important;
  width:min(86vw,330px)!important;min-width:0!important;height:100svh!important;min-height:100svh!important;
  padding:21px 15px!important;overflow-y:auto!important;transform:translateX(0)!important;
 }
 .superadmin-login-v2{display:block!important;min-height:100svh!important;padding:calc(22px + env(safe-area-inset-top)) 16px calc(24px + env(safe-area-inset-bottom))!important}
 .superadmin-login-v2 .login-v2-layout{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:0!important;width:100%!important;max-width:460px!important;min-height:0!important;margin:0 auto!important}
 .superadmin-login-v2 .login-v2-brand{align-self:center!important;margin:8px 0 24px!important}
 .superadmin-login-v2 .login-v2-copy{margin:0 0 20px!important}
 .superadmin-login-v2 .login-v2-copy h1{font-size:clamp(28px,7vw,36px)!important}
 .superadmin-login-v2 .login-v2-copy>p{font-size:12px!important;line-height:1.8!important}
 .superadmin-login-v2 .login-v2-points,.superadmin-login-v2 .login-v2-foot{display:none!important}
 .superadmin-login-v2 .login-v2-card{width:100%!important;padding:22px 18px!important;border-radius:20px!important}
 .superadmin-login-v2 .login-v2-card h2{font-size:23px!important}
 .superadmin-login-v2 .login-v2-input-wrap{height:52px!important}
 .superadmin-login-v2 .login-v2-input-wrap input{font-size:16px!important}
 .superadmin-login-v2 .login-v2-submit{height:52px!important}
}
@media(max-width:390px){
 .superadmin-shell .superadmin-content{padding-inline:9px!important}
 .superadmin-shell .superadmin-content .sa-stats-grid{gap:7px!important}
 .superadmin-shell .superadmin-content .sa-stat-card{padding:10px!important;min-height:112px!important}
 .superadmin-shell .superadmin-content .sa-stat-card strong{font-size:25px!important}
 body>nav.superadmin-mobile-dock.superadmin-app-nav,body>nav.superadmin-app-nav{padding-inline:5px!important;gap:1px!important}
}
@keyframes haven-float{0%{transform:translate3d(0,0,0) scale(.94)}100%{transform:translate3d(-5vw,6vh,0) scale(1.1)}}
@media(prefers-reduced-motion:no-preference){
 .superadmin-content>.sa-overview-intro,.superadmin-content>.sa-stats-grid,.superadmin-content>.sa-overview-panels,.superadmin-content>section{
  animation:haven-enter .7s cubic-bezier(.16,1,.3,1) both!important;
 }
 .superadmin-content>.sa-stats-grid{animation-delay:90ms!important}
 .superadmin-content>.sa-overview-panels{animation-delay:170ms!important}
 .superadmin-content .sa-stat-card:nth-child(2){animation-delay:65ms!important}
 .superadmin-content .sa-stat-card:nth-child(3){animation-delay:130ms!important}
 .superadmin-content .sa-stat-card:nth-child(4){animation-delay:195ms!important}
 @keyframes haven-enter{from{opacity:0;transform:translateY(17px) scale(.99);filter:blur(3px)}to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}
}
@media(prefers-reduced-motion:reduce){
 .superadmin-shell:after{animation:none!important}
 .superadmin-shell *,.superadmin-login-v2 *{animation:none!important;transition:none!important;scroll-behavior:auto!important}
}
/* FINAL FIX: mobile drawer must sit above its scrim and receive pointer events.
   The drawer is portaled to document.body, so shell-scoped selectors do not reach it. */
@media(max-width:760px){
 .sa-mobile-drawer.superadmin-sidebar{
  display:flex!important;position:fixed!important;inset:0 0 0 auto!important;
  width:min(86vw,340px)!important;min-width:0!important;max-width:calc(100vw - 28px)!important;
  height:100dvh!important;min-height:100dvh!important;max-height:100dvh!important;
  box-sizing:border-box!important;overflow-y:auto!important;overscroll-behavior:contain!important;
  z-index:10030!important;pointer-events:auto!important;visibility:visible!important;
  transform:translate3d(0,0,0)!important;isolation:isolate!important;
  padding:calc(16px + env(safe-area-inset-top)) 14px calc(18px + env(safe-area-inset-bottom))!important;
  background:linear-gradient(165deg,#102b3c 0%,#0a1b2b 58%,#071522 100%)!important;
  border-left:1px solid rgba(123,220,210,.25)!important;
  box-shadow:-22px 0 60px rgba(0,0,0,.38)!important;
 }
 .sa-drawer-overlay{
  display:block!important;position:fixed!important;inset:0!important;
  z-index:10020!important;pointer-events:auto!important;touch-action:manipulation!important;
  background:rgba(2,10,17,.72)!important;backdrop-filter:blur(3px)!important;
 }
 .sa-mobile-drawer .superadmin-sidebar-close{display:grid!important;position:relative!important;z-index:2!important}
 .sa-mobile-drawer nav{display:grid!important;gap:7px!important;overflow:visible!important}
 .sa-mobile-drawer nav button{width:100%!important;min-height:48px!important;display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:12px!important;pointer-events:auto!important;touch-action:manipulation!important}
 .superadmin-shell .superadmin-desktop-sidebar{display:none!important}
 .superadmin-shell.menu-open .superadmin-menu-trigger{position:relative!important;z-index:10031!important}
 .superadmin-shell .superadmin-content{width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;overflow-x:clip!important;padding:calc(12px + env(safe-area-inset-top)) 12px calc(82px + env(safe-area-inset-bottom))!important}
 .superadmin-shell .superadmin-content>header{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;gap:10px!important;align-items:center!important;min-height:0!important;padding:14px!important;margin:0 0 16px!important;border-radius:17px!important}
 .superadmin-shell .superadmin-content>header h1{font-size:clamp(18px,5vw,22px)!important;line-height:1.35!important;margin:5px 0 2px!important}
 .superadmin-shell .superadmin-content>header>div:first-child{min-width:0!important}
 .superadmin-shell .superadmin-content>header>div:first-child>div:last-child{font-size:11px!important;line-height:1.6!important}
 .superadmin-shell .superadmin-content>header>div:last-child{display:flex!important;gap:6px!important;align-items:center!important}
 .superadmin-shell .superadmin-content>header>div:last-child>span{display:none!important}
 .superadmin-shell .superadmin-content .sa-overview-intro{padding:17px!important;border-radius:16px!important;margin-bottom:14px!important}
 .superadmin-shell .superadmin-content .sa-overview-intro h2{font-size:20px!important;margin:6px 0!important}
 .superadmin-shell .superadmin-content .sa-overview-intro p{font-size:12px!important;line-height:1.7!important}
 .superadmin-shell .superadmin-content .sa-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:9px!important;margin:12px 0 16px!important}
 .superadmin-shell .superadmin-content .sa-stat-card{min-width:0!important;min-height:116px!important;padding:13px!important;border-radius:15px!important}
 .superadmin-shell .superadmin-content .sa-stat-card strong{font-size:clamp(23px,7vw,29px)!important}
 .superadmin-shell .superadmin-content .sa-stat-top{gap:7px!important;font-size:10px!important}
 .superadmin-shell .superadmin-content .sa-stat-top i{width:34px!important;height:34px!important;flex:0 0 34px!important}
 .superadmin-shell .superadmin-content .sa-overview-panels{grid-template-columns:minmax(0,1fr)!important;gap:12px!important}
 .superadmin-shell .superadmin-content section,.superadmin-shell .superadmin-content article{min-width:0!important;max-width:100%!important;box-sizing:border-box!important}
 .superadmin-shell .superadmin-content input,.superadmin-shell .superadmin-content select,.superadmin-shell .superadmin-content textarea{width:100%;max-width:100%;min-width:0!important;min-height:46px!important;font-size:16px!important;box-sizing:border-box!important}
 .superadmin-shell .superadmin-content table{display:block!important;width:100%!important;max-width:100%!important;overflow-x:auto!important;white-space:nowrap!important;-webkit-overflow-scrolling:touch!important}
 body>nav.superadmin-mobile-dock.superadmin-app-nav{z-index:10000!important;min-height:64px!important;padding:6px 7px calc(6px + env(safe-area-inset-bottom))!important;border-radius:16px 16px 0 0!important}
 body>nav.superadmin-mobile-dock.superadmin-app-nav button{min-width:0!important;min-height:48px!important;font-size:10px!important;touch-action:manipulation!important}
}
@media(max-width:390px){
 .superadmin-shell .superadmin-content{padding-inline:9px!important}
 .superadmin-shell .superadmin-content>header{padding:11px!important}
 .superadmin-shell .superadmin-content>header h1{font-size:18px!important}
 .superadmin-shell .superadmin-content .sa-stats-grid{gap:7px!important}
 .superadmin-shell .superadmin-content .sa-stat-card{padding:10px!important;min-height:108px!important}
 .superadmin-shell .superadmin-content .sa-stat-card strong{font-size:24px!important}
}


`}</style>
 </main>
 {mobileMenuOpen&&typeof document!=="undefined"&&createPortal(<><button className="sa-drawer-overlay" aria-label="إغلاق القائمة" onClick={()=>MM(false)}/>{renderSidebar("sa-mobile-drawer")}</>,document.body)}
 </>;
}
