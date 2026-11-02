import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-all duration-150 ${
    isActive
      ? 'bg-white/15 text-white shadow-xs font-semibold'
      : 'text-slate-300 hover:bg-white/10 hover:text-white'
  }`

function Brand() {
  const [logoOk, setLogoOk] = useState(true)
  return (
    <Link to="/" className="flex items-center gap-2.5 text-white transition-opacity hover:opacity-95">
      {logoOk && (
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white p-1 shadow-xs ring-1 ring-white/20">
          <img
            src="/ukh-logo.png"
            alt="UKH logo"
            className="h-full w-auto object-contain"
            onError={() => setLogoOk(false)}
          />
        </div>
      )}
      <div className="flex flex-col">
        <span className="text-base font-extrabold tracking-tight sm:text-lg">
          UKH Connect
        </span>
        <span className="text-[10px] font-medium tracking-wider text-blue-300/80 uppercase">
          Student Portal
        </span>
      </div>
    </Link>
  )
}

export default function Layout() {
  const { user, isLeader, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  async function logout() {
    await supabase.auth.signOut()
    navigate('/')
    setMobileMenuOpen(false)
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:p-3 focus:font-semibold focus:text-navy-900 focus:shadow-lg focus:ring-2 focus:ring-brand-500"
      >
        Skip to main content
      </a>

      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-navy-800/80 bg-navy-950/95 shadow-md shadow-navy-950/20 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Brand />

          {/* Desktop Nav Links */}
          <nav aria-label="Main Navigation" className="hidden md:flex md:items-center md:gap-1.5">
            {user ? (
              <>
                <NavLink to="/dashboard" className={linkCls}>Dashboard</NavLink>
                <NavLink to="/clubs" className={linkCls}>Clubs</NavLink>
                <NavLink to="/my-clubs" className={linkCls}>My clubs</NavLink>
                <NavLink to="/study-groups" className={linkCls}>Study groups</NavLink>
                <NavLink to="/my-study-groups" className={linkCls}>My groups</NavLink>
                {isLeader && <NavLink to="/leader" className={linkCls}>Leader</NavLink>}
                {isAdmin && <NavLink to="/admin" className={linkCls}>Admin</NavLink>}
                <NavLink to="/account" className={linkCls}>Account</NavLink>

                <div className="ml-2 h-4 w-px bg-white/20" />

                <button
                  onClick={logout}
                  className="ml-2 rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/about" className={linkCls}>About</NavLink>
                <NavLink to="/login" className={linkCls}>Log in</NavLink>
                <Link
                  to="/register"
                  className="ml-2 inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-brand-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:from-blue-600 hover:to-brand-700"
                >
                  Register
                </Link>
              </>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-200 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-navy-800 bg-navy-950 px-4 py-3 md:hidden">
            <nav className="flex flex-col gap-1 text-sm">
              {user ? (
                <>
                  <NavLink to="/dashboard" onClick={() => setMobileMenuOpen(false)} className={linkCls}>
                    Dashboard
                  </NavLink>
                  <NavLink to="/clubs" onClick={() => setMobileMenuOpen(false)} className={linkCls}>
                    Clubs
                  </NavLink>
                  <NavLink to="/my-clubs" onClick={() => setMobileMenuOpen(false)} className={linkCls}>
                    My clubs
                  </NavLink>
                  <NavLink to="/study-groups" onClick={() => setMobileMenuOpen(false)} className={linkCls}>
                    Study groups
                  </NavLink>
                  <NavLink to="/my-study-groups" onClick={() => setMobileMenuOpen(false)} className={linkCls}>
                    My groups
                  </NavLink>
                  {isLeader && (
                    <NavLink to="/leader" onClick={() => setMobileMenuOpen(false)} className={linkCls}>
                      Leader Console
                    </NavLink>
                  )}
                  {isAdmin && (
                    <NavLink to="/admin" onClick={() => setMobileMenuOpen(false)} className={linkCls}>
                      Admin Console
                    </NavLink>
                  )}
                  <NavLink to="/account" onClick={() => setMobileMenuOpen(false)} className={linkCls}>
                    My account
                  </NavLink>
                  <button
                    onClick={logout}
                    className="mt-2 rounded-lg bg-red-950/40 p-2 text-left font-medium text-red-200"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/about" onClick={() => setMobileMenuOpen(false)} className={linkCls}>
                    About & Disclaimer
                  </NavLink>
                  <NavLink to="/login" onClick={() => setMobileMenuOpen(false)} className={linkCls}>
                    Log in
                  </NavLink>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="mt-1 rounded-lg bg-brand-600 p-2 text-center font-semibold text-white"
                  >
                    Register Account
                  </Link>
                </>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>

      {/* Discreet Academic Prototype Footer */}
      <footer className="border-t border-slate-200/80 bg-white/80 py-6 text-xs text-slate-500 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div>
            <p className="font-semibold text-slate-700">UKH Connect — University Semester Project</p>
            <p className="mt-0.5 text-slate-500">
              Student prototype. Not an official University of Kurdistan Hewlêr service or endorsed by UKH administration.
            </p>
          </div>
          <div className="flex items-center gap-4 font-medium text-slate-600">
            <Link to="/about" className="hover:text-brand-600 hover:underline">About</Link>
            <span>·</span>
            <span>Asia/Baghdad (UTC+3)</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
