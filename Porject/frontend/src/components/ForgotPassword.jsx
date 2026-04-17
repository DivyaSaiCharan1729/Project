import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { KeyRound, ArrowLeft } from 'lucide-react';
import api from '../api/axios';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/reset-password', { email, newPassword });
      setSuccess(true);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.msg || 'Error resetting password.');
      setSuccess(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="glass-panel">
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', fontSize: '0.875rem', marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
          <ArrowLeft size={16} className="mr-2" style={{ marginRight: '4px' }} /> Back to Login
        </Link>
        
        <h2 style={{ marginBottom: '1rem', textAlign: 'left' }}>Reset Password</h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          * For this University prototype, you can directly reset your password here instead of an email link.
        </p>
        
        {success ? (
          <div className="alert" style={{ background: '#ecfdf5', color: '#065f46', borderColor: '#a7f3d0' }}>
            Password reset successfully! You can now log in.
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && <div className="alert">{error}</div>}
            <div className="form-group">
              <label>Account Email</label>
              <input 
                type="email" 
                className="form-control" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
              />
            </div>
            <div className="form-group">
              <label>New Password</label>
              <input 
                type="password" 
                className="form-control" 
                value={newPassword} 
                onChange={(e) => setNewPassword(e.target.value)} 
                required 
              />
            </div>
            <button type="submit" className="btn">
              <KeyRound size={20} className="mr-2" style={{marginRight: '0.5rem'}} /> Update Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
