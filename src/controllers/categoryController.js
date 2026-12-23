const svc=require('../services/categoryService');
async function getAll(req,res,next){try{res.json(await svc.listCategories());}catch(err){next(err);}}
async function getOne(req,res,next){try{res.json(await svc.getCategory(req.params.id));}catch(err){next(err);}}
async function create(req,res,next){try{
  const c=await svc.createCategory({name:req.body.name});
  res.location('/api/categories/'+c.id).status(201).json(c);
}catch(err){next(err);}}
async function update(req,res,next){try{res.json(await svc.updateCategory(req.params.id,{name:req.body.name}));}catch(err){next(err);}}
async function remove(req,res,next){try{await svc.deleteCategory(req.params.id);res.status(204).end();}catch(err){next(err);}}
module.exports={getAll,getOne,create,update,remove};
