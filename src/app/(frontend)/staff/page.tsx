import {headers} from 'next/headers'
import {shopPayload} from '@/lib/app-auth'
import {categories} from '@/lib/catalog'
import Staff from './staff'

export default async function StaffPage(){
 const payload=await shopPayload()
 const {user}=await payload.auth({headers:await headers()})
 if(user?.collection!=='admins') return <main className="mx-auto max-w-xl space-y-4 p-8 text-[#172b4d]"><p className="font-bold text-[#c60015]">TAMIYA PARTS SHOP</p><h1 className="text-3xl font-black">Staff sign-in required</h1><p>Use your administrator account to manage products and orders. Customer accounts do not have access.</p><a className="inline-flex min-h-11 items-center rounded bg-[#005bac] px-5 font-bold text-white" href="/admin/login">Administrator Login</a><p><a className="underline" href="/">Return to shop</a></p></main>
 const [products,orders,customers]=await Promise.all([
  payload.find({collection:'products',pagination:false,depth:0,user,overrideAccess:false}),
  payload.find({collection:'orders',pagination:false,depth:0,user,overrideAccess:false}),
  payload.count({collection:'users',user,overrideAccess:false}),
 ])
 return <Staff products={products.docs.map(({id,name,sku,category,brand,stock,price})=>({id,name,sku,category,brand,stock,price}))} categories={categories} orderCount={orders.docs.length} pending={orders.docs.filter(x=>x.status!=='Delivered').length} completed={orders.docs.filter(x=>x.status==='Delivered').length} customers={customers.totalDocs}/>
}
