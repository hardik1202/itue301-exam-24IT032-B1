import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import getRoleHome from '../roleHome';

const demoAccounts = [
  { role: 'customer', label: 'Customer demo', email: 'customer.demo@swiftparcel.local', password: 'CustomerDemo123!' },
  { role: 'agent', label: 'Delivery agent demo', email: 'agent.demo@swiftparcel.local', password: 'AgentDemo123!' },
  { role: 'admin', label: 'Admin demo', email: 'admin.demo@swiftparcel.local', password: 'AdminDemo123!' }
];

export default function LoginPage() {
  const { customer, role, login } = useAuth();
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (customer) return <Navigate to={getRoleHome(role)} replace />;

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isRegistering) {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify(form)
        });
      }
      const session = await login(form.email, form.password);
      navigate(getRoleHome(session.role));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function signInAsDemo(account) {
    setError('');
    setLoading(true);
    try {
      const session = await login(account.email, account.password);
      navigate(getRoleHome(session.role));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-layout">
      <section className="login-copy">
        <span className="eyebrow light-eyebrow">COURIER DELIVERY, SIMPLIFIED</span>
        <h1>Your parcel's journey,<br />all in one place.</h1>
        <p>Book a pickup, follow every update, and know exactly when it arrives.</p>
        <div id="how-it-works" className="login-stat"><strong>Every step accounted for.</strong><span>From hub to doorstep, stay in the loop.</span></div>
      </section>
      <section className="login-panel">
        <div className="panel-heading">
          <span className="eyebrow">{isRegistering ? 'CREATE YOUR ACCOUNT' : 'WELCOME BACK'}</span>
          <h2>{isRegistering ? 'Get started' : 'Sign in'}</h2>
          <p>{isRegistering ? 'Create an account to book and track parcels.' : 'Enter your details to access your parcels.'}</p>
        </div>
        <form onSubmit={submit} className="form-stack">
          {isRegistering && (
            <label>Full name<input name="name" value={form.name} onChange={update} required autoComplete="name" /></label>
          )}
          <label>Email address<input name="email" type="email" value={form.email} onChange={update} required autoComplete="email" /></label>
          {isRegistering && (
            <label>Phone number <span className="optional">(optional)</span><input name="phone" type="tel" value={form.phone} onChange={update} autoComplete="tel" /></label>
          )}
          <label>Password<input name="password" type="password" value={form.password} onChange={update} required minLength="6" autoComplete={isRegistering ? 'new-password' : 'current-password'} /></label>
          {error && <p className="alert alert-error" role="alert">{error}</p>}
          <button className="button button-primary button-wide" disabled={loading}>{loading ? 'Please wait…' : isRegistering ? 'Create account' : 'Sign in'}</button>
        </form>
        <p className="switch-mode">
          {isRegistering ? 'Already have an account?' : 'New to SwiftParcel?'}
          <button className="link-button" type="button" onClick={() => { setIsRegistering(!isRegistering); setError(''); }}>
            {isRegistering ? 'Sign in' : 'Create an account'}
          </button>
        </p>
        {!isRegistering && (
          <section className="demo-access" aria-label="Demo account sign-in">
            <div className="demo-access-heading">
              <strong>Explore a demo role</strong>
              <span>One-click sign-in · local demo accounts</span>
            </div>
            <div className="demo-account-list">
              {demoAccounts.map((account) => (
                <button
                  type="button"
                  className="demo-account-button"
                  key={account.role}
                  disabled={loading}
                  onClick={() => signInAsDemo(account)}
                >
                  <span>{account.label}</span>
                  <span className="demo-account-email">{account.email}</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </section>
    </main>
  );
}
