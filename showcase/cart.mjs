export function cleanCart(products, raw){
 const result=Object.create(null);
 for(const p of products){
  const qty=Object.hasOwn(raw,p.id)?Number(raw[p.id]):0;
  if(!Number.isInteger(qty)||qty<=0||!Number.isInteger(p.stock)||p.stock<=0)continue;
  result[p.id]=Math.min(qty,p.stock,99);
 }
 return result;
}
export function cartSummary(products,raw){
 const cart=cleanCart(products,raw);
 const items=products.filter(p=>Object.hasOwn(cart,p.id)).map(p=>({id:p.id,qty:cart[p.id],name:p.name,unit:p.price,total:p.price*cart[p.id]}));
 return {cart,items,total:items.reduce((s,i)=>s+i.total,0),count:items.reduce((s,i)=>s+i.qty,0)};
}
export function parseQuantity(value,stock){
 const n=Number(value);
 return Number.isInteger(n)&&n>=1&&n<=Math.min(stock,99)?n:null;
}
