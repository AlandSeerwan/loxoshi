import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useMyProfile } from '../lib/profile'
import { Loading } from '../components/ProtectedRoute'
import { Notice, btnCls } from '../components/ui'

export default function Account() {
  const { user } = useAuth()
  const { profile, departments, loading, error, reload } = useMyProfile(user!.id)
  const saved = (useLocation().state as { saved?: boolean } | null)?.saved

  if (loading) return <Loading label="Loading your account…" />
  if (error) {
    return (
      <div>
        <Notice kind="error">{error}</Notice>
        <button className={btnCls} onClick={reload}>Try again</button>
      </div>
    )
  }
  if (!profile) return <Notice kind="error">No profile was found for this account.</Notice>

  const dept = departments.find((d) => d.id === profile.department_id)?.name

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold">My account</h1>
      {saved && <div className="mt-4"><Notice kind="success">Your profile was saved.</Notice></div>}
      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <dl className="space-y-3 text-sm">
          <div><dt className="font-medium">Display name</dt><dd>{profile.display_name}</dd></div>
          <div><dt className="font-medium">Email (only visible to you)</dt><dd className="break-all">{user!.email}</dd></div>
          <div><dt className="font-medium">Department</dt><dd>{dept ?? 'Not set yet'}</dd></div>
          <div><dt className="font-medium">Year of study</dt><dd>{profile.year_of_study ?? 'Not set yet'}</dd></div>
        </dl>
        <Link to="/account/edit" className={`${btnCls} mt-5 inline-block`}>Edit profile</Link>
      </div>
    </div>
  )
}

