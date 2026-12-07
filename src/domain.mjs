import {randomBytes,createHash} from 'node:crypto';
export function field(v,label,max=160){if(typeof v!=='string'||!v.trim()||v.trim().length>max)throw Error('Invalid '+label);return v.trim();}
export function integer(v,min,max,label){if(typeof v!=='number'||!Number.isInteger(v)||v<min||v>max)throw Error('Invalid '+label);return v;}
export const token=()=>randomBytes(24).toString('hex');
export const digest=v=>createHash('sha256').update(field(v,'access token',100)).digest('hex');
export function transaction(db,fn){db.exec('BEGIN IMMEDIATE');try{const v=fn();db.exec('COMMIT');return v;}catch(e){db.exec('ROLLBACK');throw e;}}
export function missing(){return {status:404,data:{error:'Not found'}};}

export const catalog=[
['lamp','Arc table lamp','Lighting',8900,12,'Soft directional light for a considered workspace.'],
['vase','Contour stoneware vase','Living',4800,16,'Sculptural ceramic form with a tactile matte finish.'],
['desk','Studio oak desk','Workspace',34900,5,'Compact work surface designed for daily focus.'],
['clock','Interval wall clock','Living',6200,10,'A quiet, easy-to-read wall clock.'],
['plant','Fern planter','Living',3900,18,'A balanced planter for a touch of greenery.'],
['chair','Form study chair','Workspace',18900,7,'A simple upholstered chair with a timber frame.']];
export function calculate(items,products){if(!Array.isArray(items)||!items.length||items.length>30)throw Error('Choose products');const merged=new Map();for(const x of items){const id=field(x.id,'product',50);const qty=integer(x.qty,1,99,'quantity');merged.set(id,(merged.get(id)||0)+qty);}return [...merged].map(([id,qty])=>{const p=products.find(p=>p.id===id);if(!p||qty>p.stock||qty>99)throw Error('Not enough stock for '+id);return {id,name:p.name,qty,unit:p.price,total:qty*p.price};});}
export function configure(db){
db.exec("PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS products(id TEXT PRIMARY KEY,name TEXT NOT NULL,category TEXT NOT NULL,price INTEGER CHECK(price>=0),stock INTEGER CHECK(stock>=0),description TEXT NOT NULL); CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,access_hash TEXT NOT NULL,alias TEXT NOT NULL,items TEXT NOT NULL,total INTEGER NOT NULL,status TEXT NOT NULL CHECK(status IN ('placed','packed','completed','cancelled')),created TEXT NOT NULL);");
const seed=db.prepare('INSERT OR IGNORE INTO products VALUES(?,?,?,?,?,?)');for(const p of catalog)seed.run(...p);
const list=()=>db.prepare('SELECT * FROM products ORDER BY category,name').all();
function order(body){const alias=field(body.alias,'sample name',80);return transaction(db,()=>{const rows=calculate(body.items,list());for(const r of rows){const result=db.prepare('UPDATE products SET stock=stock-? WHERE id=? AND stock>=?').run(r.qty,r.id,r.qty);if(result.changes!==1)throw Error('Stock changed; try again');}const id=token().slice(0,16),access=token(),total=rows.reduce((s,x)=>s+x.total,0);db.prepare('INSERT INTO orders VALUES(?,?,?,?,?,?,?)').run(id,digest(access),alias,JSON.stringify(rows),total,'placed',new Date().toISOString());return {id,access,total,status:'placed',items:rows};});}
function track(body){const r=db.prepare('SELECT id,items,total,status,created FROM orders WHERE id=? AND access_hash=?').get(field(body.id,'reference',50),digest(body.access));if(!r)throw Error('Order not found');return {...r,items:JSON.parse(r.items)};}
function update(body){return transaction(db,()=>{const id=field(body.id,'order id',50),status=field(body.status,'status',30),r=db.prepare('SELECT * FROM orders WHERE id=?').get(id);if(!r)throw Error('Order not found');const allowed={placed:['packed','cancelled'],packed:['completed','cancelled'],completed:[],cancelled:[]};if(!allowed[r.status]?.includes(status))throw Error('Invalid transition');if(status==='cancelled')for(const x of JSON.parse(r.items))db.prepare('UPDATE products SET stock=stock+? WHERE id=?').run(x.qty,x.id);db.prepare('UPDATE orders SET status=? WHERE id=?').run(status,id);return {ok:true};});}
function product(body){const id=field(body.id,'product id',50),price=integer(body.price,0,10000000,'price'),stock=integer(body.stock,0,10000,'stock'),name=field(body.name,'name'),description=field(body.description,'description',500),category=field(body.category,'category',50);db.prepare('INSERT INTO products VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,category=excluded.category,price=excluded.price,stock=excluded.stock,description=excluded.description').run(id,name,category,price,stock,description);return {ok:true};}
return {order,track,update,product,list,route(method,path,body){if(method==='GET'&&path==='/api/catalog')return {data:list()};if(method==='POST'&&path==='/api/order')return {status:201,data:order(body)};if(method==='POST'&&path==='/api/track')return {data:track(body)};if(method==='GET'&&path==='/api/staff/orders')return {data:db.prepare('SELECT id,alias,total,status,created FROM orders ORDER BY created DESC').all()};if(method==='POST'&&path==='/api/staff/order')return {data:update(body)};if(method==='POST'&&path==='/api/staff/product')return {data:product(body)};return missing();}};
}
