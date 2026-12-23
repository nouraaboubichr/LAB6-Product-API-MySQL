const router=require('express').Router();
const c=require('../controllers/categoryController');
const {idRule,categoryRules,validate}=require('../middlewares/validation');
router.get('/',c.getAll);
router.get('/:id',idRule,validate,c.getOne);
router.post('/',categoryRules,validate,c.create);
router.put('/:id',idRule,categoryRules,validate,c.update);
router.delete('/:id',idRule,validate,c.remove);
module.exports=router;
