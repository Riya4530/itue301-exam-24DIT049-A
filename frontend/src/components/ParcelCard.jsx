// Status colour map for parcel lifecycle badges
const STATUS_COLOR_MAP = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

const TIMELINE_STEPS = [
  { key: 'booked', label: 'Booked' },
  { key: 'in-transit', label: 'In Transit' },
  { key: 'out-for-delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const normalizedStatus = String(status || '').toLowerCase();
  const statusColor = STATUS_COLOR_MAP[normalizedStatus] || 'grey';
  const isExpress = String(serviceType || '').toLowerCase() === 'express';
  const isBooked = normalizedStatus === 'booked';
  const isCancelled = normalizedStatus === 'cancelled';

  const currentStepIndex = TIMELINE_STEPS.findIndex((step) => step.key === normalizedStatus);

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div className="parcel-id-group">
          <span className="parcel-label">Tracking ID</span>
          <h3 className="parcel-tracking-id">{trackingId}</h3>
        </div>

        <div className="parcel-badges">
          {isExpress && <span className="badge-express">EXPRESS</span>}
          <span className={`badge-status status-${statusColor}`}>{status}</span>
        </div>
      </div>

      <div className="parcel-details-grid">
        <div className="parcel-detail">
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Service</span>
          <span className="detail-value capitalize">{serviceType}</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Charge</span>
          <span className="detail-value price">₹{charge}</span>
        </div>
      </div>

      {/* Connected route-line tracking timeline */}
      {isCancelled ? (
        <div className="timeline-cancelled">
          <span className="timeline-dot cancelled" />
          <span>Shipment cancelled before dispatch</span>
        </div>
      ) : (
        <div className="parcel-timeline" aria-label="Parcel delivery progress">
          {TIMELINE_STEPS.map((step, index) => {
            const isCompleted = currentStepIndex >= index;
            const isLineActive = currentStepIndex > index;
            return (
              <div key={step.key} className="timeline-step">
                <div className="timeline-track">
                  <span className={`timeline-node ${isCompleted ? 'active' : ''}`} />
                  {index < TIMELINE_STEPS.length - 1 && (
                    <span className={`timeline-line ${isLineActive ? 'active' : ''}`} />
                  )}
                </div>
                <span className={`timeline-label ${isCompleted ? 'active' : ''}`}>{step.label}</span>
              </div>
            );
          })}
        </div>
      )}

      {isBooked && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel && onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
