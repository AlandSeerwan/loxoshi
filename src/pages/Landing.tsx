import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <section className="py-8 text-center">
      <h1 className="text-4xl font-bold text-navy-900">UKH Connect</h1>
      <p className="mx-auto mt-4 max-w-xl text-lg text-slate-700">
        Discover clubs, connect through shared interests, and organise study groups with fellow students.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/register" className="rounded bg-brand-600 px-5 py-3 font-medium text-white hover:bg-brand-700">Create an account</Link>
        <Link to="/login" className="rounded border border-slate-400 bg-white px-5 py-3 font-medium">Log in</Link>
      </div>
      <p className="mt-8 text-sm text-slate-600">Student prototype, not an official university service.</p>
    </section>
  )
}
