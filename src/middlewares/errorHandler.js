function errorHandler(err,req,res,next){
  if(res.headersSent)return next(err);
  if(err.code==='ER_DUP_ENTRY')return res.status(409).json({error:'Category already exists'});
  if(err.code==='ER_NO_REFERENCED_ROW_2')return res.status(400).json({error:'Invalid category_id'});
  if(err.type==='entity.parse.failed')return res.status(400).json({error:'Invalid JSON'});
  const status=err.status>=400&&err.status<=599?err.status:500;
  if(status>=500)console.error(err);
  res.status(status).json({error:status>=500?'Internal server error':err.message});
}
module.exports=errorHandler;
