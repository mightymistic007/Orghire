import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { X, Eye, EyeOff } from 'lucide-react';

export const AuthModals = ({ isOpen, mode, onClose, switchMode }) => {
  if (!isOpen) return null;

  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '', company: '', position: '', email: '', password: '', confirm_password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = mode === 'signup' ? '/api/auth/signup' : '/api/auth/signin';
      const payload = mode === 'signup' 
        ? formData 
        : { email: formData.email, password: formData.password };
        
      const res = await axios.post(`http://localhost:8080${endpoint}`, payload);
      
      login(res.data.user, res.data.token);
      onClose();
      navigate('/jobs');
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Server endpoint not found. Did you forget to restart the Go backend server?');
      } else {
        setError(err.response?.data?.error || `Error ${err.response?.status}: ${err.message}. Backend might be offline.`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-content" style={{ position: 'relative' }}>
        <button 
          onClick={onClose} 
          style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
        >
          <X size={20} />
        </button>
        
        <h2 style={{ marginBottom: '0.5rem' }}>{mode === 'signup' ? 'Create an Account' : 'Welcome Back'}</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          {mode === 'signup' ? 'Sign up to manage and configure your recruitment space.' : 'Sign in to access your administrative tools.'}
        </p>

        {error && <div style={{ color: 'var(--danger)', background: 'rgba(239, 68, 68, 0.1)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <>
              <div className="input-group">
                <label className="input-label">Full Name</label>
                <input className="input-field" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Company</label>
                  <input className="input-field" required value={formData.company} onChange={e => setFormData({ ...formData, company: e.target.value })} />
                </div>
                <div className="input-group">
                  <label className="input-label">Position</label>
                  <input className="input-field" required value={formData.position} onChange={e => setFormData({ ...formData, position: e.target.value })} />
                </div>
              </div>
            </>
          )}

          <div className="input-group">
            <label className="input-label">Work Email</label>
            <input type="email" name="email" autoComplete="username" className="input-field" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
          </div>
          
          <div className="input-group" style={{ position: 'relative' }}>
            <label className="input-label">Password</label>
            <input type={showPassword ? 'text' : 'password'} name="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} className="input-field" required value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} style={{ paddingRight: '40px' }}
                   placeholder={mode === 'signup' ? 'Min 8 chars, 1 Capital, 1 Number' : ''} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '10px', top: '35px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {mode === 'signup' && (
            <div className="input-group" style={{ position: 'relative' }}>
              <label className="input-label">Confirm Password</label>
              <input type={showPassword ? 'text' : 'password'} name="confirm_password" autoComplete="new-password" className="input-field" required value={formData.confirm_password} onChange={e => setFormData({ ...formData, confirm_password: e.target.value })} style={{ paddingRight: '40px' }} />
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '1rem', fontSize: '1.05rem', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Processing...' : (mode === 'signup' ? 'Create Administrator Profile' : 'Sign In')}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
          {mode === 'signup' ? 'Already have an account? ' : "Don't have an account? "}
          <span style={{ color: 'var(--accent-primary)', cursor: 'pointer', fontWeight: '600' }} onClick={switchMode}>
            {mode === 'signup' ? 'Sign In' : 'Sign Up'}
          </span>
        </div>
      </div>
    </div>
  );
};
