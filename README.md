# LAB 6 – Product API : Node.js, Express et MySQL

CRUD produits et catégories, validation, erreurs HTTP, requêtes SQL préparées,
filtrage, pagination, tri et transactions. Architecture Routes → Controllers →
Services → Repositories. Persistance MySQL (aucun stockage en mémoire).

## 1. Préparer MySQL

Prérequis : Node.js 20+, npm et MySQL 8.x. Dans MySQL Workbench, connectez-vous
avec un compte administrateur et exécutez les fichiers dans cet ordre :

1. `sql/create_database.sql`
2. `sql/create_user.sql`
3. `sql/seed_data.sql`

Le compte de laboratoire dispose uniquement des droits de lecture/écriture sur
la base lab_product. Le mot de passe fourni est une valeur de démonstration locale :
changez-le si nécessaire. Ne mettez pas le fichier .env sur GitHub.

## 2. Installer et lancer

Dans PowerShell, depuis la racine du projet :

```powershell
Copy-Item .env.example .env
npm install
npm start
```

Sous Bash : `cp .env.example .env` puis les mêmes commandes npm.
Adaptez DB_HOST, DB_PORT, DB_USER, DB_PASSWORD et DB_NAME dans .env selon votre
serveur. L'application vérifie la connexion avant de démarrer.
Adresse : http://localhost:3000

## 3. Endpoints

| Méthode | URL | Statut succès |
|---|---|---|
| GET | /api/products | 200 |
| GET | /api/products/:id | 200 |
| POST | /api/products | 201 |
| PUT | /api/products/:id | 200 |
| DELETE | /api/products/:id | 204 |
| GET | /api/products/search | 200 |
| POST | /api/products/with-category | 201 |
| GET | /api/categories | 200 |
| GET | /api/categories/:id | 200 |
| POST | /api/categories | 201 |
| PUT | /api/categories/:id | 200 |
| DELETE | /api/categories/:id | 204 |

Exemples JSON :
- POST /api/products : `{"name":"Casque audio","price":59.99,"category_id":1}`
- PUT /api/products/1 : `{"name":"Smartphone Pro","price":799.99,"category_id":1}`
- POST /api/categories : `{"name":"Audio"}`
- POST /api/products/with-category : `{"name":"Enceinte Bluetooth","price":89.99,"categoryName":"Audio"}`

Recherche :
`/api/products/search?name=phone&minPrice=100&maxPrice=1000&categoryId=1&limit=10&offset=0&sort=price&order=asc`.
Tri autorisé : name, price, id, category_id. La limite maximale est 100.
La suppression d'une catégorie liée à des produits retourne 409 ; elle ne les
dissocie pas automatiquement via cette API, conformément à la règle métier.
Les catégories peuvent être nulles côté produit. Les prix sont des DECIMAL(10,2)
en MySQL ; les réponses JSON les exposent comme nombres.

## 4. Tests

`npm test` : tests de logique, requêtes paramétrées et API HTTP avec un pool
MySQL simulé, y compris commit, rollback et libération de connexion. Ces tests
ne nécessitent pas de serveur MySQL. Ils ne démontrent pas la persistance réelle.

Pour valider la persistance, démarrez le serveur avec MySQL, importez
`postman/Product API.postman_collection.json` et lancez la collection dans
l'ordre (sur une base de démonstration initialisée). Vérifiez les lignes dans
Workbench : `SELECT * FROM lab_product.products;` et
`SELECT * FROM lab_product.categories;`.

## 5. Git

```bash
git init
git add .
git commit -m "Initial commit - LAB 6 Node MySQL"
```

Le fichier .env et node_modules sont ignorés. Le ZIP contient .env.example
et package-lock.json pour faciliter l'installation.

## Validation de la livraison

Tests automatisés exécutés avec réussite dans l'environnement de préparation.
Le serveur MySQL réel n'a pas été validé dans cet environnement (les sockets
Unix requis au démarrage de MySQL y sont interdits). Les essais d'intégration
avec MySQL doivent être effectués après installation locale.
