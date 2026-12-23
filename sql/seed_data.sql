USE lab_product;
INSERT INTO categories (id,name) VALUES (1,'Électronique'),(2,'Livres'),(3,'Vêtements')
ON DUPLICATE KEY UPDATE name = VALUES(name);
INSERT INTO products (id,name,price,category_id) VALUES
(1,'Smartphone',699.99,1),(2,'Roman',14.99,2),(3,'T-shirt',19.99,3)
ON DUPLICATE KEY UPDATE name=VALUES(name), price=VALUES(price), category_id=VALUES(category_id);
