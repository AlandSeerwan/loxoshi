import { Routes, Route, Link } from 'react-router-dom'
import Layout from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import Landing from './pages/Landing'
import About from './pages/About'
import { Login, Register, ForgotPassword, UpdatePassword } from './pages/AuthPages'
import Account from './pages/Account'
import EditProfile from './pages/EditProfile'
import Clubs from './pages/Clubs'
import ClubDetail from './pages/ClubDetail'
import MyClubs from './pages/MyClubs'
import LeaderDashboard from './pages/LeaderDashboard'
import AccessDenied from './pages/AccessDenied'

function NotFound() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="mt-2">That page doesn't exist. <Link className="underline" to="/">Go home</Link></p>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/update-password" element={<UpdatePassword />} />
        <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
        <Route path="/account/edit" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
        <Route path="/clubs" element={<ProtectedRoute><Clubs /></ProtectedRoute>} />
        <Route path="/clubs/:id" element={<ProtectedRoute><ClubDetail /></ProtectedRoute>} />
        <Route path="/my-clubs" element={<ProtectedRoute><MyClubs /></ProtectedRoute>} />
        <Route path="/leader" element={<ProtectedRoute><LeaderDashboard /></ProtectedRoute>} />
        <Route path="/access-denied" element={<AccessDenied />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
