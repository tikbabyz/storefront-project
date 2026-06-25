import React from 'react';

interface ModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  type?: 'info' | 'success' | 'danger' | 'confirm';
  onClose: () => void;
  onConfirm?: () => void;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, title, message, type = 'info', onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0, 0, 0, 0.6)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div className="glass-panel animate-slide-up" style={{
        background: 'rgba(15, 23, 42, 0.95)',
        width: '90%',
        maxWidth: '400px',
        textAlign: 'center',
        padding: '30px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
      }}>
        <h3 style={{
          marginBottom: '15px', 
          fontSize: '1.5rem',
          color: type === 'danger' ? 'var(--danger-color)' : type === 'success' ? 'var(--success-color)' : 'var(--text-primary)'
        }}>
          {title}
        </h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '25px', fontSize: '1.1rem', lineHeight: 1.5 }}>
          {message}
        </p>
        
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
          {type === 'confirm' ? (
            <>
              <button className="btn" onClick={onClose} style={{ flex: 1, background: 'rgba(255,255,255,0.1)', color: 'white' }}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={() => { if(onConfirm) onConfirm(); onClose(); }} style={{ flex: 1 }}>
                Confirm
              </button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={onClose} style={{ width: '100%' }}>
              OK
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
