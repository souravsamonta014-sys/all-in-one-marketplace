import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';

const dataDir = path.resolve('data');
fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'marketplace.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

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

// DEFAULT ADMIN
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

// DEMO SELLER
db.prepare(`
 INSERT OR IGNORE INTO users
 (name, email, password_hash, role)
 VALUES (?, ?, ?, ?)
`).run(
 'Demo Seller',
 'demo-seller@allinone.local',
 'demo-account-no-login',
 'seller'
);

const seller = db.prepare(
 'SELECT id FROM users WHERE email = ?'
).get('demo-seller@allinone.local');

// SMARTPHONE DEMO PHOTOS
const phonePhotos = [
 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700',
 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=700',
 'https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=700',
 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=700',
 'https://images.unsplash.com/photo-1603891128711-11b4b03bb138?w=700',
 'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=700'
];

// 26 MOBILE PHONES
const mobileProducts = [
 // FIRST 6 DEMO PHONES
 ['iPhone 15', 59900],
 ['Samsung Galaxy S24', 54999],
 ['OnePlus 12', 64999],
 ['Google Pixel 8', 45999],
 ['Vivo V30', 33999],
 ['Redmi Note 13 Pro+', 31999],

 // NEXT 20 PHONES
 ['iPhone 16', 69900],
 ['iPhone 16 Pro', 109900],
 ['iPhone 16 Pro Max', 129900],
 ['Samsung Galaxy S25 Ultra', 129999],
 ['Samsung Galaxy S25+', 99999],
 ['Samsung Galaxy A56', 42999],
 ['OnePlus 13', 69999],
 ['OnePlus 13R', 42999],
 ['OnePlus Nord 5', 31999],
 ['Google Pixel 9', 79999],
 ['Google Pixel 9 Pro', 109999],
 ['Vivo X200', 65999],
 ['Vivo V50', 34999],
 ['Oppo Reno 13 Pro', 49999],
 ['Oppo F29 Pro', 27999],
 ['Realme GT 7 Pro', 59999],
 ['Realme 14 Pro+', 29999],
 ['Nothing Phone 3', 79999],
 ['Motorola Edge 60 Pro', 29999],
 ['Redmi Note 14 Pro+', 30999]
];

// OLD SIX DEMO PRODUCTS TO PHONE CONVERSION
const oldDemoNames = [
 'Smart Watch',
 'Fashion T-Shirt',
 'Ladies Handbag',
 'Kitchen Set',
 'Beauty Kit',
 'Running Shoes'
];

const updateOldDemo = db.prepare(`
 UPDATE products
 SET
  title = ?,
  description = ?,
  category = 'Mobile Phones',
  price = ?,
  stock = 10,
  image_url = ?,
  status = 'approved'
 WHERE seller_id = ?
 AND title = ?
`);

const insertPhone = db.prepare(`
 INSERT INTO products
 (
  seller_id,
  title,
  description,
  category,
  price,
  stock,
  image_url,
  status
 )
 VALUES (?, ?, ?, ?, ?, ?, ?, 'approved')
`);

const findPhone = db.prepare(`
 SELECT id, image_url
 FROM products
 WHERE seller_id = ? AND title = ?
`);

const updatePhoneImage = db.prepare(`
 UPDATE products
 SET image_url = ?, status = 'approved'
 WHERE id = ?
`);

// ADD OR UPDATE 26 PHONES
const seedPhones = db.transaction(() => {

 mobileProducts.forEach((phone, index) => {
  const title = phone[0];
  const price = phone[1];
  const image = phonePhotos[index % phonePhotos.length];

  // Convert old six demo products into six phones
  if (index < 6) {
   updateOldDemo.run(
    title,
    `Demo smartphone - ${title}`,
    price,
    image,
    seller.id,
    oldDemoNames[index]
   );
  }

  const existing = findPhone.get(seller.id, title);

  if (!existing) {
   insertPhone.run(
    seller.id,
    title,
    `Demo smartphone - ${title}`,
    'Mobile Phones',
    price,
    10,
    image
   );
  } else {
   // Keep existing product data, but repair missing image
   if (!existing.image_url) {
    updatePhoneImage.run(image, existing.id);
   }
  }
 });

});

seedPhones();

// SHOW PRODUCT COUNT
const totalPhones = db.prepare(`
 SELECT COUNT(*) AS total
 FROM products
 WHERE seller_id = ?
 AND category = 'Mobile Phones'
 AND status = 'approved'
`).get(seller.id);

console.log('================================');
console.log('ALL IN ONE MARKETPLACE DATABASE');
console.log('Approved mobile phones:', totalPhones.total);
console.log('Demo seller:', seller.id);
console.log('Database ready!');
console.log('================================');

export default db;