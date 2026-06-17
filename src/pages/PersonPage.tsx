import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PersonList } from '../components/PersonList';
import { PersonLink } from '../components/PersonLink';
import { formatGender, formatLifeStatus, formatLifeYears, formatDate } from '../lib/format';
import type { PersonPageData } from '../lib/types';
import { getPersonPageData } from '../services/familyService';

export function PersonPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<PersonPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!slug) return;
      setLoading(true);
      setError(null);
      try {
        const pageData = await getPersonPageData(slug);
        if (!cancelled) setData(pageData);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'تعذر تحميل الصفحة.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) return <p className="muted">جاري تحميل الشخص...</p>;
  if (error) return <p className="error">{error}</p>;
  if (!data) {
    return (
      <section className="card">
        <h1>الشخص غير موجود</h1>
        <p>لم نجد صفحة بهذا الرابط، أو أن السجل غير منشور.</p>
      </section>
    );
  }

  const { person } = data;

  return (
    <div className="page-stack">
      <section className="profile-header card">
        <div className="photo-placeholder">{person.profile_photo_url ? <img src={person.profile_photo_url} alt={person.full_name} /> : 'صورة'}</div>
        <div>
          <p className="eyebrow">صفحة شخص</p>
          <h1>{person.full_name}</h1>
          <p className="life-years">{formatLifeYears(person)}</p>
          {person.kunya ? <p>الكنية: {person.kunya}</p> : null}
          <div className="actions-row">
            <Link className="secondary-button" to={`/tree/${person.slug}`}>
              عرض الأجداد
            </Link>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>المعلومات الأساسية</h2>
        <dl className="details-grid">
          <dt>الجنس</dt>
          <dd>{formatGender(person.gender)}</dd>
          <dt>الحالة</dt>
          <dd>{formatLifeStatus(person.life_status)}</dd>
          <dt>الميلاد</dt>
          <dd>{formatDate(person.birth_date, person.birth_date_precision)}</dd>
          <dt>الوفاة</dt>
          <dd>{formatDate(person.death_date, person.death_date_precision)}</dd>
          <dt>العائلة</dt>
          <dd>{person.family_name || 'غير موثق'}</dd>
        </dl>
        {person.biography ? <p className="bio-text">{person.biography}</p> : <p className="muted">لا توجد نبذة بعد.</p>}
      </section>

      <section className="card">
        <h2>الوالدان</h2>
        <div className="two-columns">
          <p>الأب: {data.father ? <PersonLink person={data.father} /> : <span className="muted">غير موثق</span>}</p>
          <p>الأم: {data.mother ? <PersonLink person={data.mother} /> : <span className="muted">غير موثق</span>}</p>
        </div>
        {data.otherParents.length > 0 ? <PersonList title="علاقات والدية أخرى" persons={data.otherParents} /> : null}
      </section>

      <PersonList title="الزوجات أو الأزواج" persons={data.spouses} />
      <PersonList title="الأبناء الذكور" persons={data.sons} />
      <PersonList title="البنات" persons={data.daughters} />
      {data.childrenUnknownGender.length > 0 ? <PersonList title="أبناء غير محدد الجنس" persons={data.childrenUnknownGender} /> : null}
      <PersonList title="الإخوة" persons={data.brothers} />
      <PersonList title="الأخوات" persons={data.sisters} />
      {data.siblingsUnknownGender.length > 0 ? <PersonList title="إخوة وأخوات غير محددي الجنس" persons={data.siblingsUnknownGender} /> : null}

      <section className="card">
        <h2>الدفن</h2>
        {data.burial?.place ? (
          <dl className="details-grid">
            <dt>المكان</dt>
            <dd>{data.burial.place.name}</dd>
            <dt>المدينة</dt>
            <dd>{data.burial.place.city || 'غير موثق'}</dd>
            <dt>الدولة</dt>
            <dd>{data.burial.place.country || 'غير موثق'}</dd>
            <dt>موضع القبر</dt>
            <dd>{data.burial.grave_reference || 'غير موثق'}</dd>
          </dl>
        ) : (
          <p className="muted">مكان الدفن غير موثق.</p>
        )}
      </section>
    </div>
  );
}
