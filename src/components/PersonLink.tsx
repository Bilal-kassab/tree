import { Link } from 'react-router-dom';
import type { Person } from '../lib/types';

export function PersonLink({ person }: { person: Person }) {
  return (
    <Link to={`/person/${person.slug}`} className="person-link">
      {person.full_name}
      {person.kunya ? <span className="muted"> — {person.kunya}</span> : null}
    </Link>
  );
}
