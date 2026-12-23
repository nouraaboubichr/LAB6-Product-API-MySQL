const productRepo=require('../repositories/productRepository');
const categoryRepo=require('../repositories/categoryRepository');
const {withTransaction}=require('../config/transaction');
const notFound=()=>Object.assign(new Error('Product not found'),{status:404});
async function checkCategory(id,db) {
  if(id!=null && !await categoryRepo.getById(id,db)) throw Object.assign(new Error('Invalid category_id'),{status:400});
}
async function listProducts(){return productRepo.getAll();}
async function getProduct(id){const p=await productRepo.getById(id);if(!p)throw notFound();return p;}
async function createProduct(data){
  await checkCategory(data.category_id);
  return productRepo.create(data);
}
async function updateProduct(id,data){
  await getProduct(id);
  await checkCategory(data.category_id);
  const p=await productRepo.update(id,data); if(!p)throw notFound();return p;
}
async function deleteProduct(id){if(!await productRepo.remove(id))throw notFound();}
async function searchProducts(query){return productRepo.search(query);}
async function createProductWithCategory(product,categoryName){
  return withTransaction(async connection=>{
    const categoryId=await categoryRepo.findOrCreate(categoryName,connection);
    return productRepo.create({...product,category_id:categoryId},connection);
  });
}
module.exports={listProducts,getProduct,createProduct,updateProduct,deleteProduct,searchProducts,createProductWithCategory};
