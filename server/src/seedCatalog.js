const categoryImages = {
  'Grocery': 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=700',
  'Kids': 'https://images.unsplash.com/photo-1503919005314-30d93d07d823?w=700',
  'Mobile Phones': 'https://images.unsplash.com/photo-1511700550601-7a6b4f6c7c6c?w=700',
  'Pants': 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=700',
  'T-Shirts': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700',
  'Winter Collection': 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=700',
  'TV & Electronics': 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=700',
  'Electric Appliances': 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=700',
  'Camera': 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=700',
  'Toys': 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=700',
  'Beauty & Accessories': 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700',
  'Smartwatch': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700',
  'Footwear': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700'
};

const catalog = [
  ['Aashirvaad Atta 5kg', 'Grocery', 250],
  ['Fortune Sunflower Oil 1L', 'Grocery', 150],
  ['India Gate Basmati Rice 5kg', 'Grocery', 550],
  ['Tata Salt 1kg', 'Grocery', 28],
  ['Tata Tea Gold 500g', 'Grocery', 280],
  ['Amul Butter 500g', 'Grocery', 275],
  ['Maggi Noodles Pack', 'Grocery', 60],
  ['Parle-G Biscuits Family Pack', 'Grocery', 50],

  ['Kids Cotton T-Shirt', 'Kids', 299],
  ['Kids Denim Jeans', 'Kids', 499],
  ['Kids Party Wear Dress', 'Kids', 899],
  ['Kids School Bag', 'Kids', 599],
  ['Kids Sports Shoes', 'Kids', 699],
  ['Baby Clothing Set', 'Kids', 399],
  ['Kids Winter Jacket', 'Kids', 799],

  ['Apple iPhone 16', 'Mobile Phones', 69999],
  ['Samsung Galaxy S24', 'Mobile Phones', 59999],
  ['OnePlus 13', 'Mobile Phones', 69999],
  ['Redmi Note 14', 'Mobile Phones', 17999],
  ['Realme 14 Pro', 'Mobile Phones', 24999],
  ['Vivo V40', 'Mobile Phones', 34999],
  ['OPPO Reno 13', 'Mobile Phones', 37999],
  ['Motorola Edge 50', 'Mobile Phones', 27999],
  ['Nothing Phone 2a', 'Mobile Phones', 23999],
  ['iQOO Neo Series Phone', 'Mobile Phones', 29999],

  ['Men Slim Fit Jeans', 'Pants', 999],
  ['Men Regular Fit Jeans', 'Pants', 899],
  ['Men Cargo Pants', 'Pants', 1099],
  ['Men Formal Trousers', 'Pants', 1199],
  ['Women Wide Leg Jeans', 'Pants', 999],
  ['Women Palazzo Pants', 'Pants', 799],
  ['Women Cargo Pants', 'Pants', 899],

  ['Men Cotton T-Shirt', 'T-Shirts', 399],
  ['Polo T-Shirt', 'T-Shirts', 599],
  ['Oversized T-Shirt', 'T-Shirts', 499],
  ['Printed T-Shirt', 'T-Shirts', 349],
  ['Women Crop T-Shirt', 'T-Shirts', 399],
  ['Women Casual T-Shirt', 'T-Shirts', 449],

  ['Men Winter Hoodie', 'Winter Collection', 999],
  ['Men Puffer Jacket', 'Winter Collection', 1999],
  ['Women Woolen Sweater', 'Winter Collection', 1299],
  ['Women Winter Coat', 'Winter Collection', 2499],
  ['Kids Winter Jacket', 'Winter Collection', 899],
  ['Woolen Scarf', 'Winter Collection', 299],

  ['Samsung 43 Inch Smart TV', 'TV & Electronics', 29999],
  ['LG 55 Inch 4K Smart TV', 'TV & Electronics', 49999],
  ['Sony Bravia Smart TV', 'TV & Electronics', 59999],
  ['Bluetooth Speaker', 'TV & Electronics', 1499],
  ['Wireless Headphones', 'TV & Electronics', 1999],
  ['Home Theatre System', 'TV & Electronics', 7999],

  ['LG Double Door Refrigerator', 'Electric Appliances', 28999],
  ['Samsung Washing Machine', 'Electric Appliances', 22999],
  ['Voltas Air Conditioner', 'Electric Appliances', 32999],
  ['Philips Mixer Grinder', 'Electric Appliances', 2499],
  ['Electric Kettle', 'Electric Appliances', 999],
  ['Microwave Oven', 'Electric Appliances', 8999],

  ['Canon EOS DSLR Camera', 'Camera', 45999],
  ['Nikon Mirrorless Camera', 'Camera', 64999],
  ['Sony Digital Camera', 'Camera', 39999],
  ['GoPro Action Camera', 'Camera', 29999],
  ['Camera Tripod Stand', 'Camera', 1499],

  ['Remote Control Car', 'Toys', 799],
  ['Building Blocks Set', 'Toys', 599],
  ['Doll House', 'Toys', 1299],
  ['Kids Puzzle Game', 'Toys', 299],
  ['Toy Train Set', 'Toys', 899],
  ['Soft Teddy Bear', 'Toys', 499],

  ['Lakme Face Cream', 'Beauty & Accessories', 299],
  ['Maybelline Mascara', 'Beauty & Accessories', 399],
  ['Mamaearth Face Wash', 'Beauty & Accessories', 249],
  ['Nivea Body Lotion', 'Beauty & Accessories', 299],
  ['Makeup Brush Set', 'Beauty & Accessories', 499],
  ['Women Handbag', 'Beauty & Accessories', 999],
  ['Sunglasses', 'Beauty & Accessories', 599],

  ['Apple Watch SE', 'Smartwatch', 24999],
  ['Samsung Galaxy Watch', 'Smartwatch', 19999],
  ['Noise ColorFit Watch', 'Smartwatch', 2499],
  ['boAt Smartwatch', 'Smartwatch', 1999],
  ['Fire-Boltt Smartwatch', 'Smartwatch', 1799],
  ['Amazfit Smartwatch', 'Smartwatch', 6999],

  ['Nike Running Shoes', 'Footwear', 2999],
  ['Adidas Sports Shoes', 'Footwear', 3499],
  ['Puma Casual Shoes', 'Footwear', 2499],
  ['Men Formal Shoes', 'Footwear', 1999],
  ['Women Heels', 'Footwear', 1499],
  ['Women Sandals', 'Footwear', 899],
  ['Kids School Shoes', 'Footwear', 699],
  ['Casual Sneakers', 'Footwear', 1299]
];

export function seedCatalog(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS catalog_seed (
      seed_key TEXT PRIMARY KEY,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  let seller = db.prepare(
    "SELECT id FROM users WHERE role = 'seller' ORDER BY id LIMIT 1"
  ).get();

  if (!seller) {
    const result = db.prepare(`
      INSERT INTO users (name, email, password_hash, role)
      VALUES (?, ?, ?, 'seller')
    `).run(
      'ALL IN ONE Demo Store',
      'catalog-seller@allinone.local',
      'CATALOG_DEMO_ACCOUNT_NO_LOGIN'
    );

    seller = { id: result.lastInsertRowid };
  }

  const findSeed = db.prepare(
    'SELECT 1 FROM catalog_seed WHERE seed_key = ?'
  );

  const insertProduct = db.prepare(`
    INSERT INTO products
    (seller_id, title, description, category, price, stock, image_url, status)
    VALUES (?, ?, ?, ?, ?, 25, ?, 'approved')
  `);

  const markSeeded = db.prepare(
    'INSERT OR IGNORE INTO catalog_seed (seed_key) VALUES (?)'
  );

  const transaction = db.transaction(() => {
    for (const [title, category, price] of catalog) {
      const key = `${category}:${title}`;

      if (findSeed.get(key)) continue;

      insertProduct.run(
        seller.id,
        title,
        `${title} - ALL IN ONE Marketplace collection. Price is a demo listing and should be verified before purchase.`,
        category,
        price,
        categoryImages[category] || ''
      );

      markSeeded.run(key);
    }
  });

  transaction();

  console.log(`Catalog seed checked: ${catalog.length} products.`);
}