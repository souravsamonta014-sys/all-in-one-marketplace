import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';

const dataDir = path.resolve('data');
fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'marketplace.db'));
db.pragma('journal_mode = WAL');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 name TEXT NOT NULL,
 email TEXT NOT NULL UNIQUE,
 password_hash TEXT NOT NULL,
 role TEXT NOT NULL DEFAULT 'customer',
 created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 seller_id INTEGER NOT NULL,
 title TEXT NOT NULL,
 description TEXT DEFAULT '',
 category TEXT NOT NULL,
 price REAL NOT NULL,
 stock INTEGER NOT NULL DEFAULT 0,
 image_url TEXT DEFAULT '',
 status TEXT NOT NULL DEFAULT 'pending',
 created_at TEXT DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(seller_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS orders (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 customer_id INTEGER NOT NULL,
 total REAL NOT NULL,
 payment_method TEXT NOT NULL,
 payment_status TEXT NOT NULL DEFAULT 'pending',
 order_status TEXT NOT NULL DEFAULT 'placed',
 address TEXT NOT NULL,
 created_at TEXT DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(customer_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS order_items (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 order_id INTEGER NOT NULL,
 product_id INTEGER NOT NULL,
 seller_id INTEGER NOT NULL,
 title TEXT NOT NULL,
 quantity INTEGER NOT NULL,
 price REAL NOT NULL,
 FOREIGN KEY(order_id) REFERENCES orders(id)
);
`);

// Create default admin account
const adminEmail = 'admin@allinone.com';
const adminPassword = 'Admin@12345';

const existingAdmin = db.prepare(
 'SELECT id FROM users WHERE email = ?'
).get(adminEmail);

if (!existingAdmin) {
 const hash = await bcrypt.hash(adminPassword, 12);

 db.prepare(`
  INSERT INTO users (name, email, password_hash, role)
  VALUES (?, ?, ?, ?)
 `).run('Administrator', adminEmail, hash, 'admin');
}

// Create demo seller
db.prepare(`
 INSERT OR IGNORE INTO users
 (name,email,password_hash,role)
 VALUES (?,?,?,?)
`).run(
 'Demo Seller',
 'demo-seller@allinone.local',
 'demo-account-no-login',
 'seller'
);

const seller = db.prepare(
 'SELECT id FROM users WHERE email=?'
).get('demo-seller@allinone.local');

const approved = db.prepare(
 "SELECT COUNT(*) AS n FROM products WHERE status='approved'"
).get().n;

if (approved === 0) {
 const insert = db.prepare(`
  INSERT INTO products
  (seller_id,title,description,category,price,stock,image_url,status)
  VALUES (?,?,?,?,?,?,?,'approved')
 `);

 const samples = [
  ['Smart Watch','Stylish smart watch','Electronics',1499,20,''],
  ['Fashion T-Shirt','Comfortable everyday T-shirt','Fashion',499,30,''],
  ['Ladies Handbag','Elegant everyday handbag','Accessories',899,15,''],
  ['Kitchen Set','Useful home kitchen essentials','Home & Kitchen',799,25,''],
  ['Beauty Kit','Daily beauty essentials','Beauty',599,18,''],
  ['Running Shoes','Comfortable sports footwear','Footwear',1299,12,'']
 ];

 const seed = db.transaction(() => {
  for (const p of samples) {
   insert.run(seller.id,...p);
  }
 });

 seed();
}

export default db;