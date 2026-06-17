import { supabase } from '../lib/supabase';
import type {
  Burial,
  BurialWithPlace,
  Marriage,
  NewPersonInput,
  ParentChildRelation,
  Person,
  PersonPageData,
  Place,
} from '../lib/types';

const PERSON_COLUMNS =
  'id,slug,full_name,given_name,family_name,kunya,gender,life_status,birth_date,birth_date_precision,death_date,death_date_precision,biography,profile_photo_url,visibility,created_at,updated_at';

function cleanSearchQuery(query: string): string {
  return query.replace(/[%,()]/g, ' ').replace(/\s+/g, ' ').trim();
}

export async function searchPersons(query: string, limit = 20): Promise<Person[]> {
  const safeQuery = cleanSearchQuery(query);
  let request = supabase
    .from('persons')
    .select(PERSON_COLUMNS)
    .order('full_name', { ascending: true })
    .limit(limit);

  if (safeQuery.length > 0) {
    request = request.or(
      `full_name.ilike.%${safeQuery}%,given_name.ilike.%${safeQuery}%,family_name.ilike.%${safeQuery}%,kunya.ilike.%${safeQuery}%,slug.ilike.%${safeQuery}%`,
    );
  }

  const { data, error } = await request;
  if (error) throw error;
  return (data ?? []) as Person[];
}

export async function getPersonBySlug(slug: string): Promise<Person | null> {
  const { data, error } = await supabase
    .from('persons')
    .select(PERSON_COLUMNS)
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw error;
  return data as Person | null;
}

export async function getPersonById(id: string): Promise<Person | null> {
  const { data, error } = await supabase
    .from('persons')
    .select(PERSON_COLUMNS)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data as Person | null;
}

async function getPersonsByIds(ids: string[]): Promise<Map<string, Person>> {
  const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
  if (uniqueIds.length === 0) return new Map();

  const { data, error } = await supabase
    .from('persons')
    .select(PERSON_COLUMNS)
    .in('id', uniqueIds);
  if (error) throw error;
  return new Map(((data ?? []) as Person[]).map((person) => [person.id, person]));
}

export async function getPersonPageData(slug: string): Promise<PersonPageData | null> {
  const person = await getPersonBySlug(slug);
  if (!person) return null;

  const [parentsResult, childrenResult, marriagesResult, burialResult] = await Promise.all([
    supabase.from('parent_child_relations').select('*').eq('child_id', person.id),
    supabase.from('parent_child_relations').select('*').eq('parent_id', person.id),
    supabase
      .from('marriages')
      .select('*')
      .or(`spouse_a_id.eq.${person.id},spouse_b_id.eq.${person.id}`),
    supabase.from('burials').select('*').eq('person_id', person.id).maybeSingle(),
  ]);

  if (parentsResult.error) throw parentsResult.error;
  if (childrenResult.error) throw childrenResult.error;
  if (marriagesResult.error) throw marriagesResult.error;
  if (burialResult.error) throw burialResult.error;

  const parentRelations = (parentsResult.data ?? []) as ParentChildRelation[];
  const childRelations = (childrenResult.data ?? []) as ParentChildRelation[];
  const marriages = (marriagesResult.data ?? []) as Marriage[];
  const burial = burialResult.data as Burial | null;

  const parentIds = parentRelations.map((relation) => relation.parent_id);
  const childIds = childRelations.map((relation) => relation.child_id);
  const spouseIds = marriages.map((marriage) =>
    marriage.spouse_a_id === person.id ? marriage.spouse_b_id : marriage.spouse_a_id,
  );

  let siblingIds: string[] = [];
  if (parentIds.length > 0) {
    const { data, error } = await supabase
      .from('parent_child_relations')
      .select('*')
      .in('parent_id', parentIds)
      .neq('child_id', person.id);
    if (error) throw error;
    siblingIds = Array.from(new Set(((data ?? []) as ParentChildRelation[]).map((relation) => relation.child_id)));
  }

  const personsMap = await getPersonsByIds([...parentIds, ...childIds, ...spouseIds, ...siblingIds]);

  const father = parentRelations.find((relation) => relation.role === 'father');
  const mother = parentRelations.find((relation) => relation.role === 'mother');
  const otherParents = parentRelations
    .filter((relation) => relation.role !== 'father' && relation.role !== 'mother')
    .map((relation) => personsMap.get(relation.parent_id))
    .filter(Boolean) as Person[];

  const children = childRelations.map((relation) => personsMap.get(relation.child_id)).filter(Boolean) as Person[];
  const siblings = siblingIds.map((id) => personsMap.get(id)).filter(Boolean) as Person[];
  const spouses = spouseIds.map((id) => personsMap.get(id)).filter(Boolean) as Person[];

  let burialWithPlace: BurialWithPlace | null = null;
  if (burial?.place_id) {
    const { data, error } = await supabase.from('places').select('*').eq('id', burial.place_id).maybeSingle();
    if (error) throw error;
    burialWithPlace = { ...burial, place: data as Place | null };
  }

  return {
    person,
    father: father ? personsMap.get(father.parent_id) ?? null : null,
    mother: mother ? personsMap.get(mother.parent_id) ?? null : null,
    otherParents,
    sons: children.filter((child) => child.gender === 'male'),
    daughters: children.filter((child) => child.gender === 'female'),
    childrenUnknownGender: children.filter((child) => child.gender === 'unknown'),
    spouses,
    brothers: siblings.filter((sibling) => sibling.gender === 'male'),
    sisters: siblings.filter((sibling) => sibling.gender === 'female'),
    siblingsUnknownGender: siblings.filter((sibling) => sibling.gender === 'unknown'),
    burial: burialWithPlace,
  };
}

export interface CreatePersonPayload {
  person: NewPersonInput;
  fatherId?: string | null;
  motherId?: string | null;
  spouseIds?: string[];
  burial?: {
    placeName?: string;
    city?: string;
    region?: string;
    country?: string;
    buriedOn?: string;
    buriedOnPrecision?: string;
    graveReference?: string;
    notes?: string;
  };
}

export async function createPerson(payload: CreatePersonPayload): Promise<Person> {
  const { data: insertedPerson, error: personError } = await supabase
    .from('persons')
    .insert(payload.person)
    .select(PERSON_COLUMNS)
    .single();

  if (personError) throw personError;
  const person = insertedPerson as Person;

  const relationRows = [];
  if (payload.fatherId) {
    relationRows.push({ parent_id: payload.fatherId, child_id: person.id, role: 'father', relation_type: 'biological' });
  }
  if (payload.motherId) {
    relationRows.push({ parent_id: payload.motherId, child_id: person.id, role: 'mother', relation_type: 'biological' });
  }

  if (relationRows.length > 0) {
    const { error } = await supabase.from('parent_child_relations').insert(relationRows);
    if (error) throw error;
  }

  const spouseRows = Array.from(new Set(payload.spouseIds ?? []))
    .filter((spouseId) => spouseId !== person.id)
    .map((spouseId) => ({
      spouse_a_id: person.id,
      spouse_b_id: spouseId,
      status: 'unknown',
      married_on_precision: 'unknown',
      ended_on_precision: 'unknown',
    }));

  if (spouseRows.length > 0) {
    const { error } = await supabase.from('marriages').insert(spouseRows);
    if (error) throw error;
  }

  const burial = payload.burial;
  if (payload.person.life_status === 'deceased' && burial?.placeName?.trim()) {
    const { data: placeData, error: placeError } = await supabase
      .from('places')
      .insert({
        name: burial.placeName.trim(),
        type: 'cemetery',
        city: burial.city || null,
        region: burial.region || null,
        country: burial.country || null,
      })
      .select('*')
      .single();
    if (placeError) throw placeError;

    const { error: burialError } = await supabase.from('burials').insert({
      person_id: person.id,
      place_id: (placeData as Place).id,
      buried_on: burial.buriedOn || null,
      buried_on_precision: burial.buriedOnPrecision || 'unknown',
      grave_reference: burial.graveReference || null,
      notes: burial.notes || null,
    });
    if (burialError) throw burialError;
  }

  return person;
}

export async function getAncestorLines(personId: string, depth = 3): Promise<Array<{ depth: number; person: Person }>> {
  const rows: Array<{ depth: number; person: Person }> = [];

  async function walk(id: string, currentDepth: number): Promise<void> {
    if (currentDepth > depth) return;
    const { data, error } = await supabase
      .from('parent_child_relations')
      .select('*')
      .eq('child_id', id);
    if (error) throw error;

    const relations = (data ?? []) as ParentChildRelation[];
    const parents = await getPersonsByIds(relations.map((relation) => relation.parent_id));
    for (const relation of relations) {
      const parent = parents.get(relation.parent_id);
      if (parent) {
        rows.push({ depth: currentDepth, person: parent });
        await walk(parent.id, currentDepth + 1);
      }
    }
  }

  await walk(personId, 1);
  return rows;
}
