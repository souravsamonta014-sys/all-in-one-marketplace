import React, { useEffect, useMemo, useState } from 'react';
import {
  Search, ShoppingBag, Store, User, Plus, Package, ShieldCheck,
  LogOut, Trash2, CheckCircle, Users, ClipboardList, RefreshCw
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const productImages = p => {
  if (!p?.image_url) return [];

  try {
    const images = JSON.parse(p.image_url);
    if (Array.isArray(images)) return images.filter(Boolean);
  } catch {}

  return [p.image_url];
};

const imageSrc = url =>
  url?.startsWith('http')
    ? url
    : `${API.replace(/\/api\/?$/, '')}${url || ''}`;

const categories = [
  'All',
  'Fashion',
  'Electronics',
  'Mobile Phones',
  'Home & Kitchen',
  'Beauty',
  'Footwear',
  'Accessories',
  'Toys',
  'Grocery'
];

const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');

function App() {
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [cart, setCart] = useState([]);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('aio_user') || 'null');
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('aio_token') || '');
  const [view, setView] = useState('home');
  const [modal, setModal] = useState('');
  const [notice, setNotice] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'customer'
  });

  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState('cod');

  const [sellerProducts, setSellerProducts] = useState([]);
  const [adminData, setAdminData] = useState(null);
  const [adminProducts, setAdminProducts] = useState([]);
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminSellers, setAdminSellers] = useState([]);
  const [adminTab, setAdminTab] = useState('products');

  const [newProduct, setNewProduct] = useState({
    title: '',
    description: '',
    category: 'Fashion',
    price: '',
    stock: '10',
    image_url: ''
  });

  const [selectedImages, setSelectedImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState({});

  const request = async (path, options = {}) => {
    const response = await fetch(API + path, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Something went wrong');
    }

    return data;
  };

  const load = async () => {
    try {
      setProducts(await request('/products'));
    } catch (e) {
      setNotice(e.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () => products.filter(p =>
      (cat === 'All' || p.category === cat) &&
      (`${p.title} ${p.description}`.toLowerCase().includes(q.toLowerCase()))
    ),
    [products, cat, q]
  );

  const count = cart.reduce((n, x) => n + x.quantity, 0);
  const total = cart.reduce((n, x) => n + x.price * x.quantity, 0);

  const add = p => {
    setCart(old => {
      const found = old.find(x => x.id === p.id);

      return found
        ? old.map(x =>
            x.id === p.id
              ? { ...x, quantity: Math.min(p.stock, x.quantity + 1) }
              : x
          )
        : [...old, { ...p, quantity: 1 }];
    });

    setNotice('Added to your bag');
  };

  const buyNow = p => {
    if (!p.stock) {
      setNotice('This product is out of stock.');
      return;
    }

    setCart([{ ...p, quantity: 1 }]);
    setView('cart');
  };

  const authSubmit = async e => {
    e.preventDefault();

    try {
      const d = await request(
        `/auth/${modal === 'register' ? 'register' : 'login'}`,
        {
          method: 'POST',
          body: JSON.stringify(form)
        }
      );

      setToken(d.token);
      setUser(d.user);

      localStorage.setItem('aio_token', d.token);
      localStorage.setItem('aio_user', JSON.stringify(d.user));

      setModal('');
      setNotice('Welcome to ALL IN ONE!');
    } catch (e) {
      setNotice(e.message);
    }
  };

  const logout = () => {
    setToken('');
    setUser(null);

    localStorage.removeItem('aio_token');
    localStorage.removeItem('aio_user');

    setView('home');
  };

  const openSeller = async () => {
    try {
      setSellerProducts(await request('/seller/products'));
      setView('seller');
    } catch (e) {
      setNotice(e.message);
    }
  };

  const openAdmin = async () => {
    try {
      const [s, p, o, v] = await Promise.all([
        request('/admin/summary'),
        request('/admin/products'),
        request('/admin/orders'),
        request('/admin/sellers')
      ]);

      setAdminData(s);
      setAdminProducts(p);
      setAdminOrders(o);
      setAdminSellers(v);
      setView('admin');
    } catch (e) {
      setNotice(e.message);
    }
  };

  const refreshAdmin = async () => {
    try {
      const [s, p, o, v] = await Promise.all([
        request('/admin/summary'),
        request('/admin/products'),
        request('/admin/orders'),
        request('/admin/sellers')
      ]);

      setAdminData(s);
      setAdminProducts(p);
      setAdminOrders(o);
      setAdminSellers(v);
      setNotice('Admin data refreshed.');
    } catch (e) {
      setNotice(e.message);
    }
  };

  const updateOrder = async (id, status) => {
    try {
      await request(`/admin/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });

      setAdminOrders(await request('/admin/orders'));
      setAdminData(await request('/admin/summary'));
      setNotice(`Order #${id} updated.`);
    } catch (e) {
      setNotice(e.message);
    }
  };

  const submitProduct = async e => {
    e.preventDefault();

    try {
      let uploadedUrls = [];

      if (selectedImages.length > 0) {
        const data = new FormData();

        selectedImages.forEach(file => {
          data.append('images', file);
        });

        const response = await fetch(API + '/uploads', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: data
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || 'Image upload failed');
        }

        uploadedUrls = result.image_urls || [];

        if (uploadedUrls.length !== selectedImages.length) {
          throw new Error('Not all product images were uploaded. Please try again.');
        }
      }

      await request('/products', {
        method: 'POST',
        body: JSON.stringify({
          ...newProduct,
          image_url: JSON.stringify(uploadedUrls)
        })
      });

      setNotice('Product submitted for approval!');

      setNewProduct({
        title: '',
        description: '',
        category: 'Fashion',
        price: '',
        stock: '10',
        image_url: ''
      });

      setSelectedImages([]);
      setImagePreviews([]);

      setSellerProducts(await request('/seller/products'));
    } catch (e) {
      setNotice(e.message);
    }
  };

  const approve = async (id, status) => {
    try {
      await request(`/admin/products/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });

      setAdminProducts(await request('/admin/products'));
      setAdminData(await request('/admin/summary'));
      setNotice('Product status updated.');

      if (status === 'approved') {
        load();
      }
    } catch (e) {
      setNotice(e.message);
    }
  };

  const checkout = async () => {
    if (!user) {
      setModal('login');
      return;
    }

    if (!cart.length) {
      setNotice('Your bag is empty.');
      return;
    }

    if (!address.trim()) {
      setNotice('Please enter your delivery address.');
      return;
    }

    try {
      const d = await request('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map(x => ({
            product_id: x.id,
            quantity: x.quantity
          })),
          address,
          payment_method: payment
        })
      });

      if (payment === 'cod') {
        setCart([]);
        setView('home');
        setNotice(`Order #${d.orderId} placed successfully!`);
        return;
      }

      if (!window.Razorpay) {
        setNotice('Razorpay checkout script is not available.');
        return;
      }

      const rz = new window.Razorpay({
        key: d.keyId,
        amount: d.razorpayOrder.amount,
        currency: 'INR',
        name: 'ALL IN ONE',
        description: 'Marketplace order',
        order_id: d.razorpayOrder.id,

        handler: async response => {
          try {
            await request('/payments/verify', {
              method: 'POST',
              body: JSON.stringify({
                ...response,
                orderId: d.orderId
              })
            });

            setCart([]);
            setView('home');
            setNotice('Payment successful! Order placed.');
          } catch (e) {
            setNotice(e.message);
          }
        },

        theme: { color: '#7c3aed' }
      });

      rz.open();
    } catch (e) {
      setNotice(e.message);
    }
  };

  return (
    <div className="app">

      <header className="top">
        <div className="topinner">

          <button className="brand" onClick={() => setView('home')}>
            <span className="brandmark">A</span>
            <span>
              ALL IN ONE
              <small>Everything, one place.</small>
            </span>
          </button>

          <div className="search">
            <Search size={18} />
            <input
              placeholder="Search for products, brands and more"
              value={q}
              onChange={e => {
                setQ(e.target.value);
                setView('home');
              }}
            />
          </div>

          <nav>
            <button onClick={() => setView('home')}>
              <ShoppingBag />Shop
            </button>

            {user?.role === 'seller' && (
              <button onClick={openSeller}>
                <Store />Seller
              </button>
            )}

            {user?.role === 'admin' && (
              <button onClick={openAdmin}>
                <ShieldCheck />Admin
              </button>
            )}

            <button onClick={() => setView('cart')} className="cartbtn">
              <ShoppingBag /> Bag <b>{count}</b>
            </button>

            {user ? (
              <button onClick={logout}>
                <LogOut />Logout
              </button>
            ) : (
              <button onClick={() => setModal('login')}>
                <User />Sign in
              </button>
            )}
          </nav>
        </div>
      </header>

      <main>

        {notice && (
          <div className="notice" onClick={() => setNotice('')}>
            {notice} <b>×</b>
          </div>
        )}

        {view === 'home' && (
          <>
            <section className="hero">
              <div>
                <span className="eyebrow">THE MARKETPLACE FOR EVERYONE</span>
                <h1>Good finds.<br /><em>Great prices.</em></h1>
                <p>
                  Discover fashion, electronics, home essentials and more —
                  all in one place.
                </p>

                <button
                  className="primary"
                  onClick={() =>
                    document.getElementById('catalog')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                >
                  Explore products <span>→</span>
                </button>
              </div>

              <div className="heroart">
                <div className="orb orb1"></div>
                <div className="orb orb2"></div>

                <div className="hero-card">
                  <span>✨ CURATED FOR YOU</span>
                  <div className="hero-emoji">🛍️</div>
                  <strong>Shop your way</strong>
                  <small>Everyday essentials, made easy.</small>
                </div>

                <div className="float-tag">New deals every day ↗️</div>
              </div>
            </section>

            <section className="benefits">
              <span>✦ Trusted sellers</span>
              <span>✦ Great value</span>
              <span>✦ Easy returns</span>
              <span>✦ COD available</span>
            </section>

            <section id="catalog" className="catalog">

              <div className="sectionhead">
                <div>
                  <span className="eyebrow">FIND YOUR NEXT FAVOURITE</span>
                  <h2>Shop by category</h2>
                </div>

                <span className="muted">{filtered.length} products</span>
              </div>

              <div className="cats">
                {categories.map((c, i) => (
                  <button
                    className={cat === c ? 'active' : ''}
                    onClick={() => setCat(c)}
                    key={c}
                  >
                    <span>
                      {['✦', '👗', '💻', '📱', '🏠', '💄', '👟', '👜', '🧸', '🥑'][i]}
                    </span>
                    {c}
                  </button>
                ))}
              </div>

              <div className="sectionhead producthead">
                <h2>{cat === 'All' ? 'Popular right now' : cat}</h2>
                <span className="muted">Handpicked for you</span>
              </div>

              <div className="products">
                {filtered.length ? (
                  filtered.map(p => {
                    const images = productImages(p);
                    const activeIndex = Math.min(
                      selectedImageIndex[p.id] || 0,
                      Math.max(images.length - 1, 0)
                    );

                    return (
                      <article
                        className="product"
                        key={p.id}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          height: '100%',
                          minWidth: 0,
                          overflow: 'hidden'
                        }}
                      >

                        <div
                          className="productimg"
                          style={{
                            height: '220px',
                            minHeight: '220px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden'
                          }}
                        >
                          {images.length > 0 ? (
                            <img
                              key={images[activeIndex]}
                              src={imageSrc(images[activeIndex])}
                              alt={p.title}
                              onError={e => {
                                console.log(
                                  'Image loading failed:',
                                  e.currentTarget.src
                                );
                                e.currentTarget.style.display = 'none';
                              }}
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'contain'
                              }}
                            />
                          ) : (
                            <span>✦ No Image</span>
                          )}

                          <label>
                            {p.stock > 0 ? 'In stock' : 'Out of stock'}
                          </label>
                        </div>

                        {images.length > 1 && (
                          <div
                            className="product-thumbnails"
                            style={{
                              display: 'flex',
                              gap: '8px',
                              padding: '10px',
                              overflowX: 'auto',
                              justifyContent: 'center'
                            }}
                          >
                            {images.map((url, index) => (
                              <button
                                type="button"
                                key={index}
                                onClick={() =>
                                  setSelectedImageIndex(old => ({
                                    ...old,
                                    [p.id]: index
                                  }))
                                }
                                style={{
                                  width: '55px',
                                  height: '55px',
                                  minWidth: '55px',
                                  padding: '2px',
                                  overflow: 'hidden',
                                  borderRadius: '8px',
                                  cursor: 'pointer',
                                  border: activeIndex === index
                                    ? '2px solid #7c3aed'
                                    : '1px solid #ddd',
                                  background: '#fff'
                                }}
                              >
                                <img
                                  src={imageSrc(url)}
                                  alt={`${p.title} ${index + 1}`}
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover'
                                  }}
                                />
                              </button>
                            ))}
                          </div>
                        )}

                        <div
                          className="productinfo"
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            flex: 1,
                            padding: '14px'
                          }}
                        >
                          <small>{p.category} · {p.seller_name}</small>

                          <h3>{p.title}</h3>

                          <p
                            style={{
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              minHeight: '40px'
                            }}
                          >
                            {p.description}
                          </p>

                          <div
                            className="productbottom"
                            style={{
                              marginTop: 'auto',
                              paddingTop: '12px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '12px'
                            }}
                          >
                            <strong
                              style={{
                                fontSize: '21px',
                                color: '#171717'
                              }}
                            >
                              {money(p.price)}
                            </strong>

                            <div
                              className="product-actions"
                              style={{
                                display: 'flex',
                                gap: '8px',
                                width: '100%'
                              }}
                            >
                              <button
                                disabled={!p.stock}
                                onClick={() => add(p)}
                                style={{
                                  flex: 1,
                                  minWidth: 0,
                                  padding: '11px 8px',
                                  borderRadius: '9px',
                                  cursor: p.stock ? 'pointer' : 'not-allowed'
                                }}
                              >
                                Add to bag +
                              </button>

                              <button
                                className="buy-now"
                                disabled={!p.stock}
                                onClick={() => buyNow(p)}
                                style={{
                                  flex: 1,
                                  minWidth: 0,
                                  background: '#7c3aed',
                                  color: '#fff',
                                  border: 'none',
                                  padding: '11px 8px',
                                  borderRadius: '9px',
                                  cursor: p.stock ? 'pointer' : 'not-allowed',
                                  fontWeight: 700
                                }}
                              >
                                Buy Now
                              </button>
                            </div>
                          </div>
                        </div>

                      </article>
                    );
                  })
                ) : (
                  <div className="empty">
                    No products found yet. Seller products will appear here after approval.
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {view === 'cart' && (
          <section className="panel">

            <div className="sectionhead">
              <div>
                <span className="eyebrow">YOUR SELECTION</span>
                <h2>Shopping bag</h2>
              </div>

              <button className="textbtn" onClick={() => setView('home')}>
                Continue shopping
              </button>
            </div>

            {!cart.length ? (
              <div className="empty">
                Your bag is waiting for something lovely.
                <button onClick={() => setView('home')}>Start shopping</button>
              </div>
            ) : (
              <div className="checkoutgrid">

                <div>
                  {cart.map(x => (
                    <div className="cartrow" key={x.id}>

                      <div className="cartthumb">
                        {productImages(x).length ? (
                          <img
                            src={imageSrc(productImages(x)[0])}
                            alt={x.title}
                          />
                        ) : '✦'}
                      </div>

                      <div className="grow">
                        <b>{x.title}</b>
                        <small>{money(x.price)} each</small>

                        <div className="qty">
                          <button
                            onClick={() =>
                              setCart(c =>
                                c.map(y =>
                                  y.id === x.id
                                    ? { ...y, quantity: Math.max(1, y.quantity - 1) }
                                    : y
                                )
                              )
                            }
                          >−</button>

                          {x.quantity}

                          <button
                            onClick={() =>
                              setCart(c =>
                                c.map(y =>
                                  y.id === x.id
                                    ? { ...y, quantity: Math.min(x.stock, y.quantity + 1) }
                                    : y
                                )
                              )
                            }
                            disabled={x.quantity >= x.stock}
                          >+</button>

                          <button
                            className="remove"
                            onClick={() =>
                              setCart(c => c.filter(y => y.id !== x.id))
                            }
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>

                      <b>{money(x.price * x.quantity)}</b>
                    </div>
                  ))}
                </div>

                <aside className="summary">
                  <h3>Order summary</h3>

                  <div className="sumline">
                    <span>Subtotal</span><b>{money(total)}</b>
                  </div>

                  <div className="sumline">
                    <span>Delivery</span><b>Calculated later</b>
                  </div>

                  <label>Delivery address</label>

                  <textarea
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="Full address, city, state, PIN code"
                    rows="3"
                  />

                  <label>Payment method</label>

                  <select
                    value={payment}
                    onChange={e => setPayment(e.target.value)}
                  >
                    <option value="cod">Cash on Delivery</option>
                    <option value="razorpay">Online payment (Razorpay)</option>
                  </select>

                  <div className="sumtotal">
                    <span>Total</span><strong>{money(total)}</strong>
                  </div>

                  <button className="primary full" onClick={checkout}>
                    Place order →
                  </button>

                  <small className="muted">
                    Online payment requires gateway setup.
                  </small>
                </aside>

              </div>
            )}
          </section>
        )}

        {view === 'seller' && (
          <section className="panel">

            <div className="sectionhead">
              <div>
                <span className="eyebrow">SELLER STUDIO</span>
                <h2>Your seller dashboard</h2>
              </div>

              <span className="pill">Seller account</span>
            </div>

            <div className="sellergrid">

              <form className="formcard" onSubmit={submitProduct}>
                <h3><Plus /> Add a product</h3>

                {[
                  ['title', 'Product name'],
                  ['description', 'Description'],
                  ['category', 'Category'],
                  ['price', 'Price (₹)'],
                  ['stock', 'Stock quantity']
                ].map(([k, l]) => (
                  <label key={k}>
                    {l}

                    {k === 'category' ? (
                      <select
                        value={newProduct[k]}
                        onChange={e =>
                          setNewProduct({
                            ...newProduct,
                            [k]: e.target.value
                          })
                        }
                      >
                        {categories.slice(1).map(c => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        required={['title', 'price'].includes(k)}
                        type={k === 'price' || k === 'stock' ? 'number' : 'text'}
                        min={k === 'price' || k === 'stock' ? '0' : undefined}
                        value={newProduct[k]}
                        onChange={e =>
                          setNewProduct({
                            ...newProduct,
                            [k]: e.target.value
                          })
                        }
                      />
                    )}
                  </label>
                ))}

                <label>
                  Upload Product Images (Maximum 5)

                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={e => {
                      const files = Array.from(e.target.files || [])
                        .slice(0, 5);

                      setSelectedImages(files);
                      setImagePreviews(
                        files.map(file => URL.createObjectURL(file))
                      );
                    }}
                  />
                </label>

                <div
                  style={{
                    display: 'flex',
                    gap: '10px',
                    flexWrap: 'wrap',
                    margin: '12px 0'
                  }}
                >
                  {imagePreviews.map((src, i) => (
                    <div key={i}>
                      <img
                        src={src}
                        alt="Product preview"
                        style={{
                          width: '90px',
                          height: '90px',
                          objectFit: 'cover',
                          borderRadius: '10px'
                        }}
                      />

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedImages(old =>
                            old.filter((_, index) => index !== i)
                          );

                          setImagePreviews(old =>
                            old.filter((_, index) => index !== i)
                          );
                        }}
                      >×</button>
                    </div>
                  ))}
                </div>

                <button type="submit" className="primary full">
                  Submit for approval
                </button>
              </form>

              <div className="formcard">
                <h3><Package /> My products</h3>

                {sellerProducts.length ? (
                  sellerProducts.map(p => (
                    <div className="listrow" key={p.id}>
                      <span>
                        <b>{p.title}</b>
                        <small>{money(p.price)} · Stock: {p.stock}</small>
                      </span>

                      <span className={`status ${p.status}`}>
                        {p.status}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="empty">
                    You have not submitted any products yet.
                  </div>
                )}
              </div>

            </div>
          </section>
        )}

        {view === 'admin' && (
          <section className="panel adminpanel">

            <div className="sectionhead">
              <div>
                <span className="eyebrow">CONTROL CENTER</span>
                <h2>Admin Dashboard</h2>
                <p className="muted">
                  Manage listings, sellers and customer orders.
                </p>
              </div>

              <div className="adminhead">
                <span className="pill">Administrator</span>

                <button className="refreshbtn" onClick={refreshAdmin}>
                  <RefreshCw size={15} /> Refresh
                </button>
              </div>
            </div>

            {adminData && (
              <div className="stats">
                <div><small>Total products</small><b>{adminData.products}</b></div>
                <div><small>Pending approval</small><b>{adminData.pending}</b></div>
                <div><small>Total orders</small><b>{adminData.orders}</b></div>
                <div><small>Paid revenue</small><b>{money(adminData.revenue)}</b></div>
              </div>
            )}

            <div className="admintabs">
              <button
                className={adminTab === 'products' ? 'selected' : ''}
                onClick={() => setAdminTab('products')}
              >
                <Package size={16} /> Products ({adminProducts.length})
              </button>

              <button
                className={adminTab === 'orders' ? 'selected' : ''}
                onClick={() => setAdminTab('orders')}
              >
                <ClipboardList size={16} /> Orders ({adminOrders.length})
              </button>

              <button
                className={adminTab === 'sellers' ? 'selected' : ''}
                onClick={() => setAdminTab('sellers')}
              >
                <Users size={16} /> Sellers ({adminSellers.length})
              </button>
            </div>

            {adminTab === 'products' && (
              <div className="adminsection">
                <h3>Product moderation</h3>

                {adminProducts.length ? (
                  adminProducts.map(p => (
                    <div className="listrow adminrow" key={p.id}>
                      <span>
                        <b>{p.title}</b>
                        <small>
                          {p.seller_name} · {p.seller_email} ·
                          {' '}{money(p.price)} · {p.category}
                        </small>
                      </span>

                      <span className={`status ${p.status}`}>
                        {p.status}
                      </span>

                      <div className="actions">
                        {p.status !== 'approved' && (
                          <button onClick={() => approve(p.id, 'approved')}>
                            <CheckCircle size={15} /> Approve
                          </button>
                        )}

                        {p.status !== 'rejected' && (
                          <button
                            className="rejectbtn"
                            onClick={() => approve(p.id, 'rejected')}
                          >
                            Reject
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty">No products submitted yet.</div>
                )}
              </div>
            )}

            {adminTab === 'orders' && (
              <div className="adminsection">
                <h3>Order management</h3>

                {adminOrders.length ? (
                  adminOrders.map(o => (
                    <div className="orderadmin" key={o.id}>
                      <div className="orderinfo">
                        <b>Order #{o.id} · {o.customer_name}</b>

                        <small>
                          {o.email} · {new Date(o.created_at + 'Z').toLocaleString()}
                        </small>

                        <small>
                          {o.items || 'Order items'} ·
                          {' '}{o.payment_method?.toUpperCase()} ·
                          {' '}Payment: {o.payment_status}
                        </small>

                        <small className="addressline">{o.address}</small>
                      </div>

                      <strong>{money(o.total)}</strong>

                      <span className={`status ${o.order_status}`}>
                        {o.order_status}
                      </span>

                      <select
                        aria-label={`Order ${o.id} status`}
                        value={o.order_status}
                        onChange={e => updateOrder(o.id, e.target.value)}
                      >
                        <option value="placed">Placed</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  ))
                ) : (
                  <div className="empty">No customer orders yet.</div>
                )}
              </div>
            )}

            {adminTab === 'sellers' && (
              <div className="adminsection">
                <h3>Registered sellers</h3>

                {adminSellers.length ? (
                  adminSellers.map(s => (
                    <div className="listrow" key={s.id}>
                      <span>
                        <b>{s.name}</b>
                        <small>
                          {s.email} · Joined{' '}
                          {new Date(s.created_at + 'Z').toLocaleDateString()}
                        </small>
                      </span>

                      <span className="sellerproductcount">
                        {s.product_count} products
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="empty">No seller accounts registered yet.</div>
                )}
              </div>
            )}

          </section>
        )}

      </main>

      <footer>
        <div className="footbrand">ALL IN ONE</div>
        <p>Everything you need, one marketplace.</p>
        <small>©️ 2026 ALL IN ONE. Built for everyone.</small>
      </footer>

      {modal && (
        <div className="overlay" onClick={() => setModal('')}>
          <form
            className="authbox"
            onClick={e => e.stopPropagation()}
            onSubmit={authSubmit}
          >
            <button
              type="button"
              className="close"
              onClick={() => setModal('')}
            >×</button>

            <span className="eyebrow">WELCOME TO ALL IN ONE</span>

            <h2>
              {modal === 'register' ? 'Create your account' : 'Welcome back'}
            </h2>

            {modal === 'register' && (
              <>
                <label>
                  Your name
                  <input
                    required
                    value={form.name}
                    onChange={e =>
                      setForm({ ...form, name: e.target.value })
                    }
                  />
                </label>

                <label>
                  Account type
                  <select
                    value={form.role}
                    onChange={e =>
                      setForm({ ...form, role: e.target.value })
                    }
                  >
                    <option value="customer">Customer</option>
                    <option value="seller">Seller</option>
                  </select>
                </label>
              </>
            )}

            <label>
              Email
              <input
                required
                type="email"
                value={form.email}
                onChange={e =>
                  setForm({ ...form, email: e.target.value })
                }
              />
            </label>

            <label>
              Password
              <input
                required
                type="password"
                minLength="8"
                value={form.password}
                onChange={e =>
                  setForm({ ...form, password: e.target.value })
                }
              />
            </label>

            <button className="primary full">
              {modal === 'register' ? 'Create account' : 'Sign in'}
            </button>

            <p className="switch">
              {modal === 'register'
                ? 'Already have an account?'
                : 'New to ALL IN ONE?'}
              {' '}

              <button
                type="button"
                onClick={() =>
                  setModal(modal === 'register' ? 'login' : 'register')
                }
              >
                {modal === 'register' ? 'Sign in' : 'Create account'}
              </button>
            </p>

          </form>
        </div>
      )}

    </div>
  );
}

export default App;