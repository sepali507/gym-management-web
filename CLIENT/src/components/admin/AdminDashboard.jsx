import { useState, useEffect } from "react"
import { API_BASE_URL } from "../../config/api.js"
import { useNavigate } from "react-router-dom"
import { Card } from "../ui/Card"
import { Button } from "../ui/Button"
import {
  Home,
  Users,
  Dumbbell,
  DollarSign,
  Bell,
  LogOut,
  Menu,
  X,
  UserPlus,
  Activity,
  TrendingUp
} from "lucide-react"
import MembersList from "./MembersList"
import EquipmentList from "./EquipmentList"
import AnnouncementForm from "./AnnouncementForm"
import PaymentHistory from "./PaymentHistory"

const AdminDashboard = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [stats, setStats] = useState({
    totalMembers: 0,
    presentMembers: 0,
    totalEquipment: 0,
    pendingPayments: 0,
  })
  const [loading, setLoading] = useState(true)

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'equipment', label: 'Equipment', icon: Dumbbell },
    { id: 'announcements', label: 'Announcements', icon: Bell },
    { id: 'payments', label: 'Payments', icon: DollarSign },
  ]

  useEffect(() => {
    // Fetch dashboard stats from the backend
    const fetchStats = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/admin/stats`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setStats(data)
        } else {
          console.error("Failed to fetch stats")
        }

        setLoading(false)
      } catch (error) {
        console.error("Error fetching stats:", error)
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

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
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold mb-2">
                Admin Dashboard
              </h1>
              <p className="text-purple-100">
                Manage your gym operations and monitor key metrics
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-purple-100">
                {stats.totalMembers}
              </div>
              <div className="text-sm text-purple-200">Total Members</div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6 bg-gray-800 border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-300">Total Members</p>
                <p className="text-2xl font-bold text-white">{stats.totalMembers}</p>
                <p className="text-xs text-gray-400">Active memberships</p>
              </div>
              <div className="p-3 bg-blue-900/50 rounded-full">
                <Users className="h-6 w-6 text-blue-400" />
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gray-800 border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-300">Present Now</p>
                <p className="text-2xl font-bold text-white">{stats.presentMembers}</p>
                <p className="text-xs text-gray-400">Currently checked in</p>
              </div>
              <div className="p-3 bg-green-900/50 rounded-full">
                <Activity className="h-6 w-6 text-green-400" />
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gray-800 border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-300">Equipment</p>
                <p className="text-2xl font-bold text-white">{stats.totalEquipment}</p>
                <p className="text-xs text-gray-400">Total items</p>
              </div>
              <div className="p-3 bg-purple-900/50 rounded-full">
                <Dumbbell className="h-6 w-6 text-purple-400" />
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gray-800 border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-300">Pending</p>
                <p className="text-2xl font-bold text-white">{stats.pendingPayments}</p>
                <p className="text-xs text-gray-400">Payments</p>
              </div>
              <div className="p-3 bg-red-900/50 rounded-full">
                <DollarSign className="h-6 w-6 text-red-400" />
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Actions & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Quick Actions */}
          <Card className="p-6 bg-gray-800 border-gray-600">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Quick Actions</h3>
              <TrendingUp className="h-5 w-5 text-gray-400" />
            </div>
            <div className="space-y-3">
              <Button
                onClick={() => setActiveTab('members')}
                className="w-full justify-start bg-blue-900/50 text-blue-300 hover:bg-blue-800/50"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Add New Member
              </Button>
              <Button
                onClick={() => setActiveTab('equipment')}
                className="w-full justify-start bg-purple-900/50 text-purple-300 hover:bg-purple-800/50"
              >
                <Dumbbell className="h-4 w-4 mr-2" />
                Add Equipment
              </Button>
              <Button
                onClick={() => setActiveTab('announcements')}
                className="w-full justify-start bg-green-900/50 text-green-300 hover:bg-green-800/50"
              >
                <Bell className="h-4 w-4 mr-2" />
                Create Announcement
              </Button>
            </div>
          </Card>

          {/* System Status */}
          <Card className="p-6 bg-gray-800 border-gray-600">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">System Status</h3>
              <Activity className="h-5 w-5 text-gray-400" />
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="p-2 bg-green-900/50 rounded-full mr-3">
                    <Activity className="h-4 w-4 text-green-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white">System Status</p>
                    <p className="text-sm text-gray-400">All systems operational</p>
                  </div>
                </div>
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-900/50 rounded-full mr-3">
                    <Users className="h-4 w-4 text-blue-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white">Member Activity</p>
                    <p className="text-sm text-gray-400">{stats.presentMembers} members in gym</p>
                  </div>
                </div>
                <div className={`w-3 h-3 rounded-full ${stats.presentMembers > 0 ? 'bg-green-500' : 'bg-gray-400'}`}></div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="p-2 bg-yellow-900/50 rounded-full mr-3">
                    <DollarSign className="h-4 w-4 text-yellow-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white">Payments</p>
                    <p className="text-sm text-gray-400">{stats.pendingPayments} pending</p>
                  </div>
                </div>
                <div className={`w-3 h-3 rounded-full ${stats.pendingPayments === 0 ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
              </div>
            </div>
          </Card>
        </div>

        {/* Recent Members Preview */}
        <Card className="p-6 bg-gray-800 border-gray-600">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveTab('members')}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              View All Members
            </Button>
          </div>
          <div className="text-center py-8 text-gray-400">
            <Users className="h-12 w-12 mx-auto mb-2 text-gray-500" />
            <p>Member activity will be displayed here</p>
            <p className="text-sm">Click &quot;View All Members&quot; to manage members</p>
          </div>
        </Card>
      </div>
    )
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboardContent()
      case 'members':
        return <MembersList />
      case 'equipment':
        return <EquipmentList />
      case 'announcements':
        return <AnnouncementForm />
      case 'payments':
        return <PaymentHistory />
      default:
        return renderDashboardContent()
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading admin dashboard...</p>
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
          <h2 className="text-xl font-bold text-white">Admin Panel</h2>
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
                      ? 'bg-purple-600 text-white border-r-4 border-purple-400'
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
                Welcome, Admin
              </span>
              <div className="w-3 h-3 bg-green-500 rounded-full" title="System Online" />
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

export default AdminDashboard
