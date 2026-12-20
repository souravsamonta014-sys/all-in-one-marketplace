const catalog = [
  // Grocery
  ['Aashirvaad Atta 5kg','Grocery',275,'Whole wheat flour for everyday cooking.'],
  ['India Gate Basmati Rice 1kg','Grocery',160,'Long grain basmati rice.'],
  ['Fortune Sunflower Oil 1L','Grocery',145,'Refined sunflower cooking oil.'],
  ['Tata Salt 1kg','Grocery',28,'Iodised table salt.'],
  ['Toor Dal 1kg','Grocery',170,'Everyday quality pigeon pea lentils.'],
  ['Moong Dal 1kg','Grocery',145,'Protein-rich yellow lentils.'],
  ['Chana Dal 1kg','Grocery',95,'Split Bengal gram.'],
  ['Sugar 1kg','Grocery',48,'Daily-use white sugar.'],
  ['Tata Tea Gold 500g','Grocery',260,'Premium tea blend.'],
  ['Nescafe Classic 100g','Grocery',310,'Instant coffee.'],
  ['Parle-G Biscuit Family Pack','Grocery',40,'Classic glucose biscuits.'],
  ['Oreo Chocolate Cream Biscuits','Grocery',35,'Chocolate sandwich biscuits.'],
  ['Maggi 2-Minute Noodles Pack','Grocery',14,'Instant masala noodles.'],
  ['Kissan Tomato Ketchup 500g','Grocery',110,'Tomato ketchup.'],
  ['Amul Butter 100g','Grocery',60,'Pasteurised table butter.'],
  ['Amul Milk 1L','Grocery',68,'Fresh dairy milk.'],
  ['Haldiram Bhujia 200g','Grocery',55,'Crispy traditional snack.'],
  ['Tata Sampann Turmeric 200g','Grocery',75,'Ground turmeric powder.'],
  ['Everest Garam Masala 100g','Grocery',85,'Blended Indian spices.'],
  ['Surf Excel Detergent 1kg','Grocery',145,'Laundry detergent powder.'],
  ['Vim Dishwash Bar Pack','Grocery',45,'Dish cleaning bar.'],
  ['Dabur Honey 500g','Grocery',220,'Honey for everyday use.'],

  // Kids
  ['Baby Diaper Pants Small Pack','Kids',299,'Soft and absorbent baby diaper pants.'],
  ['Johnson Baby Shampoo 200ml','Kids',175,'Gentle baby shampoo.'],
  ['Baby Lotion 200ml','Kids',190,'Moisturising baby lotion.'],
  ['Baby Feeding Bottle','Kids',180,'Feeding bottle for babies.'],
  ['Baby Soft Cotton Towel','Kids',220,'Soft cotton towel for babies.'],
  ['Kids Cotton T-Shirt','Kids',299,'Comfortable everyday kids T-shirt.'],
  ['Kids Denim Jeans','Kids',499,'Durable denim jeans for children.'],
  ['Kids Party Wear Dress','Kids',899,'Occasion wear for kids.'],
  ['Kids School Backpack','Kids',599,'Lightweight school backpack.'],
  ['Kids School Water Bottle','Kids',199,'Reusable school water bottle.'],
  ['Kids Drawing Book Set','Kids',149,'Drawing and colouring activity set.'],
  ['Kids Building Blocks Set','Kids',499,'Creative building block toy.'],

  // Mobile Phones
  ['Apple iPhone 16 128GB','Mobile Phones',69900,'Apple smartphone with advanced camera and performance.'],
  ['Apple iPhone 16 Pro 256GB','Mobile Phones',119900,'Premium Apple smartphone with Pro camera system.'],
  ['Samsung Galaxy S25 256GB','Mobile Phones',80999,'Samsung flagship Android smartphone.'],
  ['Samsung Galaxy A56 5G','Mobile Phones',38999,'Samsung 5G smartphone for everyday use.'],
  ['OnePlus 13 256GB','Mobile Phones',69999,'OnePlus flagship smartphone.'],
  ['OnePlus Nord 4','Mobile Phones',29999,'Performance-focused OnePlus smartphone.'],
  ['Google Pixel 9','Mobile Phones',79999,'Google smartphone with computational photography.'],
  ['Xiaomi 15','Mobile Phones',64999,'Xiaomi premium Android smartphone.'],
  ['Redmi Note 14 5G','Mobile Phones',17999,'Redmi 5G smartphone.'],
  ['Realme 14 Pro 5G','Mobile Phones',24999,'Realme smartphone with 5G connectivity.'],
  ['Vivo V50','Mobile Phones',34999,'Vivo smartphone with portrait camera features.'],
  ['OPPO Reno 13 5G','Mobile Phones',37999,'OPPO smartphone with stylish design.'],
  ['Motorola Edge 50 Fusion','Mobile Phones',22999,'Motorola Android smartphone.'],
  ['Nothing Phone (2a)','Mobile Phones',23999,'Nothing smartphone with distinctive design.'],
  ['iQOO Neo 10R','Mobile Phones',26999,'Performance-focused 5G smartphone.'],

  // Pants
  ['Men Slim Fit Blue Jeans','Pants',999,'Slim fit denim jeans for casual wear.'],
  ['Men Regular Fit Jeans','Pants',1099,'Classic regular fit denim.'],
  ['Men Cargo Pants','Pants',899,'Multi-pocket casual cargo trousers.'],
  ['Men Chinos Trousers','Pants',1199,'Smart casual cotton chinos.'],
  ['Men Formal Trousers','Pants',1299,'Office and formal wear trousers.'],
  ['Men Jogger Pants','Pants',799,'Comfortable everyday joggers.'],
  ['Men Track Pants','Pants',699,'Sports and workout track pants.'],
  ['Women Wide Leg Jeans','Pants',1299,'Trendy wide-leg denim.'],
  ['Women High Waist Jeans','Pants',1199,'High waist denim jeans.'],
  ['Women Cargo Trousers','Pants',999,'Casual cargo trousers.'],
  ['Women Palazzo Pants','Pants',799,'Comfortable wide-leg palazzo pants.'],

  // T-Shirts
  ['Men Round Neck Cotton T-Shirt','T-Shirts',399,'Soft cotton everyday T-shirt.'],
  ['Men Polo T-Shirt','T-Shirts',599,'Classic polo collar T-shirt.'],
  ['Men Oversized T-Shirt','T-Shirts',499,'Relaxed oversized streetwear T-shirt.'],
  ['Men Printed T-Shirt','T-Shirts',449,'Printed casual T-shirt.'],
  ['Men Sports Dry Fit T-Shirt','T-Shirts',549,'Quick-dry sports T-shirt.'],
  ['Women Basic Cotton T-Shirt','T-Shirts',399,'Comfortable women cotton T-shirt.'],
  ['Women Oversized T-Shirt','T-Shirts',499,'Relaxed fit fashion T-shirt.'],
  ['Kids Printed T-Shirt','T-Shirts',299,'Colourful printed kids T-shirt.'],

  // Winter
  ['Men Puffer Jacket','Winter Collection',1999,'Warm padded winter jacket.'],
  ['Men Hooded Sweatshirt','Winter Collection',999,'Soft fleece-lined hoodie.'],
  ['Men Wool Sweater','Winter Collection',1299,'Warm knitted sweater.'],
  ['Men Thermal Innerwear Set','Winter Collection',899,'Winter thermal clothing set.'],
  ['Women Long Winter Coat','Winter Collection',2499,'Stylish long winter coat.'],
  ['Women Wool Cardigan','Winter Collection',1199,'Soft knitted cardigan.'],
  ['Women Fleece Hoodie','Winter Collection',999,'Warm fleece hoodie.'],
  ['Kids Winter Jacket','Winter Collection',1199,'Warm jacket for children.'],
  ['Winter Woollen Cap','Winter Collection',199,'Warm knitted winter cap.'],
  ['Winter Gloves','Winter Collection',249,'Cold-weather gloves.'],

  // TV and Electronics
  ['Samsung 43 Inch Smart TV','TV & Electronics',32999,'43-inch smart television.'],
  ['LG 55 Inch 4K Smart TV','TV & Electronics',49999,'4K UHD smart television.'],
  ['Sony Bravia 50 Inch TV','TV & Electronics',62999,'4K smart television.'],
  ['TCL 32 Inch Smart TV','TV & Electronics',13999,'Compact smart LED television.'],
  ['Mi 43 Inch Android TV','TV & Electronics',24999,'Smart Android television.'],
  ['LG 260L Refrigerator','Electric Appliances',28999,'Frost-free double door refrigerator.'],
  ['Samsung 7kg Washing Machine','Electric Appliances',18999,'Fully automatic washing machine.'],
  ['Voltas 1.5 Ton Split AC','Electric Appliances',35999,'Split air conditioner.'],
  ['Philips Mixer Grinder','Electric Appliances',2999,'Kitchen mixer grinder.'],
  ['LG Microwave Oven','Electric Appliances',8999,'Microwave oven for home cooking.'],
  ['Bajaj Electric Iron','Electric Appliances',999,'Everyday electric dry iron.'],
  ['Havells Ceiling Fan','Electric Appliances',2499,'Energy-efficient ceiling fan.'],
  ['JBL Bluetooth Speaker','TV & Electronics',2999,'Portable wireless speaker.'],
  ['Sony Wireless Headphones','TV & Electronics',4999,'Wireless over-ear headphones.'],
  ['boAt Earbuds','TV & Electronics',1299,'True wireless Bluetooth earbuds.'],

  // Camera
  ['Canon EOS 1500D DSLR','Camera',39999,'Entry-level DSLR camera kit.'],
  ['Nikon D7500 DSLR','Camera',79999,'Advanced DSLR camera body.'],
  ['Sony Alpha A6400','Camera',84999,'Mirrorless camera for photography.'],
  ['Sony Alpha A7 IV','Camera',219999,'Full-frame mirrorless camera.'],
  ['Canon EOS R50','Camera',64999,'Compact mirrorless camera.'],
  ['GoPro HERO Action Camera','Camera',34999,'Action camera for outdoor recording.'],
  ['DJI Osmo Pocket Camera','Camera',34999,'Compact handheld camera.'],
  ['Instax Mini Instant Camera','Camera',6999,'Instant photo camera.'],
  ['Canon 50mm Camera Lens','Camera',8999,'Prime camera lens.'],
  ['TP-Link Indoor CCTV Camera','Camera',1999,'Indoor security camera.'],

  // Toys
  ['LEGO Classic Building Set','Toys',999,'Creative construction toy set.'],
  ['Remote Control Car','Toys',799,'Rechargeable remote control toy car.'],
  ['Kids Doll House','Toys',1299,'Pretend play doll house.'],
  ['Teddy Bear Soft Toy','Toys',499,'Soft plush teddy bear.'],
  ['Kids Toy Train Set','Toys',899,'Toy railway play set.'],
  ['Kids Puzzle Set','Toys',299,'Educational puzzle game.'],
  ['Kids Cricket Bat Set','Toys',599,'Outdoor cricket play set.'],
  ['Kids Doctor Play Kit','Toys',399,'Role play doctor toy kit.'],
  ['Kids Musical Keyboard','Toys',999,'Beginner musical keyboard toy.'],
  ['Kids Educational Board Game','Toys',449,'Family learning board game.'],

  // Beauty
  ['Lakme Absolute Foundation','Beauty & Accessories',699,'Face foundation makeup.'],
  ['Maybelline Mascara','Beauty & Accessories',399,'Eye makeup mascara.'],
  ['Nivea Soft Cream','Beauty & Accessories',250,'Daily moisturising cream.'],
  ['Minimalist Face Serum','Beauty & Accessories',599,'Daily skincare serum.'],
  ['Mamaearth Face Wash','Beauty & Accessories',249,'Face cleansing wash.'],
  ['L’Oreal Shampoo 340ml','Beauty & Accessories',399,'Hair cleansing shampoo.'],
  ['Himalaya Neem Face Wash','Beauty & Accessories',180,'Neem face cleansing wash.'],
  ['Makeup Brush Set','Beauty & Accessories',499,'Multi-piece makeup brush kit.'],
  ['Women Handbag','Beauty & Accessories',999,'Everyday fashion handbag.'],
  ['Sunglasses','Beauty & Accessories',499,'UV-protection fashion sunglasses.'],
  ['Hair Dryer','Beauty & Accessories',1299,'Electric hair dryer.'],
  ['Electric Hair Straightener','Beauty & Accessories',1499,'Hair styling straightener.'],

  // Smartwatch
  ['Apple Watch SE','Smartwatch',24900,'Apple smartwatch with fitness tracking.'],
  ['Samsung Galaxy Watch','Smartwatch',19999,'Samsung smartwatch with health features.'],
  ['Google Pixel Watch','Smartwatch',28999,'Google Wear OS smartwatch.'],
  ['Noise ColorFit Smartwatch','Smartwatch',1999,'Bluetooth calling smartwatch.'],
  ['boAt Wave Smartwatch','Smartwatch',1499,'Smartwatch with activity tracking.'],
  ['Fire-Boltt Smartwatch','Smartwatch',1799,'Feature-rich smartwatch.'],
  ['Amazfit GTR Smartwatch','Smartwatch',9999,'Fitness-focused smartwatch.'],
  ['OnePlus Watch','Smartwatch',14999,'OnePlus smartwatch.'],

  // Footwear
  ['Nike Men Running Shoes','Footwear',4999,'Running shoes for men.'],
  ['Adidas Sports Shoes','Footwear',3999,'Sports footwear for daily training.'],
  ['Puma Sneakers','Footwear',2999,'Casual lifestyle sneakers.'],
  ['Campus Running Shoes','Footwear',1299,'Everyday running shoes.'],
  ['Skechers Walking Shoes','Footwear',4999,'Comfort walking shoes.'],
  ['Men Formal Leather Shoes','Footwear',1999,'Formal office shoes.'],
  ['Men Casual Loafers','Footwear',1499,'Casual slip-on loafers.'],
  ['Women Heels','Footwear',1299,'Fashion high heel footwear.'],
  ['Women Flats','Footwear',799,'Everyday casual flats.'],
  ['Women Sandals','Footwear',999,'Comfortable sandals.'],
  ['Kids School Shoes','Footwear',699,'School footwear for children.'],
  ['Crocs Style Clogs','Footwear',899,'Lightweight casual clogs.'],
  ['Flip Flops','Footwear',299,'Everyday casual slippers.'],
  ['Winter Boots','Footwear',1999,'Warm winter boots.']
];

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

export function seedCatalog(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS catalog_seed (
      seed_key TEXT PRIMARY KEY,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  let seller = db.prepare(
    "SELECT id FROM users WHERE role='seller' ORDER BY id LIMIT 1"
  ).get();

  if (!seller) {
    const result = db.prepare(`
      INSERT INTO users (name,email,password_hash,role)
      VALUES (?,?,?,'seller')
    `).run(
      'ALL IN ONE Demo Store',
      'catalog-seller@allinone.local',
      'CATALOG_DEMO_ACCOUNT_NO_LOGIN'
    );
    seller = { id: result.lastInsertRowid };
  }

  const insertProduct = db.prepare(`
    INSERT INTO products
    (seller_id,title,description,category,price,stock,image_url,status)
    VALUES (?,?,?,?,?,25,?,'approved')
  `);

  const markSeeded = db.prepare(
    'INSERT OR IGNORE INTO catalog_seed(seed_key) VALUES (?)'
  );

  const transaction = db.transaction(() => {
    for (const [title, category, price, description] of catalog) {
      const key = `${category}:${title}`;
      const exists = db.prepare(
        'SELECT 1 FROM catalog_seed WHERE seed_key=?'
      ).get(key);

      if (exists) continue;

      insertProduct.run(
        seller.id,
        title,
        description,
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