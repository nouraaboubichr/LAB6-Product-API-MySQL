require('dotenv').config();
const express=require('express');
const pool=require('./src/config/db');
const app=express();
app.use(express.json());
app.get('/',(req,res)=>res.json({message:'Product API – LAB 6 (MySQL)'}));
app.use('/api/products',require('./src/routes/productRoutes'));
app.use('/api/categories',require('./src/routes/categoryRoutes'));
app.use((req,res)=>res.status(404).json({error:'Route not found'}));
app.use(require('./src/middlewares/errorHandler'));
async function start(){
  try{
    const connection=await pool.getConnection();
    try{await connection.ping();}finally{connection.release();}
    const port=Number(process.env.PORT||3000);
    const server=app.listen(port,()=>console.log('Server running on port '+port+' – MySQL connected'));
    function shutdown(){server.close(()=>pool.end().finally(()=>process.exit(0)));}
    process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
  }catch(err){console.error('MySQL connection failed:',err.message);await pool.end();process.exitCode=1;}
}
if(require.main===module)start();
module.exports=app;
