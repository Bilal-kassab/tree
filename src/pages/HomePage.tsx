import { Link } from 'react-router-dom';
import { SearchBox } from '../components/SearchBox';

export function HomePage() {
  return (
    <div className="page-stack">
      <section className="hero card">
        <p className="eyebrow">موسوعة عائلة آل كساب</p>
        <h1> شجرة عائلة كساب</h1>
       
        <p>
          ابحث عن شخص، ثم افتح صفحته لرؤية الوالدين، الزوجات أو الأزواج، الأبناء، الإخوة، وتفاصيل الميلاد والوفاة والدفن.
        </p>
        <div className="actions-row">
          <Link className="primary-button" to="/search">
            البحث في الأشخاص
          </Link>
          <Link className="secondary-button" to="/admin/person/new">
            إضافة شخص
          </Link>
        </div>
      </section>
      <SearchBox />
    </div>
  );
}
