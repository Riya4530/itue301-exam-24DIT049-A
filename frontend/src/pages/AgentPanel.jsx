
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const STATUS_FILTERS = [
  'all',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

const NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

export default function AgentPanel() {
  const { customer, token } = useAuth();

  const [parcels, setParcels] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchParcels = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch parcels');
      }

      setParcels(data.parcels || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchParcels();
  }, [token]);

  const updateStatus = async (parcelId, status) => {
    try {
      const response = await fetch(
        `${API_URL}/api/v1/parcels/${parcelId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Status update failed');
      }

      setParcels((previous) =>
        previous.map((parcel) =>
          parcel._id === parcelId ? data.parcel : parcel
        )
      );
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredParcels =
    activeFilter === 'all'
      ? parcels
      : parcels.filter((parcel) => parcel.status === activeFilter);

  const count = (status) =>
    parcels.filter((parcel) => parcel.status === status).length;

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Operations Console</span>
          <h1>Agent Panel</h1>
          <p className="page-subtitle">
            Signed in as <strong>{customer?.name || 'Delivery Agent'}</strong>
            {' '}— manage parcel statuses.
          </p>
        </div>
        <span className="agent-status-pill">Hub Connected</span>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <span className="stat-label">Assigned Parcels</span>
          <strong className="stat-value">{parcels.length}</strong>
        </div>

        <div className="card stat-card">
          <span className="stat-label">In Transit</span>
          <strong className="stat-value">{count('in-transit')}</strong>
        </div>

        <div className="card stat-card">
          <span className="stat-label">Out for Delivery</span>
          <strong className="stat-value">{count('out-for-delivery')}</strong>
        </div>

        <div className="card stat-card">
          <span className="stat-label">Delivered</span>
          <strong className="stat-value">{count('delivered')}</strong>
        </div>
      </div>

      <div className="filter-bar">
        {STATUS_FILTERS.map((status) => (
          <button
            key={status}
            type="button"
            className={`filter-pill ${activeFilter === status ? 'active' : ''}`}
            onClick={() => setActiveFilter(status)}
          >
            {status === 'all' ? 'All Shipments' : status}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card empty-state">Loading parcels...</div>
      ) : error ? (
        <div className="card empty-state">
          <h2>Unable to load parcels</h2>
          <p>{error}</p>
          <button onClick={fetchParcels}>Retry</button>
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="card empty-state">
          <h2>No parcels found</h2>
          <p>No parcels match the selected filter.</p>
        </div>
      ) : (
        <div className="parcel-list">
          {filteredParcels.map((parcel) => (
            <div className="card parcel-card" key={parcel._id}>
              <h3>{parcel.trackingId}</h3>

              <p>
                Customer: {parcel.customerId?.name || 'Customer'}
              </p>

              <p>
                Destination: {parcel.destinationCity}
              </p>

              <p>
                Origin: {parcel.originHubId?.city || 'N/A'}
              </p>

              <p>
                Weight: {parcel.weightKg} kg
              </p>

              <p>
                Charge: ₹{parcel.charge}
              </p>

              <p>
                Status: <strong>{parcel.status}</strong>
              </p>

              {NEXT_STATUS[parcel.status] && (
                <button
                  type="button"
                  onClick={() =>
                    updateStatus(parcel._id, NEXT_STATUS[parcel.status])
                  }
                >
                  Mark as {NEXT_STATUS[parcel.status]}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
