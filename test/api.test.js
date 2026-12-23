const {test,after}=require('node:test');
const assert=require('node:assert/strict');
const app=require('../index');
const pool=require('../src/config/db');
const repo=require('../src/repositories/productRepository');
const service=require('../src/services/productService');
after(()=>pool.end());

test('Recherche: SQL paramétré, filtre à zéro, tri contrôlé',async()=>{
  const db={execute:async (sql,params)=>{
    assert.match(sql,/price >= \?/);
    assert.match(sql,/ORDER BY price DESC, id ASC LIMIT \? OFFSET \?/);
    assert.deepEqual(params,["%test'%",0,100,1,2,0]);
    return [[{id:2,name:"test",price:'14.99',category_id:1}]];
  }};
  const rows=await repo.search({name:"test'",minPrice:0,maxPrice:100,categoryId:1,limit:2,offset:0,sort:'price',order:'desc'},db);
  assert.equal(rows[0].price,14.99);
  await assert.rejects(()=>repo.search({sort:'name; DROP TABLE products'},db),{status:400});
});
test('Transaction: commit, rollback et libération de connexion',async t=>{
  const events=[];
  let fail=false;
  const conn={
    beginTransaction:async()=>events.push('begin'),
    execute:async(sql,params)=>{
      if(sql.startsWith('INSERT INTO categories')){events.push('category');return [{insertId:10}];}
      if(sql.startsWith('INSERT INTO products')){events.push('product');if(fail)throw new Error('test failure');assert.equal(params[2],10);return [{insertId:20}];}
      if(sql.startsWith('SELECT * FROM products'))return [[{id:20,name:'Casque',price:'59.99',category_id:10}]];
      throw new Error(sql);
    },
    commit:async()=>events.push('commit'),
    rollback:async()=>events.push('rollback'),
    release:()=>events.push('release')
  };
  t.mock.method(pool,'getConnection',async()=>conn);
  const data=await service.createProductWithCategory({name:'Casque',price:59.99},'Audio');
  assert.equal(data.id,20);
  assert.deepEqual(events,['begin','category','product','commit','release']);
  events.length=0;fail=true;
  await assert.rejects(()=>service.createProductWithCategory({name:'Casque',price:59.99},'Audio'),/test failure/);
  assert.deepEqual(events,['begin','category','product','rollback','release']);
});
test('HTTP: validation, recherche, CRUD avec pool simulé',async t=>{
  const products=new Map([[1,{id:1,name:'Smartphone',price:'699.99',category_id:1}]]);
  let newId=4;
  t.mock.method(pool,'execute',async(sql,params=[])=>{
    if(sql.startsWith('SELECT * FROM categories WHERE id='))return [params[0]===1?[{id:1,name:'Électronique'}]:[]];
    if(sql.startsWith('SELECT * FROM categories'))return [[{id:1,name:'Électronique'}]];
    if(sql.startsWith('SELECT * FROM products WHERE id'))return [products.has(params[0])?[products.get(params[0])]:[]];
    if(sql.startsWith('SELECT * FROM products'))return [[...products.values()]];
    if(sql.startsWith('INSERT INTO products')){
      const id=newId++;products.set(id,{id,name:params[0],price:String(params[1]),category_id:params[2]});return [{insertId:id}];
    }
    if(sql.startsWith('UPDATE products')){
      const [name,price,category_id,id]=params;const exists=products.has(id);if(exists)products.set(id,{id,name,price:String(price),category_id});return [{affectedRows:Number(exists)}];
    }
    if(sql.startsWith('DELETE FROM products'))return [{affectedRows:Number(products.delete(params[0]))}];
    throw new Error(sql);
  });
  const server=app.listen(0,'127.0.0.1');
  try{
    await new Promise(resolve=>server.once('listening',resolve));
    const base='http://127.0.0.1:'+server.address().port;
    async function request(method,path,body,status){
      const res=await fetch(base+path,{method,...(body===undefined?{}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});
      assert.equal(res.status,status,path);return status===204?null:res.json();
    }
    assert.equal((await request('GET','/api/products',undefined,200))[0].price,699.99);
    const p=await request('POST','/api/products',{name:'Casque audio',price:59.99,category_id:1},201);
    assert.equal(p.id,4);
    assert.equal((await request('GET','/api/products/4',undefined,200)).price,59.99);
    assert.equal((await request('PUT','/api/products/4',{name:'Casque Pro',price:79.99,category_id:1},200)).name,'Casque Pro');
    await request('GET','/api/products/search?minPrice=0&limit=2&sort=price&order=desc',undefined,200);
    await request('GET','/api/products/search?sort=invalid',undefined,400);
    await request('POST','/api/products',{name:'Casque',price:0.001},400);
    await request('POST','/api/products',{name:'Casque',price:-1},400);
    await request('POST','/api/products',{name:'Casque',price:10,category_id:999},400);
    await request('DELETE','/api/products/4',undefined,204);
    await request('GET','/api/products/4',undefined,404);
    await request('GET','/api/products/abc',undefined,400);
    await request('GET','/api/categories',undefined,200);
    await request('GET','/api/unknown',undefined,404);
  }finally{await new Promise(resolve=>server.close(resolve));}
});
