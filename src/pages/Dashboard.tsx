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
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-navy-950 via-navy-900 to-brand-800 p-6 text-white shadow-lg sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-200 backdrop-blur-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Student Portal Active · Erbil Time
            </div>
            <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
              Welcome back, {profile?.display_name || 'Student'}! 👋
            </h1>
            <p className="mt-1 max-w-xl text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              Here is your campus activity overview. Join clubs, organize peer study groups, and keep up with announcements.
            </p>
          </div>

          {/* Quick Action Shortcuts */}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/clubs"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-navy-950 shadow-xs transition hover:bg-blue-50 active:scale-[0.99]"
            >
              <span>🔍</span> Discover clubs
            </Link>
            <Link
              to="/study-groups/create"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/20 active:scale-[0.99]"
            >
              <span>+</span> Start study group
            </Link>
          </div>
        </div>

        {/* Quick Stats Strip */}
        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-center sm:text-left">
          <div className="rounded-xl bg-white/5 p-3 backdrop-blur-2xs">
            <span className="text-[11px] font-semibold tracking-wider text-blue-200/80 uppercase">Joined Clubs</span>
            <p className="mt-1 text-2xl font-black text-white">{clubs.length}</p>
          </div>
          <div className="rounded-xl bg-white/5 p-3 backdrop-blur-2xs">
            <span className="text-[11px] font-semibold tracking-wider text-blue-200/80 uppercase">Study Sessions</span>
            <p className="mt-1 text-2xl font-black text-white">{upcomingJoined.length}</p>
          </div>
          <div className="rounded-xl bg-white/5 p-3 backdrop-blur-2xs">
            <span className="text-[11px] font-semibold tracking-wider text-blue-200/80 uppercase">You Organize</span>
            <p className="mt-1 text-2xl font-black text-white">{organized.length}</p>
          </div>
        </div>
      </div>

      {error && <Notice kind="error">{error}</Notice>}

      {/* Grid: Announcements & Clubs */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Announcements from Joined Clubs (2 columns on lg) */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between pb-3">
            <div>
              <h2 className="text-lg font-bold text-navy-950">Recent Club Announcements</h2>
              <p className="text-xs text-slate-500">Official posts from clubs you are a member of</p>
            </div>
            <Link to="/my-clubs" className="text-xs font-bold text-brand-600 hover:underline">
              All my clubs →
            </Link>
          </div>

          {announcements.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-600 sm:text-sm">
              <span className="text-2xl">📢</span>
              <p className="mt-2 font-semibold text-slate-700">No recent announcements from your clubs</p>
              <p className="mt-1 text-xs text-slate-500">
                {clubs.length === 0 ? (
                  <span>
                    <Link to="/clubs" className="font-semibold text-brand-600 underline">
                      Join campus clubs
                    </Link>{' '}
                    to receive notifications and announcements here.
                  </span>
                ) : (
                  'When club leaders publish announcements, they will appear here.'
                )}
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {announcements.map((a) => (
                <li
                  key={a.id}
                  className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-slate-300"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-bold text-brand-700">
                      <span>🏛️</span> {a.club_name}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {formatBaghdad(a.created_at)}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-navy-900">{a.title}</h3>
                  <p className="mt-1.5 whitespace-pre-wrap text-xs sm:text-sm leading-relaxed text-slate-700">
                    {a.body}
                  </p>
                  <div className="mt-3 text-[11px] text-slate-400">
                    Posted by <span className="font-medium text-slate-600">{a.author_name}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* My Clubs overview (1 column) */}
        <div>
          <div className="flex items-center justify-between pb-3">
            <div>
              <h2 className="text-lg font-bold text-navy-950">My Clubs ({clubs.length})</h2>
              <p className="text-xs text-slate-500">Your memberships</p>
            </div>
            <Link to="/clubs" className="text-xs font-bold text-brand-600 hover:underline">
              Discover →
            </Link>
          </div>

          {clubs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-600">
              <span className="text-2xl">👥</span>
              <p className="mt-2 font-semibold text-slate-700">Not in any clubs yet</p>
              <Link
                to="/clubs"
                className="mt-3 inline-block font-bold text-brand-600 underline"
              >
                Browse club directory
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-xs">
              {clubs.map((c) => (
                <li key={c.id} className="flex items-center justify-between p-2.5 transition hover:bg-slate-50 rounded-xl">
                  <div>
                    <Link to={`/clubs/${c.id}`} className="font-bold text-navy-900 hover:text-brand-600 text-xs sm:text-sm">
                      {c.name}
                    </Link>
                    <div className="mt-0.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {c.category}
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-slate-400">
                    {c.member_count} {c.member_count === 1 ? 'member' : 'members'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Upcoming Joined Study Groups */}
      <section>
        <div className="flex items-center justify-between pb-3">
          <div>
            <h2 className="text-lg font-bold text-navy-950">
              Upcoming Study Sessions ({upcomingJoined.length})
            </h2>
            <p className="text-xs text-slate-500">Peer groups you have RSVP'd to</p>
          </div>
          <Link to="/study-groups" className="text-xs font-bold text-brand-600 hover:underline">
            All study groups →
          </Link>
        </div>

        {upcomingJoined.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs sm:text-sm text-slate-600">
            <span className="text-2xl">📚</span>
            <p className="mt-2 font-semibold text-slate-700">No upcoming study sessions scheduled</p>
            <p className="mt-1 text-slate-500">Join a peer study group or start one for your courses.</p>
            <Link
              to="/study-groups"
              className="mt-3 inline-block font-bold text-brand-600 underline"
            >
              Browse active study sessions
            </Link>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingJoined.map((g) => (
              <GroupCard key={g.id} group={g} onChanged={loadDashboard} />
            ))}
          </ul>
        )}
      </section>

      {/* Groups Organized by Student */}
      {organized.length > 0 && (
        <section>
          <div className="flex items-center justify-between pb-3">
            <div>
              <h2 className="text-lg font-bold text-navy-950">
                Groups You Organize ({organized.length})
              </h2>
              <p className="text-xs text-slate-500">Sessions created and coordinated by you</p>
            </div>
            <Link to="/study-groups/create" className="text-xs font-bold text-brand-600 hover:underline">
              + New group
            </Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {organized.map((g) => (
              <GroupCard key={g.id} group={g} onChanged={loadDashboard} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
