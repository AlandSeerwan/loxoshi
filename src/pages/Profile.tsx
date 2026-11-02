import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { fetchOptions, useMyProfile, type Option } from '../lib/profile'
import { Loading } from '../components/ProtectedRoute'
import { Notice } from '../components/ui'

export default function Profile() {
  const { user } = useAuth()
  const { profile, loading, error } = useMyProfile(user!.id)
  const [opts, setOpts] = useState<{ d: Option[]; i: Option[]; c: Option[] } | null>(null)

  useEffect(() => {
    Promise.all([fetchOptions('departments'), fetchOptions('interests'), fetchOptions('courses')])
      .then(([d, i, c]) => setOpts({ d, i, c }))
      .catch(() => setOpts({ d: [], i: [], c: [] }))
  }, [])

  if (loading || !opts) return <Loading />
  if (error || !profile) return <Notice kind="error">{error || 'Profile not found.'}</Notice>

  const names = (list: Option[], ids: number[]) => list.filter((o) => ids.includes(o.id)).map((o) => o.name)
  const dept = opts.d.find((d) => d.id === profile.department_id)?.name
  const interests = names(opts.i, profile.interestIds)
  const courses = names(opts.c, profile.courseIds)

  return (
    <div className="max-w-2xl rounded-lg border border-slate-200 bg-white p-6">
      <h1 className="text-2xl font-bold">{profile.display_name}</h1>
      <dl className="mt-4 space-y-2 text-sm">
        <div><dt className="font-medium">Department</dt><dd>{dept ?? 'Not set'}</dd></div>
        <div><dt className="font-medium">Year of study</dt><dd>{profile.year_of_study ?? 'Not set'}</dd></div>
        <div><dt className="font-medium">Bio</dt><dd>{profile.bio || 'No bio yet'}</dd></div>
        <div><dt className="font-medium">Interests</dt><dd>{interests.join(', ') || 'None selected'}</dd></div>
        <div><dt className="font-medium">Courses</dt><dd>{courses.join(', ') || 'None selected'}</dd></div>
      </dl>
      <Link to="/profile/edit" className="mt-6 inline-block rounded bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700">
        Edit profile
      </Link>
    </div>
  )
}
