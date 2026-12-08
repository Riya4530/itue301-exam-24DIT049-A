import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

function getPasswordStrength(password) {
  if (!password) return '';
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 2) return 'Weak';
  if (score <= 4) return 'Medium';
  return 'Strong';
}

export default function LoginPage() {
  const { login, token, role: currentRole } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const passwordStrength = mode === 'register' ? getPasswordStrength(password) : '';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.');
      return;
    }

    if (mode === 'register' && !name.trim()) {
      setError('Full name is required for registration.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint =
        mode === 'register'
          ? `${API_BASE_URL}/api/v1/auth/register`
          : `${API_BASE_URL}/api/v1/auth/login`;

      const payload =
        mode === 'register'
          ? {
              name: name.trim(),
              email: email.trim(),
              password,
              phone: phone.trim() || undefined,
            }
          : {
              email: email.trim(),
              password,
            };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Authentication failed. Please try again.');
        return;
      }

      if (mode === 'register') {
        setSuccess('Registration successful! Please sign in with your new account.');
        setMode('login');
        setPassword('');
        return;
      }

      login({
        customer: data.customer,
        token: data.token,
        role: data.customer.role,
      });

      if (data.customer.role === 'agent') {
        navigate('/agent');
      } else {
        navigate('/my-parcels');
      }
    } catch {
      setError('Unable to reach the server. Please check if the backend is running.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="login-page">
      <div className="login-hero">
        <div className="hero-badge">Next-Gen Courier Network</div>
        <h1>Fast, reliable parcel delivery across India.</h1>
        <p className="hero-subtitle">
          <strong>SwiftParcel</strong> — Every Parcel Has a Story. Book pickups in seconds,
          calculate transparent fares upfront, and follow every mile from hub to doorstep.
        </p>

        {/* Connected route-line graphic */}
        <div className="hero-route-card">
          <div className="route-card-top">
            <span className="route-code">SP-ROUTE-LIVE</span>
            <span className="badge-express">EXPRESS</span>
          </div>
          <div className="hero-timeline">
            <div className="hero-stop">
              <span className="hero-node done" />
              <div>
                <strong>Booked</strong>
                <small>Origin Hub</small>
              </div>
            </div>
            <div className="hero-connector active" />
            <div className="hero-stop">
              <span className="hero-node done" />
              <div>
                <strong>In Transit</strong>
                <small>Regional Sort</small>
              </div>
            </div>
            <div className="hero-connector active" />
            <div className="hero-stop">
              <span className="hero-node current" />
              <div>
                <strong>Out for Delivery</strong>
                <small>Local Courier</small>
              </div>
            </div>
            <div className="hero-connector" />
            <div className="hero-stop">
              <span className="hero-node" />
              <div>
                <strong>Delivered</strong>
                <small>Doorstep</small>
              </div>
            </div>
          </div>
        </div>

        <p className="api-hint">API Endpoint: {API_BASE_URL}</p>
      </div>

      <div className="login-card">
        <div className="login-card-header">
          <h2>{mode === 'register' ? 'Create an Account' : 'Sign in to SwiftParcel'}</h2>
          <p>
            {mode === 'register'
              ? 'Register as a customer to book and track parcels.'
              : 'Access your bookings or delivery agent console.'}
          </p>
        </div>

        {token && (
          <div className="info-banner">
            Currently signed in as <strong>{currentRole}</strong>. Signing in below will switch sessions.
          </div>
        )}

        {error && <div className="error-banner">{error}</div>}
        {success && <div className="success-banner">{success}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="role-selector" role="group" aria-label="Authentication mode">
            <button
              type="button"
              className={`role-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
                setSuccess('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`role-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
                setSuccess('');
              }}
            >
              Register
            </button>
          </div>

          {mode === 'register' && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  placeholder="e.g. Aarav Patel"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone (optional)</label>
                <input
                  id="phone"
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {mode === 'register' && passwordStrength && (
              <div className="password-strength">
                <span>Password Strength: </span>
                <strong className={`strength-${passwordStrength.toLowerCase()}`}>
                  {passwordStrength}
                </strong>
                <small> (Min 8 chars, uppercase, lowercase, number, special char)</small>
              </div>
            )}
          </div>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : mode === 'register'
              ? 'Create Customer Account'
              : 'Sign In'}
          </button>
        </form>
      </div>
    </section>
  );
}
