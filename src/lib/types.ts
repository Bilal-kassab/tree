export type Gender = 'male' | 'female' | 'unknown';
export type LifeStatus = 'alive' | 'deceased' | 'unknown';
export type DatePrecision = 'day' | 'month' | 'year' | 'approx' | 'unknown';
export type Visibility = 'public' | 'draft' | 'private';
export type ParentRole = 'father' | 'mother' | 'guardian' | 'unknown';
export type MarriageStatus = 'active' | 'divorced' | 'ended_by_death' | 'unknown';

export interface Person {
  id: string;
  slug: string;
  full_name: string;
  given_name: string | null;
  family_name: string | null;
  kunya: string | null;
  gender: Gender;
  life_status: LifeStatus;
  birth_date: string | null;
  birth_date_precision: DatePrecision;
  death_date: string | null;
  death_date_precision: DatePrecision;
  biography: string | null;
  profile_photo_url: string | null;
  visibility: Visibility;
  created_at: string;
  updated_at: string;
}

export interface ParentChildRelation {
  id: string;
  parent_id: string;
  child_id: string;
  role: ParentRole;
  relation_type: string;
  notes: string | null;
}

export interface Marriage {
  id: string;
  spouse_a_id: string;
  spouse_b_id: string;
  status: MarriageStatus;
  married_on: string | null;
  married_on_precision: DatePrecision;
  ended_on: string | null;
  ended_on_precision: DatePrecision;
  notes: string | null;
}

export interface Place {
  id: string;
  name: string;
  type: string;
  city: string | null;
  region: string | null;
  country: string | null;
  notes: string | null;
}

export interface Burial {
  id: string;
  person_id: string;
  place_id: string;
  buried_on: string | null;
  buried_on_precision: DatePrecision;
  grave_reference: string | null;
  notes: string | null;
}

export interface BurialWithPlace extends Burial {
  place: Place | null;
}

export interface PersonPageData {
  person: Person;
  father: Person | null;
  mother: Person | null;
  otherParents: Person[];
  sons: Person[];
  daughters: Person[];
  childrenUnknownGender: Person[];
  spouses: Person[];
  brothers: Person[];
  sisters: Person[];
  siblingsUnknownGender: Person[];
  burial: BurialWithPlace | null;
}

export interface NewPersonInput {
  slug: string;
  full_name: string;
  given_name?: string | null;
  family_name?: string | null;
  kunya?: string | null;
  gender: Gender;
  life_status: LifeStatus;
  birth_date?: string | null;
  birth_date_precision: DatePrecision;
  death_date?: string | null;
  death_date_precision: DatePrecision;
  biography?: string | null;
  profile_photo_url?: string | null;
  visibility: Visibility;
}
