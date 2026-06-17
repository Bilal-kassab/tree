import { FormEvent, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PersonPicker } from '../components/PersonPicker';
import { slugifyArabicName } from '../lib/format';
import type { DatePrecision, Gender, LifeStatus, Person, Visibility } from '../lib/types';
import { createPerson } from '../services/familyService';

const datePrecisions: Array<{ value: DatePrecision; label: string }> = [
  { value: 'unknown', label: 'غير معروف' },
  { value: 'day', label: 'يوم كامل' },
  { value: 'month', label: 'شهر فقط' },
  { value: 'year', label: 'سنة فقط' },
  { value: 'approx', label: 'تقريبي' },
];

export function NewPersonPage() {
  const [fullName, setFullName] = useState('');
  const [givenName, setGivenName] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [kunya, setKunya] = useState('');
  const [gender, setGender] = useState<Gender>('unknown');
  const [lifeStatus, setLifeStatus] = useState<LifeStatus>('unknown');
  const [birthDate, setBirthDate] = useState('');
  const [birthDatePrecision, setBirthDatePrecision] = useState<DatePrecision>('unknown');
  const [deathDate, setDeathDate] = useState('');
  const [deathDatePrecision, setDeathDatePrecision] = useState<DatePrecision>('unknown');
  const [biography, setBiography] = useState('');
  const [profilePhotoUrl, setProfilePhotoUrl] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('public');

  const [father, setFather] = useState<Person | null>(null);
  const [mother, setMother] = useState<Person | null>(null);
  const [spouses, setSpouses] = useState<Person[]>([]);

  const [burialPlaceName, setBurialPlaceName] = useState('');
  const [burialCity, setBurialCity] = useState('');
  const [burialCountry, setBurialCountry] = useState('');
  const [graveReference, setGraveReference] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);

  const excludedIds = useMemo(
    () => [father?.id, mother?.id, ...spouses.map((spouse) => spouse.id)].filter(Boolean) as string[],
    [father, mother, spouses],
  );

  function addSpouse(person: Person | null) {
    if (!person) return;
    setSpouses((current) => (current.some((item) => item.id === person.id) ? current : [...current, person]));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setCreatedSlug(null);

    if (!fullName.trim()) {
      setError('اسم الشخص مطلوب.');
      return;
    }

    setSaving(true);
    try {
      const slug = slugifyArabicName(fullName);
      const person = await createPerson({
        person: {
          slug,
          full_name: fullName.trim(),
          given_name: givenName.trim() || null,
          family_name: familyName.trim() || null,
          kunya: kunya.trim() || null,
          gender,
          life_status: lifeStatus,
          birth_date: birthDate || null,
          birth_date_precision: birthDate ? birthDatePrecision : 'unknown',
          death_date: deathDate || null,
          death_date_precision: deathDate ? deathDatePrecision : 'unknown',
          biography: biography.trim() || null,
          profile_photo_url: profilePhotoUrl.trim() || null,
          visibility,
        },
        fatherId: father?.id ?? null,
        motherId: mother?.id ?? null,
        spouseIds: spouses.map((spouse) => spouse.id),
        burial: {
          placeName: burialPlaceName,
          city: burialCity,
          country: burialCountry,
          graveReference,
        },
      });
      setCreatedSlug(person.slug);
      setFullName('');
      setGivenName('');
      setFamilyName('');
      setKunya('');
      setGender('unknown');
      setLifeStatus('unknown');
      setBirthDate('');
      setDeathDate('');
      setBiography('');
      setProfilePhotoUrl('');
      setFather(null);
      setMother(null);
      setSpouses([]);
      setBurialPlaceName('');
      setBurialCity('');
      setBurialCountry('');
      setGraveReference('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل حفظ الشخص.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card wide">
      <h1>إضافة شخص</h1>
      <p className="muted">ابدأ بالاسم والمعلومات الأساسية. يمكن لاحقاً تطوير شاشة تعديل منفصلة.</p>

      {createdSlug ? (
        <div className="success-box">
          تم إنشاء الشخص بنجاح. <Link to={`/person/${createdSlug}`}>فتح الصفحة</Link>
        </div>
      ) : null}
      {error ? <p className="error">{error}</p> : null}

      <form className="form-grid" onSubmit={submit}>
        <fieldset>
          <legend>المعلومات الأساسية</legend>
          <label>
            الاسم الكامل *
            <input value={fullName} onChange={(event) => setFullName(event.target.value)} required />
          </label>
          <div className="form-row">
            <label>
              الاسم الأول
              <input value={givenName} onChange={(event) => setGivenName(event.target.value)} />
            </label>
            <label>
              العائلة / النسبة
              <input value={familyName} onChange={(event) => setFamilyName(event.target.value)} />
            </label>
          </div>
          <label>
            الكنية
            <input value={kunya} onChange={(event) => setKunya(event.target.value)} placeholder="مثلاً: أبو خالد" />
          </label>
          <div className="form-row">
            <label>
              الجنس
              <select value={gender} onChange={(event) => setGender(event.target.value as Gender)}>
                <option value="unknown">غير محدد</option>
                <option value="male">ذكر</option>
                <option value="female">أنثى</option>
              </select>
            </label>
            <label>
              الحالة
              <select value={lifeStatus} onChange={(event) => setLifeStatus(event.target.value as LifeStatus)}>
                <option value="unknown">غير معلوم</option>
                <option value="alive">حي</option>
                <option value="deceased">متوفى</option>
              </select>
            </label>
            <label>
              النشر
              <select value={visibility} onChange={(event) => setVisibility(event.target.value as Visibility)}>
                <option value="public">منشور</option>
                <option value="draft">مسودة</option>
                <option value="private">خاص</option>
              </select>
            </label>
          </div>
          <label>
            رابط صورة اختياري
            <input value={profilePhotoUrl} onChange={(event) => setProfilePhotoUrl(event.target.value)} placeholder="https://..." />
          </label>
        </fieldset>

        <fieldset>
          <legend>التواريخ</legend>
          <div className="form-row">
            <label>
              تاريخ الميلاد
              <input value={birthDate} onChange={(event) => setBirthDate(event.target.value)} placeholder="YYYY-MM-DD أو YYYY" />
            </label>
            <label>
              دقة تاريخ الميلاد
              <select value={birthDatePrecision} onChange={(event) => setBirthDatePrecision(event.target.value as DatePrecision)}>
                {datePrecisions.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-row">
            <label>
              تاريخ الوفاة
              <input value={deathDate} onChange={(event) => setDeathDate(event.target.value)} placeholder="YYYY-MM-DD أو YYYY" />
            </label>
            <label>
              دقة تاريخ الوفاة
              <select value={deathDatePrecision} onChange={(event) => setDeathDatePrecision(event.target.value as DatePrecision)}>
                {datePrecisions.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend>العلاقات</legend>
          <PersonPicker label="الأب" selected={father} onSelect={setFather} excludeIds={excludedIds} />
          <PersonPicker label="الأم" selected={mother} onSelect={setMother} excludeIds={excludedIds} />
          <PersonPicker label="إضافة زوج / زوجة" selected={null} onSelect={addSpouse} excludeIds={excludedIds} />
          {spouses.length > 0 ? (
            <div className="selected-list">
              {spouses.map((spouse) => (
                <span key={spouse.id}>
                  {spouse.full_name}
                  <button type="button" onClick={() => setSpouses((current) => current.filter((item) => item.id !== spouse.id))}>×</button>
                </span>
              ))}
            </div>
          ) : null}
        </fieldset>

        <fieldset>
          <legend>الدفن، إن وجد</legend>
          <label>
            مكان الدفن / المقبرة
            <input value={burialPlaceName} onChange={(event) => setBurialPlaceName(event.target.value)} />
          </label>
          <div className="form-row">
            <label>
              المدينة
              <input value={burialCity} onChange={(event) => setBurialCity(event.target.value)} />
            </label>
            <label>
              الدولة
              <input value={burialCountry} onChange={(event) => setBurialCountry(event.target.value)} />
            </label>
          </div>
          <label>
            موضع القبر
            <input value={graveReference} onChange={(event) => setGraveReference(event.target.value)} />
          </label>
        </fieldset>

        <label>
          نبذة مختصرة
          <textarea value={biography} onChange={(event) => setBiography(event.target.value)} rows={5} />
        </label>

        <button className="primary-button" type="submit" disabled={saving}>
          {saving ? 'جاري الحفظ...' : 'حفظ الشخص'}
        </button>
      </form>
    </section>
  );
}
