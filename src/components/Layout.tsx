import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `rounded px-3 py-2 text-sm font-medium ${isActive ? 'bg-white/20 text-white' : 'text-blue-100 hover:bg-white/10'}`

export default function Layout() {
  const { user } = useAuth()
  const navigate = useNavigate()

  async function logout() {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:bg-white focus:p-2">
        Skip to content
      </a>
      <header className="bg-navy-900">
        <nav aria-label="Main" className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-3">
          <Link to="/" className="mr-4 text-lg font-bold text-white">UKH Connect</Link>
          {user ? (
            <>
              <NavLink to="/dashboard" className={linkCls}>Dashboard</NavLink>
              <NavLink to="/profile" className={linkCls}>My profile</NavLink>
              <button onClick={logout} className="ml-auto rounded bg-white/10 px-3 py-2 text-sm font-medium text-white hover:bg-white/20">
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/about" className={linkCls}>About</NavLink>
              <NavLink to="/login" className={`${linkCls({ isActive: false })} ml-auto`}>Log in</NavLink>
              <Link to="/register" className="rounded bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700">
                Register
              </Link>
            </>
          )}
        </nav>
      </header>
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-600">
        UKH Connect is a student prototype. It is not an official University of Kurdistan Hewlêr service.{' '}
        <Link to="/about" className="underline">About</Link>
      </footer>
    </div>
  )
}
