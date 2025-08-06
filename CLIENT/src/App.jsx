import { useState, useEffect } from "react"
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom"
import Login from "./components/auth/Login"
import Register from "./components/auth/Register"
import RegistrationSuccess from "./components/auth/RegistrationSuccess"
import AdminDashboard from "./components/admin/AdminDashboard"
import MemberDashboard from "./components/member/MemberDashboard"
import Home from "./components/Home"
import Navbar from "./components/ui/Navbar"
import "./index.css"

// Auth guard for protected routes
const ProtectedRoute = ({ children, allowedRole }) => {
  const [isLoading, setIsLoading] = useState(true)
  const [authState, setAuthState] = useState({ token: null, userRole: null })

  useEffect(() => {
    // Small delay to ensure localStorage is properly set
    const checkAuth = () => {
      const token = localStorage.getItem("token")
      const userRole = localStorage.getItem("userRole")
      
      console.log("ProtectedRoute auth check:", { token: !!token, userRole, allowedRole })
      
      setAuthState({ token, userRole })
      setIsLoading(false)
    }

    // Check immediately
    checkAuth()
    
    // Also check after a small delay to handle timing issues
    const timeoutId = setTimeout(checkAuth, 100)
    
    return () => clearTimeout(timeoutId)
  }, [allowedRole])

  if (isLoading) {
    // Show loading state while checking authentication
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading...</p>
        </div>
      </div>
    )
  }

  if (!authState.token) {
    return <Navigate to="/login" replace />
  }

  if (allowedRole && authState.userRole !== allowedRole) {
    return <Navigate to={authState.userRole === "admin" ? "/admin/dashboard" : "/member/dashboard"} replace />
  }

  return children
}

// Component to conditionally render Navbar
const AppContent = () => {
  const location = useLocation()
  
  // Hide navbar on dashboard pages
  const hiddenNavbarRoutes = ['/admin/dashboard', '/member/dashboard']
  const shouldHideNavbar = hiddenNavbarRoutes.includes(location.pathname)

  return (
    <>
      {!shouldHideNavbar && <Navbar />}
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/registration-success" element={<RegistrationSuccess />} />

        {/* Protected routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/member/dashboard"
          element={
            <ProtectedRoute allowedRole="member">
              <MemberDashboard />
            </ProtectedRoute>
          }
        />

        {/* Home page */}
        <Route path="/" element={<Home />} />

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  )
}

export default App
