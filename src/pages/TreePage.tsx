import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getAncestorLines, getPersonBySlug } from '../services/familyService';
import type { Person } from '../lib/types';

export function TreePage() {
  const { slug } = useParams<{ slug: string }>();
  const [person, setPerson] = useState<Person | null>(null);
  const [ancestors, setAncestors] = useState<Array<{ depth: number; person: Person }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!slug) return;
      setLoading(true);
      const selectedPerson = await getPersonBySlug(slug);
      if (!selectedPerson) {
        setPerson(null);
        setAncestors([]);
        setLoading(false);
        return;
      }
      const rows = await getAncestorLines(selectedPerson.id, 4);
      if (!cancelled) {
        setPerson(selectedPerson);
        setAncestors(rows);
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) return <p className="muted">جاري تحميل الشجرة...</p>;
  if (!person) return <p className="error">لم نجد هذا الشخص.</p>;

  return (
    <section className="card">
      <p className="eyebrow">عرض أولي للأجداد</p>
      <h1>أجداد {person.full_name}</h1>
      <p className="muted">هذه نسخة نصية بسيطة. يمكن لاحقاً تحويلها إلى شجرة رسومية باستخدام React Flow.</p>
      <div className="tree-box">
        <div className="tree-person current">{person.full_name}</div>
        {ancestors.map((row) => (
          <Link
            key={`${row.depth}-${row.person.id}`}
            to={`/person/${row.person.slug}`}
            className="tree-person"
            style={{ marginInlineStart: `${row.depth * 28}px` }}
          >
            جيل {row.depth}: {row.person.full_name}
          </Link>
        ))}
      </div>
    </section>
  );
}
