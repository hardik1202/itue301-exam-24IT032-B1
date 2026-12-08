import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

const statLabels = [
  ['customers', 'Customers'],
  ['agents', 'Delivery agents'],
  ['admins', 'Administrators'],
  ['parcels', 'Parcels'],
  ['hubs', 'Total hubs'],
  ['operationalHubs', 'Operational hubs']
];

const statusColor = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey'
};

export default function AdminPanel() {
  const { token, logout } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/admin/summary', { token })
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((requestError) => {
        if (requestError.status === 401) logout();
        else if (active) setError('Unable to load the admin overview. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [token, logout]);

  return (
    <main className="page-shell">
      <div className="page-heading-row">
        <div className="page-intro">
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>SwiftParcel overview</h1>
          <p>A live snapshot of customers, hubs, and parcel activity.</p>
        </div>
        <span className="dashboard-live"><span /> Database overview</span>
      </div>

      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {loading ? (
        <div className="loading-state"><span className="spinner" />Loading overview…</div>
      ) : summary && (
        <>
          <section className="dashboard-stats" aria-label="Database totals">
            {statLabels.map(([key, label]) => (
              <article className="metric-card" key={key}>
                <span>{label}</span>
                <strong>{summary.stats[key]}</strong>
                <small>Live database count</small>
              </article>
            ))}
          </section>
          <div className="admin-content-grid">
            <section className="surface-card status-summary">
              <div className="section-heading"><div><span className="eyebrow">FULFILMENT</span><h2>Parcel status</h2></div></div>
              {summary.statusBreakdown.length ? summary.statusBreakdown.map((item) => (
                <div className="status-summary-row" key={item._id}>
                  <span className={`status-pill status-${statusColor[item._id] || 'grey'}`}>{item._id}</span>
                  <strong>{item.count}</strong>
                </div>
              )) : <p className="muted-copy">No parcel activity yet.</p>}
            </section>
            <section className="surface-card recent-parcels">
              <div className="section-heading"><div><span className="eyebrow">LATEST ACTIVITY</span><h2>Recent parcels</h2></div></div>
              {summary.recentParcels.length ? summary.recentParcels.map((parcel) => (
                <article className="recent-parcel-row" key={parcel._id}>
                  <div><strong>{parcel.trackingId}</strong><span>{parcel.destinationCity} · {parcel.customerId?.name || 'Customer'}</span></div>
                  <span className={`status-pill status-${statusColor[parcel.status] || 'grey'}`}>{parcel.status}</span>
                </article>
              )) : <p className="muted-copy">Seed demo data to see recent database entries here.</p>}
            </section>
          </div>
        </>
      )}
    </main>
  );
}
