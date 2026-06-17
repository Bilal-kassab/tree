import type { Person } from '../lib/types';
import { formatGender, formatLifeYears } from '../lib/format';
import { PersonLink } from './PersonLink';

export function PersonList({ title, persons }: { title: string; persons: Person[] }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {persons.length === 0 ? (
        <p className="muted">لا توجد بيانات موثقة.</p>
      ) : (
        <ul className="clean-list">
          {persons.map((person) => (
            <li key={person.id}>
              <PersonLink person={person} />
              <span className="muted"> — {formatGender(person.gender)} — {formatLifeYears(person)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
