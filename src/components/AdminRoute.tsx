import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/useAuth';

export function AdminRoute() {
  const { loading, isAdmin, session } = useAuth();
  const location = useLocation();

  if (loading) return <p className="muted">جاري التحقق من الجلسة...</p>;
  if (!session) return <Navigate to="/login" replace state={{ from: location }} />;
  if (!isAdmin) {
    return (
      <section className="card narrow">
        <h1>غير مصرح</h1>
        <p>هذا الحساب مسجل دخول، لكنه ليس مضافاً في جدول المدراء.</p>
      </section>
    );
  }

  return <Outlet />;
}
