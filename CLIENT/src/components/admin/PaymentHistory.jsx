"use client"

import { useState, useEffect } from "react"
import { API_BASE_URL } from "../../config/api.js"
import { Card } from "../ui/Card"
import { Input } from "../ui/Input"
import { Search, FileText, DollarSign, TrendingUp } from "lucide-react"

const PaymentHistory = () => {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/admin/payments`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setPayments(data)
        } else {
          console.error("Failed to fetch payments")
        }

        setLoading(false)
      } catch (error) {
        console.error("Error fetching payments:", error)
        setLoading(false)
      }
    }

    fetchPayments()
  }, [])

  const filteredPayments = payments.filter(
    (payment) =>
      payment.memberName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.description?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Calculate summary statistics
  const totalRevenue = payments
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + parseFloat(p.amount || 0), 0)

  const completedPayments = payments.filter(p => p.status === 'completed').length
  const pendingPayments = payments.filter(p => p.status === 'pending').length

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Payment History</h2>
          <p className="text-gray-300">View and manage all payment transactions</p>
        </div>
      </div>

      {/* Payment Summary Cards */}
      {payments.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4 bg-gray-800 border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-300">Total Revenue</p>
                <p className="text-2xl font-bold text-green-400">LKR {totalRevenue.toFixed(2)}</p>
              </div>
              <div className="p-2 bg-green-900/50 rounded-full">
                <DollarSign className="h-5 w-5 text-green-400" />
              </div>
            </div>
          </Card>
          <Card className="p-4 bg-gray-800 border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-300">Total Payments</p>
                <p className="text-2xl font-bold text-blue-400">{payments.length}</p>
              </div>
              <div className="p-2 bg-blue-900/50 rounded-full">
                <TrendingUp className="h-5 w-5 text-blue-400" />
              </div>
            </div>
          </Card>
          <Card className="p-4 bg-gray-800 border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-300">Completed</p>
                <p className="text-2xl font-bold text-green-400">{completedPayments}</p>
              </div>
              <div className="p-2 bg-green-900/50 rounded-full">
                <FileText className="h-5 w-5 text-green-400" />
              </div>
            </div>
          </Card>
          <Card className="p-4 bg-gray-800 border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-300">Pending</p>
                <p className="text-2xl font-bold text-yellow-400">{pendingPayments}</p>
              </div>
              <div className="p-2 bg-yellow-900/50 rounded-full">
                <DollarSign className="h-5 w-5 text-yellow-400" />
              </div>
            </div>
          </Card>
        </div>
      )}

      <Card className="p-6 bg-gray-800 border-gray-600">
        {/* Search Bar */}
        <div className="flex justify-between items-center mb-6">
          <div className="relative w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search payments..."
              className="pl-8 bg-gray-700 border-gray-600 text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="text-sm text-gray-400">
            {filteredPayments.length} payment(s) found
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto mb-4"></div>
            <p className="text-gray-300">Loading payment information...</p>
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="text-center py-12">
            <DollarSign className="h-16 w-16 mx-auto text-gray-500 mb-4" />
            <h3 className="text-xl font-medium text-white mb-2">No payment records found</h3>
            <p className="text-gray-400">
              {searchTerm ? 'Try adjusting your search terms.' : 'Payment transactions will appear here once members start making payments.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-600">
                  <th className="text-left py-3 px-4 font-medium text-gray-200">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-200">Member</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-200">Description</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-200">Amount</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-200">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-200">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-600">
                {filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-700">
                    <td className="py-4 px-4 text-gray-200">
                      {new Date(payment.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4 text-gray-200 font-medium">{payment.memberName}</td>
                    <td className="py-4 px-4 text-gray-300">{payment.description}</td>
                    <td className="py-4 px-4 text-gray-200 font-medium">
                      LKR {payment.amount ? parseFloat(payment.amount).toFixed(2) : '0.00'}
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          payment.status === "completed"
                            ? "bg-green-900/50 text-green-300"
                            : payment.status === "pending"
                              ? "bg-yellow-900/50 text-yellow-300"
                              : payment.status === "failed"
                                ? "bg-red-900/50 text-red-300"
                                : "bg-blue-900/50 text-blue-300"
                        }`}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {payment.receipt_url ? (
                        <a
                          href={payment.receipt_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300 flex items-center font-medium"
                        >
                          <FileText className="h-4 w-4 mr-1" />
                          View Receipt
                        </a>
                      ) : (
                        <span className="text-gray-500">No receipt</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

export default PaymentHistory
