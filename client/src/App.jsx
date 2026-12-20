import React, { useEffect, useMemo, useState } from 'react';
import {
  Search, ShoppingCart, Store, User, Plus, Package, ShieldCheck,
  LogOut, Trash2, CheckCircle, Users, ClipboardList, RefreshCw,
  Heart, Menu, X, Star, ArrowRight, Truck, CreditCard, MapPin,
  ShoppingBag, Eye, ChevronRight, Tag, LayoutDashboard
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const categories = [
  'All', 'Fashion', 'Electronics', 'Mobile Phones', 'Smartwatch',
  'Home & Kitchen', 'Beauty', 'Footwear', 'Accessories', 'Toys',
  'Grocery', 'Men Clothing', 'Women Clothing', 'T-Shirts',
  'Pants', 'Shoes', 'Bags'
];

const money = value =>
  '₹' + Number(value || 0).toLocaleString('en-IN');

const productImages = product => {
  if (!product?.image_url) return [];
  try {
    const images = JSON.parse(product.image_url);
    if (Array.isArray(images)) return images.filter(Boolean);
  } catch {}
  return [product.image_url];
};

const imageSrc = url => {
  if (!url) return '';
  return url.startsWith('http')
    ? url
    : `${API.replace(/\/api\/?$/, '')}${url}`;
};

const emptyProduct = () => ({
  title: '',
  description: '',
  category: 'Fashion',
  price: '',
  stock: '10',
  image_url: ''
});

async function request(path, options = {}) {
  const token = localStorage.getItem('aio_token');
  const headers = { ...(options.headers || {}) };

  if (token) headers.Authorization = `Bearer ${token}`;

  if (!(options.body instanceof FormData) && options.body) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || data.message || 'Something went wrong.');
  }

  return data;
}

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('aio_wishlist') || '[]');
    } catch {
      return [];
    }
  });

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('aio_user') || 'null');
    } catch {
      return null;
    }
  });

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [view, setView] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'customer'
  });

  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const [sellerProducts, setSellerProducts] = useState([]);
  const [newProduct, setNewProduct] = useState(emptyProduct());
  const [productFiles, setProductFiles] = useState([]);
  const [sellerLoading, setSellerLoading] = useState(false);

  const [adminData, setAdminData] = useState({
    summary: {},
    products: [],
    orders: [],
    sellers: []
  });
  const [adminTab, setAdminTab] = useState('products');
  const [adminLoading, setAdminLoading] = useState(false);

  const [orderMessage, setOrderMessage] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem('aio_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (user?.role === 'seller' && view === 'seller') {
      loadSeller();
    }
    if (user?.role === 'admin' && view === 'admin') {
      loadAdmin();
    }
  }, [view, user]);

  useEffect(() => {
    if (!notice && !error) return;
    const timer = setTimeout(() => {
      setNotice('');
      setError('');
    }, 3500);
    return () => clearTimeout(timer);
  }, [notice, error]);

  async function loadProducts() {
    setLoading(true);
    try {
      const data = await request('/products');
      setProducts(Array.isArray(data) ? data : data.products || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    return products.filter(product => {
      const matchesCategory =
        category === 'All' ||
        String(product.category || '').toLowerCase() === category.toLowerCase();

      const matchesSearch =
        !term ||
        `${product.title || ''} ${product.description || ''} ${product.category || ''}`
          .toLowerCase()
          .includes(term);

      return matchesCategory && matchesSearch;
    });
  }, [products, category, search]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.quantity,
    0
  );

  function showNotice(message) {
    setError('');
    setNotice(message);
  }

  function showError(message) {
    setNotice('');
    setError(message);
  }

  function addToCart(product) {
    if (Number(product.stock ?? 1) < 1) {
      showError('এই পণ্যটি বর্তমানে স্টকে নেই।');
      return;
    }

    setCart(current => {
      const found = current.find(item => item.id === product.id);

      if (found) {
        return current.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { ...product, quantity: 1 }];
    });

    showNotice('পণ্যটি কার্টে যোগ হয়েছে।');
  }

  function updateQuantity(id, quantity) {
    if (quantity < 1) {
      setCart(current => current.filter(item => item.id !== id));
      return;
    }

    setCart(current =>
      current.map(item =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  }

  function toggleWishlist(product) {
    const exists = wishlist.some(item => item.id === product.id);

    setWishlist(current =>
      exists
        ? current.filter(item => item.id !== product.id)
        : [...current, {
            id: product.id,
            title: product.title,
            price: product.price,
            image_url: product.image_url
          }]
    );

    showNotice(exists ? 'Wishlist থেকে সরানো হয়েছে।' : 'Wishlist-এ যোগ হয়েছে।');
  }

  function buyNow(product) {
    setCart([{ ...product, quantity: 1 }]);
    setView('cart');
  }

  function openAuth(mode = 'login') {
    setAuthMode(mode);
    setAuthOpen(true);
    setMobileMenu(false);
  }

  async function submitAuth(event) {
    event.preventDefault();

    try {
      const endpoint = authMode === 'login'
        ? '/auth/login'
        : '/auth/register';

      const data = await request(endpoint, {
        method: 'POST',
        body: JSON.stringify(authForm)
      });

      const token = data.token || data.accessToken;
      const loggedUser = data.user || data;

      if (!token) throw new Error('Login token পাওয়া যায়নি।');

      localStorage.setItem('aio_token', token);
      localStorage.setItem('aio_user', JSON.stringify(loggedUser));

      setUser(loggedUser);
      setAuthOpen(false);
      setAuthForm({
        name: '',
        email: '',
        password: '',
        role: 'customer'
      });

      showNotice('সফলভাবে লগইন হয়েছে।');

      if (loggedUser.role === 'admin') setView('admin');
      else if (loggedUser.role === 'seller') setView('seller');
      else setView('home');
    } catch (err) {
      showError(err.message);
    }
  }

  function logout() {
    localStorage.removeItem('aio_token');
    localStorage.removeItem('aio_user');
    setUser(null);
    setView('home');
    setCart([]);
    showNotice('আপনি লগআউট করেছেন।');
  }

  async function checkout() {
    if (!user) {
      openAuth('login');
      showError('অর্ডার করতে আগে লগইন করুন।');
      return;
    }

    if (!address.trim()) {
      showError('ডেলিভারি ঠিকানা লিখুন।');
      return;
    }

    if (!cart.length) {
      showError('আপনার কার্ট খালি।');
      return;
    }

    setCheckoutLoading(true);

    try {
      const order = await request('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map(item => ({
            product_id: item.id,
            quantity: item.quantity
          })),
          address,
          payment_method: paymentMethod
        })
      });

      if (paymentMethod === 'cod') {
        setCart([]);
        setOrderMessage(
          `আপনার অর্ডার সফল হয়েছে। Order ID: ${order.orderId || order.id || ''}`
        );
        setView('home');
        showNotice('আপনার অর্ডার সফলভাবে সম্পন্ন হয়েছে।');
      } else {
        await startRazorpay(order);
      }
    } catch (err) {
      showError(err.message);
    } finally {
      setCheckoutLoading(false);
    }
  }

  async function startRazorpay(order) {
    if (!window.Razorpay) {
      showError('Online payment এখন পাওয়া যাচ্ছে না। COD ব্যবহার করুন।');
      return;
    }

    const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
    if (!key) {
      showError('Razorpay Key ID সেট করা নেই।');
      return;
    }

    const options = {
      key,
      amount: order.amount,
      currency: order.currency || 'INR',
      name: 'ALL IN ONE Marketplace',
      description: 'Marketplace Order',
      order_id: order.razorpayOrderId || order.razorpay_order_id,
      handler: async response => {
        try {
          await request('/payments/verify', {
            method: 'POST',
            body: JSON.stringify({
              ...response,
              orderId: order.orderId || order.id
            })
          });

          setCart([]);
          setView('home');
          showNotice('Payment সফল হয়েছে।');
        } catch (err) {
          showError(err.message);
        }
      },
      prefill: {
        name: user?.name || '',
        email: user?.email || ''
      },
      theme: { color: '#1769e0' }
    };

    const payment = new window.Razorpay(options);
    payment.open();
  }

  async function loadSeller() {
    setSellerLoading(true);
    try {
      const data = await request('/seller/products');
      setSellerProducts(Array.isArray(data) ? data : data.products || []);
    } catch (err) {
      showError(err.message);
    } finally {
      setSellerLoading(false);
    }
  }

  async function submitProduct(event) {
    event.preventDefault();

    if (!newProduct.title.trim() || !newProduct.price) {
      showError('পণ্যের নাম ও দাম লিখুন।');
      return;
    }

    setSellerLoading(true);

    try {
      let uploadedUrls = [];

      if (productFiles.length) {
        const formData = new FormData();
        productFiles.slice(0, 5).forEach(file => {
          formData.append('images', file);
        });

        const uploadResult = await request('/uploads', {
          method: 'POST',
          body: formData
        });

        uploadedUrls = uploadResult.image_urls || [];
      }

      const imageValue = uploadedUrls.length
        ? JSON.stringify(uploadedUrls)
        : newProduct.image_url;

      await request('/products', {
        method: 'POST',
        body: JSON.stringify({
          ...newProduct,
          price: Number(newProduct.price),
          stock: Number(newProduct.stock || 0),
          image_url: imageValue
        })
      });

      setNewProduct(emptyProduct());
      setProductFiles([]);
      await loadSeller();
      await loadProducts();
      showNotice('পণ্য জমা হয়েছে। Admin অনুমোদনের পর দেখা যাবে।');
    } catch (err) {
      showError(err.message);
    } finally {
      setSellerLoading(false);
    }
  }

  async function loadAdmin() {
    setAdminLoading(true);

    try {
      const [summary, productsData, ordersData, sellersData] =
        await Promise.all([
          request('/admin/summary'),
          request('/admin/products'),
          request('/admin/orders'),
          request('/admin/sellers')
        ]);

      setAdminData({
        summary,
        products: Array.isArray(productsData)
          ? productsData
          : productsData.products || [],
        orders: Array.isArray(ordersData)
          ? ordersData
          : ordersData.orders || [],
        sellers: Array.isArray(sellersData)
          ? sellersData
          : sellersData.sellers || []
      });
    } catch (err) {
      showError(err.message);
    } finally {
      setAdminLoading(false);
    }
  }

  async function updateOrderStatus(id, status) {
    try {
      await request(`/admin/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      await loadAdmin();
      showNotice('অর্ডারের স্ট্যাটাস আপডেট হয়েছে।');
    } catch (err) {
      showError(err.message);
    }
  }

  async function updateProductStatus(id, status) {
    try {
      await request(`/admin/products/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      await loadAdmin();
      await loadProducts();
      showNotice('পণ্যের স্ট্যাটাস আপডেট হয়েছে।');
    } catch (err) {
      showError(err.message);
    }
  }

  function goTo(nextView) {
    setView(nextView);
    setMobileMenu(false);
    setSelectedProduct(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function ProductCard({ product }) {
    const images = productImages(product);
    const wished = wishlist.some(item => item.id === product.id);

    return (
      <article className="product">
        <div className="productimg" onClick={() => setSelectedProduct(product)}>
          {images[0] ? (
            <img src={imageSrc(images[0])} alt={product.title} />
          ) : (
            <div className="image-placeholder">
              <ShoppingBag size={42} />
              <span>ALL IN ONE</span>
            </div>
          )}

          <button
            className={`wishlist-btn ${wished ? 'active' : ''}`}
            onClick={event => {
              event.stopPropagation();
              toggleWishlist(product);
            }}
            aria-label="Wishlist"
          >
            <Heart size={19} fill={wished ? 'currentColor' : 'none'} />
          </button>

          {product.status === 'approved' && (
            <span className="product-tag">Available</span>
          )}
        </div>

        <div className="productinfo">
          <span className="product-category">{product.category}</span>
          <h3 onClick={() => setSelectedProduct(product)}>
            {product.title}
          </h3>
          <div className="product-rating">
            <Star size={14} fill="currentColor" /> 4.5
            <span>Marketplace product</span>
          </div>
          <div className="productbottom">
            <div className="product-price">{money(product.price)}</div>
            <span className="stock-text">
              {Number(product.stock ?? 0) > 0 ? 'In stock' : 'Out of stock'}
            </span>
          </div>
          <div className="product-actions">
            <button
              className="add-cart-btn"
              onClick={() => addToCart(product)}
              disabled={Number(product.stock ?? 1) < 1}
            >
              <ShoppingCart size={16} /> Add to Cart
            </button>
            <button
              className="buy-btn"
              onClick={() => buyNow(product)}
            >
              Buy Now
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="app-shell">
      <header className="top">
        <div className="topinner">
          <button className="mobile-menu-btn" onClick={() => setMobileMenu(!mobileMenu)}>
            {mobileMenu ? <X /> : <Menu />}
          </button>

          <button className="brand" onClick={() => goTo('home')}>
            <span className="brandmark">A</span>
            <span className="brand-copy">
              <strong>ALL IN ONE</strong>
              <small>Marketplace</small>
            </span>
          </button>

          <div className="search">
            <Search size={20} />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search for products, brands and more..."
            />
            {search && (
              <button onClick={() => setSearch('')} aria-label="Clear search">
                <X size={17} />
              </button>
            )}
          </div>

          <nav className={mobileMenu ? 'nav-open' : ''}>
            <button onClick={() => goTo('home')}>
              <Store size={18} /> Home
            </button>

            <button onClick={() => goTo('wishlist')}>
              <Heart size={18} /> Wishlist
              {wishlist.length > 0 && <span className="nav-count">{wishlist.length}</span>}
            </button>

            <button onClick={() => goTo('cart')}>
              <ShoppingCart size={19} /> Cart
              {cartCount > 0 && <span className="nav-count">{cartCount}</span>}
            </button>

            {user?.role === 'seller' && (
              <button onClick={() => goTo('seller')}>
                <Package size={18} /> Seller
              </button>
            )}

            {user?.role === 'admin' && (
              <button onClick={() => goTo('admin')}>
                <ShieldCheck size={18} /> Admin
              </button>
            )}

            {user ? (
              <button className="account-btn" onClick={logout}>
                <LogOut size={18} /> Logout
              </button>
            ) : (
              <button className="account-btn" onClick={() => openAuth('login')}>
                <User size={18} /> Login
              </button>
            )}
          </nav>
        </div>
      </header>

      <div className="category-strip">
        <div className="category-inner">
          {categories.map(item => (
            <button
              key={item}
              className={category === item ? 'selected' : ''}
              onClick={() => {
                setCategory(item);
                goTo('home');
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {(notice || error) && (
        <div className={`notice ${error ? 'error' : ''}`}>
          {error ? <X size={18} /> : <CheckCircle size={18} />}
          {error || notice}
          <button onClick={() => { setNotice(''); setError(''); }}>
            <X size={16} />
          </button>
        </div>
      )}

      <main>
        {view === 'home' && (
          <>
            <section className="hero">
              <div className="hero-content">
                <span className="hero-eyebrow">WELCOME TO ALL IN ONE</span>
                <h1>Everything you need.<br /><span>All in one place.</span></h1>
                <p>Shop your favourite products at great prices.</p>
                <button onClick={() => {
                  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                }}>
                  Explore Products <ArrowRight size={18} />
                </button>
              </div>
              <div className="hero-art">
                <div className="hero-circle">
                  <ShoppingBag size={100} strokeWidth={1.2} />
                  <span>SHOP SMART</span>
                </div>
              </div>
            </section>

            <section className="benefits">
              <div><Truck /><span><strong>Easy Shopping</strong><small>Simple order process</small></span></div>
              <div><ShieldCheck /><span><strong>Secure Experience</strong><small>Protected account access</small></span></div>
              <div><Tag /><span><strong>Great Choices</strong><small>Products across categories</small></span></div>
              <div><CreditCard /><span><strong>Flexible Payment</strong><small>Available payment options</small></span></div>
            </section>

            <section className="catalog" id="catalog">
              <div className="sectionhead">
                <div>
                  <span className="section-eyebrow">OUR COLLECTION</span>
                  <h2>{search ? 'Search Results' : category === 'All' ? 'Featured Products' : category}</h2>
                  <p>{filteredProducts.length} products available</p>
                </div>
                <button className="refresh-btn" onClick={loadProducts}>
                  <RefreshCw size={16} /> Refresh
                </button>
              </div>

              <div className="quick-categories">
                {categories.slice(1, 9).map((item, index) => (
                  <button
                    key={item}
                    className={category === item ? 'active' : ''}
                    onClick={() => setCategory(item)}
                  >
                    <span className="quick-category-icon">
                      {['👕', '💻', '📱', '⌚', '🏠', '✨', '👟', '🎒'][index]}
                    </span>
                    {item}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="loading-state">
                  <RefreshCw className="spin" size={28} />
                  <p>Loading products...</p>
                </div>
              ) : filteredProducts.length ? (
                <div className="products">
                  {filteredProducts.map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <ShoppingBag size={46} />
                  <h3>No products found</h3>
                  <p>Try another search or category.</p>
                  <button onClick={() => { setSearch(''); setCategory('All'); }}>
                    Show all products
                  </button>
                </div>
              )}
            </section>
          </>
        )}

        {view === 'wishlist' && (
          <section className="page-section">
            <div className="sectionhead">
              <div><span className="section-eyebrow">YOUR FAVOURITES</span><h2>My Wishlist</h2></div>
              <span>{wishlist.length} saved items</span>
            </div>
            {wishlist.length ? (
              <div className="products">
                {wishlist.map(item => {
                  const product = products.find(p => p.id === item.id) || item;
                  return <ProductCard key={item.id} product={product} />;
                })}
              </div>
            ) : (
              <div className="empty-state">
                <Heart size={46} />
                <h3>Your wishlist is empty</h3>
                <p>Save products you love and find them here.</p>
                <button onClick={() => goTo('home')}>Explore products</button>
              </div>
            )}
          </section>
        )}

        {view === 'cart' && (
          <section className="page-section">
            <div className="sectionhead">
              <div><span className="section-eyebrow">YOUR SHOPPING</span><h2>Shopping Cart</h2></div>
              <span>{cartCount} items</span>
            </div>

            {!cart.length ? (
              <div className="empty-state">
                <ShoppingCart size={48} />
                <h3>Your cart is empty</h3>
                <p>Looks like you haven't added anything yet.</p>
                <button onClick={() => goTo('home')}>Continue shopping</button>
              </div>
            ) : (
              <div className="checkoutgrid">
                <div className="cart-list">
                  {cart.map(item => {
                    const image = productImages(item)[0];
                    return (
                      <div className="cartrow" key={item.id}>
                        <div className="cart-image">
                          {image ? <img src={imageSrc(image)} alt={item.title} /> : <ShoppingBag />}
                        </div>
                        <div className="cart-details">
                          <h3>{item.title}</h3>
                          <p>{item.category}</p>
                          <strong>{money(item.price)}</strong>
                          <div className="quantity-control">
                            <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                            <span>{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                          </div>
                        </div>
                        <button className="remove-btn" onClick={() => updateQuantity(item.id, 0)}>
                          <Trash2 size={18} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <aside className="summary">
                  <h3>Order Summary</h3>
                  <div><span>Items ({cartCount})</span><strong>{money(cartTotal)}</strong></div>
                  <div><span>Delivery</span><strong className="free-text">As applicable</strong></div>
                  <div className="summary-total"><span>Total</span><strong>{money(cartTotal)}</strong></div>

                  <label>Delivery Address</label>
                  <textarea
                    value={address}
                    onChange={event => setAddress(event.target.value)}
                    placeholder="Enter your full delivery address..."
                    rows="3"
                  />

                  <label>Payment Method</label>
                  <select value={paymentMethod} onChange={event => setPaymentMethod(event.target.value)}>
                    <option value="cod">Cash on Delivery</option>
                    <option value="razorpay">Online Payment (Razorpay)</option>
                  </select>

                  <button className="checkout-btn" onClick={checkout} disabled={checkoutLoading}>
                    {checkoutLoading ? 'Please wait...' : 'Place Order'}
                    <ArrowRight size={18} />
                  </button>
                  <p className="secure-note"><ShieldCheck size={15} /> Secure checkout</p>
                </aside>
              </div>
            )}
          </section>
        )}

        {view === 'seller' && (
          <section className="page-section">
            <div className="sectionhead">
              <div><span className="section-eyebrow">SELLER CENTRE</span><h2>Seller Dashboard</h2></div>
              <button className="refresh-btn" onClick={loadSeller}><RefreshCw size={16} /> Refresh</button>
            </div>

            <div className="sellergrid">
              <form className="formcard" onSubmit={submitProduct}>
                <h3><Plus size={20} /> Add New Product</h3>
                <label>Product Name</label>
                <input value={newProduct.title} onChange={e => setNewProduct({ ...newProduct, title: e.target.value })} placeholder="Enter product name" required />

                <label>Description</label>
                <textarea value={newProduct.description} onChange={e => setNewProduct({ ...newProduct, description: e.target.value })} placeholder="Product description" rows="3" />

                <label>Category</label>
                <select value={newProduct.category} onChange={e => setNewProduct({ ...newProduct, category: e.target.value })}>
                  {categories.filter(c => c !== 'All').map(c => <option key={c}>{c}</option>)}
                </select>

                <div className="form-two">
                  <div><label>Price (₹)</label><input type="number" min="1" value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: e.target.value })} required /></div>
                  <div><label>Stock</label><input type="number" min="0" value={newProduct.stock} onChange={e => setNewProduct({ ...newProduct, stock: e.target.value })} /></div>
                </div>

                <label>Product Images (maximum 5)</label>
                <input type="file" accept="image/*" multiple onChange={e => setProductFiles(Array.from(e.target.files || []).slice(0, 5))} />
                <small>{productFiles.length} image(s) selected</small>

                <button className="primary-btn" type="submit" disabled={sellerLoading}>
                  {sellerLoading ? 'Submitting...' : 'Submit Product'} <Plus size={17} />
                </button>
              </form>

              <div className="seller-products">
                <h3><Package size={20} /> My Products</h3>
                {sellerLoading ? <p>Loading...</p> : sellerProducts.length ? (
                  sellerProducts.map(product => (
                    <div className="listrow" key={product.id}>
                      <div><strong>{product.title}</strong><small>{money(product.price)} · Stock: {product.stock}</small></div>
                      <span className={`pill ${product.status || 'pending'}`}>{product.status || 'pending'}</span>
                    </div>
                  ))
                ) : <div className="empty-small">You haven't added any products yet.</div>}
              </div>
            </div>
          </section>
        )}

        {view === 'admin' && (
          <section className="page-section admin-page">
            <div className="sectionhead">
              <div><span className="section-eyebrow">CONTROL CENTRE</span><h2>Admin Dashboard</h2></div>
              <button className="refresh-btn" onClick={loadAdmin}><RefreshCw size={16} /> Refresh Data</button>
            </div>

            <div className="stats">
              <div><Package /><span><small>Total Products</small><strong>{adminData.summary.products ?? adminData.products.length}</strong></span></div>
              <div><ClipboardList /><span><small>Pending Products</small><strong>{adminData.summary.pending ?? adminData.products.filter(p => p.status === 'pending').length}</strong></span></div>
              <div><ShoppingBag /><span><small>Total Orders</small><strong>{adminData.summary.orders ?? adminData.orders.length}</strong></span></div>
              <div><Users /><span><small>Total Sellers</small><strong>{adminData.summary.sellers ?? adminData.sellers.length}</strong></span></div>
            </div>

            <div className="admintabs">
              <button className={adminTab === 'products' ? 'active' : ''} onClick={() => setAdminTab('products')}><Package size={17} /> Products</button>
              <button className={adminTab === 'orders' ? 'active' : ''} onClick={() => setAdminTab('orders')}><ClipboardList size={17} /> Orders</button>
              <button className={adminTab === 'sellers' ? 'active' : ''} onClick={() => setAdminTab('sellers')}><Users size={17} /> Sellers</button>
            </div>

            {adminLoading ? <div className="loading-state"><RefreshCw className="spin" /> Loading dashboard...</div> : (
              <div className="adminsection">
                {adminTab === 'products' && (
                  <>
                    <h3>Product Management</h3>
                    {adminData.products.length ? adminData.products.map(product => (
                      <div className="listrow admin-listrow" key={product.id}>
                        <div><strong>{product.title}</strong><small>{money(product.price)} · {product.category} · {product.status || 'pending'}</small></div>
                        <div className="admin-actions">
                          <button className="approve-btn" onClick={() => updateProductStatus(product.id, 'approved')}><CheckCircle size={15} /> Approve</button>
                          <button className="reject-btn" onClick={() => updateProductStatus(product.id, 'rejected')}><X size={15} /> Reject</button>
                        </div>
                      </div>
                    )) : <p>No products found.</p>}
                  </>
                )}

                {adminTab === 'orders' && (
                  <>
                    <h3>Order Management</h3>
                    {adminData.orders.length ? adminData.orders.map(order => (
                      <div className="listrow admin-listrow" key={order.id}>
                        <div><strong>Order #{order.id}</strong><small>{money(order.total_amount || order.total)} · {order.status}</small></div>
                        <select value={order.status || 'placed'} onChange={e => updateOrderStatus(order.id, e.target.value)}>
                          {['placed', 'processing', 'shipped', 'delivered', 'cancelled'].map(status => <option key={status} value={status}>{status}</option>)}
                        </select>
                      </div>
                    )) : <p>No orders found.</p>}
                  </>
                )}

                {adminTab === 'sellers' && (
                  <>
                    <h3>Seller Management</h3>
                    {adminData.sellers.length ? adminData.sellers.map(seller => (
                      <div className="listrow" key={seller.id}>
                        <div><strong>{seller.name || seller.email}</strong><small>{seller.email} · {seller.product_count || 0} products</small></div>
                        <span className="pill approved">Seller</span>
                      </div>
                    )) : <p>No sellers found.</p>}
                  </>
                )}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <div className="brand">
              <span className="brandmark">A</span>
              <span className="brand-copy"><strong>ALL IN ONE</strong><small>Marketplace</small></span>
            </div>
            <p>Your marketplace for everyday shopping.</p>
          </div>
          <div><h4>Quick Links</h4><button onClick={() => goTo('home')}>Home</button><button onClick={() => goTo('wishlist')}>Wishlist</button><button onClick={() => goTo('cart')}>Shopping Cart</button></div>
          <div><h4>Account</h4><button onClick={() => user ? goTo(user.role === 'admin' ? 'admin' : user.role === 'seller' ? 'seller' : 'home') : openAuth('login')}>My Account</button><button onClick={() => openAuth('register')}>Create Account</button></div>
        </div>
        <div className="footer-bottom">© {new Date().getFullYear()} ALL IN ONE Marketplace. All rights reserved.</div>
      </footer>

      {selectedProduct && (
        <div className="overlay" onClick={() => setSelectedProduct(null)}>
          <div className="product-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedProduct(null)}><X /></button>
            <div className="modal-product-image">
              {productImages(selectedProduct)[0]
                ? <img src={imageSrc(productImages(selectedProduct)[0])} alt={selectedProduct.title} />
                : <ShoppingBag size={60} />}
            </div>
            <div className="modal-product-info">
              <span className="section-eyebrow">{selectedProduct.category}</span>
              <h2>{selectedProduct.title}</h2>
              <h3>{money(selectedProduct.price)}</h3>
              <p>{selectedProduct.description || 'Product details are not available.'}</p>
              <p className="stock-text">{Number(selectedProduct.stock ?? 0) > 0 ? 'In stock' : 'Out of stock'}</p>
              <button className="primary-btn" onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }}>
                <ShoppingCart size={17} /> Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {authOpen && (
        <div className="overlay" onClick={() => setAuthOpen(false)}>
          <form className="authbox" onSubmit={submitAuth} onClick={e => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setAuthOpen(false)}><X /></button>
            <div className="auth-logo"><span className="brandmark">A</span></div>
            <span className="section-eyebrow">ALL IN ONE MARKETPLACE</span>
            <h2>{authMode === 'login' ? 'Welcome Back' : 'Create Your Account'}</h2>
            <p>{authMode === 'login' ? 'Sign in to continue shopping.' : 'Join our marketplace today.'}</p>

            {authMode === 'register' && (
              <>
                <label>Full Name</label>
                <input value={authForm.name} onChange={e => setAuthForm({ ...authForm, name: e.target.value })} placeholder="Your name" required />
              </>
            )}

            <label>Email Address</label>
            <input type="email" value={authForm.email} onChange={e => setAuthForm({ ...authForm, email: e.target.value })} placeholder="you@example.com" required />

            <label>Password</label>
            <input type="password" value={authForm.password} onChange={e => setAuthForm({ ...authForm, password: e.target.value })} placeholder="Enter password" required />

            {authMode === 'register' && (
              <>
                <label>Account Type</label>
                <select value={authForm.role} onChange={e => setAuthForm({ ...authForm, role: e.target.value })}>
                  <option value="customer">Customer</option>
                  <option value="seller">Seller</option>
                </select>
              </>
            )}

            <button className="primary-btn" type="submit">
              {authMode === 'login' ? 'Sign In' : 'Create Account'} <ArrowRight size={17} />
            </button>

            <p className="auth-switch">
              {authMode === 'login' ? "Don't have an account?" : 'Already have an account?'}
              <button type="button" onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
                {authMode === 'login' ? 'Create account' : 'Sign in'}
              </button>
            </p>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;