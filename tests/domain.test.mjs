import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import {configure,calculate} from '../src/domain.mjs';
function use(fn){const db=new DatabaseSync(':memory:');try{fn(configure(db));}finally{db.close();}}
const body={alias:'Sample shopper',items:[{id:'lamp',qty:2}]};
test('catalog seeded',()=>use(a=>assert.equal(a.list().length,6)));
test('server priced order and stock decrement',()=>use(a=>{const r=a.order(body);assert.equal(r.total,17800);assert.equal(a.list().find(p=>p.id==='lamp').stock,10);}));
test('private order lookup',()=>use(a=>{const r=a.order(body);assert.equal(a.track(r).status,'placed');assert.throws(()=>a.track({...r,access:'wrong'}),/not found/);}));
test('overselling rejected atomically',()=>use(a=>{assert.throws(()=>a.order({...body,items:[{id:'lamp',qty:13}]}),/stock/);assert.equal(a.list().find(p=>p.id==='lamp').stock,12);}));
test('duplicate cart lines merged',()=>use(a=>assert.equal(calculate([{id:'lamp',qty:1},{id:'lamp',qty:2}],a.list())[0].qty,3)));
test('cancellation restores stock once',()=>use(a=>{const r=a.order(body);a.update({id:r.id,status:'cancelled'});assert.equal(a.list().find(p=>p.id==='lamp').stock,12);assert.throws(()=>a.update({id:r.id,status:'cancelled'}));}));
test('invalid stage rejected',()=>use(a=>{const r=a.order(body);assert.throws(()=>a.update({id:r.id,status:'completed'}));}));
test('product updates',()=>use(a=>{a.product({id:'new',name:'New product',price:2500,stock:5,description:'Sample',category:'Living'});assert.equal(a.list().find(p=>p.id==='new').stock,5);}));
