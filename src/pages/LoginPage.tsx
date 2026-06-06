import { useState, type FormEvent } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login as loginApi } from '../api/services';

export default function LoginPage() {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) { return <Navigate to="/dashboard" replace />; }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!userId.trim()) { setError('User ID is required'); return; }
    if (!password.trim()) { setError('Password is required'); return; }
    setLoading(true);
    try {
      const res = await loginApi({ userId: userId.trim(), password });
      login(res.data.data.token, res.data.data.user);
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      const e2 = err as { response?: { data?: { message?: string } } };
      setError(e2.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-illustration">
        <div style={{ textAlign: 'center' }}>
          <svg width="280" height="280" viewBox="0 0 280 280" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="30" y="190" width="220" height="12" rx="4" fill="#c5cae9"/>
            <rect x="50" y="202" width="12" height="50" rx="4" fill="#9fa8da"/>
            <rect x="218" y="202" width="12" height="50" rx="4" fill="#9fa8da"/>
            <rect x="90" y="140" width="100" height="52" rx="6" fill="#e8eaf6"/>
            <rect x="95" y="145" width="90" height="42" rx="4" fill="#3f51b5" opacity="0.15"/>
            <rect x="75" y="192" width="130" height="6" rx="3" fill="#c5cae9"/>
            <rect x="125" y="60" width="30" height="90" rx="15" fill="#bbdefb"/>
            <rect x="120" y="55" width="40" height="18" rx="6" fill="#4361ee"/>
            <circle cx="140" cy="110" r="10" fill="#1565c0" opacity="0.7"/>
            <circle cx="136" cy="108" r="2" fill="white"/>
            <circle cx="144" cy="108" r="2" fill="white"/>
            <path d="M136 113 Q140 117 144 113" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
            <path d="M125 135 Q110 145 105 165" stroke="#90caf9" strokeWidth="6" strokeLinecap="round"/>
            <circle cx="105" cy="167" r="5" fill="#90caf9"/>
            <text x="50" y="130" fill="#4361ee" fontSize="16" fontWeight="bold" opacity="0.5">+</text>
            <text x="210" y="160" fill="#4361ee" fontSize="12" fontWeight="bold" opacity="0.4">+</text>
            <circle cx="210" cy="130" r="4" fill="#c5cae9" opacity="0.6"/>
            <circle cx="65" cy="170" r="3" fill="#c5cae9" opacity="0.6"/>
          </svg>
          <p style={{ color: '#6b7194', fontSize: '0.85rem', marginTop: '8px', opacity: 0.6 }}>
            Preproute Test Management
          </p>
        </div>
      </div>

      <div className="login-right">
        <div className="login-form-box">
          <div className="login-logo">
            <div className="login-logo-text">Prep<span style={{ color: '#1a1a2e' }}>route</span></div>
          </div>

          <h2>Login</h2>
          <p className="login-subtitle">Use your company provided Login credentials</p>

          {error && <div className="error-box">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-userId">User ID</label>
              <input
                id="login-userId"
                className="form-input"
                type="text"
                placeholder="Enter User ID"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                autoFocus
                autoComplete="username"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-password"
                  className="form-input"
                  type={showPwd ? 'text' : 'password'}
                  placeholder="Enter Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  style={{ paddingRight: '42px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  style={{
                    position: 'absolute', right: 12, top: '50%',
                    transform: 'translateY(-50%)', background: 'none',
                    border: 'none', color: '#9ba3bf', cursor: 'pointer',
                    padding: 4, display: 'flex',
                  }}
                >
                  {showPwd ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  )}
                </button>
              </div>
            </div>

            <div className="forgot-link">Forgot password?</div>

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              id="login-submit-btn"
            >
              {loading ? <><div className="spinner spinner-white" style={{ width: 18, height: 18 }} />Signing in...</> : 'Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
