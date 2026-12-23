const {body,param,query,validationResult}=require('express-validator');
const idRule=param('id').isInt({min:1,max:2147483647}).withMessage('Invalid id').toInt();
const productName=()=>body('name').isString().bail().trim().isLength({min:3,max:150}).withMessage('Name must be 3 to 150 chars');
const price=()=>body('price').isFloat({gt:0,max:99999999.99}).withMessage('Price must be positive and within DECIMAL(10,2)').bail().custom(v=>Number(v)>=0.01 && Math.abs(Number(v)*100-Math.round(Number(v)*100))<0.00001).withMessage('Price must have at most two decimal places').toFloat();
const productRules=[productName(),price(),body('category_id').optional({values:'null'}).isInt({min:1,max:2147483647}).withMessage('category_id must be a positive integer').toInt()];
const categoryRules=[body('name').isString().bail().trim().isLength({min:2,max:100}).withMessage('Category name must be 2 to 100 chars')];
const transactionRules=[productName(),price(),body('categoryName').isString().bail().trim().isLength({min:2,max:100}).withMessage('Category name must be 2 to 100 chars')];
const searchRules=[
  query('name').optional().isString().bail().trim().isLength({max:150}),
  query('minPrice').optional().isFloat({min:0}).toFloat(),
  query('maxPrice').optional().isFloat({min:0}).toFloat().custom((v,{req})=>req.query.minPrice===undefined || v>=Number(req.query.minPrice)).withMessage('maxPrice must be >= minPrice'),
  query('categoryId').optional().isInt({min:1,max:2147483647}).toInt(),
  query('limit').optional().isInt({min:1,max:100}).toInt(),
  query('offset').optional().isInt({min:0,max:2147483647}).toInt(),
  query('sort').optional().isIn(['name','price','id','category_id']),
  query('order').optional().isIn(['asc','desc'])
];
function validate(req,res,next){
  const errors=validationResult(req);
  if(!errors.isEmpty())return res.status(400).json({errors:errors.array()});
  next();
}
module.exports={idRule,productRules,categoryRules,transactionRules,searchRules,validate};
