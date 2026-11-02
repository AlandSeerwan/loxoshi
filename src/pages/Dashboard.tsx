import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loading } from '../components/ProtectedRoute'
import { GroupCard } from '../components/studyGroups'
import { Notice } from '../components/ui'
import { useAuth } from '../lib/auth'
import { listClubs, type Club } from '../lib/clubs'
import { useMyProfile } from '../lib/profile'
import { listStudyGroups, type StudyGroup } from '../lib/studyGroups'
import { supabase } from '../lib/supabase'
import { formatBaghdad } from '../lib/time'

interface DashboardAnnouncement {
  id: string
  club_id: string
  club_name: string
  author_id: string
  author_name: string
  title: string
  body: string
  created_at: string
}

export default function Dashboard() {
  const { user } = useAuth()
  const { profile, loading: profileLoading } = useMyProfile(user?.id || '')
  const [clubs, setClubs] = useState<Club[]>([])
  const [groups, setGroups] = useState<StudyGroup[]>([])
  const [announcements, setAnnouncements] = useState<DashboardAnnouncement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError('')
    try {
      const [allClubs, allGroups, annRes] = await Promise.all([
        listClubs(),
        listStudyGroups(),
        supabase.rpc('get_dashboard_announcements', { p_limit: 4 }),
      ])

      setClubs(allClubs.filter((c) => c.is_member))
      setGroups(allGroups)
      setAnnouncements((annRes.data ?? []) as DashboardAnnouncement[])
    } catch {
      setError('Could not load all dashboard feeds. Please refresh.')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  if (profileLoading || loading) return <Loading label="Loading your student dashboard…" />

  const upcomingJoined = groups.filter(
    (g) => g.is_member && !g.is_organizer && g.status === 'scheduled' && new Date(g.meeting_at).getTime() > Date.now(),
  )
  const organized = groups.filter((g) => g.is_organizer && g.status === 'scheduled')

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-navy-900 to-brand-700 p-6 text-white shadow-md sm:p-8">
        <h1 className="text-2xl font-black sm:text-3xl">
          Welcome back, {profile?.display_name || 'Student'}! 👋
        </h1>
        <p className="mt-2 max-w-xl text-sm text-blue-100 sm:text-base">
          Here is your campus pulse: upcoming study sessions, your student clubs, and the latest club announcements.
        </p>

        {/* Quick Actions */}
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link
            to="/clubs"
            className="rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 shadow transition hover:bg-blue-50 sm:text-sm"
          >
            🔍 Discover clubs
          </Link>
          <Link
            to="/study-groups"
            className="rounded-lg bg-blue-800/80 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-800 sm:text-sm"
          >
            📚 Browse study groups
          </Link>
          <Link
            to="/study-groups/create"
            className="rounded-lg border border-white/40 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/10 sm:text-sm"
          >
            + Create a group
          </Link>
        </div>
      </div>

      {error && <Notice kind="error">{error}</Notice>}

      {/* Grid: Announcements & Clubs */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Announcements from Joined Clubs (2 columns on lg) */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy-900">Recent Club Announcements</h2>
            <Link to="/my-clubs" className="text-xs font-semibold text-brand-600 hover:underline">
              View all clubs →
            </Link>
          </div>

          {announcements.length === 0 ? (
            <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">
              No recent announcements from your clubs yet.{' '}
              {clubs.length === 0 ? (
                <span>
                  <Link to="/clubs" className="font-semibold text-brand-600 underline">
                    Join student clubs
                  </Link>{' '}
                  to receive updates.
                </span>
              ) : (
                'Club leaders will post updates here.'
              )}
            </div>
          ) : (
            <ul className="mt-3 space-y-3">
              {announcements.map((a) => (
                <li key={a.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-indigo-700">{a.club_name}</span>
                    <span>{formatBaghdad(a.created_at)}</span>
                  </div>
                  <h3 className="mt-1 font-bold text-navy-900">{a.title}</h3>
                  <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-xs text-slate-700">{a.body}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* My Clubs summary (1 column) */}
        <div>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy-900">My Clubs ({clubs.length})</h2>
            <Link to="/clubs" className="text-xs font-semibold text-brand-600 hover:underline">
              Explore →
            </Link>
          </div>

          {clubs.length === 0 ? (
            <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-600">
              You haven't joined any clubs yet.{' '}
              <Link to="/clubs" className="font-semibold text-brand-600 underline">
                Browse directory
              </Link>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
              {clubs.map((c) => (
                <li key={c.id} className="flex items-center justify-between p-2 text-xs">
                  <div>
                    <Link to={`/clubs/${c.id}`} className="font-bold text-navy-900 hover:underline">
                      {c.name}
                    </Link>
                    <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">
                      {c.category}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">{c.member_count} members</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Upcoming Joined Study Groups */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy-900">
            Upcoming Joined Study Sessions ({upcomingJoined.length})
          </h2>
          <Link to="/study-groups" className="text-xs font-semibold text-brand-600 hover:underline">
            All study groups →
          </Link>
        </div>

        {upcomingJoined.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">
            You have no upcoming joined study sessions.{' '}
            <Link to="/study-groups" className="font-semibold text-brand-600 underline">
              Find a session to join
            </Link>
          </p>
        ) : (
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingJoined.map((g) => (
              <GroupCard key={g.id} group={g} onChanged={loadDashboard} />
            ))}
          </ul>
        )}
      </section>

      {/* Groups Organized by Student */}
      {organized.length > 0 && (
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy-900">
              Groups You Organize ({organized.length})
            </h2>
            <Link to="/study-groups/create" className="text-xs font-semibold text-brand-600 hover:underline">
              + New group
            </Link>
          </div>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {organized.map((g) => (
              <GroupCard key={g.id} group={g} onChanged={loadDashboard} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
