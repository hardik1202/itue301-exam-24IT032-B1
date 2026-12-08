import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [trackingId, setTrackingId] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/hubs')
      .then(({ hubs: availableHubs }) => {
        if (active) {
          setHubs(availableHubs.filter((hub) => hub.isOperational));
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoadingHubs(false);
      });
    return () => { active = false; };
  }, []);

  const weight = Number(weightKg);
  const estimate = weight > 0
    ? Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1))
    : 0;

  async function submit(event) {
    event.preventDefault();
    setError('');
    setTrackingId('');
    setLoading(true);
    try {
      const { parcel } = await apiRequest('/parcels', {
        token,
        method: 'POST',
        body: JSON.stringify({ originHubId, destinationCity, weightKg: weight, serviceType })
      });
      setTrackingId(parcel.trackingId);
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
    } catch (requestError) {
      if (requestError.status === 401) logout();
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-shell narrow-shell">
      <div className="page-intro">
        <span className="eyebrow">NEW SHIPMENT</span>
        <h1>Book a parcel</h1>
        <p>Tell us where it's going. We'll take it from here.</p>
      </div>
      <section className="surface-card">
        <form onSubmit={submit} className="form-stack">
          <label>Origin hub
            <select value={originHubId} onChange={(event) => setOriginHubId(event.target.value)} required disabled={loadingHubs}>
              <option value="">{loadingHubs ? 'Loading hubs…' : 'Select a pickup hub'}</option>
              {hubs.map((hub) => <option key={hub._id} value={hub._id}>{hub.name} · {hub.city}</option>)}
            </select>
          </label>
          {!loadingHubs && hubs.length === 0 && <p className="helper-text">No operational hubs are currently available.</p>}
          <label>Destination city<input value={destinationCity} onChange={(event) => setDestinationCity(event.target.value)} required placeholder="e.g. Mumbai" /></label>
          <div className="form-row">
            <label>Weight (kg)<input type="number" min="0.1" max="30" step="0.1" value={weightKg} onChange={(event) => setWeightKg(event.target.value)} required placeholder="0.0" /></label>
            <label>Service type<select value={serviceType} onChange={(event) => setServiceType(event.target.value)}><option value="standard">Standard</option><option value="express">Express</option></select></label>
          </div>
          <div className="estimate"><span>Estimated charge:</span><strong>₹{estimate}</strong></div>
          {error && <p className="alert alert-error" role="alert">{error}</p>}
          {trackingId && <p className="alert alert-success" role="status">Parcel booked! Tracking ID: <strong>{trackingId}</strong></p>}
          <button className="button button-primary button-wide" disabled={loading || loadingHubs || hubs.length === 0}>{loading ? 'Booking parcel…' : 'Confirm booking'}</button>
        </form>
      </section>
    </main>
  );
}
