import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import getRoleHome from '../roleHome';
import ThemeToggle from './ThemeToggle';

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  return (
    <header className="topbar">
      <Link to={customer ? getRoleHome(role) : '/'} className="brand">
        <span className="brand-mark">S</span>
        <span>swift<span className="brand-accent">parcel</span></span>
      </Link>
      <nav aria-label="Main navigation">
        <ThemeToggle />
        {customer ? (
          <>
            {role === 'customer' && (
              <>
                <Link to="/book">Book a parcel</Link>
                <Link to="/my-parcels">My parcels</Link>
              </>
            )}
            {role === 'agent' && <Link to="/agent">Agent panel</Link>}
            {role === 'admin' && <Link to="/admin">Admin panel</Link>}
            <button type="button" className="link-button" onClick={logout}>Sign out</button>
          </>
        ) : (
          <Link to="/#how-it-works">How it works</Link>
        )}
      </nav>
    </header>
  );
}
