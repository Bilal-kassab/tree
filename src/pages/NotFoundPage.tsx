import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="card">
      <h1>الصفحة غير موجودة</h1>
      <p>الرابط الذي طلبته غير متاح.</p>
      <Link className="primary-button" to="/">العودة للرئيسية</Link>
    </section>
  );
}
