import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Modal } from './Modal';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

export interface Product {
  id: number;
  title: string;
  description: string;
  unit_price: string;
  stock_quantity: number;
  image?: string;
  seller?: number;
}

export const SellerDashboard = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isFormVisible, setIsFormVisible] = useState(false);

  const [modalState, setModalState] = useState<{
    isOpen: boolean; title: string; message: string; type: 'info'|'success'|'danger'|'confirm'; onConfirm?: () => void
  }>({
    isOpen: false, title: '', message: '', type: 'info'
  });

  const showModal = (title: string, message: string, type: 'info'|'success'|'danger'|'confirm' = 'info', onConfirm?: () => void) => {
    setModalState({ isOpen: true, title, message, type, onConfirm });
  };

  useEffect(() => {
    fetchMyProducts();
  }, []);

  const fetchMyProducts = async () => {
    try {
      const response = await axios.get<Product[]>(`${API_BASE_URL}/products/?my_products=true`);
      setProducts(response.data); 
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleEditClick = (product: Product) => {
    setEditingId(product.id);
    setTitle(product.title);
    setDescription(product.description);
    setPrice(product.unit_price);
    setStock(product.stock_quantity.toString());
    setImage(null);
    setIsFormVisible(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setPrice('');
    setStock('');
    setImage(null);
    setIsFormVisible(false);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('unit_price', price);
      formData.append('stock_quantity', stock);
      if (image) {
        formData.append('image', image);
      }

      if (editingId) {
        await axios.patch(`${API_BASE_URL}/products/${editingId}/`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await axios.post(`${API_BASE_URL}/products/`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      
      cancelEdit();
      fetchMyProducts();
      showModal('Success', 'Product saved successfully!', 'success');
    } catch (error) {
      console.error('Error saving product:', error);
      showModal('Error', 'Failed to save product.', 'danger');
    }
  };

  const handleDelete = (id: number) => {
    showModal('Confirm Deletion', 'Are you sure you want to delete this product?', 'confirm', async () => {
      try {
        await axios.delete(`${API_BASE_URL}/products/${id}/`);
        fetchMyProducts();
        showModal('Deleted', 'Product has been deleted.', 'success');
      } catch (error) {
        console.error('Error deleting product', error);
        showModal('Error', 'Failed to delete product', 'danger');
      }
    });
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h2 style={{ fontSize: '2rem', color: 'var(--text-primary)' }}>Seller Dashboard</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your inventory and product listings.</p>
        </div>
        {!isFormVisible && (
          <button onClick={() => setIsFormVisible(true)} className="btn btn-primary">
            + Add New Product
          </button>
        )}
      </div>

      {isFormVisible && (
        <div className="glass-panel animate-slide-up" style={{ marginBottom: '40px', maxWidth: '600px', margin: '0 auto 40px' }}>
          <h3 style={{ marginBottom: '20px', color: 'var(--accent-color)', fontSize: '1.5rem' }}>
            {editingId ? 'Edit Product' : 'Add New Product'}
          </h3>
          <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Title</label>
                <input type="text" placeholder="Product title" value={title} onChange={e => setTitle(e.target.value)} required />
              </div>
              
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Description</label>
                <textarea placeholder="Describe your product..." value={description} onChange={e => setDescription(e.target.value)} rows={4} />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Unit Price ($)</label>
                <input type="number" min="0" step="0.01" placeholder="0.00" value={price} onChange={e => setPrice(e.target.value)} required />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Stock Quantity</label>
                <input type="number" min="0" placeholder="0" value={stock} onChange={e => setStock(e.target.value)} required />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Product Image</label>
                <input type="file" accept="image/*" onChange={e => setImage(e.target.files ? e.target.files[0] : null)} style={{ padding: '8px' }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                {editingId ? 'Save Changes' : 'Publish Product'}
              </button>
              <button type="button" onClick={cancelEdit} className="btn" style={{ flex: 1, background: 'rgba(255,255,255,0.1)', color: 'white' }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <h3 style={{ marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>Your Products ({products.length})</h3>
      
      {products.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '50px' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>You haven't listed any products yet.</p>
          {!isFormVisible && (
            <button onClick={() => setIsFormVisible(true)} className="btn btn-primary" style={{ marginTop: '20px' }}>List your first product</button>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {products.map(product => (
            <div key={product.id} className="glass-panel" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              {product.image ? (
                <img src={product.image} alt={product.title} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '180px', background: 'linear-gradient(135deg, #1e293b, #0f172a)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ color: '#64748b', fontSize: '2rem' }}>No Image</span>
                </div>
              )}
              
              <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h4 style={{ fontSize: '1.2rem', marginBottom: '5px' }}>{product.title}</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '15px', flex: 1, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {product.description}
                </p>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                  <span style={{ color: 'var(--accent-color)', fontWeight: '700', fontSize: '1.1rem' }}>${product.unit_price}</span>
                  <span className={product.stock_quantity > 0 ? "badge badge-success" : "badge badge-danger"}>
                    {product.stock_quantity > 0 ? `Stock: ${product.stock_quantity}` : 'Out of stock'}
                  </span>
                </div>
                
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={() => handleEditClick(product)} className="btn" style={{ flex: 1, background: 'rgba(245, 158, 11, 0.2)', color: '#f59e0b', padding: '8px' }}>Edit</button>
                  <button onClick={() => handleDelete(product.id)} className="btn" style={{ flex: 1, background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', padding: '8px' }}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal 
        isOpen={modalState.isOpen} 
        title={modalState.title} 
        message={modalState.message} 
        type={modalState.type}
        onConfirm={modalState.onConfirm}
        onClose={() => setModalState({ ...modalState, isOpen: false })} 
      />
    </div>
  );
};
