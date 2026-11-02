import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'

const features = [
  {
    icon: '🏛️',
    title: 'Student Clubs & Communities',
    text: 'Discover active UKH student clubs, join groups matching your passions, and follow real-time announcements from elected student leaders.',
    link: '/clubs',
    cta: 'Explore club directory',
    badge: 'Campus Life',
  },
  {
    icon: '📖',
    title: 'Course-Based Study Groups',
    text: 'Form peer learning circles for Calculus, Programming, or Anatomy. Schedule sessions with atomic capacity limits and location coordination.',
    link: '/study-groups',
    cta: 'Find study groups',
    badge: 'Academic',
  },
  {
    icon: '👤',
    title: 'Private Student Profiles',
    text: 'Showcase your department, academic year, and interests. Personal email addresses remain strictly confidential and never appear publicly.',
    link: '/account',
    cta: 'Manage profile',
    badge: 'Privacy-First',
  },
]

const highlights = [
  { label: 'Asia/Baghdad Timezone', desc: 'All meeting times and announcements are displayed in local university time.' },
  { label: 'Atomic Capacity Locking', desc: 'PostgreSQL row locking prevents study groups from exceeding attendee limits.' },
  { label: 'Student Prototype', desc: 'Focused, achievable semester project built cleanly without bloated dependencies.' },
]

export default function Landing() {
  const { user } = useAuth()

  return (
    <div className="space-y-12 pb-6">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-brand-800 px-6 py-14 text-center text-white shadow-xl sm:px-12 sm:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-400/10 via-transparent to-transparent pointer-events-none" />

        <div className="relative mx-auto max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-200 backdrop-blur-xs">
            <span className="flex h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
            University of Kurdistan Hewlêr · Student Project
          </div>

          <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-5xl lg:text-6xl text-balance">
            Where UKH Students{' '}
            <span className="bg-gradient-to-r from-blue-200 via-white to-blue-100 bg-clip-text text-transparent">
              Connect, Lead & Study
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-blue-100/90 sm:text-base">
            Discover student clubs, stay informed with official announcements, and organize course-specific study groups in one unified student space.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-navy-950 shadow-md transition-all duration-200 hover:bg-blue-50 active:scale-[0.99]"
                >
                  Go to Student Dashboard →
                </Link>
                <Link
                  to="/clubs"
                  className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20 active:scale-[0.99]"
                >
                  Browse Campus Clubs
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-navy-950 shadow-md transition-all duration-200 hover:bg-blue-50 active:scale-[0.99]"
                >
                  Create Student Account
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20 active:scale-[0.99]"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Primary Feature Pillars */}
      <section aria-labelledby="features-heading">
        <div className="text-center">
          <h2 id="features-heading" className="text-2xl font-extrabold text-navy-950 sm:text-3xl">
            Two Connected Pillars of Student Life
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-xs sm:text-sm text-slate-600">
            Bringing student clubs and course-based peer learning together under a single campus hub.
          </p>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-xl">
                    {f.icon}
                  </span>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
                    {f.badge}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-navy-900">{f.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">{f.text}</p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <Link
                  to={f.link}
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 transition hover:gap-1.5 hover:text-brand-700"
                >
                  {f.cta} <span>→</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trust & Architecture Highlights */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h3 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
          Prototype Standards & Architecture
        </h3>
        <div className="mt-4 grid gap-6 sm:grid-cols-3">
          {highlights.map((h) => (
            <div key={h.label}>
              <h4 className="text-sm font-bold text-navy-900">{h.label}</h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{h.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
