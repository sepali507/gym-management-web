"use client"

import { useState, useEffect } from "react"
import { API_BASE_URL } from "../../config/api.js"
import { Card } from "../ui/Card"
import { Button } from "../ui/Button"
import { DollarSign, CreditCard, FileText } from "lucide-react"

const PaymentStatus = () => {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchPayments = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/member/payments`, {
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

  useEffect(() => {
    fetchPayments()
  }, [])

  const handleMakePayment = async (amount, description) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/payments/create-payment-intent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ amount, description }),
      })

      if (response.ok) {
        const { clientSecret } = await response.json()

        // In a real app, you would use Stripe Elements or Checkout here
        // For this demo, we'll just simulate a successful payment
        alert("Payment initiated. In a real app, this would open Stripe checkout.")

        // Refresh payments after a delay to simulate payment completion
        setTimeout(() => {
          fetchPayments()
        }, 2000)
      } else {
        console.error("Failed to create payment intent")
      }
    } catch (error) {
      console.error("Error making payment:", error)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="p-6 bg-gray-800 border-gray-600">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Payment History</h2>
          <Button onClick={() => handleMakePayment(50, "Monthly Membership Fee")}>
            <CreditCard className="mr-2 h-4 w-4" />
            Make Payment
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto mb-4"></div>
            <p className="text-gray-300">Loading payment information...</p>
          </div>
        ) : payments.length === 0 ? (
          <div className="text-center py-12">
            <DollarSign className="h-16 w-16 mx-auto text-gray-500 mb-4" />
            <h3 className="text-xl font-medium text-white mb-2">No payment records</h3>
            <p className="text-gray-400 mb-6">Your payment history will appear here once you make your first payment.</p>
            <Button onClick={() => handleMakePayment(50, "Monthly Membership Fee")}>
              <CreditCard className="mr-2 h-4 w-4" />
              Make Your First Payment
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-600">
                  <th className="text-left py-3 px-4 font-medium text-gray-200">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-200">Description</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-200">Amount</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-200">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-200">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-600">
                {payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-700">
                    <td className="py-4 px-4 text-gray-200">
                      {new Date(payment.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4 text-gray-200">{payment.description}</td>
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

      {/* Payment Summary Card */}
      {payments.length > 0 && (
        <Card className="p-6 bg-gray-800 border-gray-600">
          <h3 className="text-lg font-semibold mb-4 text-white">Payment Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-900/50 rounded-lg">
              <div className="text-2xl font-bold text-blue-400">
                {payments.length}
              </div>
              <div className="text-sm text-blue-300">Total Payments</div>
            </div>
            <div className="text-center p-4 bg-green-900/50 rounded-lg">
              <div className="text-2xl font-bold text-green-400">
                LKR {payments
                  .filter(p => p.status === 'completed')
                  .reduce((sum, p) => sum + parseFloat(p.amount || 0), 0)
                  .toFixed(2)}
              </div>
              <div className="text-sm text-green-300">Total Paid</div>
            </div>
            <div className="text-center p-4 bg-orange-900/50 rounded-lg">
              <div className="text-2xl font-bold text-orange-400">
                {payments.filter(p => p.status === 'completed').length}
              </div>
              <div className="text-sm text-orange-300">Completed</div>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}

export default PaymentStatus
