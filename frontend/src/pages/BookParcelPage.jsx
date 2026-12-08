import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function fetchHubs() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/hubs`);
        const data = await response.json();
        if (!ignore && response.ok && Array.isArray(data.hubs)) {
          setHubs(data.hubs);
          const firstOperational = data.hubs.find((h) => h.isOperational) || data.hubs[0];
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch {
        if (!ignore) {
          setError('Unable to load origin hubs.');
        }
      } finally {
        if (!ignore) {
          setHubsLoading(false);
        }
      }
    }

    fetchHubs();
    return () => {
      ignore = true;
    };
  }, []);

  // Dynamic charge calculation during render (not stored in separate state)
  const numericWeight = Number(weightKg) > 0 ? Number(weightKg) : 0;
  const baseCharge = 50 + 20 * numericWeight;
  const estimatedCharge = Math.round(
    serviceType === 'express' ? baseCharge * 1.5 : baseCharge
  );

  const selectedHub = hubs.find((h) => h._id === originHubId);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedParcel(null);

    if (!originHubId) {
      setError('Please select an origin hub.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Unable to book parcel. Please check your inputs.');
        return;
      }

      setBookedParcel(data.parcel);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch {
      setError('Unable to connect to the server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <span className="eyebrow">New Shipment</span>
          <h1>Book a Parcel</h1>
          <p className="page-subtitle">
            Schedule a pickup and get an instant fare estimate before dispatch.
          </p>
        </div>
        <Link to="/my-parcels" className="btn-secondary">
          View My Parcels
        </Link>
      </div>

      <div className="book-grid">
        <form onSubmit={handleSubmit} className="card form-card">
          {error && <div className="error-banner">{error}</div>}

          {bookedParcel && (
            <div className="success-banner">
              Parcel booked successfully! Your Tracking ID is{' '}
              <strong>{bookedParcel.trackingId}</strong> (Charge: ₹{bookedParcel.charge}).{' '}
              <Link to="/my-parcels">Track in My Parcels</Link>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading}
              required
            >
              {hubsLoading ? (
                <option value="">Loading hubs...</option>
              ) : hubs.length === 0 ? (
                <option value="">No hubs available</option>
              ) : (
                hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} — {hub.city} ({hub.pincode})
                    {!hub.isOperational ? ' [Not Operational]' : ''}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              placeholder="e.g. Jaipur, Chennai, Kolkata"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="weightKg">Weight (kg)</label>
              <input
                id="weightKg"
                type="number"
                min="0.1"
                max="30"
                step="0.1"
                placeholder="e.g. 2.5"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="serviceType">Service Type</label>
              <select
                id="serviceType"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard Delivery</option>
                <option value="express">Express Delivery (1.5x)</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={submitting || hubsLoading}>
            {submitting ? 'Booking Parcel...' : 'Confirm Parcel Booking'}
          </button>
        </form>

        <aside className="card estimate-card">
          <div className="estimate-header">
            <h3>Live Fare Estimate</h3>
            {serviceType === 'express' && <span className="badge-express">EXPRESS</span>}
          </div>

          <div className="route-preview">
            <div className="route-point">
              <span className="route-dot origin" />
              <div>
                <small>From</small>
                <strong>
                  {selectedHub ? `${selectedHub.name} (${selectedHub.city})` : 'Select Origin Hub'}
                </strong>
              </div>
            </div>
            <div className="route-vertical-line" />
            <div className="route-point">
              <span className="route-dot dest" />
              <div>
                <small>To</small>
                <strong>{destinationCity.trim() || 'Destination City'}</strong>
              </div>
            </div>
          </div>

          <div className="fare-breakdown">
            <div className="fare-row">
              <span>Base Handling Fee</span>
              <span>₹50</span>
            </div>
            <div className="fare-row">
              <span>Weight Charge ({numericWeight} kg × ₹20)</span>
              <span>₹{Math.round(20 * numericWeight)}</span>
            </div>
            {serviceType === 'express' && (
              <div className="fare-row express-row">
                <span>Express Priority Multiplier</span>
                <span>× 1.5</span>
              </div>
            )}
            <div className="fare-divider" />
            <div className="fare-total">
              <span>Estimated Total</span>
              <strong>₹{estimatedCharge}</strong>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
