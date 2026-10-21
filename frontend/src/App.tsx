import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth';
import { AppLayout } from './components/layout';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { ProductsPage } from './pages/ProductsPage';
import { ReturnDetailPage } from './pages/ReturnDetailPage';
import { ReturnsPage } from './pages/ReturnsPage';

function ProtectedLayout() {
  const { user } = useAuth();
  return user ? <AppLayout /> : <Navigate to="/login" replace />;
}

export default function App() {
  return <AuthProvider><Routes><Route path="/login" element={<LoginPage />} /><Route element={<ProtectedLayout />}><Route path="/" element={<DashboardPage />} /><Route path="/retur" element={<ReturnsPage />} /><Route path="/retur/:id" element={<ReturnDetailPage />} /><Route path="/produk" element={<ProductsPage />} /></Route><Route path="*" element={<Navigate to="/" replace />} /></Routes></AuthProvider>;
}
