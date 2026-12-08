import { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const statuses = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    let active = true;
    async function fetchParcels() {
      try {
        const data = await apiRequest('/parcels/my', { token });
        if (active) setParcels(data.parcels);
      } catch (requestError) {
        if (requestError.status === 401) {
          logout();
        } else if (active) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchParcels();
    return () => { active = false; };
  }, [token, logout]);

  const visibleParcels = useMemo(
    () => parcels.filter((parcel) => filter === 'all' || parcel.status === filter),
    [parcels, filter]
  );
  const activeCount = parcels.filter((parcel) => ['booked', 'in-transit', 'out-for-delivery'].includes(parcel.status)).length;
  const inTransitCount = parcels.filter((parcel) => parcel.status === 'in-transit' || parcel.status === 'out-for-delivery').length;
  const deliveredCount = parcels.filter((parcel) => parcel.status === 'delivered').length;

  async function cancelParcel(trackingId) {
    setError('');
    try {
      const selectedParcel = parcels.find((parcel) => parcel.trackingId === trackingId);
      const { parcel: updatedParcel } = await apiRequest(`/parcels/${selectedParcel._id}/cancel`, {
        token,
        method: 'PATCH'
      });
      setParcels((current) => current.map((parcel) => parcel._id === updatedParcel._id ? updatedParcel : parcel));
    } catch (requestError) {
      if (requestError.status === 401) logout();
      else setError(requestError.message);
    }
  }

  if (!token) return <Navigate to="/" replace />;

  return (
    <main className="page-shell">
      <div className="page-heading-row">
        <div className="page-intro">
          <span className="eyebrow">YOUR SHIPMENTS</span>
          <h1>My parcels</h1>
          <p>See where every delivery is headed.</p>
        </div>
        <label className="filter-control">Status
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">All statuses</option>
            {statuses.map((status) => <option value={status} key={status}>{status}</option>)}
          </select>
        </label>
      </div>
      <section className="dashboard-stats" aria-label="Your parcel summary">
        <article className="metric-card"><span>Active shipments</span><strong>{activeCount}</strong><small>Still on their way</small></article>
        <article className="metric-card"><span>In transit</span><strong>{inTransitCount}</strong><small>Moving through the network</small></article>
        <article className="metric-card"><span>Delivered</span><strong>{deliveredCount}</strong><small>Successfully completed</small></article>
      </section>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {loading ? <div className="loading-state"><span className="spinner" />Loading your parcels…</div> : (
        visibleParcels.length ? (
          <div className="parcel-grid">
            {visibleParcels.map((parcel) => (
              <ParcelCard
                key={parcel._id}
                trackingId={parcel.trackingId}
                destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg}
                serviceType={parcel.serviceType}
                status={parcel.status}
                charge={parcel.charge}
                onCancel={cancelParcel}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state"><span className="empty-icon">↗</span><h2>{filter === 'all' ? 'No parcels yet' : 'No parcels in this status'}</h2><p>{filter === 'all' ? 'Your bookings will appear here once you create one.' : 'Try selecting a different status.'}</p></div>
        )
      )}
    </main>
  );
}
