const pool=require('../config/db');
async function getAll(db=pool) {
  const [rows]=await db.execute('SELECT * FROM categories ORDER BY id');
  return rows;
}
async function getById(id,db=pool,lock=false) {
  const [rows]=await db.execute('SELECT * FROM categories WHERE id=?'+(lock?' FOR UPDATE':''),[id]);
  return rows[0];
}
async function create({name},db=pool) {
  const [result]=await db.execute('INSERT INTO categories (name) VALUES (?)',[name]);
  return {id:result.insertId,name};
}
async function update(id,{name},db=pool) {
  const [result]=await db.execute('UPDATE categories SET name=? WHERE id=?',[name,id]);
  return result.affectedRows?{id:Number(id),name}:null;
}
async function remove(id,db=pool) {
  const [result]=await db.execute('DELETE FROM categories WHERE id=?',[id]);
  return result.affectedRows>0;
}
async function findOrCreate(name,db=pool) {
  // UNIQUE(name) + LAST_INSERT_ID évite la course entre deux créations.
  const [result]=await db.execute('INSERT INTO categories (name) VALUES (?) ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)',[name]);
  return result.insertId;
}
module.exports={getAll,getById,create,update,remove,findOrCreate};
