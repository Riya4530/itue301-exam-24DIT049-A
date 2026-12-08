import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const STATUS_FILTERS = [
  'all',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function AgentPanel() {
  const { customer } = useAuth();
  const [activeFilter, setActiveFilter] = useState('all');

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

      <div className="stats-grid">
        <div className="card stat-card">
          <span className="stat-label">Assigned Parcels</span>
          <strong className="stat-value">0</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">In Transit</span>
          <strong className="stat-value">0</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Out for Delivery</span>
          <strong className="stat-value">0</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Delivered Today</span>
          <strong className="stat-value">0</strong>
        </div>
      </div>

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

      <div className="card empty-state">
        <h2>No active dispatch items in queue</h2>
        <p>
          Filter selected: <strong>{activeFilter}</strong>. Live parcel records and status
          update controls will appear here once connected to the backend API in Task 2.
        </p>
      </div>
    </section>
  );
}
