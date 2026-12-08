import {cartSummary,parseQuantity} from './cart.mjs';
const $=id=>document.getElementById(id);
function el(tag,value,cls){const n=document.createElement(tag);if(value!==undefined)n.textContent=String(value);if(cls)n.className=cls;return n;}
function msg(s){$('status').textContent=s;}
const CLOUD_ORIGIN="https://ardqptusheriswgmbrma.supabase.co", PUBLIC_API_KEY="sb_publishable_ef38tZRo3GEcb0htI29P7w_V25pgnym", APP="commerce";
const ACTIONS={"/api/catalog":"catalog","/api/order":"order","/api/track":"track","/api/staff/orders":"staff_records","/api/staff/order":"update_order","/api/staff/product":"product"};
let workspaceOpen=false;
function workspaceToken(){
 const storageKey='leemx-cloud-workspace-'+APP;
 let token=localStorage.getItem(storageKey);
 if(!/^[a-f0-9]{64}$/.test(token||'')){
  token=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
  localStorage.setItem(storageKey,token);
 }
 return token;
}
async function request(path,body){
 if(path==='/api/login'){workspaceOpen=true;return {ok:true};}
 if(path==='/api/logout'){workspaceOpen=false;return {ok:true};}
 if(path.startsWith('/api/staff/')&&!workspaceOpen)throw Error('Open your sample workspace first.');
 const action=ACTIONS[path];if(!action)throw Error('Unknown showcase operation');
 const clean={...(body||{})};delete clean.alias;delete clean.password;
 const response=await fetch(CLOUD_ORIGIN+'/rest/v1/rpc/leemx_showcase_action',{method:'POST',headers:{apikey:PUBLIC_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({p_app:APP,p_token:workspaceToken(),p_action:action,p_body:clean}),cache:'no-store'});
 let data;try{data=await response.json();}catch{throw Error('Cloud service temporarily unavailable.');}
 if(!response.ok){if(data?.message?.includes('Workspace slot unavailable'))throw Error('Sample workspace capacity or slot collision. Try another browser profile.');throw Error('The sample operation could not be completed. Check the inputs and try again.');}
 return data;
}
function values(form){return Object.fromEntries(new FormData(form));}
function act(label,fn,secondary=false){const b=el('button',label,secondary?'secondary':undefined);b.type='button';b.onclick=async()=>{try{await fn();}catch(e){msg(e.message);}};return b;}
function bind(id,fn){$(id).onsubmit=async e=>{e.preventDefault();try{await fn(values(e.currentTarget));}catch(err){msg(err.message);}};}
function selectOptions(node,options){node.replaceChildren(...options.map(([v,l])=>{const o=el('option',l);o.value=v;return o;}));}
function currency(c,unit='USD'){return new Intl.NumberFormat('en-US',{style:'currency',currency:unit}).format(c/100);}
function visual(kind){const n=el('div',undefined,'product-art');const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 200 140');svg.setAttribute('aria-hidden','true');const shapes={lamp:[['path',{d:'M65 65 85 18h30l20 47z',fill:'#b9a27b'}],['path',{d:'M100 65v52m-31 0h62',stroke:'#3c4e42','stroke-width':'5',fill:'none'}]],vase:[['path',{d:'M83 22h34v24c0 15 27 24 27 51 0 20-16 28-44 28s-44-8-44-28c0-27 27-36 27-51z',fill:'#ac795c'}]],desk:[['rect',{x:'25',y:'42',width:'150',height:'12',rx:'3',fill:'#9e7757'}],['path',{d:'M43 54v73m114-73v73',stroke:'#3c4e42','stroke-width':'8'}]],clock:[['circle',{cx:'100',cy:'70',r:'49',fill:'#dfd1ac',stroke:'#4b5947','stroke-width':'4'}],['path',{d:'M100 35v35l28 16',stroke:'#3c4e42','stroke-width':'4',fill:'none'}]],plant:[['path',{d:'M76 82h48l-7 47H83z',fill:'#b88b71'}],['path',{d:'M100 83Q65 45 50 25Q102 26 100 83M100 83Q135 30 150 22Q152 74 100 83M100 83Q80 8 105 12Q130 55 100 83',fill:'#648369'}]],chair:[['path',{d:'M72 18h56v67H72z',fill:'#b7a487'}],['path',{d:'M57 84h86v11H57z',fill:'#8d6b50'}],['path',{d:'M64 95v35m72-35v35',stroke:'#3c4e42','stroke-width':'6'}]]};for(const [tag,attrs] of shapes[kind]||shapes.desk){const e=document.createElementNS(svg.namespaceURI,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);svg.append(e);}n.append(svg);return n;}


let products=[],cart=Object.create(null),submitting=false,catalogLoaded=false;
try{const raw=JSON.parse(localStorage.getItem('atelier-cart')||'{}');if(raw&&typeof raw==='object'&&!Array.isArray(raw))cart=Object.assign(Object.create(null),raw);}catch{}
const photoIds={hero:'1600210492486-724fe5c67fb0',lamp:'1507473885765-e6ed057f782c',vase:'1580064141068-f42c18d153f5',desk:'1759986452774-be47f7db2362',clock:'1563861826100-9cb868fdbe1c',plant:'1485955900006-10f4d324d411',chair:'1580480050801-a09af740c5b0'};
function photograph(kind,label,hero=false){
 const wrap=el('div',undefined,'product-art photo');const fallback=visual(kind==='hero'?'lamp':kind);
 if(!photoIds[kind])return fallback;
 const img=el('img');img.alt=label;img.loading=hero?'eager':'lazy';img.decoding='async';if(hero)img.fetchPriority='high';
 img.src='https://images.unsplash.com/photo-'+photoIds[kind]+'?auto=format&fit=crop&w='+(hero?'1400':'700')+'&q=82';
 img.onerror=()=>wrap.replaceChildren(fallback);
 wrap.append(img);return wrap;
}
$('hero-art').append(photograph('hero','Illustrative interior photography',true));
function renderTabs(){const tabs=$('category-tabs');tabs.replaceChildren();for(const cat of ['',...new Set(products.map(p=>p.category))]){const b=act(cat||'All objects',()=>{$('category').value=cat;render();},true);b.dataset.category=cat;b.setAttribute('aria-pressed',String($('category').value===cat));tabs.append(b);}}
function save(){try{localStorage.setItem('atelier-cart',JSON.stringify(cart));}catch{}}
function updateCheckout(){const s=cartSummary(products,cart);$('checkout-submit').disabled=submitting||!catalogLoaded||!s.count;$('checkout-submit').textContent=submitting?'Placing test order…':'Place test order';$('checkout-total').textContent=currency(s.total);$('bag-count').textContent=String(s.count);return s;}
function render(){const q=$('search').value.toLowerCase(),cat=$('category').value;$('products').replaceChildren();for(const p of products.filter(p=>(!cat||p.category===cat)&&(p.name+' '+p.description).toLowerCase().includes(q))){
 const n=el('article',undefined,'card product');const art=photograph(p.id,'Illustrative photograph for '+p.name);const badge=el('span',p.stock?'AVAILABLE':'OUT OF STOCK','product-badge');art.append(badge);n.append(art,el('p',p.category,'kicker'));const title=el('div',undefined,'product-title');title.append(el('h3',p.name),el('span',currency(p.price),'price'));n.append(title,el('p',p.description,'product-description'),el('p',p.stock+' in stock','small'));
 const view=act('View details',()=>showProduct(p),true);
 const b=act('Add to bag',()=>{if(submitting)return;const qty=Number(cart[p.id]||0)+1;if(qty>Math.min(p.stock,99))throw Error('No more stock');cart[p.id]=qty;save();renderCart();msg('Added '+p.name);});b.disabled=submitting||!p.stock;
 const buttons=el('div',undefined,'row product-actions');buttons.append(view,b);n.append(buttons);$('products').append(n);
}$('result-count').textContent=$('products').children.length+' objects';for(const b of $('category-tabs').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.category===cat));if(!$('products').children.length)$('products').append(el('p','No products match. Try another category or search.'));}
function showProduct(p){const panel=$('product-detail');panel.replaceChildren(photograph(p.id,'Illustrative photograph for '+p.name),el('p',p.category,'kicker'),el('h2',p.name),el('p',p.description),el('p',currency(p.price),'price'),el('p',p.stock+' units available. Fictional catalogue; illustrative imagery.'));const b=act('Add to bag',()=>{if(submitting)return;const qty=Number(cart[p.id]||0)+1;if(qty>Math.min(p.stock,99))throw Error('No more stock');cart[p.id]=qty;save();renderCart();$('product-dialog').close();msg('Added '+p.name);});b.disabled=submitting||!p.stock;panel.append(b);$('product-dialog').showModal();}
function renderCart(){const s=cartSummary(products,cart);cart=s.cart;$('cart-list').replaceChildren();$('checkout-lines').replaceChildren();
 for(const i of s.items){const p=products.find(p=>p.id===i.id);const row=el('div',undefined,'line row');const a=el('div');a.append(el('strong',i.name),el('div',currency(i.unit)+' each · '+currency(i.total)));const n=el('input');n.type='number';n.min='1';n.max=String(Math.min(p.stock,99));n.step='1';n.value=String(i.qty);n.disabled=submitting;n.setAttribute('aria-label','Quantity for '+i.name);
 n.onchange=()=>{const qty=parseQuantity(n.value,p.stock);if(qty===null){n.value=String(i.qty);msg('Enter a whole quantity within available stock.');return;}cart[i.id]=qty;save();renderCart();};const remove=act('Remove',()=>{if(submitting)return;delete cart[i.id];save();renderCart();},true);remove.disabled=submitting;row.append(a,n,remove);$('cart-list').append(row);
 const line=el('div',undefined,'line row');line.append(el('span',i.name+' × '+i.qty),el('strong',currency(i.total)));$('checkout-lines').append(line);}
 save();$('total').textContent=currency(s.total);if(!s.count){$('cart-list').append(el('p','Your bag is empty.'));$('checkout-lines').append(el('p','Add a product before checking out.','small'));}updateCheckout();}
async function load(){products=await request('/api/catalog');catalogLoaded=true;const old=$('category').value;selectOptions($('category'),[['','All categories'],...[...new Set(products.map(p=>p.category))].map(s=>[s,s])]);$('category').value=old;renderTabs();render();renderCart();}
$('search').oninput=render;$('category').onchange=render;
$('dialog-close').onclick=()=>$('product-dialog').close();
$('checkout').onsubmit=async e=>{
 e.preventDefault();if(submitting||!catalogLoaded)return;
 const s=cartSummary(products,cart);if(!s.count){msg('Your bag is empty.');return;}
 const items=s.items.map(({id,qty})=>({id,qty}));
 submitting=true;render();renderCart();$('receipt').replaceChildren();$('receipt-code').hidden=true;
 try{
  const r=await request('/api/order',{items});
  const receipt=el('div',undefined,'receipt-card');receipt.append(el('p','TEST ORDER CONFIRMED','kicker'),el('h3','Thank you. No payment charged.'),el('p','Order reference: '+r.id));
  for(const i of r.items){const row=el('div',undefined,'line row');row.append(el('span',i.name+' × '+i.qty),el('strong',currency(i.total)));receipt.append(row);}
  receipt.append(el('strong','Order total: '+currency(r.total),'price'));
  if(r.total!==s.total)receipt.append(el('p','The server total differs from the displayed estimate. No real payment was collected.'));
  $('receipt').append(receipt);$('tracking').elements.id.value=r.id;$('tracking').elements.access.value=r.access;$('private-code').textContent=r.access;$('receipt-code').hidden=false;$('receipt-code').open=false;
  cart=Object.create(null);save();renderCart();msg('Order confirmed. Your bag has been cleared. Keep the private code confidential.');
  try{await load();}catch{msg('Order confirmed. Catalog refresh failed; reload to see updated stock.');}
 }catch(err){msg(err.message);$('receipt').append(el('p',err.message,'small'));}
 finally{submitting=false;render();renderCart();}
};
bind('tracking',async v=>{const r=await request('/api/track',v);$('tracking-result').textContent='Status: '+r.status+'\nTotal: '+currency(r.total)+'\n'+r.items.map(i=>i.name+' × '+i.qty).join('\n');});
async function admin(){const orders=await request('/api/staff/orders');$('product-form').hidden=false;$('admin').replaceChildren(el('h3','Orders ('+orders.length+')'));for(const o of orders){const row=el('div',undefined,'card line');row.append(el('strong',o.id+' · '+o.alias),el('p',o.status+' · '+currency(o.total)));for(const s of ({placed:['packed','cancelled'],packed:['completed','cancelled']}[o.status]||[]))row.append(act(s,async()=>{await request('/api/staff/order',{id:o.id,status:s});await admin();await load();msg('Order updated');},true));$('admin').append(row);}}
bind('login',async v=>{await request('/api/login',v);$('login').reset();await admin();msg('Your private sample workspace is open');});
$('refresh').onclick=()=>admin().catch(e=>msg(e.message));$('logout').onclick=async()=>{try{await request('/api/logout',{});$('admin').replaceChildren();$('product-form').hidden=true;msg('Sample workspace closed');}catch(e){msg(e.message);}};
bind('product-form',async v=>{await request('/api/staff/product',{...v,price:Number(v.price),stock:Number(v.stock)});await load();msg('Product saved');});
load().catch(e=>msg(e.message));
