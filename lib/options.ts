export type Group={name:string,min:number,max:number,options:{name:string,price:number}[]}
export type Extras={groups?:Group[],soldOut?:boolean,start?:string,end?:string,ingredients?:string,allergens?:string}
export function valid(p:Extras){
 const str=(x:any)=>typeof x==="string"&&x.length<=500
 const time=(x:any)=>typeof x==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x)
 return (p.soldOut===undefined||typeof p.soldOut==="boolean")&&str(p.ingredients??"")&&str(p.allergens??"")&&((!p.start&&!p.end)||(time(p.start)&&time(p.end)&&p.start!==p.end))&&Array.isArray(p.groups??[])&&(p.groups??[]).length<=10&&(p.groups??[]).every(g=>g&&str(g.name)&&g.name.trim()&&Number.isInteger(g.min)&&Number.isInteger(g.max)&&g.min>=0&&g.max>=Math.max(1,g.min)&&Array.isArray(g.options)&&g.options.length>=g.max&&g.options.length<=30&&g.options.every(o=>o&&str(o.name)&&o.name.trim()&&Number.isFinite(o.price)&&o.price>=0&&o.price<=10000))
}
export function available(p:Extras){
 if(p.soldOut)return false
 if(!p.start||!p.end)return true
 const now=new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",timeZone:"Asia/Amman"})
 return p.start<p.end?now>=p.start&&now<p.end:now>=p.start||now<p.end
}
export function priced(p:Extras&{price:number},selection:number[][]=[]){
 const groups=p.groups||[]
 if(!Array.isArray(selection)||selection.length>groups.length)return null
 let price=p.price;const choices:string[]=[]
 for(const [i,g] of groups.entries()){
 const ids=selection[i]??[]
 if(!Array.isArray(ids)||ids.length<g.min||ids.length>g.max||new Set(ids).size!==ids.length)return null
 for(const id of ids){if(!Number.isInteger(id)||!g.options[id])return null
 const o=g.options[id];price+=o.price;choices.push(g.name+" · "+o.name)}
 }
 return {price:Math.round(price*1000)/1000,choices}
}