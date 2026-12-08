import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import AdminPanel from './pages/AdminPanel';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));

export default function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<ProtectedRoute role="customer" />}>
            <Route path="/book" element={<BookParcelPage />} />
          </Route>
          <Route path="/my-parcels" element={<MyParcelsPage />} />
          <Route element={<ProtectedRoute role="agent" redirectTo="/my-parcels" />}>
            <Route
              path="/agent"
              element={<Suspense fallback={<div className="loading-state"><span className="spinner" />Loading agent tools…</div>}><AgentPanel /></Suspense>}
            />
          </Route>
          <Route element={<ProtectedRoute role="admin" />}>
            <Route path="/admin" element={<AdminPanel />} />
          </Route>
        </Route>
        <Route path="*" element={<main className="page-shell"><div className="empty-state"><h1>Page not found</h1><p>This page doesn't exist.</p></div></main>} />
      </Routes>
    </>
  );
}
