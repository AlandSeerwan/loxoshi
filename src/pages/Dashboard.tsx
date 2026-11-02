import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useMyProfile } from '../lib/profile'
import { Loading } from '../components/ProtectedRoute'

export default function Dashboard() {
  const { user } = useAuth()
  const { profile, loading } = useMyProfile(user!.id)
  if (loading) return <Loading />
  return (
    <div>
      <h1 className="text-2xl font-bold">Welcome, {profile?.display_name ?? 'student'}!</h1>
      <p className="mt-2 text-slate-700">
        Clubs, announcements and study groups will appear here in the next phases.
      </p>
      <Link to="/profile/edit" className="mt-4 inline-block underline">Complete your profile</Link>
    </div>
  )
}
