import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { Modal } from './Modal';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

export const Register = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Buyer');
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/auth/register/`, {
        username,
        password,
        role
      });
      setModalOpen(true);
    } catch (err) {
      setError('Registration failed. Username may already exist.');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }} className="animate-fade-in">
      <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '20px', color: 'var(--accent-color)', fontSize: '2rem' }}>Create Account</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>Join StoreFront as a Buyer or Seller.</p>
        
        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', padding: '10px', borderRadius: '8px', marginBottom: '20px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div style={{ textAlign: 'left' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Username</label>
            <input 
              type="text" 
              placeholder="Choose a username" 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              required 
            />
          </div>
          
          <div style={{ textAlign: 'left' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Password</label>
            <input 
              type="password" 
              placeholder="Choose a password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
            />
          </div>

          <div style={{ textAlign: 'left' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>I am a...</label>
            <select value={role} onChange={e => setRole(e.target.value)} style={{ cursor: 'pointer' }}>
              <option value="Buyer">🛍️ Buyer</option>
              <option value="Seller">🏪 Seller</option>
            </select>
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }}>Sign Up</button>
        </form>

        <p style={{ marginTop: '20px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: '500' }}>Sign In</Link>
        </p>
      </div>

      <Modal 
        isOpen={modalOpen} 
        title="Success!" 
        message="Registration successful! Please login." 
        type="success"
        onClose={() => { setModalOpen(false); navigate('/login'); }} 
      />
    </div>
  );
};
