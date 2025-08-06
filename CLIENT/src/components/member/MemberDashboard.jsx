import { useState, useEffect } from "react"
import { API_BASE_URL } from "../../config/api.js"
import { Card } from "../ui/Card"
import { Button } from "../ui/Button"
import {
  Home,
  CheckCircle,
  XCircle,
  Calendar,
  Clock,
  TrendingUp,
  Bell,
  User,
  CreditCard,
  BarChart,
  Activity,
  Award,
  LogOut,
  Menu,
  X
} from "lucide-react"
import { useNavigate } from "react-router-dom"
import AttendanceHistory from "./AttendanceHistory"
import PaymentStatus from "./PaymentStatus"
import Announcements from "./Announcements"

const MemberDashboard = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [memberInfo, setMemberInfo] = useState({
    name: "",
    membershipType: "",
    memberSince: "",
    status: "active",
    lastCheckIn: null,
    isCheckedIn: false,
  })

  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    thisMonthVisits: 0,
    lastMonthVisits: 0,
    averageWorkoutTime: 0,
    lastPayment: null,
    streakCount: 0
  })

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'attendance', label: 'Attendance', icon: Calendar },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'announcements', label: 'Announcements', icon: Bell },
    { id: 'profile', label: 'Profile', icon: User },
  ]

  useEffect(() => {
    // Fetch member info from the backend
    const fetchMemberInfo = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/member/info`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          console.log("Member info received:", data) // Debug log
          setMemberInfo({
            ...data,
            membershipType: data.membership_type, // Map backend field to frontend field
            memberSince: data.member_since // Map backend field to frontend field
          })
        } else {
          console.error("Failed to fetch member info")
        }

        setLoading(false)
      } catch (error) {
        console.error("Error fetching member info:", error)
        setLoading(false)
      }
    }

    // Fetch announcements
    const fetchAnnouncements = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/announcements`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setAnnouncements(data)
        } else {
          console.error("Failed to fetch announcements")
        }
      } catch (error) {
        console.error("Error fetching announcements:", error)
      }
    }
    
    // Fetch attendance history for statistics
    const fetchAttendanceStats = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/member/attendance/history`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          
          // Calculate statistics
          const now = new Date()
          const thisMonth = now.getMonth()
          const thisYear = now.getFullYear()
          const lastMonth = thisMonth === 0 ? 11 : thisMonth - 1
          const lastMonthYear = thisMonth === 0 ? thisYear - 1 : thisYear

          // Filter this month's visits
          const thisMonthVisits = data.filter(record => {
            const recordDate = new Date(record.check_in)
            return recordDate.getMonth() === thisMonth && recordDate.getFullYear() === thisYear
          }).length

          // Filter last month's visits
          const lastMonthVisits = data.filter(record => {
            const recordDate = new Date(record.check_in)
            return recordDate.getMonth() === lastMonth && recordDate.getFullYear() === lastMonthYear
          }).length

          // Calculate average workout time
          const completedWorkouts = data.filter(record => record.check_out)
          const totalWorkoutTime = completedWorkouts.reduce((total, record) => {
            const checkIn = new Date(record.check_in)
            const checkOut = new Date(record.check_out)
            return total + (checkOut - checkIn)
          }, 0)
          
          const averageWorkoutTime = completedWorkouts.length > 0 
            ? totalWorkoutTime / completedWorkouts.length / (1000 * 60) // Convert to minutes
            : 0

          // Calculate streak (consecutive days with visits)
          const today = new Date()
          let streakCount = 0
          for (let i = 0; i < 30; i++) {
            const checkDate = new Date(today)
            checkDate.setDate(today.getDate() - i)
            const hasVisit = data.some(record => {
              const recordDate = new Date(record.check_in)
              return recordDate.toDateString() === checkDate.toDateString()
            })
            if (hasVisit) {
              streakCount++
            } else if (i > 0) {
              break
            }
          }

          // Check if currently checked in
          const activeSession = data.find(record => !record.check_out)
          const isCheckedIn = !!activeSession
          const lastCheckIn = activeSession ? activeSession.check_in : null

          setStats({
            thisMonthVisits,
            lastMonthVisits,
            averageWorkoutTime: Math.round(averageWorkoutTime),
            streakCount
          })

          setMemberInfo(prev => ({
            ...prev,
            isCheckedIn,
            lastCheckIn
          }))
        }
      } catch (error) {
        console.error("Error fetching attendance stats:", error)
      }
    }

    // Fetch payment data
    const fetchPaymentData = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/member/payments`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          if (data.length > 0) {
            // Sort by date, most recent first
            const sortedPayments = [...data].sort((a, b) => 
              new Date(b.created_at) - new Date(a.created_at)
            )
            
            // Get most recent payment
            const lastPayment = sortedPayments[0]
            
            // Update stats with last payment info
            setStats(prevStats => ({
              ...prevStats,
              lastPayment
            }))
          }
        }
      } catch (error) {
        console.error("Error fetching payment data:", error)
      }
    }

    // Fetch all data
    fetchMemberInfo()
    fetchAnnouncements()
    fetchAttendanceStats()
    fetchPaymentData()
  }, [])

  const handleCheckInOut = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/member/attendance`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          action: memberInfo.isCheckedIn ? "checkout" : "checkin",
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setMemberInfo({
          ...memberInfo,
          isCheckedIn: !memberInfo.isCheckedIn,
          lastCheckIn: memberInfo.isCheckedIn ? null : new Date().toISOString(),
        })
        alert(data.message)
      } else {
        const errorData = await response.json()
        alert(errorData.message)
      }
    } catch (error) {
      console.error("Error during check-in/out:", error)
      alert("An error occurred during check-in/out")
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("userRole")
    localStorage.removeItem("userName")
    navigate("/")
  }

  const renderDashboardContent = () => {
    return (
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold mb-2">
                Welcome back, {memberInfo.name || localStorage.getItem("userName")}!
              </h1>
              <p className="text-blue-100">
                {memberInfo.membershipType && (
                  <span className="capitalize">{memberInfo.membershipType} Member</span>
                )}
                {memberInfo.memberSince && (
                  <span> • Member since {new Date(memberInfo.memberSince).toLocaleDateString()}</span>
                )}
              </p>
            </div>
            <div className="text-right">
              <Button
                onClick={handleCheckInOut}
                className={`${
                  memberInfo.isCheckedIn
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-green-500 hover:bg-green-600"
                } text-white border-0`}
              >
                {memberInfo.isCheckedIn ? (
                  <>
                    <XCircle className="h-4 w-4 mr-2" />
                    Check Out
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Check In
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6 bg-gray-800 border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-300">This Month</p>
                <p className="text-2xl font-bold text-white">{stats.thisMonthVisits}</p>
                <p className="text-xs text-gray-400">Gym visits</p>
              </div>
              <div className="p-3 bg-blue-900/50 rounded-full">
                <Calendar className="h-6 w-6 text-blue-400" />
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gray-800 border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-300">Avg Workout</p>
                <p className="text-2xl font-bold text-white">{stats.averageWorkoutTime}</p>
                <p className="text-xs text-gray-400">Minutes</p>
              </div>
              <div className="p-3 bg-green-900/50 rounded-full">
                <Clock className="h-6 w-6 text-green-400" />
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gray-800 border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-300">Streak</p>
                <p className="text-2xl font-bold text-white">{stats.streakCount}</p>
                <p className="text-xs text-gray-400">Days</p>
              </div>
              <div className="p-3 bg-orange-900/50 rounded-full">
                <Award className="h-6 w-6 text-orange-400" />
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gray-800 border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-300">Status</p>
                <p className="text-2xl font-bold text-white">
                  {memberInfo.isCheckedIn ? "In Gym" : "Out"}
                </p>
                <p className="text-xs text-gray-400">Current</p>
              </div>
              <div className={`p-3 rounded-full ${
                memberInfo.isCheckedIn ? 'bg-green-900/50' : 'bg-gray-700'
              }`}>
                <Activity className={`h-6 w-6 ${
                  memberInfo.isCheckedIn ? 'text-green-400' : 'text-gray-400'
                }`} />
              </div>
            </div>
          </Card>
        </div>

        {/* Recent Activity & Payment Info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <Card className="p-6 bg-gray-800 border-gray-600">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
              <TrendingUp className="h-5 w-5 text-gray-400" />
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`p-2 rounded-full mr-3 ${
                    memberInfo.isCheckedIn ? 'bg-green-900/50' : 'bg-gray-700'
                  }`}>
                    <Activity className={`h-4 w-4 ${
                      memberInfo.isCheckedIn ? 'text-green-400' : 'text-gray-400'
                    }`} />
                  </div>
                  <div>
                    <p className="font-medium text-white">
                      {memberInfo.isCheckedIn ? 'Currently in gym' : 'Not in gym'}
                    </p>
                    <p className="text-sm text-gray-400">
                      {memberInfo.lastCheckIn
                        ? `Last check-in: ${new Date(memberInfo.lastCheckIn).toLocaleString()}`
                        : 'No recent activity'
                      }
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-900/50 rounded-full mr-3">
                    <BarChart className="h-4 w-4 text-blue-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white">Monthly Progress</p>
                    <p className="text-sm text-gray-400">
                      {stats.thisMonthVisits} visits this month
                      {stats.lastMonthVisits > 0 && (
                        <span className={`ml-2 ${
                          stats.thisMonthVisits >= stats.lastMonthVisits
                            ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {stats.thisMonthVisits >= stats.lastMonthVisits ? '↗' : '↘'}
                          {Math.abs(stats.thisMonthVisits - stats.lastMonthVisits)} vs last month
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Payment Status */}
          <Card className="p-6 bg-gray-800 border-gray-600">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Payment Status</h3>
              <CreditCard className="h-5 w-5 text-gray-400" />
            </div>
            
            {stats.lastPayment ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <CreditCard className="h-5 w-5 text-green-400 mr-2" />
                    <span className="font-medium text-white">Last Payment</span>
                  </div>
                  <span className="text-lg font-bold text-white">
                    LKR {stats.lastPayment && stats.lastPayment.amount
                      ? parseFloat(stats.lastPayment.amount).toFixed(2)
                      : '0.00'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">Date</span>
                  <span className="text-sm font-medium text-white">
                    {stats.lastPayment && stats.lastPayment.created_at
                      ? new Date(stats.lastPayment.created_at).toLocaleDateString()
                      : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">Status</span>
                  <span className={`text-sm px-2 py-1 rounded-full ${
                    stats.lastPayment && stats.lastPayment.status === "completed"
                      ? "bg-green-900/50 text-green-300"
                      : "bg-yellow-900/50 text-yellow-300"
                  }`}>
                    {stats.lastPayment ? stats.lastPayment.status : 'pending'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <CreditCard className="h-12 w-12 text-gray-500 mx-auto mb-2" />
                <p className="text-gray-400">No payment history</p>
              </div>
            )}
          </Card>
        </div>

        {/* Recent Announcements */}
        <Card className="p-6 bg-gray-800 border-gray-600">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Recent Announcements</h3>
            <Bell className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {announcements.slice(0, 3).map((announcement) => (
              <div key={announcement.id} className="border-l-4 border-blue-400 pl-4 py-2">
                <h4 className="font-medium text-white">{announcement.title}</h4>
                <p className="text-sm text-gray-300 mt-1">{announcement.content}</p>
                <p className="text-xs text-gray-500 mt-2">
                  {new Date(announcement.createdAt).toLocaleDateString()} • by {announcement.createdBy}
                </p>
              </div>
            ))}
            {announcements.length === 0 && (
              <p className="text-gray-400 text-center py-4">No announcements available</p>
            )}
          </div>
        </Card>
      </div>
    )
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboardContent()
      case 'attendance':
        return <AttendanceHistory />
      case 'payments':
        return <PaymentStatus />
      case 'announcements':
        return <Announcements announcements={announcements} />
      case 'profile':
        return (
          <Card className="p-6 bg-gray-800 border-gray-600">
            <h2 className="text-2xl font-bold mb-6 text-white">Profile Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Name</label>
                <p className="text-white">{memberInfo.name || 'Not set'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Membership Type</label>
                <p className="text-white capitalize">{memberInfo.membershipType || 'Not set'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Member Since</label>
                <p className="text-white">
                  {memberInfo.memberSince
                    ? new Date(memberInfo.memberSince).toLocaleDateString()
                    : 'Not set'
                  }
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                <span className={`px-3 py-1 rounded-full text-sm ${
                  memberInfo.status === 'active'
                    ? 'bg-green-900/50 text-green-300'
                    : 'bg-red-900/50 text-red-300'
                }`}>
                  {memberInfo.status || 'Unknown'}
                </span>
              </div>
            </div>
          </Card>
        )
      default:
        return renderDashboardContent()
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-900">
      {/* Sidebar */}
      <div className={`${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-50 w-64 bg-gray-800 shadow-lg transition-transform duration-300 ease-in-out`}>
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">Gym Dashboard</h2>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-md hover:bg-gray-700 text-gray-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <nav className="mt-6">
          <div className="px-3">
            {sidebarItems.map((item) => {
              const IconComponent = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id)
                    setSidebarOpen(false)
                  }}
                  className={`w-full flex items-center px-3 py-2 mb-1 text-left rounded-lg transition-colors ${
                    activeTab === item.id
                      ? 'bg-blue-600 text-white border-r-4 border-blue-400'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  <IconComponent className="h-5 w-5 mr-3" />
                  {item.label}
                </button>
              )
            })}
          </div>
        </nav>

        <div className="absolute bottom-6 left-6 right-6">
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full text-red-400 border-red-600 hover:bg-red-900/50 bg-gray-700"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black bg-opacity-50"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="bg-gray-800 shadow-sm border-b border-gray-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-md hover:bg-gray-700 text-gray-300 mr-4"
              >
                <Menu className="h-5 w-5" />
              </button>
              <h1 className="text-2xl font-bold text-white capitalize">
                {activeTab === 'dashboard' ? 'Dashboard' : activeTab}
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-300">
                Welcome, {memberInfo.name || localStorage.getItem("userName")}
              </span>
              <div className={`w-3 h-3 rounded-full ${
                memberInfo.isCheckedIn ? 'bg-green-500' : 'bg-gray-400'
              }`} title={memberInfo.isCheckedIn ? 'Checked In' : 'Checked Out'} />
            </div>
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 overflow-auto p-6 bg-gray-900">
          {renderContent()}
        </div>
      </div>
    </div>
  )
}

export default MemberDashboard
