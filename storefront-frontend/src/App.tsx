import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { SellerDashboard } from './components/SellerDashboard';
import { BuyerDashboard } from './components/BuyerDashboard';
import { ProductDetail } from './components/ProductDetail';
import { useContext, useState } from 'react';
import { Modal } from './components/Modal';
import './index.css';

// Component to handle dynamic routing based on role
const HomeRoute = () => {
  const auth = useContext(AuthContext);
  
  if (!auth?.token) {
    return (
      <div style={{ textAlign: 'center', marginTop: '10vh' }} className="animate-slide-up">
        <h1 style={{ fontSize: '3rem', color: 'var(--text-primary)', marginBottom: '1rem' }}>
          Welcome to <span style={{ color: 'var(--accent-color)' }}>StoreFront</span>
        </h1>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto 2rem' }}>
          A premium marketplace where sellers and buyers meet.
        </p>
        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
          <Link to="/login" className="btn btn-primary" style={{ textDecoration: 'none' }}>Login</Link>
          <Link to="/register" className="btn" style={{ textDecoration: 'none', background: 'rgba(255,255,255,0.1)', color: 'white' }}>Register</Link>
        </div>
      </div>
    );
  }

  if (auth.user?.role === 'Seller') return <SellerDashboard />;
  if (auth.user?.role === 'Buyer') return <BuyerDashboard />;
  
  return <div style={{ textAlign: 'center', marginTop: '50px' }}>Invalid Role</div>;
};

// Application Shell with Glassmorphism Header
const AppShell = () => {
  const auth = useContext(AuthContext);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  return (
    <>
      <header style={{ 
        position: 'sticky', 
        top: 0, 
        zIndex: 100, 
        background: 'rgba(15, 23, 42, 0.8)', 
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Link to="/" style={{ textDecoration: 'none', color: 'var(--text-primary)', fontSize: '1.5rem', fontWeight: '700', letterSpacing: '-0.5px' }}>
          Store<span style={{ color: 'var(--primary-color)' }}>Front</span>
        </Link>
        
        <nav style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {auth?.token ? (
            <>
              <span className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#34d399' }}></span>
                {auth.user?.username} ({auth.user?.role})
              </span>
              <button 
                onClick={() => setIsLogoutModalOpen(true)} 
                className="btn" 
                style={{ background: 'transparent', color: 'var(--text-secondary)', padding: '8px 16px', border: '1px solid rgba(255,255,255,0.1)' }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: '500' }}>Login</Link>
              <Link to="/register" className="btn btn-primary" style={{ textDecoration: 'none', padding: '8px 20px' }}>Sign Up</Link>
            </>
          )}
        </nav>
      </header>
      
      <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <Routes>
          <Route path="/" element={<HomeRoute />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/products/:id" element={<ProductDetail />} />
        </Routes>
      </main>

      <Modal 
        isOpen={isLogoutModalOpen} 
        title="Logout" 
        message="Are you sure you want to log out?" 
        type="confirm"
        onConfirm={auth?.logout}
        onClose={() => setIsLogoutModalOpen(false)} 
      />
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppShell />
      </Router>
    </AuthProvider>
  );
}

export default App;