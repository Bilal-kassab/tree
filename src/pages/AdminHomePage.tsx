import { Link } from 'react-router-dom';
import { useAuth } from '../lib/useAuth';

export function AdminHomePage() {
  const { session } = useAuth();

  return (
    <section className="card">
      <h1>لوحة الإدارة</h1>
      <p className="muted">مسجل الدخول: {session?.user.email}</p>
      <div className="admin-grid">
        <Link className="admin-tile" to="/admin/person/new">
          <strong>إضافة شخص</strong>
          <span>إضافة بيانات أساسية مع الأب والأم والزوج/الزوجة والدفن.</span>
        </Link>
        <Link className="admin-tile" to="/search">
          <strong>البحث والتصفح</strong>
          <span>افتح أي شخص من البحث لمراجعة العلاقات المعروضة.</span>
        </Link>
      </div>
    </section>
  );
}
