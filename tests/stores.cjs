const {test}=require("node:test"),assert=require("node:assert/strict"),{MongoMemoryReplSet}=require("mongodb-memory-server-core"),{MongoClient}=require("mongodb"),{spawn}=require("node:child_process"),{randomUUID}=require("node:crypto"),QR=require("qrcode");
test("isolated stores on production build",async t=>{
 const rs=await MongoMemoryReplSet.create({replSet:{count:1}}),uri=rs.getUri(),client=new MongoClient(uri),db=client.db("qa"),port=32000+Math.floor(Math.random()*10000),base="http://127.0.0.1:"+port,password=randomUUID(),username="tester";
 const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p",String(port)],{windowsHide:true,env:{...process.env,MONGODB_URI:uri,MONGODB_DB:"qa",SESSION_SECRET:randomUUID(),SUPER_ADMIN_USERNAME:username,SUPER_ADMIN_PASSWORD:password,SUPER_ADMIN_SESSION_SECRET:randomUUID(),VERCEL_TOKEN:""}});
 t.after(async()=>{server.kill();await client.close();await rs.stop()});
 server.stderr.pipe(process.stderr);
 await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error("startup")),30000);server.stdout.on("data",s=>{if(String(s).includes("Ready")){clearTimeout(timeout);resolve()}});server.once("exit",()=>reject(Error("server stopped")))});
 const call=async(path,body,slug="",cookie="",method=body?"POST":"GET",expected=200,extra={})=>{
 let r=await fetch(base+"/api/"+path,{method,headers:{cookie,"content-type":"application/json","x-tenant-slug":slug,referer:base+"/"+slug,...extra},body:body?JSON.stringify(body):undefined});
 const d=r.headers.get("content-type")?.includes("json")?await r.json():await r.text();
 assert.equal(r.status,expected,path+" "+(d.error||String(d).slice(0,70)));return r.headers.has("set-cookie")?r.headers.getSetCookie()[0].split(";")[0]:d};
 const root=await call("platform/auth",{username,password}),p=(b,m="POST",s=200)=>call("platform/stores",b,"",root,m,s);
 const data=slug=>({name:slug,slug,username:"owner"+slug,password,months:2,industry:"restaurant"});
 const stores={};
 for(const slug of ["alpha","beta"]){
 await p(data(slug),"POST",201);
 const cookie=await call("admin/login",{...data(slug)},slug),admin=(path,b,m,s)=>call("admin/"+path,b,slug,cookie,m,s);
 const category=(await admin("categories",{name:slug})).id;
 const product=(await admin("products",{name:slug,category:slug,price:1.2})).id;
 stores[slug]={cookie,admin,category,product};
 assert.equal((await admin("settings")).restaurantName,slug)
 }
 const {alpha:a,beta:b}=stores;
 await t.test("unique slugs, immutable QR",async()=>{
 await p(data("alpha"),"POST",409);await p(data("admin"),"POST",400);
 const qr=()=>call("platform/qr?format=svg&slug=alpha",null,"",root);
 assert.equal(await qr(),await QR.toString("https://qmenu.com.de/alpha",{type:"svg",width:900,margin:2,errorCorrectionLevel:"H"}));
 await p({slug:"alpha",months:1},"PATCH");assert.equal(await qr(),await qr())
 });
 await t.test("tenant access and catalogue",async()=>{
 await call("admin/orders",null,"beta",a.cookie,"GET",401);
 await call("platform/stores",null,"alpha",a.cookie,"GET",401);
 await a.admin("products",{id:b.product,price:4},"PATCH",404);
 await a.admin("products",{category:"beta",name:"x",price:1},"POST",400);
 await a.admin("products",{id:b.product},"DELETE",404);
 assert.equal((await call("menu?slug=beta")).products.length,1)
 });
 const key=randomUUID(),order=(slug,id=stores[slug].product)=>({requestId:key,tenantSlug:slug,customerName:"Test",customerPhone:"0790000000",items:[{productId:id,quantity:3,price:0}]});
 await t.test("server price, concurrent retries and store scope",async()=>{
 await call("orders",order("alpha",b.product),"alpha","","POST",409);
 const rows=await Promise.all(Array.from({length:12},()=>call("orders",order("alpha"),"alpha")));
 assert.equal(new Set(rows.map(x=>x.orderNumber)).size,1);assert.equal(rows[0].total,3.6);
 await call("orders",order("beta"),"beta");assert.equal(await db.collection("orders").countDocuments(),2);
 const [row]=(await b.admin("orders")).orders;
 await a.admin("orders",{id:row._id,status:"completed"},"PATCH",404);
 await b.admin("orders",{id:row._id,status:"completed"},"PATCH");
 assert.equal((await a.admin("orders")).orders[0].status,"new");
 });
 await t.test("photo, tracking privacy, review and plan controls",async()=>{
 await b.admin("tools",{reviews:true},"POST",403)
 await p({slug:"beta",overrides:{reviews:true,kds:true,promotions:true,analytics:true}},"PATCH")
 await b.admin("tools",{reviews:true,kds:true,promotions:true})
 const photo="data:image/jpeg;base64,/9j/2Q=="
 await b.admin("categories",{id:b.category,imageUrl:photo},"PATCH")
 assert.equal((await b.admin("categories")).categories[0].imageUrl,photo)
 const record=await db.collection("orders").findOne({tenantId:"beta"}),path="track/"+record.trackingToken
 const tracked=await call(path)
 assert.equal(tracked.customerPhone,undefined);assert.equal(tracked.canReview,true)
 await call(path,{score:5,comment:"OK"},"","","POST",204);await call(path,{score:5,comment:"OK"},"","","POST",400)
 const report=await b.admin("reports");assert.equal(report.orders[0].trackingToken,undefined);assert.equal(report.orders[0].review.score,5);assert.ok(report.analytics.length)
 await b.admin("offers",{code:"FIRST",kind:"percent",value:10,minimum:0,cap:0,limit:1,free:0,perCustomer:1,start:new Date(Date.now()-60000),end:new Date(Date.now()+600000)})
 const discounted=await call("orders",{...order("beta"),requestId:randomUUID(),coupon:"FIRST"},"beta")
 assert.equal(discounted.total,3.24)
 assert.equal((await b.admin("tools?mode=kds")).orders.length,1)
 })
 await t.test("banner list persistence, validation and isolation",async()=>{
 const settings=await a.admin("settings")
 const bannerUrl="https://example.com/first.webp",bannerSlides=["https://example.com/second.jpg","https://example.com/third.png"]
 await a.admin("settings",{...settings,bannerUrl,bannerSlides},"PATCH")
 assert.deepEqual((await call("menu?slug=alpha")).bannerSlides,bannerSlides)
 assert.deepEqual((await call("menu?slug=beta")).bannerSlides,[])
 await a.admin("settings",{...settings,bannerSlides:["not-an-image"]},"PATCH",400)
 await a.admin("settings",{...settings,bannerUrl,bannerSlides:[]},"PATCH")
 assert.deepEqual((await a.admin("settings")).bannerSlides,[])
 await a.admin("settings",{...settings,bannerSlides:[]},"PATCH")
 })
 await t.test("archival and session invalidation",async()=>{
 await p({slug:"beta",status:"archived"},"PATCH");await b.admin("orders",null,"GET",401);
 await p({slug:"beta",status:"active",password:randomUUID()},"PATCH");await b.admin("orders",null,"GET",401)
 });
 await t.test("confirmed deletion, isolation and QR retirement",async()=>{
 await p({slug:"beta",name:"wrong"},"DELETE",409)
 await p({slug:"beta",name:"beta"},"DELETE")
 await p(data("beta"),"POST",409)
 assert.equal(await db.collection("orders").countDocuments({tenantId:"beta"}),0)
 assert.equal((await a.admin("orders")).orders.length,1)
 })
 await t.test("BSON restore into separate QA database",async()=>{
 const {BSON}=require("mongodb");for(const {name} of await db.listCollections().toArray()){
 const rows=await db.collection(name).find().toArray();if(!rows.length)continue;
 const target=client.db("restore").collection(name);await target.insertMany(rows.map(x=>BSON.deserialize(BSON.serialize(x))));
 assert.deepEqual(await target.find().sort({_id:1}).toArray(),await db.collection(name).find().sort({_id:1}).toArray())
 }})
})