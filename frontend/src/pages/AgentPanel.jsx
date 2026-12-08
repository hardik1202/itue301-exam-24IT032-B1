import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

const nextStatus = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered'
};

const statusColor = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey'
};

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/parcels/agent', { token })
      .then(({ parcels: currentParcels }) => {
        if (active) setParcels(currentParcels);
      })
      .catch((requestError) => {
        if (requestError.status === 401) logout();
        else if (active) setError('Unable to load the parcel queue. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [token, logout]);

  const counts = useMemo(() => ({
    total: parcels.length,
    moving: parcels.filter((parcel) => ['in-transit', 'out-for-delivery'].includes(parcel.status)).length,
    ready: parcels.filter((parcel) => Boolean(nextStatus[parcel.status])).length
  }), [parcels]);

  async function advanceParcel(parcel) {
    const status = nextStatus[parcel.status];
    if (!status) return;
    setError('');
    setUpdatingId(parcel._id);
    try {
      const { parcel: updatedParcel } = await apiRequest(`/parcels/${parcel._id}/status`, {
        token,
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      setParcels((current) => current.map((item) => item._id === updatedParcel._id ? updatedParcel : item));
    } catch (requestError) {
      if (requestError.status === 401) logout();
      else setError(requestError.message);
    } finally {
      setUpdatingId('');
    }
  }

  return (
    <main className="page-shell">
      <div className="page-heading-row">
        <div className="page-intro">
          <span className="eyebrow">OPERATIONS</span>
          <h1>Parcel queue</h1>
          <p>Keep each shipment moving with clear, one-step status updates.</p>
        </div>
        <span className="dashboard-live"><span /> Live operations</span>
      </div>

      <section className="dashboard-stats" aria-label="Parcel queue summary">
        <article className="metric-card"><span>Total parcels</span><strong>{counts.total}</strong><small>Across all customers</small></article>
        <article className="metric-card"><span>In motion</span><strong>{counts.moving}</strong><small>In transit or out for delivery</small></article>
        <article className="metric-card"><span>Needs an update</span><strong>{counts.ready}</strong><small>Can move to the next step</small></article>
      </section>

      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {loading ? (
        <div className="loading-state"><span className="spinner" />Loading parcel queue…</div>
      ) : parcels.length ? (
        <section className="operations-list" aria-label="Parcels">
          {parcels.map((parcel) => (
            <article className="operations-card" key={parcel._id}>
              <div className="operations-card-heading">
                <div>
                  <span className="eyebrow">TRACKING ID</span>
                  <h2>{parcel.trackingId}</h2>
                </div>
                <span className={`status-pill status-${statusColor[parcel.status] || 'grey'}`}>{parcel.status}</span>
              </div>
              <div className="operations-details">
                <div><span>Destination</span><strong>{parcel.destinationCity}</strong></div>
                <div><span>Origin hub</span><strong>{parcel.originHubId?.name || '—'}</strong></div>
                <div><span>Customer</span><strong>{parcel.customerId?.name || 'Customer'}</strong></div>
                <div><span>Parcel</span><strong>{parcel.weightKg} kg · {parcel.serviceType}</strong></div>
              </div>
              {nextStatus[parcel.status] ? (
                <button
                  type="button"
                  className="button button-primary"
                  disabled={updatingId === parcel._id}
                  onClick={() => advanceParcel(parcel)}
                >
                  {updatingId === parcel._id ? 'Updating…' : `Move to ${nextStatus[parcel.status]}`}
                </button>
              ) : (
                <p className="completion-note">{parcel.status === 'cancelled' ? 'Cancelled by customer' : 'Delivery complete'}</p>
              )}
            </article>
          ))}
        </section>
      ) : (
        <div className="empty-state"><span className="empty-icon">✓</span><h2>All clear</h2><p>New customer bookings will appear in this queue.</p></div>
      )}
    </main>
  );
}
