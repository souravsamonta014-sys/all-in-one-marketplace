import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Razorpay from 'razorpay';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import db from './db.js';
import { auth, allow } from './auth.js';

const app = express();

// Server folder location
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Image upload folder: server/uploads
const uploadDir = path.resolve(__dirname, '../uploads');
fs.mkdirSync(uploadDir, { recursive: true });

// Image upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + '-' +
      crypto.randomUUID() +
      path.extname(file.originalname);

    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed.'));
    }
  }
});

// Middleware
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174'
  ]
}));

app.use(express.json({ limit: '1mb' }));

// Make uploaded images publicly accessible
app.use('/uploads', express.static(uploadDir));

const secret =
  process.env.JWT_SECRET || 'dev-only-secret-change-me';

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    app: 'ALL IN ONE'
  });
});

// Upload product images
app.post(
  '/api/uploads',
  auth,
  allow('seller', 'admin'),
  (req, res) => {
    upload.array('images', 5)(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          error: err.message
        });
      }

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          error: 'Please select images.'
        });
      }

      const image_urls = req.files.map(
        file => '/uploads/' + file.filename
      );

      res.json({ image_urls });
    });
  }
);

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = 'customer'
    } = req.body;

    if (!name || !email || !password || password.length < 8) {
      return res.status(400).json({
        error: 'Name, email and password (8+ characters) are required.'
      });
    }

    if (!['customer', 'seller'].includes(role)) {
      return res.status(400).json({
        error: 'Invalid account type.'
      });
    }

    const hash = await bcrypt.hash(password, 12);

    const result = db.prepare(
      'INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)'
    ).run(
      name.trim(),
      email.toLowerCase().trim(),
      hash,
      role
    );

    const user = {
      id: Number(result.lastInsertRowid),
      name,
      email: email.toLowerCase().trim(),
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

// Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  const user = db.prepare(
    'SELECT * FROM users WHERE email=?'
  ).get((email || '').toLowerCase().trim());

  if (
    !user ||
    !(await bcrypt.compare(password || '', user.password_hash))
  ) {
    return res.status(401).json({
      error: 'Incorrect email or password.'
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
});

// Current logged-in user
app.get('/api/auth/me', auth, (req, res) => {
  res.json({ user: req.user });
});

// Approved products for shop
app.get('/api/products', (req, res) => {
  const { q = '', category = '' } = req.query;

  const rows = db.prepare(`
    SELECT p.*, u.name AS seller_name
    FROM products p
    JOIN users u ON u.id = p.seller_id
    WHERE p.status = 'approved'
    AND (
      ? = ''
      OR p.title LIKE '%' || ? || '%'
      OR p.description LIKE '%' || ? || '%'
    )
    AND (? = '' OR p.category = ?)
    ORDER BY p.created_at DESC
  `).all(q, q, q, category, category);

  res.json(rows);
});

// Create product
app.post(
  '/api/products',
  auth,
  allow('seller', 'admin'),
  (req, res) => {
    const {
      title,
      description = '',
      category,
      price,
      stock = 0,
      image_url = ''
    } = req.body;

    if (
      !title ||
      !category ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      return res.status(400).json({
        error: 'Title, category and a valid price are required.'
      });
    }

    const result = db.prepare(`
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
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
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
  }
);

// Seller products
app.get(
  '/api/seller/products',
  auth,
  allow('seller', 'admin'),
  (req, res) => {
    const rows = db.prepare(
      'SELECT * FROM products WHERE seller_id=? ORDER BY created_at DESC'
    ).all(req.user.id);

    res.json(rows);
  }
);

// Admin summary
app.get(
  '/api/admin/summary',
  auth,
  allow('admin'),
  (req, res) => {
    const products = db.prepare(
      'SELECT COUNT(*) n FROM products'
    ).get().n;

    const pending = db.prepare(
      "SELECT COUNT(*) n FROM products WHERE status='pending'"
    ).get().n;

    const orders = db.prepare(
      'SELECT COUNT(*) n FROM orders'
    ).get().n;

    const revenue = db.prepare(
      "SELECT COALESCE(SUM(total),0) n FROM orders WHERE payment_status='paid'"
    ).get().n;

    res.json({
      products,
      pending,
      orders,
      revenue
    });
  }
);

// Admin products
app.get(
  '/api/admin/products',
  auth,
  allow('admin'),
  (req, res) => {
    const rows = db.prepare(`
      SELECT
        p.*,
        u.name AS seller_name,
        u.email AS seller_email
      FROM products p
      JOIN users u ON u.id = p.seller_id
      ORDER BY p.created_at DESC
    `).all();

    res.json(rows);
  }
);

// Approve or reject product
app.patch(
  '/api/admin/products/:id',
  auth,
  allow('admin'),
  (req, res) => {
    const status = req.body.status;

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({
        error: 'Invalid status.'
      });
    }

    db.prepare(
      'UPDATE products SET status=? WHERE id=?'
    ).run(status, req.params.id);

    res.json({ ok: true });
  }
);

// Admin orders
app.get(
  '/api/admin/orders',
  auth,
  allow('admin'),
  (req, res) => {
    const rows = db.prepare(`
      SELECT
        o.*,
        u.name AS customer_name,
        u.email,
        (
          SELECT GROUP_CONCAT(
            oi.title || ' × ' || oi.quantity,
            ', '
          )
          FROM order_items oi
          WHERE oi.order_id = o.id
        ) AS items
      FROM orders o
      JOIN users u ON u.id = o.customer_id
      ORDER BY o.created_at DESC
    `).all();

    res.json(rows);
  }
);

// Update order status
app.patch(
  '/api/admin/orders/:id',
  auth,
  allow('admin'),
  (req, res) => {
    const status = req.body.status;

    if (
      !['placed', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)
    ) {
      return res.status(400).json({
        error: 'Invalid order status.'
      });
    }

    const result = db.prepare(
      'UPDATE orders SET order_status=? WHERE id=?'
    ).run(status, req.params.id);

    if (!result.changes) {
      return res.status(404).json({
        error: 'Order not found.'
      });
    }

    res.json({ ok: true });
  }
);

// Admin seller directory
app.get(
  '/api/admin/sellers',
  auth,
  allow('admin'),
  (req, res) => {
    const rows = db.prepare(`
      SELECT
        u.id,
        u.name,
        u.email,
        u.created_at,
        COUNT(p.id) AS product_count
      FROM users u
      LEFT JOIN products p ON p.seller_id = u.id
      WHERE u.role = 'seller'
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `).all();

    res.json(rows);
  }
);

// Create order
app.post('/api/orders', auth, (req, res) => {
  const {
    items,
    address,
    payment_method = 'cod'
  } = req.body;

  if (
    !Array.isArray(items) ||
    !items.length ||
    !address?.trim()
  ) {
    return res.status(400).json({
      error: 'Cart and delivery address are required.'
    });
  }

  if (!['cod', 'razorpay'].includes(payment_method)) {
    return res.status(400).json({
      error: 'Invalid payment method.'
    });
  }

  const get = db.prepare(
    "SELECT * FROM products WHERE id=? AND status='approved'"
  );

  let total = 0;
  const clean = [];

  for (const item of items) {
    const p = get.get(Number(item.product_id));
    const qty = Math.max(
      1,
      Math.floor(Number(item.quantity) || 1)
    );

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
    !process.env.RAZORPAY_KEY_ID
  ) {
    return res.status(503).json({
      error: 'Online payment is not configured yet. Please use Cash on Delivery.'
    });
  }

  const create = db.transaction(() => {
    const o = db.prepare(`
      INSERT INTO orders
      (
        customer_id,
        total,
        payment_method,
        payment_status,
        address
      )
      VALUES (?, ?, ?, ?, ?)
    `).run(
      req.user.id,
      total,
      payment_method,
      'pending',
      address.trim()
    );

    const orderId = Number(o.lastInsertRowid);

    const insert = db.prepare(`
      INSERT INTO order_items
      (order_id, product_id, seller_id, title, quantity, price)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const stock = db.prepare(
      'UPDATE products SET stock=stock-? WHERE id=?'
    );

    for (const x of clean) {
      insert.run(
        orderId,
        x.p.id,
        x.p.seller_id,
        x.p.title,
        x.qty,
        x.p.price
      );

      stock.run(x.qty, x.p.id);
    }

    return orderId;
  });

  const orderId = create();

  if (payment_method === 'cod') {
    return res.status(201).json({
      orderId,
      total,
      payment_method,
      status: 'placed'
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
      .then(r => {
        res.status(201).json({
          orderId,
          total,
          payment_method,
          razorpayOrder: r,
          keyId: process.env.RAZORPAY_KEY_ID
        });
      })
      .catch(() => {
        res.status(500).json({
          error: 'Could not start online payment.'
        });
      });

  } catch {
    res.status(500).json({
      error: 'Online payment setup error.'
    });
  }
});

// Verify Razorpay payment
app.post('/api/payments/verify', auth, (req, res) => {
  const {
    orderId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature
  } = req.body;

  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (
    !process.env.RAZORPAY_KEY_SECRET ||
    expected !== razorpay_signature
  ) {
    return res.status(400).json({
      error: 'Payment verification failed.'
    });
  }

  db.prepare(`
    UPDATE orders
    SET payment_status='paid'
    WHERE id=? AND customer_id=?
  `).run(orderId, req.user.id);

  res.json({ ok: true });
});

// Customer orders
app.get('/api/orders/mine', auth, (req, res) => {
  const rows = db.prepare(`
    SELECT *
    FROM orders
    WHERE customer_id=?
    ORDER BY created_at DESC
  `).all(req.user.id);

  res.json(rows);
});

// Start server
const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(
    `ALL IN ONE API running at http://localhost:${port}`
  );
});