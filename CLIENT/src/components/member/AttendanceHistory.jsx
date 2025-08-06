"use client"

import { useState, useEffect } from "react"
import { API_BASE_URL } from "../../config/api.js"
import { Card } from "../ui/Card"
import { Calendar, Clock, CheckCircle } from "lucide-react"

const AttendanceHistory = () => {
  const [attendance, setAttendance] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/member/attendance/history`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setAttendance(data)
        } else {
          console.error("Failed to fetch attendance history")
        }

        setLoading(false)
      } catch (error) {
        console.error("Error fetching attendance history:", error)
        setLoading(false)
      }
    }

    fetchAttendance()
  }, [])

  // Group attendance by month
  const groupedAttendance = attendance.reduce((groups, record) => {
    const date = new Date(record.check_in)
    const month = date.toLocaleString("default", { month: "long", year: "numeric" })

    if (!groups[month]) {
      groups[month] = []
    }

    groups[month].push(record)
    return groups
  }, {})

  const totalVisits = attendance.length
  const completedWorkouts = attendance.filter(record => record.check_out).length
  const averageWorkoutTime = completedWorkouts > 0
    ? attendance
        .filter(record => record.check_out)
        .reduce((total, record) => {
          const checkIn = new Date(record.check_in)
          const checkOut = new Date(record.check_out)
          return total + (checkOut - checkIn)
        }, 0) / completedWorkouts / (1000 * 60) // Convert to minutes
    : 0

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-gray-800 border-gray-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-300">Total Visits</p>
              <p className="text-2xl font-bold text-white">{totalVisits}</p>
            </div>
            <div className="p-3 bg-blue-900/50 rounded-full">
              <Calendar className="h-6 w-6 text-blue-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-gray-800 border-gray-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-300">Completed Workouts</p>
              <p className="text-2xl font-bold text-white">{completedWorkouts}</p>
            </div>
            <div className="p-3 bg-green-900/50 rounded-full">
              <CheckCircle className="h-6 w-6 text-green-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-gray-800 border-gray-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-300">Avg Duration</p>
              <p className="text-2xl font-bold text-white">{Math.round(averageWorkoutTime)}m</p>
            </div>
            <div className="p-3 bg-orange-900/50 rounded-full">
              <Clock className="h-6 w-6 text-orange-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Attendance History */}
      <Card className="p-6 bg-gray-800 border-gray-600">
        <h2 className="text-2xl font-bold mb-6 text-white">Attendance History</h2>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto mb-4"></div>
            <p className="text-gray-300">Loading attendance history...</p>
          </div>
        ) : attendance.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="h-16 w-16 mx-auto text-gray-500 mb-4" />
            <h3 className="text-xl font-medium text-white mb-2">No attendance records</h3>
            <p className="text-gray-400">Your gym attendance history will appear here after your first visit.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedAttendance).map(([month, records]) => (
              <div key={month}>
                <h3 className="text-lg font-semibold mb-4 text-white border-b border-gray-600 pb-2">{month}</h3>
                <div className="space-y-3">
                  {records.map((record) => {
                    const checkIn = new Date(record.check_in)
                    const checkOut = record.check_out ? new Date(record.check_out) : null

                    // Calculate duration if checked out
                    let duration = ""
                    let durationMinutes = 0
                    if (checkOut) {
                      const diff = checkOut - checkIn
                      const hours = Math.floor(diff / (1000 * 60 * 60))
                      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
                      duration = `${hours}h ${minutes}m`
                      durationMinutes = hours * 60 + minutes
                    }

                    return (
                      <div key={record.id} className="bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className={`p-2 rounded-full ${
                              checkOut ? 'bg-green-900/50' : 'bg-yellow-900/50'
                            }`}>
                              {checkOut ? (
                                <CheckCircle className="h-5 w-5 text-green-400" />
                              ) : (
                                <Clock className="h-5 w-5 text-yellow-400" />
                              )}
                            </div>
                            <div>
                              <div className="font-medium text-white">
                                {checkIn.toLocaleDateString('en-US', {
                                  weekday: 'long',
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                })}
                              </div>
                              <div className="text-sm text-gray-400">
                                Check-in: {checkIn.toLocaleTimeString('en-US', {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                                {checkOut && (
                                  <span> • Check-out: {checkOut.toLocaleTimeString('en-US', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}</span>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            {checkOut ? (
                              <div>
                                <div className={`text-sm font-medium px-3 py-1 rounded-full ${
                                  durationMinutes >= 60 ? 'bg-green-900/50 text-green-300' :
                                  durationMinutes >= 30 ? 'bg-blue-900/50 text-blue-300' :
                                  'bg-gray-600 text-gray-200'
                                }`}>
                                  {duration}
                                </div>
                                <div className="text-xs text-gray-400 mt-1">Duration</div>
                              </div>
                            ) : (
                              <div className="bg-yellow-900/50 text-yellow-300 px-3 py-1 rounded-full text-sm font-medium">
                                In Progress
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

export default AttendanceHistory
