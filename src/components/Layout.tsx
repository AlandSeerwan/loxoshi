import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition-colors ${isActive ? 'bg-white/20 text-white' : 'text-blue-100 hover:bg-white/10'}`

function Brand() {
  // Put the logo file at public/ukh-logo.png. If it is missing, only the text shows.
  const [logoOk, setLogoOk] = useState(true)
  return (
    <Link to="/" className="mr-4 flex items-center gap-3 text-white">
      {logoOk && (
        <img
          src="/ukh-logo.png"
          alt="UKH logo"
          className="h-10 w-auto rounded bg-white p-1"
          onError={() => setLogoOk(false)}
        />
      )}
      <span className="text-lg font-bold tracking-tight">UKH Connect</span>
    </Link>
  )
}

export default function Layout() {
  const { user, isLeader, isAdmin } = useAuth()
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
      <header className="bg-gradient-to-r from-navy-900 to-navy-700 shadow">
        <nav aria-label="Main" className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-3">
          <Brand />
          {user ? (
            <>
              <NavLink to="/dashboard" className={linkCls}>Dashboard</NavLink>
              <NavLink to="/clubs" className={linkCls}>Clubs</NavLink>
              <NavLink to="/my-clubs" className={linkCls}>My clubs</NavLink>
              <NavLink to="/study-groups" className={linkCls}>Study groups</NavLink>
              <NavLink to="/my-study-groups" className={linkCls}>My groups</NavLink>
              {isLeader && <NavLink to="/leader" className={linkCls}>Leader</NavLink>}
              {isAdmin && <NavLink to="/admin" className={linkCls}>Admin</NavLink>}
              <NavLink to="/account" className={linkCls}>My account</NavLink>
              <button onClick={logout} className="ml-auto rounded-md bg-white/10 px-3 py-2 text-sm font-medium text-white hover:bg-white/20">
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/about" className={linkCls}>About</NavLink>
              <NavLink to="/login" className={(s) => `${linkCls(s)} ml-auto`}>Log in</NavLink>
              <Link to="/register" className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-blue-50">
                Register
              </Link>
            </>
          )}
        </nav>
      </header>
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-10">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-600">
        UKH Connect is a student prototype. It is not an official University of Kurdistan Hewlêr service.{' '}
        <Link to="/about" className="underline">About</Link>
      </footer>
    </div>
  )
}
