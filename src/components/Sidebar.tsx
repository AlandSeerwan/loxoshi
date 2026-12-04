import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'

interface SidebarContextType {
  collapsed: boolean
  toggleCollapsed: () => void
  mobileOpen: boolean
  setMobileOpen: (open: boolean) => void
}

const SidebarContext = createContext<SidebarContextType>({
  collapsed: false,
  toggleCollapsed: () => {},
  mobileOpen: false,
  setMobileOpen: () => {},
})

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ukh_sidebar_collapsed') === 'true'
    } catch {
      return false
    }
  })
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  // Auto-close mobile drawer on route navigation
  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem('ukh_sidebar_collapsed', String(next))
      } catch {}
      return next
    })
  }

  return (
    <SidebarContext.Provider value={{ collapsed, toggleCollapsed, mobileOpen, setMobileOpen }}>
      {children}
    </SidebarContext.Provider>
  )
}

export const useSidebar = () => useContext(SidebarContext)

export function AppSidebar() {
  const { user, isLeader, isAdmin } = useAuth()
  const { collapsed, mobileOpen, setMobileOpen } = useSidebar()
  const navigate = useNavigate()

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/')
  }

  const navItemCls = ({ isActive }: { isActive: boolean }) =>
    `group flex items-center gap-3 rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition-colors ${
      isActive
        ? 'bg-slate-100 text-slate-900 font-semibold shadow-2xs'
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
    }`

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      {/* Top Brand Header */}
      <div>
        <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-4">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white p-1 shadow-xs ring-1 ring-slate-200">
              <img src="/ukh-logo.png" alt="UKH Logo" className="h-full w-auto object-contain" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="text-sm font-bold tracking-tight text-slate-900 leading-tight">
                  UKH Connect
                </span>
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  Student Portal
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation Sections */}
        <nav aria-label="Sidebar Navigation" className="space-y-6 px-3 py-4">
          {/* Main Group */}
          <div>
            {!collapsed && (
              <p className="px-3 pb-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                Overview
              </p>
            )}
            <div className="space-y-0.5">
              <NavLink to="/dashboard" className={navItemCls} title="Dashboard">
                <span className="text-base select-none">📊</span>
                {!collapsed && <span>Dashboard</span>}
              </NavLink>
            </div>
          </div>

          {/* Campus Life Group */}
          <div>
            {!collapsed && (
              <p className="px-3 pb-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                Campus Life
              </p>
            )}
            <div className="space-y-0.5">
              <NavLink to="/clubs" className={navItemCls} title="Discover Clubs">
                <span className="text-base select-none">🏛️</span>
                {!collapsed && <span>Discover Clubs</span>}
              </NavLink>
              <NavLink to="/my-clubs" className={navItemCls} title="My Clubs">
                <span className="text-base select-none">⭐</span>
                {!collapsed && <span>My Clubs</span>}
              </NavLink>
            </div>
          </div>

          {/* Peer Learning Group */}
          <div>
            {!collapsed && (
              <p className="px-3 pb-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                Peer Learning
              </p>
            )}
            <div className="space-y-0.5">
              <NavLink to="/study-groups" className={navItemCls} title="Study Groups">
                <span className="text-base select-none">📚</span>
                {!collapsed && <span>Study Groups</span>}
              </NavLink>
              <NavLink to="/my-study-groups" className={navItemCls} title="My Groups">
                <span className="text-base select-none">👥</span>
                {!collapsed && <span>My Groups</span>}
              </NavLink>
            </div>
          </div>

          {/* Management Group (Role-restricted) */}
          {(isLeader || isAdmin) && (
            <div>
              {!collapsed && (
                <p className="px-3 pb-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  Management
                </p>
              )}
              <div className="space-y-0.5">
                {isLeader && (
                  <NavLink to="/leader" className={navItemCls} title="Club Management">
                    <span className="text-base select-none">🛠️</span>
                    {!collapsed && <span>Club Leader</span>}
                  </NavLink>
                )}
                {isAdmin && (
                  <NavLink to="/admin" className={navItemCls} title="Administration">
                    <span className="text-base select-none">⚙️</span>
                    {!collapsed && <span>Administration</span>}
                  </NavLink>
                )}
              </div>
            </div>
          )}
        </nav>
      </div>

      {/* Footer User Profile & Actions */}
      <div className="border-t border-slate-200 p-3">
        <div className="flex items-center justify-between rounded-lg bg-slate-50 p-2">
          <Link
            to="/account"
            className="flex items-center gap-2 overflow-hidden hover:opacity-80 transition"
            title="View Account"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
              {user?.email?.charAt(0).toUpperCase() || 'S'}
            </div>
            {!collapsed && (
              <div className="flex flex-col truncate">
                <span className="truncate text-xs font-semibold text-slate-800">
                  {user?.user_metadata?.display_name || 'Student'}
                </span>
                <span className="truncate text-[10px] text-slate-500">
                  {user?.email}
                </span>
              </div>
            )}
          </Link>
          {!collapsed && (
            <button
              onClick={handleLogout}
              className="rounded p-1 text-xs text-slate-500 hover:bg-slate-200 hover:text-slate-900"
              title="Log out"
            >
              🚪
            </button>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col border-r border-slate-200 bg-white transition-all duration-200 ease-in-out shrink-0 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (Overlay + Slide-over) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-2xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-64 border-r border-slate-200 bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  )
}

export function AppHeader() {
  const { user } = useAuth()
  const { toggleCollapsed, setMobileOpen } = useSidebar()
  const location = useLocation()

  // Map route to friendly breadcrumb title
  function getPageTitle() {
    const p = location.pathname
    if (p === '/dashboard') return 'Dashboard'
    if (p === '/clubs') return 'Discover Clubs'
    if (p.startsWith('/clubs/')) return 'Club Details'
    if (p === '/my-clubs') return 'My Clubs'
    if (p === '/study-groups') return 'Study Groups'
    if (p === '/study-groups/create') return 'Create Study Group'
    if (p.startsWith('/study-groups/')) return 'Study Group Details'
    if (p === '/my-study-groups') return 'My Study Groups'
    if (p === '/account') return 'My Account'
    if (p === '/account/edit') return 'Edit Profile'
    if (p === '/leader') return 'Club Leader Console'
    if (p === '/admin') return 'Administration'
    return 'UKH Connect'
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        {/* Mobile menu trigger */}
        <button
          onClick={() => setMobileOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 md:hidden hover:bg-slate-100"
          aria-label="Open mobile navigation menu"
        >
          ☰
        </button>

        {/* Desktop collapse trigger */}
        <button
          onClick={toggleCollapsed}
          className="hidden md:flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 text-xs transition"
          aria-label="Toggle sidebar width"
        >
          ◀▶
        </button>

        {/* Breadcrumb Title */}
        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <span className="hidden sm:inline text-slate-400">UKH Connect</span>
          <span className="hidden sm:inline text-slate-300">/</span>
          <span className="font-bold text-slate-900">{getPageTitle()}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Asia/Baghdad Timezone Indicator */}
        <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>Erbil (Asia/Baghdad)</span>
        </div>

        {/* User Mini Profile */}
        <Link
          to="/account"
          className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-slate-50 transition"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
            {user?.email?.charAt(0).toUpperCase() || 'S'}
          </div>
          <span className="hidden text-xs font-semibold text-slate-700 md:inline">
            {user?.user_metadata?.display_name || 'Student'}
          </span>
        </Link>
      </div>
    </header>
  )
}

