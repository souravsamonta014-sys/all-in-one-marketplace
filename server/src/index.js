import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Razorpay from 'razorpay';
import crypto from 'node:crypto';
import db from './db.js';
import { auth, allow } from './auth.js';

const app = express();

const allowedOrigins = [
  'https://all-in-one-marketplace.onrender.com',
  'http://localhost:5173',
  process.env.CLIENT_ORIGIN
].filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '1mb' }));

const secret = process.env.JWT_SECRET || 'dev-only-secret';

// ADMIN ACCOUNT SETUP
function setupAdmin() {
  if (process.env.ADMIN_BOOTSTRAP !== 'true') {
    console.log('Admin bootstrap is disabled.');
    return;
  }

  const email = (
    process.env.ADMIN_EMAIL || 'adminallinone@gmail.com'
  ).trim().toLowerCase();

  const password = process.env.ADMIN_PASSWORD || '';

  if (password.length < 8) {
    console.log('Please set ADMIN_PASSWORD in Render Environment.');
    return;
  }

  const hash = bcrypt.hashSync(password, 12);

  const existing = db.prepare(
    'SELECT id FROM users WHERE email=?'
  ).get(email);

  if (existing) {
    db.prepare(
      "UPDATE users SET name=?, password_hash=?, role='admin' WHERE id=?"
    ).run('ALL IN ONE Admin', hash, existing.id);

    console.log('Admin account updated successfully.');
  } else {
    db.prepare(
      `INSERT INTO users(name,email,password_hash,role)
       VALUES(?,?,?,'admin')`
    ).run('ALL IN ONE Admin', email, hash);

    console.log('Admin account created successfully.');
  }
}

setupAdmin();

// HEALTH CHECK
app.get('/api/health', (_, res) =>
  res.json({ ok: true, app: 'ALL IN ONE' })
);

// REGISTER
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role = 'customer' } = req.body;

    if (!name || !email || !password || password.length < 8) {
      return res.status(400).json({
        error: 'Name, email and password (8+ characters) are required.'
      });
    }

    if (!['customer', 'seller'].includes(role)) {
      return res.status(400).json({ error: 'Invalid account type.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const hash = await bcrypt.hash(password, 12);

    const result = db.prepare(
      'INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)'
    ).run(name.trim(), cleanEmail, hash, role);

    const user = {
      id: Number(result.lastInsertRowid),
      name: name.trim(),
      email: cleanEmail,
      role
    };

    res.json({
      token: jwt.sign(user, secret, { expiresIn: '7d' }),
      user
    });
  } catch (e) {
    res.status(400).json({
      error: e.message.includes('UNIQUE')
        ? 'This email is already registered.'
        : 'Could not create account.'
    });
  }
});

// LOGIN
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = db.prepare(
      'SELECT * FROM users WHERE email=?'
    ).get((email || '').toLowerCase().trim());

    if (!user || !(await bcrypt.compare(password || '', user.password_hash))) {
      return res.status(401).json({
        error: 'Incorrect email or password.'
      });
    }

    if (user.role === 'seller' && user.seller_status === 'blocked') {
      return res.status(403).json({
        error: 'Your seller account is blocked. Please contact the administrator.'
      });
    }

    const safe = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    res.json({
      token: jwt.sign(safe, secret, { expiresIn: '7d' }),
      user: safe
    });
  } catch {
    res.status(500).json({ error: 'Login failed.' });
  }
});

// CURRENT USER
app.get('/api/auth/me', auth, (req, res) =>
  res.json({ user: req.user })
);

// PUBLIC PRODUCTS
app.get('/api/products', (req, res) => {
  const { q = '', category = '' } = req.query;

  const rows = db.prepare(`
    SELECT p.*,u.name AS seller_name
    FROM products p
    JOIN users u ON u.id=p.seller_id
    WHERE p.status='approved'
    AND u.seller_status='active'
    AND (?='' OR p.title LIKE '%'||?||'%' OR p.description LIKE '%'||?||'%')
    AND (?='' OR p.category=?)
    ORDER BY p.created_at DESC
  `).all(q, q, q, category, category);

  res.json(rows);
});

// ADD PRODUCT
app.post('/api/products', auth, allow('seller', 'admin'), (req, res) => {
  if (
    req.user.role === 'seller' &&
    db.prepare('SELECT seller_status FROM users WHERE id=?')
      .get(req.user.id)?.seller_status !== 'active'
  ) {
    return res.status(403).json({
      error: 'Your seller account is blocked.'
    });
  }

  const {
    title,
    description = '',
    category,
    price,
    stock = 0,
    image_url = ''
  } = req.body;

  if (!title || !category || !Number.isFinite(Number(price)) || Number(price) <= 0) {
    return res.status(400).json({
      error: 'Title, category and a valid price are required.'
    });
  }

  const result = db.prepare(`
    INSERT INTO products(
      seller_id,title,description,category,price,stock,image_url,status
    )
    VALUES(?,?,?,?,?,?,?,?)
  `).run(
    req.user.id,
    title,
    description,
    category,
    Number(price),
    Math.max(0, Number(stock)),
    image_url,
    req.user.role === 'admin' ? 'approved' : 'pending'
  );

  res.status(201).json({
    id: Number(result.lastInsertRowid),
    message: req.user.role === 'admin'
      ? 'Product published.'
      : 'Product submitted for admin approval.'
  });
});

// SELLER PRODUCTS
app.get('/api/seller/products', auth, allow('seller', 'admin'), (req, res) => {
  if (
    req.user.role === 'seller' &&
    db.prepare('SELECT seller_status FROM users WHERE id=?')
      .get(req.user.id)?.seller_status !== 'active'
  ) {
    return res.status(403).json({
      error: 'Your seller account is blocked.'
    });
  }

  res.json(
    db.prepare(
      'SELECT * FROM products WHERE seller_id=? ORDER BY created_at DESC'
    ).all(req.user.id)
  );
});

// ADMIN SUMMARY
app.get('/api/admin/summary', auth, allow('admin'), (req, res) => {
  const products = db.prepare('SELECT COUNT(*) n FROM products').get().n;
  const pending = db.prepare("SELECT COUNT(*) n FROM products WHERE status='pending'").get().n;
  const orders = db.prepare('SELECT COUNT(*) n FROM orders').get().n;
  const revenue = db.prepare("SELECT COALESCE(SUM(total),0) n FROM orders WHERE payment_status='paid'").get().n;
  const pendingPayments = db.prepare("SELECT COUNT(*) n FROM orders WHERE payment_status='pending'").get().n;
  const blockedSellers = db.prepare("SELECT COUNT(*) n FROM users WHERE role='seller' AND seller_status='blocked'").get().n;

  res.json({ products, pending, orders, revenue, pendingPayments, blockedSellers });
});

// ADMIN PRODUCTS
app.get('/api/admin/products', auth, allow('admin'), (req, res) => {
  res.json(db.prepare(`
    SELECT p.*,u.name seller_name,u.email seller_email
    FROM products p
    JOIN users u ON u.id=p.seller_id
    ORDER BY p.created_at DESC
  `).all());
});

app.patch('/api/admin/products/:id', auth, allow('admin'), (req, res) => {
  const status = req.body.status;

  if (!['approved', 'rejected', 'pending'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  db.prepare('UPDATE products SET status=? WHERE id=?')
    .run(status, req.params.id);

  res.json({ ok: true });
});

// ADMIN ORDERS
app.get('/api/admin/orders', auth, allow('admin'), (req, res) => {
  res.json(db.prepare(`
    SELECT o.*,u.name customer_name,u.email,
    (SELECT GROUP_CONCAT(oi.title || ' × ' || oi.quantity, ', ')
     FROM order_items oi WHERE oi.order_id=o.id) AS items
    FROM orders o
    JOIN users u ON u.id=o.customer_id
    ORDER BY o.created_at DESC
  `).all());
});

app.patch('/api/admin/orders/:id', auth, allow('admin'), (req, res) => {
  const status = req.body.status;

  if (!['placed', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid order status.' });
  }

  const result = db.prepare(
    'UPDATE orders SET order_status=? WHERE id=?'
  ).run(status, req.params.id);

  if (!result.changes) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  res.json({ ok: true });
});

// ADMIN SELLERS
app.get('/api/admin/sellers', auth, allow('admin'), (req, res) => {
  res.json(db.prepare(`
    SELECT u.id,u.name,u.email,u.created_at,u.seller_status,
    COUNT(p.id) AS product_count
    FROM users u
    LEFT JOIN products p ON p.seller_id=u.id
    WHERE u.role='seller'
    GROUP BY u.id
    ORDER BY u.created_at DESC
  `).all());
});

app.patch('/api/admin/sellers/:id', auth, allow('admin'), (req, res) => {
  const status = req.body.status;

  if (!['active', 'blocked'].includes(status)) {
    return res.status(400).json({
      error: 'Seller status must be active or blocked.'
    });
  }

  const result = db.prepare(
    "UPDATE users SET seller_status=? WHERE id=? AND role='seller'"
  ).run(status, req.params.id);

  if (!result.changes) {
    return res.status(404).json({ error: 'Seller not found.' });
  }

  res.json({ ok: true, status });
});

// ADMIN PAYMENT STATUS
app.patch('/api/admin/orders/:id/payment', auth, allow('admin'), (req, res) => {
  const status = req.body.status;

  if (!['pending', 'paid', 'failed', 'refunded'].includes(status)) {
    return res.status(400).json({ error: 'Invalid payment status.' });
  }

  const result = db.prepare(
    'UPDATE orders SET payment_status=? WHERE id=?'
  ).run(status, req.params.id);

  if (!result.changes) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  res.json({ ok: true, status });
});

// CREATE ORDER
app.post('/api/orders', auth, (req, res) => {
  const { items, address, payment_method = 'cod' } = req.body;

  if (!Array.isArray(items) || !items.length || !address?.trim()) {
    return res.status(400).json({
      error: 'Cart and delivery address are required.'
    });
  }

  if (!['cod', 'razorpay'].includes(payment_method)) {
    return res.status(400).json({ error: 'Invalid payment method.' });
  }

  const get = db.prepare(
    "SELECT * FROM products WHERE id=? AND status='approved'"
  );

  let total = 0;
  const clean = [];

  for (const item of items) {
    const p = get.get(Number(item.product_id));
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));

    if (!p || p.stock < qty) {
      return res.status(400).json({
        error: 'A product is unavailable or has insufficient stock.'
      });
    }

    total += p.price * qty;
    clean.push({ p, qty });
  }

  if (
    payment_method === 'razorpay' &&
    (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET)
  ) {
    return res.status(503).json({
      error: 'Online payment is not configured yet. Please use Cash on Delivery.'
    });
  }

  const create = db.transaction(() => {
    const o = db.prepare(`
      INSERT INTO orders(
        customer_id,total,payment_method,payment_status,address
      )
      VALUES(?,?,?,?,?)
    `).run(req.user.id, total, payment_method, 'pending', address.trim());

    const orderId = Number(o.lastInsertRowid);

    const insert = db.prepare(`
      INSERT INTO order_items(
        order_id,product_id,seller_id,title,quantity,price
      )
      VALUES(?,?,?,?,?,?)
    `);

    const stock = db.prepare('UPDATE products SET stock=stock-? WHERE id=?');

    for (const x of clean) {
      insert.run(orderId, x.p.id, x.p.seller_id, x.p.title, x.qty, x.p.price);
      stock.run(x.qty, x.p.id);
    }

    return orderId;
  });

  const orderId = create();

  if (payment_method === 'cod') {
    return res.status(201).json({
      orderId, total, payment_method, status: 'placed'
    });
  }

  try {
    const rz = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });

    rz.orders.create({
      amount: Math.round(total * 100),
      currency: 'INR',
      receipt: `aio_${orderId}`
    })
      .then(r => res.status(201).json({
        orderId, total, payment_method, razorpayOrder: r,
        keyId: process.env.RAZORPAY_KEY_ID
      }))
      .catch(() => res.status(500).json({
        error: 'Could not start online payment.'
      }));
  } catch {
    res.status(500).json({
      error: 'Could not start online payment.'
    });
  }
});

// VERIFY RAZORPAY PAYMENT
app.post('/api/payments/verify', auth, (req, res) => {
  const {
    orderId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature
  } = req.body;

  const secretKey = process.env.RAZORPAY_KEY_SECRET;

  if (!secretKey) {
    return res.status(503).json({
      error: 'Payment verification is not configured.'
    });
  }

  const expected = crypto.createHmac('sha256', secretKey)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const expectedBuffer = Buffer.from(expected);
  const receivedBuffer = Buffer.from(razorpay_signature || '');

  if (
    expectedBuffer.length !== receivedBuffer.length ||
    !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
  ) {
    return res.status(400).json({
      error: 'Payment verification failed.'
    });
  }

  const result = db.prepare(
    "UPDATE orders SET payment_status='paid' WHERE id=? AND customer_id=? AND payment_method='razorpay'"
  ).run(orderId, req.user.id);

  if (!result.changes) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  res.json({ ok: true });
});

// CUSTOMER ORDERS
app.get('/api/orders/mine', auth, (req, res) => {
  res.json(
    db.prepare(
      'SELECT * FROM orders WHERE customer_id=? ORDER BY created_at DESC'
    ).all(req.user.id)
  );
});

// START SERVER
const port = process.env.PORT || 5000;

app.listen(port, () =>
  console.log(`ALL IN ONE API running on port ${port}`)
);