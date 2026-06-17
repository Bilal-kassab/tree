import { useEffect, useState } from 'react';
import { searchPersons } from '../services/familyService';
import type { Person } from '../lib/types';
import { PersonLink } from './PersonLink';
import { formatLifeYears } from '../lib/format';

export function SearchBox({ initialQuery = '' }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [persons, setPersons] = useState<Person[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await searchPersons(query, 30);
        setPersons(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'حدث خطأ أثناء البحث.');
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => window.clearTimeout(timer);
  }, [query]);

  return (
    <div className="search-box">
      <label htmlFor="main-search">ابحث بالاسم أو الكنية أو العائلة</label>
      <input
        id="main-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="مثلاً: بلال كساب"
        autoComplete="off"
      />
      {loading ? <p className="muted">جاري البحث...</p> : null}
      {error ? <p className="error">{error}</p> : null}
      <div className="results-list">
        {persons.map((person) => (
          <article className="result-card" key={person.id}>
            <PersonLink person={person} />
            <p className="muted">{formatLifeYears(person)}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
