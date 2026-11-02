import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { AppHeader, AppSidebar, SidebarProvider } from './Sidebar'

const publicLinkCls = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-all ${
    isActive ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'
  }`

export default function Layout() {
  const { user } = useAuth()

  // Authenticated Application Shell (Sidebar + Inset Layout)
  if (user) {
    return (
      <SidebarProvider>
        <div className="flex min-h-screen bg-slate-50 text-slate-900">
          <AppSidebar />
          <div className="flex flex-1 flex-col overflow-hidden">
            <AppHeader />
            <main id="main" className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
              <div className="mx-auto max-w-6xl">
                <Outlet />
              </div>
            </main>
            <footer className="border-t border-slate-200 bg-white/50 py-4 text-center text-xs text-slate-500">
              UKH Connect — Student Prototype · University of Kurdistan Hewlêr ·{' '}
              <Link to="/about" className="hover:underline">Disclaimer</Link>
            </footer>
          </div>
        </div>
      </SidebarProvider>
    )
  }

  // Public Landing / Auth Layout
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white p-1 shadow-xs ring-1 ring-slate-200">
              <img src="/ukh-logo.png" alt="UKH Logo" className="h-full w-auto object-contain" />
            </div>
            <span className="text-base font-bold text-slate-900 tracking-tight">
              UKH Connect
            </span>
          </Link>

          <nav aria-label="Public Navigation" className="flex items-center gap-2">
            <NavLink to="/about" className={publicLinkCls}>
              About
            </NavLink>
            <NavLink to="/login" className={publicLinkCls}>
              Log in
            </NavLink>
            <Link
              to="/register"
              className="rounded-lg bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-navy-800 transition"
            >
              Register
            </Link>
          </nav>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        UKH Connect is an educational student project. Not an official University of Kurdistan Hewlêr service.{' '}
        <Link to="/about" className="hover:underline">About & Disclaimer</Link>
      </footer>
    </div>
  )
}
