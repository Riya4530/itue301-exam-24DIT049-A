import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

export default function LoginPage() {
  const { login, token, role: currentRole } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('customer');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    const displayName = name.trim() || email.split('@')[0];

    // Task 1: Frontend architecture uses local session state.
    // Task 2 will authenticate against `${API_BASE_URL}/auth/login`.
    login({
      customer: {
        name: displayName,
        email: email.trim(),
      },
      token: `swiftparcel-session-${Date.now()}`,
      role: selectedRole,
    });

    if (selectedRole === 'agent') {
      navigate('/agent');
    } else {
      navigate('/my-parcels');
    }
  }

  return (
    <section className="login-page">
      <div className="login-hero">
        <div className="hero-badge">Next-Gen Courier Network</div>
        <h1>
          Fast, reliable parcel delivery across India.
        </h1>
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
          <h2>Sign in to SwiftParcel</h2>
          <p>Access your bookings or delivery agent console.</p>
        </div>

        {token && (
          <div className="info-banner">
            Currently signed in as <strong>{currentRole}</strong>. Submitting below will switch sessions.
          </div>
        )}

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="role-selector" role="group" aria-label="Account role">
            <button
              type="button"
              className={`role-btn ${selectedRole === 'customer' ? 'active' : ''}`}
              onClick={() => setSelectedRole('customer')}
            >
              Customer
            </button>
            <button
              type="button"
              className={`role-btn ${selectedRole === 'agent' ? 'active' : ''}`}
              onClick={() => setSelectedRole('agent')}
            >
              Delivery Agent
            </button>
          </div>

          <div className="form-group">
            <label htmlFor="name">Full Name (optional)</label>
            <input
              id="name"
              type="text"
              placeholder="e.g. Aarav Patel"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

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
          </div>

          <button type="submit" className="btn-primary">
            Continue as {selectedRole === 'agent' ? 'Agent' : 'Customer'}
          </button>
        </form>
      </div>
    </section>
  );
}
