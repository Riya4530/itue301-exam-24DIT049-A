import { useState } from 'react';
import { Link } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

export default function MyParcelsPage() {
  const { customer } = useAuth();
  // Clean empty initial state; Task 2 will fetch parcels from the backend API.
  const [parcels, setParcels] = useState([]);

  function handleCancel(trackingId) {
    // Task 2 will send a cancel request to the backend API.
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId ? { ...parcel, status: 'cancelled' } : parcel
      )
    );
  }

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Customer Dashboard</span>
          <h1>My Parcels</h1>
          <p className="page-subtitle">
            Welcome back{customer?.name ? `, ${customer.name}` : ''}. Track active deliveries and shipment history.
          </p>
        </div>
        <Link to="/book" className="btn-primary btn-inline">
          + Book New Parcel
        </Link>
      </div>

      {parcels.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon" aria-hidden="true">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
              <path d="m3.3 7 8.7 5 8.7-5" />
              <path d="M12 22V12" />
            </svg>
          </div>
          <h2>No parcels booked yet</h2>
          <p>
            Every parcel has a story waiting to begin. Create your first shipment to see live
            route tracking and delivery updates here.
          </p>
          <Link to="/book" className="btn-primary btn-inline">
            Book Your First Parcel
          </Link>
        </div>
      ) : (
        <div className="parcels-grid">
          {parcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
