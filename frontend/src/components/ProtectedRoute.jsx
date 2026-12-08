import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import getRoleHome from '../roleHome';

export default function ProtectedRoute({ role, redirectTo }) {
  const { token, role: userRole } = useAuth();
  if (!token) {
    return <Navigate to="/" replace />;
  }
  if (role && userRole !== role) {
    return <Navigate to={redirectTo || getRoleHome(userRole)} replace />;
  }
  return <Outlet />;
}
