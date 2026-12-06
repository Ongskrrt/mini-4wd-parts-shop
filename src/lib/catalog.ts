export const categories = ['Wheels','Tires','Motors','Gears','Chassis','Body Shells','Rollers','Bearings','Shafts','Springs','Screws and Nuts','Stickers and Decals','Batteries','Accessories','Complete Mini 4WD Cars']
export const statuses = ['Order Placed','Processing','Ready for Shipment','Shipped','Delivered']
export const payments = ['Cash on Delivery','GCash','Maya']
export const shipping = 65
export type Part = {id:string; sku:string; name:string; category:string; brand:string; model:string; description:string; specifications:string; price:number; stock:number; sold?:number; image?:{url?:string|null}|string|null; createdAt:string}
export type Line = {code:string; quantity:number}
export type Profile = {name:string; email:string; phone:string; address:string}
export type Order = {id:string; createdAt:string; status:string; payment:string; delivery:Profile & {recipient:string;city:string;province:string;postal:string;notes:string}; items:{name:string;brand:string;quantity:number;price:number;code:string}[]; subtotal:number; shipping:number; total:number}
export const money = (n:number) => `₱${n.toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2})}`
