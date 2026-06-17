import { useEffect, useState } from 'react';
import type { Person } from '../lib/types';
import { searchPersons } from '../services/familyService';
import { formatLifeYears } from '../lib/format';

interface PersonPickerProps {
  label: string;
  selected: Person | null;
  onSelect: (person: Person | null) => void;
  excludeIds?: string[];
}

export function PersonPicker({ label, selected, onSelect, excludeIds = [] }: PersonPickerProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Person[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const data = await searchPersons(query, 10);
        setResults(data.filter((person) => !excludeIds.includes(person.id)));
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => window.clearTimeout(timer);
  }, [query, excludeIds]);

  return (
    <div className="field-block">
      <label>{label}</label>
      {selected ? (
        <div className="selected-person">
          <strong>{selected.full_name}</strong>
          <button type="button" className="small-button" onClick={() => onSelect(null)}>
            إزالة
          </button>
        </div>
      ) : null}
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="اكتب حرفين على الأقل للبحث"
        autoComplete="off"
      />
      {loading ? <p className="muted">جاري البحث...</p> : null}
      {results.length > 0 ? (
        <div className="picker-results">
          {results.map((person) => (
            <button
              type="button"
              key={person.id}
              onClick={() => {
                onSelect(person);
                setQuery('');
                setResults([]);
              }}
            >
              {person.full_name}
              <span>{formatLifeYears(person)}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
