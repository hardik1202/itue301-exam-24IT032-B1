const statusColors = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey'
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) {
  return (
    <article className="parcel-card">
      <div className="parcel-heading">
        <div>
          <span className="eyebrow">TRACKING ID</span>
          <h3>{trackingId}</h3>
        </div>
        <span className={`status-pill status-${statusColors[status] || 'grey'}`}>{status}</span>
      </div>
      <div className="parcel-details">
        <div><span>Destination</span><strong>{destinationCity}</strong></div>
        <div><span>Weight</span><strong>{weightKg} kg</strong></div>
        <div><span>Service</span><strong>{serviceType}{serviceType === 'express' && <em className="express-tag">EXPRESS</em>}</strong></div>
        <div><span>Charge</span><strong>₹{charge}</strong></div>
      </div>
      {status === 'booked' && (
        <button type="button" className="button button-outline cancel-button" onClick={() => onCancel(trackingId)}>
          Cancel
        </button>
      )}
    </article>
  );
}
