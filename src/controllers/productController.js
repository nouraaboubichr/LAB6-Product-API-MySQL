const svc=require('../services/productService');
async function getAll(req,res,next){try{res.json(await svc.listProducts());}catch(err){next(err);}}
async function getOne(req,res,next){try{res.json(await svc.getProduct(req.params.id));}catch(err){next(err);}}
async function create(req,res,next){try{
  const {name,price,category_id=null}=req.body;
  const p=await svc.createProduct({name,price,category_id});
  res.location('/api/products/'+p.id).status(201).json(p);
}catch(err){next(err);}}
async function update(req,res,next){try{
  const {name,price,category_id=null}=req.body;
  res.json(await svc.updateProduct(req.params.id,{name,price,category_id}));
}catch(err){next(err);}}
async function remove(req,res,next){try{await svc.deleteProduct(req.params.id);res.status(204).end();}catch(err){next(err);}}
async function search(req,res,next){try{res.json(await svc.searchProducts(req.query));}catch(err){next(err);}}
async function createWithCategory(req,res,next){try{
  const {name,price,categoryName}=req.body;
  const p=await svc.createProductWithCategory({name,price},categoryName);
  res.location('/api/products/'+p.id).status(201).json(p);
}catch(err){next(err);}}
module.exports={getAll,getOne,create,update,remove,search,createWithCategory};
