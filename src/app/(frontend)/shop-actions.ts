'use server'
import {appAuth,shopPayload} from '@/lib/app-auth'
import {shipping,type Line} from '@/lib/catalog'

const keys = ['name','email','phone','address'] as const
const checkoutKeys = [...keys,'recipient','city','province','postal','notes'] as const
const value = (f:FormData,k:string) => String(f.get(k)??'').trim().slice(0,500)
function fields<K extends string>(f:FormData,names:readonly K[]) {
  return Object.fromEntries(names.map(k=>[k,value(f,k)])) as Record<K,string>
}
function validate(profile:Record<string,string>) {
  return Object.entries(profile).every(([k,v])=>k==='notes'||Boolean(v)) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email) && /^\+?[\d ()-]{7,20}$/.test(profile.phone)
}
export async function catalog() {
  return (await (await shopPayload()).find({collection:'products',pagination:false,depth:1,sort:'sku',overrideAccess:false})).docs
}
export async function session() {
  const user = await appAuth.current()
  if (!user) return {profile:null,cart:[],orders:[]}
  const {name,email,phone,address,cart} = user
  const orders = (await (await shopPayload()).find({collection:'orders',depth:0,pagination:false,sort:'-createdAt',user,overrideAccess:false})).docs
  return {profile:{name,email,phone,address},cart:(cart??[]).map(({code,quantity})=>({code,quantity})),orders}
}
export async function account(mode:string,f:FormData) {
  try {
    if(mode==='logout'){await appAuth.logout();return {}}
    const email=value(f,'email'), password=String(f.get('password')??'')
    if(mode==='register'){
      const profile=fields(f,keys)
      if(!validate(profile)||password.length<8||password.length>128||password!==f.get('confirm')) return {error:'Check your contact details and enter matching passwords of at least 8 characters.'}
      await (await shopPayload()).create({collection:'users',data:{...profile,password},overrideAccess:false})
    }
    if(mode==='profile'){
      const user=await appAuth.current(), profile=fields(f,keys)
      if(!user||!validate(profile)) return {error:'Enter valid profile information.'}
      await (await shopPayload()).update({collection:'users',id:user.id,data:profile,user,overrideAccess:false})
      return {}
    }
    await appAuth.login(email,password,f.get('remember')==='on')
    return {}
  } catch {return {error:mode==='register'?'Could not create the account. Check your details or try signing in.':'Could not complete the request. Check your details and try again.'}}
}
export async function saveCart(lines:Line[]) {
  const user=await appAuth.current()
  if(!user) return {error:'Sign in to save your cart.'}
  if(!Array.isArray(lines)||lines.length>100) return {error:'Invalid cart.'}
  const products=await catalog()
  if(new Set(lines.map(x=>x.code)).size!==lines.length||lines.some(x=>!Number.isSafeInteger(x.quantity)||x.quantity<1||x.quantity>(products.find(p=>p.id===x.code)?.stock??0))) return {error:'Some quantities are no longer available. Refresh stock and try again.'}
  await (await shopPayload()).update({collection:'users',id:user.id,data:{cart:lines.map(({code,quantity})=>({code,quantity}))},context:{shopCart:true},user,overrideAccess:false})
  return {}
}
let checkoutQueue=Promise.resolve()
export async function placeOrder(f:FormData) {
  const before=checkoutQueue
  let release!:()=>void
  checkoutQueue=new Promise<void>(resolve=>{release=resolve})
  await before
  try{return await checkout(f)}finally{release()}
}
async function checkout(f:FormData) {
  const user=await appAuth.current()
  const delivery=fields(f,checkoutKeys), payment=(['Cash on Delivery','GCash','Maya'] as const).find(p=>p===value(f,'payment'))
  if(!user||!validate(delivery)||!payment) return {error:'Sign in and complete all required checkout information.'}
  const payload=await shopPayload()
  const tx=await payload.db.beginTransaction()
  const req={transactionID:tx??undefined,context:{shopCheckout:true,shopCart:true}}
  const reserved:{code:string;stock:number;sold:number;quantity:number}[]=[]
  let completed=false
  try {
    const options={req,user,overrideAccess:false as const,depth:0}
    const customer=await payload.findByID({collection:'users',id:user.id,...options})
    const lines=customer.cart??[]
    if(!lines.length) throw new Error('Your cart is empty.')
    const items=[]
    for(const {code,quantity} of [...lines].sort((a,b)=>a.code.localeCompare(b.code))){
      const p=await payload.findByID({collection:'products',id:code,...options})
      if(p.stock<quantity) throw new Error(`${p.name} only has ${p.stock} available.`)
      const changed=await payload.update({collection:'products',where:{and:[{id:{equals:code}},{stock:{equals:p.stock}},{updatedAt:{equals:p.updatedAt}}]},data:{stock:p.stock-quantity,sold:(p.sold??0)+quantity},...options})
      if(changed.docs.length!==1) throw new Error('Stock changed. Please try again.')
      reserved.push({code,stock:p.stock,sold:p.sold??0,quantity})
      items.push({code,quantity,name:p.name,brand:p.brand,price:p.price})
    }
    const subtotal=Math.round(items.reduce((n,p)=>n+p.price*p.quantity,0)*100)/100
    const order=await payload.create({collection:'orders',data:{customer:user.id,status:'Order Placed',delivery,payment,items,subtotal,shipping,total:subtotal+shipping},...options})
    completed=true
    try {
      await payload.update({collection:'users',id:user.id,data:{cart:[],...(f.get('save')==='on'?{address:delivery.address}:{})},...options})
    } catch(error) {if(tx!=null) throw error}
    if(tx!=null) await payload.db.commitTransaction(tx)
    return {id:order.id}
  } catch(error){
    if(tx!=null) await payload.db.rollbackTransaction(tx)
    else if(!completed) for(const p of reserved.reverse()){
      await payload.update({collection:'products',where:{and:[{id:{equals:p.code}},{stock:{equals:p.stock-p.quantity}},{sold:{equals:p.sold+p.quantity}}]},data:{stock:p.stock,sold:p.sold},user,context:{shopCheckout:true},overrideAccess:false}).catch(()=>{})
    }
    return {error:error instanceof Error && (error.message.includes('available')||error.message==='Your cart is empty.')?error.message:'Unable to place the order. Check stock and try again.'}
  }
}
