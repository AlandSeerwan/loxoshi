import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { AppHeader, AppSidebar, SidebarProvider } from './Sidebar'
import PublicExperienceShell from './PublicExperienceShell'

const CINEMATIC_PATHS = new Set([
  '/',
  '/login',
  '/register',
  '/forgot-password',
  '/update-password',
])

export default function Layout() {
  const { user } = useAuth()
  const { pathname } = useLocation()

  // Public cinematic 3D campus shell stays mounted continuously across Landing, Auth, and public About
  const useCinematicShell =
    CINEMATIC_PATHS.has(pathname) || (!user && pathname === '/about')

  if (useCinematicShell) {
    return <PublicExperienceShell />
  }

  // Authenticated Application Shell (Sidebar + Inset Layout)
  if (user) {
    return (
      <SidebarProvider>
        <div className="flex min-h-screen bg-[#f6f8fb] text-slate-900">
          <AppSidebar />
          <div className="flex flex-1 flex-col overflow-hidden">
            <AppHeader />
            <main id="main" className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
              <div className="mx-auto max-w-6xl">
                <Outlet />
              </div>
            </main>
            <footer className="border-t border-slate-200/80 bg-white/60 py-4 text-center text-xs text-slate-500 backdrop-blur-xs">
              UKHConnect — Student Prototype · University of Kurdistan Hewlêr ·{' '}
              <Link to="/about" className="hover:text-slate-800 hover:underline">
                Disclaimer
              </Link>
            </footer>
          </div>
        </div>
      </SidebarProvider>
    )
  }

  // Fallback for any other public route (e.g. /access-denied or 404)
  return <PublicExperienceShell />
}
