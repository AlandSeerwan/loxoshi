import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { useMyProfile } from '../lib/profile'
import { profileSchema } from '../lib/schemas'
import { Loading } from '../components/ProtectedRoute'
import { Field, Notice, inputCls, btnCls } from '../components/ui'

export default function EditProfile() {
  const { user } = useAuth()
  const nav = useNavigate()
  const { profile, departments, loading, error, reload } = useMyProfile(user!.id)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const dept = String(fd.get('department') ?? '')
    const year = String(fd.get('year') ?? '')
    const parsed = profileSchema.safeParse({
      displayName: fd.get('displayName'),
      departmentId: dept ? Number(dept) : null,
      yearOfStudy: year ? Number(year) : null,
    })
    if (!parsed.success) {
      const out: Record<string, string> = {}
      for (const i of parsed.error.issues) out[String(i.path[0])] ??= i.message
      return setErrors(out)
    }
    setErrors({}); setFormError(''); setBusy(true)
    const v = parsed.data
    // RLS guarantees this can only change the signed-in user's own row.
    const { data, error: err } = await supabase
      .from('profiles')
      .update({ display_name: v.displayName, department_id: v.departmentId, year_of_study: v.yearOfStudy })
      .eq('id', user!.id)
      .select('id')
    setBusy(false)
    if (err) return setFormError('Could not save your profile. Please try again.')
    if (!data || data.length === 0) return setFormError('Your profile could not be found, so nothing was saved.')
    nav('/account', { state: { saved: true } })
  }

  if (loading) return <Loading label="Loading your profile…" />
  if (error) {
    return (
      <div>
        <Notice kind="error">{error}</Notice>
        <button className={btnCls} onClick={reload}>Try again</button>
      </div>
    )
  }
  if (!profile) return <Notice kind="error">No profile was found for this account.</Notice>

  return (
    <div className="max-w-xl">
      <h1 className="mb-2 text-2xl font-bold">Edit profile</h1>
      <p className="mb-4 text-sm text-slate-600">The department list is demonstration data, not an official UKH list.</p>
      {formError && <Notice kind="error">{formError}</Notice>}
      <form onSubmit={onSubmit} noValidate className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <Field id="displayName" label="Display name" error={errors.displayName}>
          <input id="displayName" name="displayName" defaultValue={profile.display_name} maxLength={60} className={inputCls}
            aria-invalid={!!errors.displayName} aria-describedby={errors.displayName ? 'displayName-error' : undefined} />
        </Field>
        <Field id="department" label="Department">
          <select id="department" name="department" defaultValue={profile.department_id ?? ''} className={inputCls}>
            <option value="">Not set</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </Field>
        <Field id="year" label="Year of study" error={errors.yearOfStudy}>
          <select id="year" name="year" defaultValue={profile.year_of_study ?? ''} className={inputCls}>
            <option value="">Not set</option>
            {[1, 2, 3, 4, 5, 6, 7].map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </Field>
        <div className="flex items-center gap-4">
          <button className={btnCls} disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
          <Link to="/account" className="text-sm underline">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
