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

let products=[],cart={};try{const raw=JSON.parse(localStorage.getItem('atelier-cart')||'{}');if(raw&&typeof raw==='object'&&!Array.isArray(raw))cart=raw;}catch{}
$('hero-art').append(visual('lamp'));
function render(){const q=$('search').value.toLowerCase(),cat=$('category').value;$('products').replaceChildren();for(const p of products.filter(p=>(!cat||p.category===cat)&&(p.name+' '+p.description).toLowerCase().includes(q))){const n=el('article',undefined,'card');n.append(visual(p.id),el('p',p.category,'kicker'),el('h3',p.name),el('p',p.description),el('p',currency(p.price),'price'),el('p',p.stock+' in stock','small'));const b=act('Add to bag',()=>{const qty=Number(cart[p.id]||0)+1;if(qty>p.stock)throw Error('No more stock');cart[p.id]=qty;save();renderCart();msg('Added '+p.name);});b.disabled=!p.stock;n.append(b);$('products').append(n);}if(!$('products').children.length)$('products').append(el('p','No products match.'));}
function save(){localStorage.setItem('atelier-cart',JSON.stringify(cart));}
function renderCart(){let total=0;$('cart-list').replaceChildren();for(const p of products){let qty=Number(cart[p.id]);if(!Number.isInteger(qty)||qty<1)continue;qty=Math.min(qty,p.stock);if(!qty){delete cart[p.id];continue;}cart[p.id]=qty;total+=qty*p.price;const row=el('div',undefined,'line row');const a=el('div');a.append(el('strong',p.name),el('div',currency(qty*p.price)));const n=el('input');n.type='number';n.min='1';n.max=String(p.stock);n.value=String(qty);n.setAttribute('aria-label','Quantity for '+p.name);n.onchange=()=>{cart[p.id]=Math.max(1,Math.min(p.stock,Number(n.value)||1));save();renderCart();};row.append(a,n,act('Remove',()=>{delete cart[p.id];save();renderCart();},true));$('cart-list').append(row);}save();$('total').textContent=currency(total);if(!$('cart-list').children.length)$('cart-list').append(el('p','Your bag is empty.'));}
async function load(){products=await request('/api/catalog');const old=$('category').value;selectOptions($('category'),[['','All categories'],...[...new Set(products.map(p=>p.category))].map(s=>[s,s])]);$('category').value=old;render();renderCart();}
$('search').oninput=render;$('category').onchange=render;
bind('checkout',async v=>{const items=products.filter(p=>cart[p.id]>0).map(p=>({id:p.id,qty:cart[p.id]}));const r=await request('/api/order',{...v,items});$('receipt').textContent='Test order placed. No payment charged.\nReference: '+r.id+'\nPrivate code: '+r.access+'\nTotal: '+currency(r.total);$('tracking').elements.id.value=r.id;$('tracking').elements.access.value=r.access;cart={};save();await load();msg('Order saved. Keep your private access code.');});
bind('tracking',async v=>{const r=await request('/api/track',v);$('tracking-result').textContent='Status: '+r.status+'\nTotal: '+currency(r.total)+'\n'+r.items.map(i=>i.name+' × '+i.qty).join('\n');});
async function admin(){const orders=await request('/api/staff/orders');$('product-form').hidden=false;$('admin').replaceChildren(el('h3','Orders ('+orders.length+')'));for(const o of orders){const row=el('div',undefined,'card line');row.append(el('strong',o.id+' · '+o.alias),el('p',o.status+' · '+currency(o.total)));for(const s of ({placed:['packed','cancelled'],packed:['completed','cancelled']}[o.status]||[]))row.append(act(s,async()=>{await request('/api/staff/order',{id:o.id,status:s});await admin();await load();msg('Order updated');},true));$('admin').append(row);}}
bind('login',async v=>{await request('/api/login',v);$('login').reset();await admin();msg('Your private sample workspace is open');});
$('refresh').onclick=()=>admin().catch(e=>msg(e.message));$('logout').onclick=async()=>{try{await request('/api/logout',{});$('admin').replaceChildren();$('product-form').hidden=true;msg('Sample workspace closed');}catch(e){msg(e.message);}};
bind('product-form',async v=>{await request('/api/staff/product',{...v,price:Number(v.price),stock:Number(v.stock)});await load();msg('Product saved');});
load().catch(e=>msg(e.message));
