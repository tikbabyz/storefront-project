import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Product } from './SellerDashboard';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

export const ProductDetail = () => {
  const { id } = useParams<{id: string}>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get<Product>(`${API_BASE_URL}/products/${id}/`);
        setProduct(response.data);
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) return <div style={{ textAlign: 'center', padding: '50px', color: 'var(--text-secondary)' }}>Loading product details...</div>;
  if (!product) return (
    <div style={{ textAlign: 'center', padding: '50px' }}>
      <h2 style={{ color: 'var(--danger-color)', marginBottom: '20px' }}>Product not found</h2>
      <button onClick={() => navigate('/')} className="btn btn-primary">Return to Store</button>
    </div>
  );

  return (
    <div className="animate-slide-up" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <Link to="/" style={{ color: 'var(--text-secondary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', marginBottom: '20px', fontSize: '0.9rem' }}>
        ← Back to Marketplace
      </Link>
      
      <div className="glass-panel" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', padding: '40px' }}>
        <div style={{ borderRadius: '12px', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.4)', background: '#1e293b' }}>
          {product.image ? (
            <img src={product.image} alt={product.title} style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: '400px' }} />
          ) : (
            <div style={{ width: '100%', height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '4rem' }}>📸</span>
            </div>
          )}
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '15px', color: 'var(--text-primary)', lineHeight: 1.2 }}>
            {product.title}
          </h1>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
            <span style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--accent-color)' }}>
              ${product.unit_price}
            </span>
            {product.stock_quantity > 0 ? (
              <span className="badge badge-success" style={{ fontSize: '1rem', padding: '6px 16px' }}>{product.stock_quantity} in stock</span>
            ) : (
              <span className="badge badge-danger" style={{ fontSize: '1rem', padding: '6px 16px' }}>Out of stock</span>
            )}
          </div>
          
          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '8px', marginBottom: '30px', flex: 1 }}>
            <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Description</h3>
            <p style={{ color: 'var(--text-primary)', lineHeight: 1.6, fontSize: '1.1rem' }}>
              {product.description || 'No description provided.'}
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '15px' }}>
            {/* Note: In a real flow, Add to Cart here would update global state/context. For simplicity, we just prompt the user to use the dashboard cart. */}
            <button 
              onClick={() => navigate('/')} 
              className={`btn ${product.stock_quantity === 0 ? 'btn-disabled' : 'btn-primary'}`} 
              style={{ padding: '15px 30px', fontSize: '1.1rem', flex: 2 }}
              disabled={product.stock_quantity === 0}
            >
              Add to Cart via Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
