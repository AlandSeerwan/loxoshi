import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { fetchOptions, fetchProfile, type MyProfile, type Option } from '../lib/profile'
import { profileSchema } from '../lib/schemas'
import { Loading } from '../components/ProtectedRoute'
import { Field, Notice, inputCls, btnCls } from '../components/ui'

function toggle(list: number[], id: number) {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
}

export default function EditProfile() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [profile, setProfile] = useState<MyProfile | null>(null)
  const [opts, setOpts] = useState<{ d: Option[]; i: Option[]; c: Option[] } | null>(null)
  const [interestIds, setInterestIds] = useState<number[]>([])
  const [courseIds, setCourseIds] = useState<number[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    Promise.all([
      fetchProfile(user!.id),
      fetchOptions('departments'), fetchOptions('interests'), fetchOptions('courses'),
    ])
      .then(([p, d, i, c]) => {
        setProfile(p); setOpts({ d, i, c })
        setInterestIds(p?.interestIds ?? []); setCourseIds(p?.courseIds ?? [])
      })
      .catch(() => setLoadError('Could not load profile data. Try again.'))
  }, [user])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const dept = String(fd.get('department') ?? '')
    const year = String(fd.get('year') ?? '')
    const parsed = profileSchema.safeParse({
      displayName: fd.get('displayName'),
      departmentId: dept ? Number(dept) : null,
      yearOfStudy: year ? Number(year) : null,
      bio: fd.get('bio') ?? '',
      interestIds, courseIds,
    })
    if (!parsed.success) {
      const out: Record<string, string> = {}
      for (const i of parsed.error.issues) out[String(i.path[0])] ??= i.message
      return setErrors(out)
    }
    setErrors({}); setFormError(''); setBusy(true)
    const v = parsed.data
    const uid = user!.id
    const { error } = await supabase.from('profiles').update({
      display_name: v.displayName, department_id: v.departmentId,
      year_of_study: v.yearOfStudy, bio: v.bio || null,
    }).eq('id', uid)
    if (error) { setBusy(false); return setFormError('Could not save your profile.') }

    // Replace interest/course selections (own rows only, enforced by RLS).
    const ops = [
      supabase.from('profile_interests').delete().eq('profile_id', uid),
      supabase.from('student_courses').delete().eq('profile_id', uid),
    ]
    const dels = await Promise.all(ops)
    if (dels.some((r) => r.error)) { setBusy(false); return setFormError('Could not update interests or courses.') }
    const ins = await Promise.all([
      v.interestIds.length
        ? supabase.from('profile_interests').insert(v.interestIds.map((id) => ({ profile_id: uid, interest_id: id })))
        : Promise.resolve({ error: null }),
      v.courseIds.length
        ? supabase.from('student_courses').insert(v.courseIds.map((id) => ({ profile_id: uid, course_id: id })))
        : Promise.resolve({ error: null }),
    ])
    setBusy(false)
    if (ins.some((r) => r.error)) return setFormError('Could not update interests or courses.')
    nav('/profile')
  }

  if (loadError) return <Notice kind="error">{loadError}</Notice>
  if (!opts || !profile) return <Loading />

  return (
    <div className="max-w-xl">
      <h1 className="mb-4 text-2xl font-bold">Edit profile</h1>
      <p className="mb-4 text-sm text-slate-600">Department and course lists are demonstration data, not official UKH lists.</p>
      {formError && <Notice kind="error">{formError}</Notice>}
      <form onSubmit={onSubmit} noValidate>
        <Field id="displayName" label="Display name" error={errors.displayName}>
          <input id="displayName" name="displayName" defaultValue={profile.display_name} className={inputCls} aria-invalid={!!errors.displayName} aria-describedby={errors.displayName ? 'displayName-error' : undefined} />
        </Field>
        <Field id="department" label="Department">
          <select id="department" name="department" defaultValue={profile.department_id ?? ''} className={inputCls}>
            <option value="">Not set</option>
            {opts.d.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </Field>
        <Field id="year" label="Year of study">
          <select id="year" name="year" defaultValue={profile.year_of_study ?? ''} className={inputCls}>
            <option value="">Not set</option>
            {[1, 2, 3, 4, 5, 6, 7].map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </Field>
        <Field id="bio" label="Short bio (max 300 characters)" error={errors.bio}>
          <textarea id="bio" name="bio" rows={3} defaultValue={profile.bio ?? ''} className={inputCls} aria-invalid={!!errors.bio} />
        </Field>
        <fieldset className="mb-4">
          <legend className="text-sm font-medium">Interests</legend>
          <div className="mt-1 flex flex-wrap gap-3">
            {opts.i.map((o) => (
              <label key={o.id} className="flex items-center gap-1 text-sm">
                <input type="checkbox" checked={interestIds.includes(o.id)} onChange={() => setInterestIds(toggle(interestIds, o.id))} /> {o.name}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="mb-4">
          <legend className="text-sm font-medium">Courses you are studying (demo list)</legend>
          <div className="mt-1 flex flex-wrap gap-3">
            {opts.c.map((o) => (
              <label key={o.id} className="flex items-center gap-1 text-sm">
                <input type="checkbox" checked={courseIds.includes(o.id)} onChange={() => setCourseIds(toggle(courseIds, o.id))} /> {o.name}
              </label>
            ))}
          </div>
        </fieldset>
        <button className={btnCls} disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
      </form>
    </div>
  )
}
