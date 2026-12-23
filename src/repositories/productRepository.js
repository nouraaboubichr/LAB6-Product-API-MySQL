const pool = require('../config/db');
const numberPrice = p => p ? { ...p, price: Number(p.price) } : p;
const SORT_COLUMNS = Object.freeze({name:'name',price:'price',id:'id',category_id:'category_id'});
async function getAll(db=pool) {
  const [rows] = await db.execute('SELECT * FROM products ORDER BY id');
  return rows.map(numberPrice);
}
async function getById(id, db=pool) {
  const [rows] = await db.execute('SELECT * FROM products WHERE id = ?', [id]);
  return numberPrice(rows[0]);
}
async function create(product, db=pool) {
  const {name, price, category_id=null} = product;
  const [result] = await db.execute('INSERT INTO products (name,price,category_id) VALUES (?,?,?)', [name,price,category_id]);
  return getById(result.insertId, db);
}
async function update(id, product, db=pool) {
  const {name, price, category_id=null} = product;
  const [result] = await db.execute('UPDATE products SET name=?,price=?,category_id=? WHERE id=?', [name,price,category_id,id]);
  if (!result.affectedRows) return null;
  return getById(id, db);
}
async function remove(id, db=pool) {
  const [result] = await db.execute('DELETE FROM products WHERE id=?', [id]);
  return result.affectedRows > 0;
}
async function countByCategory(id, db=pool) {
  const [rows] = await db.execute('SELECT COUNT(*) AS total FROM products WHERE category_id=?',[id]);
  return Number(rows[0].total);
}
async function search({name,minPrice,maxPrice,categoryId,limit=10,offset=0,sort='name',order='asc'}={},db=pool) {
  if (!Object.hasOwn(SORT_COLUMNS,sort) || !['asc','desc'].includes(order)) {
    throw Object.assign(new Error('Invalid sort or order'),{status:400});
  }
  if (!Number.isSafeInteger(limit) || limit<1 || limit>100 || !Number.isSafeInteger(offset) || offset<0) {
    throw Object.assign(new Error('Invalid pagination'),{status:400});
  }
  let sql = 'SELECT * FROM products WHERE 1=1';
  const params = [];
  if (name) { sql += ' AND name LIKE ?'; params.push('%'+name+'%'); }
  if (minPrice !== undefined) { sql += ' AND price >= ?'; params.push(minPrice); }
  if (maxPrice !== undefined) { sql += ' AND price <= ?'; params.push(maxPrice); }
  if (categoryId !== undefined) { sql += ' AND category_id = ?'; params.push(categoryId); }
  // Les noms de colonnes et sens de tri sont sélectionnés dans une liste autorisée.
  sql += ' ORDER BY '+SORT_COLUMNS[sort]+' '+order.toUpperCase()+', id ASC LIMIT ? OFFSET ?';
  params.push(limit,offset);
  const [rows] = await db.execute(sql,params);
  return rows.map(numberPrice);
}
module.exports = {getAll,getById,create,update,remove,countByCategory,search};
