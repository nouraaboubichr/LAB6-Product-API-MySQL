const categoryRepo=require('../repositories/categoryRepository');
const productRepo=require('../repositories/productRepository');
const {withTransaction}=require('../config/transaction');
const notFound=()=>Object.assign(new Error('Category not found'),{status:404});
async function listCategories(){return categoryRepo.getAll();}
async function getCategory(id){const cat=await categoryRepo.getById(id);if(!cat)throw notFound();return cat;}
async function createCategory(data){return categoryRepo.create(data);}
async function updateCategory(id,data){const cat=await categoryRepo.update(id,data);if(!cat)throw notFound();return cat;}
async function deleteCategory(id){
  await withTransaction(async connection=>{
    if(!await categoryRepo.getById(id,connection,true))throw notFound();
    if(await productRepo.countByCategory(id,connection))throw Object.assign(new Error('Cannot delete category with linked products'),{status:409});
    await categoryRepo.remove(id,connection);
  });
}
module.exports={listCategories,getCategory,createCategory,updateCategory,deleteCategory};
