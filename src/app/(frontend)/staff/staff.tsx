'use client'
import {useState} from 'react'
import {money,type Part} from '@/lib/catalog'

type Item=Pick<Part,'id'|'name'|'sku'|'category'|'brand'|'stock'|'price'>
export default function Staff({products,categories,orderCount,pending,completed,customers}:{products:Item[];categories:string[];orderCount:number;pending:number;completed:number;customers:number}){
 const [view,setView]=useState('Dashboard'),[q,setQ]=useState('')
 const metrics=[['Total Products',products.length],['Total Categories',categories.length],['Total Stock',products.reduce((n,x)=>n+x.stock,0)],['Low Stock Products',products.filter(x=>x.stock>0&&x.stock<=5).length],['Out of Stock Products',products.filter(x=>x.stock===0).length],['Total Orders',orderCount],['Pending Orders',pending],['Completed Orders',completed],['Customers',customers]]
 const links=[['Orders','/admin/collections/orders'],['Customers','/admin/collections/users'],['Logout','/admin/logout']]
 return <main className="min-h-screen bg-[#f4f6f9] text-sm text-[#172b4d] [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2">
 <div className="mx-auto grid max-w-[1320px] gap-6 p-5 md:grid-cols-[220px_1fr]"><aside className="rounded-xl bg-[#101f39] p-4 text-white"><a href="/" className="mb-3 block py-3 text-lg font-black">TAMIYA PARTS SHOP</a><nav aria-label="Staff navigation" className="grid">{['Dashboard','Product Management','Categories','Inventory'].map(x=><button className={`min-h-11 rounded px-3 text-left font-semibold ${view===x?'bg-[#005bac]':''}`} aria-pressed={view===x} key={x} onClick={()=>{setView(x);setQ('')}}>{x}</button>)}{links.map(([x,url])=><a className="flex min-h-11 items-center px-3 font-semibold hover:underline" key={x} href={url}>{x}</a>)}</nav></aside>
 <section className="min-w-0 space-y-5"><p className="font-bold tracking-widest text-[#c60015] uppercase">Shop administration</p><h1 className="text-3xl font-black">{view}</h1>
 {view==='Dashboard'&&<div className="grid grid-cols-2 gap-3 lg:grid-cols-3">{metrics.map(([k,v])=><article className="rounded-xl border border-slate-200 bg-white p-4" key={k}><p>{k}</p><b className="text-2xl">{v}</b></article>)}</div>}
 {view==='Categories'&&<div className="grid gap-2 sm:grid-cols-2">{categories.map(c=><button className="min-h-11 rounded-lg border border-slate-200 bg-white p-3 text-left font-bold" key={c} onClick={()=>{setQ(c);setView('Product Management')}}>{c} · {products.filter(p=>p.category===c).length}</button>)}</div>}
 {['Inventory','Product Management'].includes(view)&&<><div className="flex flex-wrap gap-3"><input aria-label="Search products" className="min-h-11 flex-1 rounded-lg border border-slate-300 bg-white px-3" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search by name, brand, category or ID"/><a className="flex min-h-11 items-center rounded-lg bg-[#d90016] px-4 font-bold text-white" href="/admin/collections/products/create">Add Product</a></div>
 <div className="grid gap-2">{products.filter(p=>[p.name,p.brand,p.category,p.sku,p.id].some(x=>x.toLowerCase().includes(q.toLowerCase()))).map(p=><article className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3" key={p.id}><div><b>{p.name}</b><p>{p.sku} · {p.category} · {money(p.price)} · {p.stock===0?'Out of stock':`${p.stock} available`}</p></div><a className="flex min-h-11 items-center rounded-lg border border-slate-300 px-3 font-bold text-[#005bac]" href={`/admin/collections/products/${p.id}`}>{view==='Inventory'?'Edit stock':'Edit product'}</a></article>)}</div></>}
 </section></div></main>
}
