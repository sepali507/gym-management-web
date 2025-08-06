"use client"
import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { Card } from "../ui/Card"
import { Button } from "../ui/Button"
import { Input } from "../ui/Input"
import { Label } from "../ui/Label"
import { Alert } from "../ui/Alert"
import { Dumbbell, Mail, Lock, ArrowRight } from "lucide-react"
import { API_BASE_URL } from "../../config/api.js"

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })

  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Login failed")
      }

      // Store token and user info
      localStorage.setItem("token", data.token)
      localStorage.setItem("userRole", data.user.role)
      localStorage.setItem("userName", data.user.name)

      // Redirect based on role
      if (data.user.role === "admin") {
        navigate("/admin/dashboard")
      } else {
        navigate("/member/dashboard")
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black pt-16 p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(120,119,198,0.3),rgba(255,255,255,0))] pointer-events-none"></div>
      
      <Card className="w-full max-w-md p-8 bg-gray-800/95 backdrop-blur-md border border-gray-600/50 shadow-2xl relative overflow-hidden">
        {/* Glass Effect Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-700/10 to-transparent pointer-events-none"></div>
        
        <div className="relative z-10">
          <div className="flex flex-col items-center mb-8">
            <div className="p-4 bg-gradient-to-r from-blue-600/30 to-purple-600/30 rounded-2xl backdrop-blur-sm border border-gray-600/30 mb-4">
              <Dumbbell className="h-8 w-8 text-blue-400" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              Welcome Back
            </h1>
            <p className="text-gray-300 mt-2">Sign in to continue your fitness journey</p>
          </div>

          {error && (
            <Alert className="mb-6 bg-red-900/50 text-red-300 border-red-600/50 backdrop-blur-sm">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-200 font-medium">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="pl-10 bg-gray-700/50 border-gray-600/50 focus:bg-gray-700/80 transition-all duration-200 text-white placeholder:text-gray-400"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="password" className="text-gray-200 font-medium">
                  Password
                </Label>
                <button
                  type="button"
                  className="text-sm text-blue-400 hover:text-blue-300 hover:underline transition-colors"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  className="pl-10 bg-gray-700/50 border-gray-600/50 focus:bg-gray-700/80 transition-all duration-200 text-white placeholder:text-gray-400"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-3 transition-all duration-200 shadow-lg hover:shadow-xl group"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Signing in...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  Sign In
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              )}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-600/50"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-gray-800/80 text-gray-400">New to POWER FITNESS?</span>
              </div>
            </div>
            <div className="mt-4">
              <Link
                to="/register"
                className="text-blue-400 hover:text-blue-300 font-medium hover:underline transition-colors"
              >
                Create your account
              </Link>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default Login
