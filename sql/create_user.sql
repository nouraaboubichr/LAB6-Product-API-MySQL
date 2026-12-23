-- Exécuter en tant qu'administrateur MySQL. Mot de passe local de démonstration;
-- modifier ensemble cette valeur et DB_PASSWORD de .env si nécessaire.
CREATE USER IF NOT EXISTS 'lab_user'@'localhost' IDENTIFIED BY 'LabPass123!';
GRANT SELECT, INSERT, UPDATE, DELETE ON lab_product.* TO 'lab_user'@'localhost';
