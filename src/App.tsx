import { Suspense, lazy } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import Layout from './components/Layout'
import { Loading, ProtectedRoute } from './components/ProtectedRoute'

const Landing = lazy(() => import('./pages/Landing'))
const About = lazy(() => import('./pages/About'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const Account = lazy(() => import('./pages/Account'))
const EditProfile = lazy(() => import('./pages/EditProfile'))
const Clubs = lazy(() => import('./pages/Clubs'))
const ClubDetail = lazy(() => import('./pages/ClubDetail'))
const MyClubs = lazy(() => import('./pages/MyClubs'))
const LeaderDashboard = lazy(() => import('./pages/LeaderDashboard'))
const AccessDenied = lazy(() => import('./pages/AccessDenied'))
const StudyGroups = lazy(() => import('./pages/StudyGroups'))
const StudyGroupDetail = lazy(() => import('./pages/StudyGroupDetail'))
const CreateStudyGroup = lazy(() => import('./pages/CreateStudyGroup'))
const MyStudyGroups = lazy(() => import('./pages/MyStudyGroups'))

const Login = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.Login })))
const Register = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.Register })))
const ForgotPassword = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.ForgotPassword })))
const UpdatePassword = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.UpdatePassword })))

function NotFound() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
      <h1 className="text-2xl font-bold text-navy-900">Page not found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The requested page does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-4 inline-flex items-center justify-center rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-brand-700"
      >
        Return to Home
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <Suspense fallback={<Loading label="Loading…" />}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/update-password" element={<UpdatePassword />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
          <Route path="/account/edit" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
          <Route path="/clubs" element={<ProtectedRoute><Clubs /></ProtectedRoute>} />
          <Route path="/clubs/:id" element={<ProtectedRoute><ClubDetail /></ProtectedRoute>} />
          <Route path="/my-clubs" element={<ProtectedRoute><MyClubs /></ProtectedRoute>} />
          <Route path="/study-groups" element={<ProtectedRoute><StudyGroups /></ProtectedRoute>} />
          <Route path="/study-groups/create" element={<ProtectedRoute><CreateStudyGroup /></ProtectedRoute>} />
          <Route path="/study-groups/:id" element={<ProtectedRoute><StudyGroupDetail /></ProtectedRoute>} />
          <Route path="/my-study-groups" element={<ProtectedRoute><MyStudyGroups /></ProtectedRoute>} />
          <Route path="/leader" element={<ProtectedRoute><LeaderDashboard /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
          <Route path="/access-denied" element={<AccessDenied />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
