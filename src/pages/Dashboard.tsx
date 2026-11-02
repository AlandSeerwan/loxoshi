import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loading } from '../components/ProtectedRoute'
import { GroupCard } from '../components/studyGroups'
import { Badge, Card, CardContent, CardHeader, Notice, btnCls, secondaryBtnCls } from '../components/ui'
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

  if (profileLoading || loading) return <Loading label="Loading student dashboard…" />

  const upcomingJoined = groups.filter(
    (g) => g.is_member && !g.is_organizer && g.status === 'scheduled' && new Date(g.meeting_at).getTime() > Date.now(),
  )
  const organized = groups.filter((g) => g.is_organizer && g.status === 'scheduled')

  return (
    <div className="space-y-6">
      {/* Top Page Header (shadcn PageHeader style) */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Welcome back, {profile?.display_name || 'Student'}
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Here is what is happening across your clubs and study groups today.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link to="/clubs" className={secondaryBtnCls}>
            <span>🏛️</span> Discover Clubs
          </Link>
          <Link to="/study-groups/create" className={btnCls}>
            <span>+</span> Create Study Group
          </Link>
        </div>
      </div>

      {error && <Notice kind="error">{error}</Notice>}

      {/* 4 Metric / KPI Cards (shadcn card grid) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-medium text-slate-500">Joined Clubs</span>
            <span className="text-base select-none">🏛️</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{clubs.length}</div>
            <p className="mt-1 text-[11px] text-slate-500">Active campus memberships</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-medium text-slate-500">Upcoming Sessions</span>
            <span className="text-base select-none">📚</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{upcomingJoined.length}</div>
            <p className="mt-1 text-[11px] text-slate-500">Study groups you have joined</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-medium text-slate-500">Groups You Organize</span>
            <span className="text-base select-none">👥</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{organized.length}</div>
            <p className="mt-1 text-[11px] text-slate-500">Sessions coordinated by you</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-medium text-slate-500">Recent Updates</span>
            <span className="text-base select-none">📢</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{announcements.length}</div>
            <p className="mt-1 text-[11px] text-slate-500">Announcements from your clubs</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Two-Column Section */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Announcements from Joined Clubs (2 columns on lg) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Club Announcements</h2>
              <p className="text-xs text-slate-500">Official updates from clubs you belong to</p>
            </div>
            <Link to="/my-clubs" className="text-xs font-medium text-brand-600 hover:underline">
              View all clubs →
            </Link>
          </div>

          {announcements.length === 0 ? (
            <Card className="border-dashed p-8 text-center">
              <span className="text-2xl">📢</span>
              <h3 className="mt-2 text-sm font-semibold text-slate-800">No announcements yet</h3>
              <p className="mt-1 text-xs text-slate-500">
                {clubs.length === 0 ? (
                  <span>
                    Join student clubs to stay updated with campus activities.{' '}
                    <Link to="/clubs" className="font-semibold text-brand-600 underline">
                      Browse clubs
                    </Link>
                  </span>
                ) : (
                  'When club leaders post announcements, they will appear here.'
                )}
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {announcements.map((a) => (
                <Card key={a.id} className="p-4 transition hover:border-slate-300">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="secondary" className="font-semibold text-brand-700">
                      🏛️ {a.club_name}
                    </Badge>
                    <span className="text-[11px] text-slate-400">
                      {formatBaghdad(a.created_at)}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-slate-900">{a.title}</h3>
                  <p className="mt-1.5 whitespace-pre-wrap text-xs text-slate-600 leading-relaxed">
                    {a.body}
                  </p>
                  <p className="mt-3 text-[11px] text-slate-400">
                    By <span className="font-medium text-slate-600">{a.author_name}</span>
                  </p>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* My Clubs overview (1 column on lg) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">My Clubs</h2>
              <p className="text-xs text-slate-500">Quick roster</p>
            </div>
            <Link to="/clubs" className="text-xs font-medium text-brand-600 hover:underline">
              Browse all →
            </Link>
          </div>

          <Card className="p-2">
            {clubs.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                <span className="text-2xl">🏛️</span>
                <p className="mt-2 font-medium text-slate-700">You haven't joined any clubs yet</p>
                <Link to="/clubs" className="mt-2 inline-block font-semibold text-brand-600 underline">
                  Discover campus clubs
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {clubs.map((c) => (
                  <li key={c.id} className="flex items-center justify-between p-2.5 hover:bg-slate-50 rounded-lg transition">
                    <div>
                      <Link to={`/clubs/${c.id}`} className="text-xs font-semibold text-slate-900 hover:text-brand-600">
                        {c.name}
                      </Link>
                      <div className="mt-0.5">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600 font-medium">
                          {c.category}
                        </span>
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {c.member_count} {c.member_count === 1 ? 'member' : 'members'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {/* Upcoming Study Sessions Section */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Upcoming Study Sessions</h2>
            <p className="text-xs text-slate-500">Peer groups you have joined as a participant</p>
          </div>
          <Link to="/study-groups" className="text-xs font-medium text-brand-600 hover:underline">
            All study groups →
          </Link>
        </div>

        {upcomingJoined.length === 0 ? (
          <Card className="border-dashed p-8 text-center text-xs text-slate-500">
            <span className="text-2xl">📚</span>
            <p className="mt-2 font-semibold text-slate-700">No upcoming study sessions scheduled</p>
            <p className="mt-0.5">Find an upcoming peer review session or schedule one for your courses.</p>
            <Link
              to="/study-groups"
              className="mt-3 inline-block font-semibold text-brand-600 underline"
            >
              Explore active study groups
            </Link>
          </Card>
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
        <section className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Groups You Organize ({organized.length})
              </h2>
              <p className="text-xs text-slate-500">Sessions created and led by you</p>
            </div>
            <Link to="/study-groups/create" className="text-xs font-medium text-brand-600 hover:underline">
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
