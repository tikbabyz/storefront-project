import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Product } from './SellerDashboard';
import { Modal } from './Modal';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

export interface OrderItemType {
  id: number;
  product: number;
  product_title: string;
  quantity: number;
  price_at_purchase: string;
}

export interface OrderType {
  id: number;
  total_amount: string;
  created_at: string;
  items: OrderItemType[];
}

export const BuyerDashboard = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<{product: Product, quantity: number}[]>([]);
  const [activeTab, setActiveTab] = useState<'marketplace' | 'history'>('marketplace');
  const [orders, setOrders] = useState<OrderType[]>([]);
  const auth = useContext(AuthContext);
  
  const [modalState, setModalState] = useState<{isOpen: boolean, title: string, message: string, type: 'info'|'success'|'danger'}>({
    isOpen: false, title: '', message: '', type: 'info'
  });

  const showModal = (title: string, message: string, type: 'info'|'success'|'danger' = 'info') => {
    setModalState({ isOpen: true, title, message, type });
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get<Product[]>(`${API_BASE_URL}/products/`);
        setProducts(response.data);
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    if (activeTab === 'history') {
      const fetchOrders = async () => {
        try {
          const response = await axios.get<OrderType[]>(`${API_BASE_URL}/orders/history/`, {
            headers: { Authorization: `Bearer ${auth?.token}` }
          });
          setOrders(response.data);
        } catch (error) {
          console.error('Error fetching orders:', error);
        }
      };
      fetchOrders();
    }
  }, [activeTab, auth?.token]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock_quantity) {
          showModal('Stock Limit Reached', 'Not enough stock available', 'danger');
          return prev;
        }
        return prev.map(item => 
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const checkout = async () => {
    if (cart.length === 0) return showModal('Cart Empty', 'Your cart is empty', 'info');
    
    try {
      const items = cart.map(item => ({
        product_id: item.product.id,
        quantity: item.quantity
      }));

      await axios.post(`${API_BASE_URL}/checkout/`, { items }, {
        headers: { Authorization: `Bearer ${auth?.token}` }
      });
      
      showModal('Success!', 'Order placed successfully! 🎉', 'success');
      setCart([]);
      
      // Refresh stock
      const response = await axios.get<Product[]>(`${API_BASE_URL}/products/`);
      setProducts(response.data);
    } catch (error) {
      console.error('Checkout failed:', error);
      showModal('Error', 'Checkout failed. Please try again.', 'danger');
    }
  };

  const filteredProducts = products.filter(p => 
    p.title.toLowerCase().includes(search.toLowerCase()) || 
    p.description.toLowerCase().includes(search.toLowerCase())
  );

  const cartTotal = cart.reduce((total, item) => total + (parseFloat(item.product.unit_price) * item.quantity), 0);

  return (
    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '30px', alignItems: 'start' }}>
      
      {/* Main Content Section */}
      <div>
        <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '15px' }}>
          <button 
            onClick={() => setActiveTab('marketplace')} 
            className={`btn ${activeTab === 'marketplace' ? 'btn-primary' : ''}`}
            style={{ background: activeTab === 'marketplace' ? '' : 'transparent', color: activeTab === 'marketplace' ? '#fff' : 'var(--text-secondary)' }}
          >
            Marketplace
          </button>
          <button 
            onClick={() => setActiveTab('history')} 
            className={`btn ${activeTab === 'history' ? 'btn-primary' : ''}`}
            style={{ background: activeTab === 'history' ? '' : 'transparent', color: activeTab === 'history' ? '#fff' : 'var(--text-secondary)' }}
          >
            Order History
          </button>
        </div>

        {activeTab === 'marketplace' ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '2rem', color: 'var(--text-primary)' }}>Marketplace</h2>
          <input 
            type="text" 
            placeholder="Search products..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            style={{ width: '300px', background: 'rgba(255,255,255,0.05)' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {filteredProducts.map(product => (
            <div key={product.id} className="glass-panel" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column', transition: 'transform 0.3s ease, box-shadow 0.3s ease' }} 
                 onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.5)'; }}
                 onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--glass-shadow)'; }}>
              
              {product.image ? (
                <img src={product.image} alt={product.title} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '200px', background: 'linear-gradient(135deg, #1e293b, #0f172a)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ color: '#64748b', fontSize: '3rem' }}>📸</span>
                </div>
              )}
              
              <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{product.title}</h3>
                  <span style={{ color: 'var(--accent-color)', fontWeight: '700', fontSize: '1.2rem' }}>${product.unit_price}</span>
                </div>
                
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '15px', flex: 1, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {product.description}
                </p>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {product.stock_quantity > 0 ? (
                    <span className="badge badge-success">{product.stock_quantity} in stock</span>
                  ) : (
                    <span className="badge badge-danger">Out of stock</span>
                  )}
                  
                  <button 
                    onClick={() => addToCart(product)} 
                    disabled={product.stock_quantity === 0}
                    className={`btn ${product.stock_quantity === 0 ? 'btn-disabled' : 'btn-primary'}`}
                    style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredProducts.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '50px', color: 'var(--text-secondary)' }}>
              No products found matching "{search}"
            </div>
          )}
        </div>
        </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h2 style={{ fontSize: '2rem', color: 'var(--text-primary)', marginBottom: '10px' }}>Your Purchase History</h2>
            {orders.length === 0 ? (
              <div className="glass-panel" style={{ textAlign: 'center', padding: '50px', color: 'var(--text-secondary)' }}>
                You haven't made any purchases yet.
              </div>
            ) : (
              orders.map(order => (
                <div key={order.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      Order ID: <strong>#{order.id}</strong> <br/>
                      <span style={{ fontSize: '0.85rem' }}>{new Date(order.created_at).toLocaleString()}</span>
                    </span>
                    <span style={{ color: 'var(--primary-color)', fontSize: '1.2rem', fontWeight: 'bold' }}>
                      Total: ${order.total_amount}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gap: '10px' }}>
                    {order.items.map(item => (
                      <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '8px' }}>
                        <span>{item.product_title} <span style={{ color: 'var(--text-secondary)' }}>x{item.quantity}</span></span>
                        <span>${item.price_at_purchase}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Cart Sidebar */}
      <div className="glass-panel" style={{ position: 'sticky', top: '100px' }}>
        <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '15px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          🛒 Shopping Cart
        </h3>
        
        {cart.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '30px 0' }}>Your cart is empty.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {cart.map(item => (
              <div key={item.product.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.2)', padding: '10px 15px', borderRadius: '8px' }}>
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: '0.95rem', margin: 0 }}>{item.product.title}</h4>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>${item.product.unit_price} x {item.quantity}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <span style={{ fontWeight: '600', color: 'var(--primary-color)' }}>
                    ${(parseFloat(item.product.unit_price) * item.quantity).toFixed(2)}
                  </span>
                  <button onClick={() => removeFromCart(item.product.id)} style={{ background: 'transparent', border: 'none', color: 'var(--danger-color)', cursor: 'pointer', fontSize: '1.2rem' }}>×</button>
                </div>
              </div>
            ))}
            
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '15px', marginTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '1.2rem', fontWeight: '700' }}>
              <span>Total:</span>
              <span style={{ color: 'var(--success-color)' }}>${cartTotal.toFixed(2)}</span>
            </div>
            
            <button onClick={checkout} className="btn btn-success" style={{ width: '100%', marginTop: '10px', fontSize: '1.1rem', padding: '15px' }}>
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>

      <Modal 
        isOpen={modalState.isOpen} 
        title={modalState.title} 
        message={modalState.message} 
        type={modalState.type}
        onClose={() => setModalState({ ...modalState, isOpen: false })} 
      />
    </div>
  );
};
