import type {Access, CollectionConfig, Field} from 'payload'
import {categories, statuses, payments} from '../lib/catalog'

const staff:Access = ({req}) => req.user?.collection === 'admins'
const own:Access = ({req}) => req.user?.collection === 'admins' ? true : req.user?.collection === 'users' ? {id:{equals:req.user.id}} : false
const text = (name:string):Field => ({name,type:'text',required:true,maxLength:500})
export const Users:CollectionConfig = {
  slug:'users', auth:{tokenExpiration:604800}, admin:{group:'Shop',useAsTitle:'name'},
  access:{create:()=>true,read:own,update:own,delete:staff},
  fields:[text('name'),text('phone'),text('address'),{name:'cart',type:'array', access:{create:()=>false,update:({req})=>req.context.shopCart === true},fields:[text('code'),{name:'quantity',type:'number',required:true,min:1}]}],
}
export const Products:CollectionConfig = {
  slug:'products',admin:{group:'Shop',useAsTitle:'name',defaultColumns:['name','sku','category','brand','price','stock'],listSearchableFields:['name','sku','brand','model','category']},
  access:{read:()=>true,create:staff,update:({req})=>req.user?.collection==='admins'||req.context.shopCheckout===true,delete:staff},
  fields:[text('name'),{name:'sku',type:'text',required:true,unique:true},text('brand'),text('model'),{name:'category',type:'select',required:true,options:categories}, {name:'description',type:'textarea',required:true},{name:'specifications',type:'textarea',required:true},
    {name:'price',type:'number',min:0,required:true},{name:'stock',type:'number',min:0,required:true,validate:(n:unknown)=>Number.isSafeInteger(n)&&Number(n)>=0||'Use a nonnegative whole number.'},{name:'sold',type:'number',min:0,defaultValue:0},{name:'image',type:'upload',relationTo:'media'}],
}
export const Orders:CollectionConfig = {
  slug:'orders',admin:{group:'Shop',defaultColumns:['id','status','total','createdAt']},
  access:{create:({req})=>req.user?.collection==='users'&&req.context.shopCheckout===true,read:({req})=>req.user?.collection==='admins'?true:req.user?.collection==='users'?{customer:{equals:req.user.id}}:false,update:staff,delete:()=>false},
  fields:[{name:'customer',type:'relationship',relationTo:'users',required:true,access:{update:()=>false}},
    {name:'status',type:'select',options:statuses,defaultValue:statuses[0],required:true},
    ...([{name:'payment',type:'select',options:payments,required:true},{name:'delivery',type:'group',fields:['name','email','phone','address','recipient','city','province','postal'].map(text).concat({name:'notes',type:'text',maxLength:500})},{name:'items',type:'array',required:true,minRows:1,fields:[text('name'),text('brand'),text('code'),{name:'quantity',type:'number',min:1,required:true},{name:'price',type:'number',min:0,required:true}]},...['subtotal','shipping','total'].map(name=>({name,type:'number' as const,required:true,min:0}))] satisfies Field[]).map(field=>({...field,access:{update:()=>false}}))],
}
