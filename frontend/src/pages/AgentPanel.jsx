import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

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

const STATUS_COLOR_MAP = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

export default function AgentPanel() {
  const { customer, token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function fetchAgentData() {
      setLoading(true);
      setError('');
      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/v1/parcels`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_BASE_URL}/api/v1/hubs`),
        ]);

        if (parcelsRes.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        const parcelsData = await parcelsRes.json();
        const hubsData = await hubsRes.json();

        if (!ignore) {
          setParcels(Array.isArray(parcelsData.parcels) ? parcelsData.parcels : []);
          setHubs(Array.isArray(hubsData.hubs) ? hubsData.hubs : []);
        }
      } catch {
        if (!ignore) {
          setError('Unable to load agent operations data.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchAgentData();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  async function handleAdvanceStatus(parcel) {
    const nextStatus = NEXT_STATUS[parcel.status];
    if (!nextStatus) return;

    setUpdatingId(parcel._id);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Unable to update parcel status.');
        return;
      }

      setParcels((prev) =>
        prev.map((p) => (p._id === parcel._id ? { ...p, status: data.parcel.status } : p))
      );
    } catch {
      setError('Unable to update parcel status.');
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleToggleHub(hub) {
    setUpdatingId(hub._id);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/hubs/${hub._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isOperational: !hub.isOperational }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Unable to update hub status.');
        return;
      }

      setHubs((prev) => prev.map((h) => (h._id === hub._id ? data.hub : h)));
    } catch {
      setError('Unable to update hub status.');
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredParcels =
    activeFilter === 'all'
      ? parcels
      : parcels.filter((p) => p.status === activeFilter);

  const inTransitCount = parcels.filter((p) => p.status === 'in-transit').length;
  const outForDeliveryCount = parcels.filter((p) => p.status === 'out-for-delivery').length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Operations Console</span>
          <h1>Agent Panel</h1>
          <p className="page-subtitle">
            Signed in as <strong>{customer?.name || 'Delivery Agent'}</strong> — manage hub dispatches and update parcel statuses.
          </p>
        </div>
        <span className="agent-status-pill">
          <span className="user-dot" />
          Hub Connected
        </span>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="stats-grid">
        <div className="card stat-card">
          <span className="stat-label">Total Parcels</span>
          <strong className="stat-value">{parcels.length}</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">In Transit</span>
          <strong className="stat-value">{inTransitCount}</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Out for Delivery</span>
          <strong className="stat-value">{outForDeliveryCount}</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Delivered</span>
          <strong className="stat-value">{deliveredCount}</strong>
        </div>
      </div>

      {/* Hub Operational Toggle Section */}
      <div className="card hub-panel">
        <h2 className="section-title">Hub Operational Controls</h2>
        {hubs.length === 0 ? (
          <p className="page-subtitle">No hubs found.</p>
        ) : (
          <div className="hub-list">
            {hubs.map((hub) => (
              <div key={hub._id} className="hub-row">
                <div>
                  <strong>{hub.name}</strong>
                  <span className="hub-meta">
                    {hub.city} ({hub.pincode})
                  </span>
                </div>
                <div className="hub-actions">
                  <span
                    className={`badge-status ${
                      hub.isOperational ? 'status-green' : 'status-grey'
                    }`}
                  >
                    {hub.isOperational ? 'Operational' : 'Inactive'}
                  </span>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={updatingId === hub._id}
                    onClick={() => handleToggleHub(hub)}
                  >
                    {updatingId === hub._id
                      ? 'Updating...'
                      : hub.isOperational
                      ? 'Set Inactive'
                      : 'Set Operational'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Parcel Dispatch Queue */}
      <div className="filter-bar" role="tablist" aria-label="Filter parcels by status">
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
        <div className="card loading-state">Loading dispatch queue...</div>
      ) : filteredParcels.length === 0 ? (
        <div className="card empty-state">
          <h2>No parcels in &ldquo;{activeFilter}&rdquo;</h2>
          <p>Parcels booked by customers will appear here for status progression.</p>
        </div>
      ) : (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => {
            const nextStatus = NEXT_STATUS[parcel.status];
            const color = STATUS_COLOR_MAP[parcel.status] || 'grey';
            return (
              <article key={parcel._id} className="parcel-card">
                <div className="parcel-card-header">
                  <div>
                    <span className="parcel-label">Tracking ID</span>
                    <h3 className="parcel-tracking-id">{parcel.trackingId}</h3>
                  </div>
                  <div className="parcel-badges">
                    {parcel.serviceType === 'express' && (
                      <span className="badge-express">EXPRESS</span>
                    )}
                    <span className={`badge-status status-${color}`}>{parcel.status}</span>
                  </div>
                </div>

                <div className="parcel-details-grid">
                  <div className="parcel-detail">
                    <span className="detail-label">Customer</span>
                    <span className="detail-value">
                      {parcel.customerId?.name || 'Customer'}
                    </span>
                  </div>
                  <div className="parcel-detail">
                    <span className="detail-label">Origin Hub</span>
                    <span className="detail-value">
                      {parcel.originHubId?.name || 'Hub'}
                    </span>
                  </div>
                  <div className="parcel-detail">
                    <span className="detail-label">Destination</span>
                    <span className="detail-value">{parcel.destinationCity}</span>
                  </div>
                  <div className="parcel-detail">
                    <span className="detail-label">Weight / Charge</span>
                    <span className="detail-value">
                      {parcel.weightKg} kg · ₹{parcel.charge}
                    </span>
                  </div>
                </div>

                {nextStatus && (
                  <div className="parcel-card-actions">
                    <button
                      type="button"
                      className="btn-primary btn-inline"
                      disabled={updatingId === parcel._id}
                      onClick={() => handleAdvanceStatus(parcel)}
                    >
                      {updatingId === parcel._id
                        ? 'Updating...'
                        : `Advance to ${nextStatus}`}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
