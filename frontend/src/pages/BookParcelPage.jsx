import { useState } from 'react';
import { Link } from 'react-router-dom';

const ORIGIN_HUBS = [
  'Mumbai Central Hub',
  'Delhi NCR Hub',
  'Bengaluru Tech Hub',
  'Hyderabad Logistics Park',
  'Ahmedabad Express Hub',
  'Pune Dispatch Center',
];

export default function BookParcelPage() {
  const [originHub, setOriginHub] = useState('Mumbai Central Hub');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [submittedNotice, setSubmittedNotice] = useState('');

  // Dynamic charge calculation during render (not stored in separate state)
  const numericWeight = Number(weightKg) > 0 ? Number(weightKg) : 0;
  const baseCharge = 50 + 20 * numericWeight;
  const estimatedCharge = Math.round(
    serviceType === 'express' ? baseCharge * 1.5 : baseCharge
  );

  function handleSubmit(e) {
    e.preventDefault();
    if (!destinationCity.trim() || numericWeight <= 0) {
      return;
    }
    setSubmittedNotice(
      `Booking summary prepared for ${destinationCity.trim()} (${numericWeight} kg, ${serviceType.toUpperCase()}) — ₹${estimatedCharge}. Backend submission will be wired in Task 2.`
    );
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
          {submittedNotice && <div className="success-banner">{submittedNotice}</div>}

          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHub}
              onChange={(e) => setOriginHub(e.target.value)}
            >
              {ORIGIN_HUBS.map((hub) => (
                <option key={hub} value={hub}>
                  {hub}
                </option>
              ))}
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

          <button type="submit" className="btn-primary">
            Confirm Parcel Booking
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
                <strong>{originHub}</strong>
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
