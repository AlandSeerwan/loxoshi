import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'

const features = [
  {
    title: 'Clubs & Communities',
    text: 'Explore UKH student clubs, join active communities, and stay up to date with official club announcements.',
    link: '/clubs',
    cta: 'Browse clubs',
  },
  {
    title: 'Study Groups',
    text: 'Form peer learning groups by course or topic to prepare for exams and collaborate with classmates.',
    link: '/study-groups',
    cta: 'Find a group',
  },
  {
    title: 'Student Profiles',
    text: 'Set up your display name, department, and academic year to connect with peers.',
    link: '/account',
    cta: 'View profile',
  },
]

export default function Landing() {
  const { user } = useAuth()

  return (
    <div>
      <section className="rounded-2xl bg-gradient-to-br from-navy-900 to-brand-600 px-6 py-12 text-center text-white shadow-lg sm:py-16">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">UKH Connect</h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-blue-100 sm:text-lg">
          Discover clubs, connect through shared interests, and organise study groups with fellow students.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {user ? (
            <>
              <Link to="/clubs" className="rounded-md bg-white px-6 py-3 font-semibold text-navy-900 hover:bg-blue-50">
                Explore clubs
              </Link>
              <Link to="/account" className="rounded-md border border-white/60 px-6 py-3 font-semibold text-white hover:bg-white/10">
                My account
              </Link>
            </>
          ) : (
            <>
              <Link to="/register" className="rounded-md bg-white px-6 py-3 font-semibold text-navy-900 hover:bg-blue-50">
                Create an account
              </Link>
              <Link to="/login" className="rounded-md border border-white/60 px-6 py-3 font-semibold text-white hover:bg-white/10">
                Log in
              </Link>
            </>
          )}
        </div>
      </section>

      <section aria-label="What you can do" className="mt-8 grid gap-4 sm:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <h2 className="text-lg font-semibold text-navy-900">{f.title}</h2>
              <p className="mt-2 text-sm text-slate-700">{f.text}</p>
            </div>
            <div className="mt-4 pt-2">
              {f.link ? (
                <Link to={f.link} className="text-sm font-medium text-brand-600 hover:underline">
                  {f.cta} →
                </Link>
              ) : (
                <span className="text-xs font-medium text-slate-600">{f.cta}</span>
              )}
            </div>
          </div>
        ))}
      </section>
      <p className="mt-6 text-center text-xs text-slate-600">
        UKH Connect student prototype. Phase 2 (Clubs & Announcements) is built. Run database migrations to enable live data.
      </p>
    </div>
  )
}
