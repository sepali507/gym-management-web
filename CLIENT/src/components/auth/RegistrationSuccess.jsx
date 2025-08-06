import { useState, useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Card } from "../ui/Card"
import { Button } from "../ui/Button"
import { Alert } from "../ui/Alert"
import { CheckCircle, Loader, Dumbbell } from "lucide-react"
import { API_BASE_URL } from "../../config/api.js"

const RegistrationSuccess = () => {
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [processed, setProcessed] = useState(false) // Prevent multiple calls
  const navigate = useNavigate()

  useEffect(() => {
    const sessionId = searchParams.get("session_id")
    
    if (!sessionId) {
      setError("Invalid session. Please try registering again.")
      setLoading(false)
      return
    }

    // Prevent multiple processing of the same session
    if (!processed) {
      setProcessed(true)
      completeRegistration(sessionId)
    }
  }, [searchParams, processed])

  const completeRegistration = async (sessionId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register-after-payment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ sessionId }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Registration completion failed")
      }

      // Store authentication data
      localStorage.setItem("token", data.token)
      localStorage.setItem("userRole", data.user.role)
      localStorage.setItem("userName", data.user.name)

      // Debug logging
      console.log("Authentication data stored:", {
        token: !!data.token,
        userRole: data.user.role,
        userName: data.user.name
      })

      setSuccess(true)
      
      // Auto-redirect to member dashboard after 3 seconds
      setTimeout(() => {
        // Ensure localStorage is properly set before navigation
        const token = localStorage.getItem("token")
        const userRole = localStorage.getItem("userRole")
        
        console.log("Pre-navigation check:", { token: !!token, userRole })
        
        if (token && userRole === "member") {
          console.log("Navigating to member dashboard...")
          navigate("/member/dashboard", { replace: true })
        } else {
          console.error("Navigation failed - missing auth data:", { token: !!token, userRole })
          setError("Authentication data not properly set. Please try logging in manually.")
        }
      }, 3000)

    } catch (err) {
      console.error("Registration completion error:", err)
      setError(err.message)
      setProcessed(false) // Allow retry on error
    } finally {
      setLoading(false)
    }
  }

  const handleContinue = () => {
    // Ensure localStorage is properly set before navigation
    if (localStorage.getItem("token") && localStorage.getItem("userRole")) {
      navigate("/member/dashboard", { replace: true })
    } else {
      setError("Authentication data not found. Please try logging in.")
    }
  }

  const handleRetry = () => {
    setProcessed(false) // Reset processed state
    setError("")
    setLoading(true)
    
    const sessionId = searchParams.get("session_id")
    if (sessionId) {
      completeRegistration(sessionId)
    } else {
      navigate("/register")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4">
        <Card className="w-full max-w-md p-8 text-center bg-gray-800 border-gray-600">
          <div className="p-3 bg-blue-900/50 rounded-full w-fit mx-auto mb-4">
            <Loader className="h-8 w-8 text-blue-400 animate-spin" />
          </div>
          <h1 className="text-2xl font-bold mb-2 text-white">Processing Your Registration</h1>
          <p className="text-gray-300">Please wait while we complete your account setup...</p>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4">
        <Card className="w-full max-w-md p-8 bg-gray-800 border-gray-600">
          <div className="text-center mb-6">
            <div className="p-3 bg-red-900/50 rounded-full w-fit mx-auto mb-4">
              <Dumbbell className="h-8 w-8 text-red-400" />
            </div>
            <h1 className="text-2xl font-bold text-red-400 mb-2">Registration Failed</h1>
            <p className="text-gray-300">There was an issue completing your registration</p>
          </div>

          <Alert className="mb-6 bg-red-900/50 text-red-300 border-red-600/50">
            {error}
          </Alert>

          <div className="space-y-3">
            <Button onClick={handleRetry} className="w-full">
              Try Again
            </Button>
            <Button 
              onClick={() => navigate("/")} 
              variant="outline" 
              className="w-full"
            >
              Back to Home
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4">
        <Card className="w-full max-w-lg p-8 bg-gray-800 border-gray-600">
          <div className="text-center mb-6">
            <div className="p-3 bg-green-900/50 rounded-full w-fit mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-green-400" />
            </div>
            <h1 className="text-2xl font-bold text-green-400 mb-2">Welcome to Our Gym!</h1>
            <p className="text-gray-300">Your registration and payment have been completed successfully</p>
          </div>

          <div className="bg-green-900/30 border border-green-600/50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-green-300 mb-2">What's Next?</h3>
            <ul className="text-sm text-green-200 space-y-1">
              <li>• Access your member dashboard</li>
              <li>• Check in/out at the gym</li>
              <li>• View your membership details</li>
              <li>• Track your workout history</li>
              <li>• Stay updated with gym announcements</li>
            </ul>
          </div>

          <div className="space-y-3">
            <Button onClick={handleContinue} className="w-full">
              Go to Member Dashboard
            </Button>
            <p className="text-center text-sm text-gray-400">
              You will be automatically redirected in a few seconds...
            </p>
          </div>
        </Card>
      </div>
    )
  }

  return null
}

export default RegistrationSuccess