import { useState, useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import { Card } from "../ui/Card"
import { Button } from "../ui/Button"
import { Input } from "../ui/Input"
import { Label } from "../ui/Label"
import { Alert } from "../ui/Alert"
import { Dumbbell, CreditCard, Check } from "lucide-react"
import { API_BASE_URL } from "../../config/api.js"

const planDetails = {
  basic: {
    name: "Basic Membership",
    price: 3900,
    features: [
      "Digital check-in/check-out system",
      "Standard gym equipment access",
      "Access hours: 6AM - 10PM",
      "Online payment processing",
      "Access to gym announcements"
    ],
    color: "gray"
  },
  premium: {
    name: "Premium Membership", 
    price: 5900,
    features: [
      "All Basic features, plus:",
      "24/7 gym access",
      "Premium equipment access",
      "Detailed workout history tracking",
      "Personalized fitness dashboard"
    ],
    color: "blue"
  },
  vip: {
    name: "VIP Membership",
    price: 9900,
    features: [
      "All Premium features, plus:",
      "Priority access to all equipment",
      "Monthly fitness consultation",
      "Advanced analytics and reports",
      "Dedicated VIP support"
    ],
    color: "purple"
  }
}

const Register = () => {
  const [searchParams] = useSearchParams()
  const [selectedPlan, setSelectedPlan] = useState(searchParams.get("plan") || "")
  const [step, setStep] = useState(selectedPlan ? 2 : 1) // Step 1: Plan selection, Step 2: Registration form
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: ""
  })

  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const planFromUrl = searchParams.get("plan")
    if (planFromUrl && planDetails[planFromUrl]) {
      setSelectedPlan(planFromUrl)
      setStep(2)
    }
  }, [searchParams])

  const handlePlanSelect = (plan) => {
    setSelectedPlan(plan)
    setStep(2)
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      return
    }

    // Validate plan is selected
    if (!selectedPlan) {
      setError("Please select a membership plan")
      return
    }

    setLoading(true)

    try {
      // Create Stripe checkout session
      const response = await fetch(`${API_BASE_URL}/api/payments/create-checkout-session`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          plan: selectedPlan,
          userDetails: {
            name: formData.name,
            email: formData.email,
            password: formData.password,
            phone: formData.phone
          }
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Failed to create checkout session")
      }

      // Redirect to Stripe Checkout
      window.location.href = data.url

    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  const renderPlanSelection = () => (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {Object.entries(planDetails).map(([planKey, plan]) => (
          <div
            key={planKey}
            className={`relative border-2 rounded-xl p-6 cursor-pointer transition-all duration-300 backdrop-blur-sm min-h-[400px] flex flex-col ${
              selectedPlan === planKey
                ? planKey === 'basic' ? 'border-gray-500 bg-gray-800/80 shadow-lg transform scale-105' :
                  planKey === 'premium' ? 'border-blue-500 bg-blue-900/80 shadow-lg shadow-blue-500/20 transform scale-105' :
                  'border-purple-500 bg-purple-900/80 shadow-lg shadow-purple-500/20 transform scale-105'
                : 'border-gray-600/50 bg-gray-800/30 hover:border-gray-500 hover:bg-gray-700/50 hover:scale-102'
            }`}
            onClick={() => handlePlanSelect(planKey)}
          >
            {/* Popular Badge */}
            {planKey === 'premium' && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-gradient-to-r from-blue-600 to-blue-700 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg">
                  MOST POPULAR
                </span>
              </div>
            )}

            {/* Selection Indicator */}
            <div className="absolute top-4 right-4">
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                selectedPlan === planKey
                  ? planKey === 'basic' ? 'border-gray-500 bg-gray-500 shadow-lg' :
                    planKey === 'premium' ? 'border-blue-500 bg-blue-500 shadow-lg shadow-blue-500/50' :
                    'border-purple-500 bg-purple-500 shadow-lg shadow-purple-500/50'
                  : 'border-gray-500 bg-gray-700/50'
              }`}>
                {selectedPlan === planKey && <Check className="h-4 w-4 text-white" />}
              </div>
            </div>

            <div className="flex flex-col h-full">
              {/* Plan Header */}
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-white mb-3">{plan.name}</h3>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                    LKR {plan.price}
                  </span>
                  <span className="text-gray-300 font-medium">/month</span>
                </div>
              </div>

              {/* Features List */}
              <div className="flex-1">
                <ul className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="p-1 bg-green-900/50 rounded-full mt-0.5 flex-shrink-0">
                        <Check className="h-3 w-3 text-green-400" />
                      </div>
                      <span className="text-gray-200 text-sm leading-relaxed">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Plan-specific styling accent */}
              <div className={`mt-6 h-1 rounded-full ${
                planKey === 'basic' ? 'bg-gradient-to-r from-gray-400 to-gray-500' :
                planKey === 'premium' ? 'bg-gradient-to-r from-blue-500 to-blue-600' :
                'bg-gradient-to-r from-purple-500 to-purple-600'
              }`}></div>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center">
        <Button
          onClick={() => setStep(2)}
          className="px-12 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium text-lg transition-all duration-200 shadow-lg hover:shadow-xl"
          disabled={!selectedPlan}
        >
          Continue with {selectedPlan ? planDetails[selectedPlan].name : 'Selected Plan'}
        </Button>
      </div>
    </div>
  )

  const renderRegistrationForm = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-sm border ${
          selectedPlan === 'basic' ? 'bg-gray-800/80 text-gray-200 border-gray-600' :
          selectedPlan === 'premium' ? 'bg-blue-900/80 text-blue-200 border-blue-600' :
          'bg-purple-900/80 text-purple-200 border-purple-600'
        }`}>
          <CreditCard className="h-4 w-4" />
          <span className="font-medium">{planDetails[selectedPlan]?.name} - LKR {planDetails[selectedPlan]?.price}/month</span>
        </div>
      </div>

      {error && (
        <Alert className="bg-red-900/50 text-red-300 border-red-600/50 backdrop-blur-sm">
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-gray-200 font-medium">Full Name</Label>
            <Input
              id="name"
              name="name"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              className="bg-gray-700/50 border-gray-600/50 focus:bg-gray-700/80 transition-all duration-200 text-white placeholder:text-gray-400"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone" className="text-gray-200 font-medium">Phone Number</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              placeholder="+1 (555) 123-4567"
              value={formData.phone}
              onChange={handleChange}
              className="bg-gray-700/50 border-gray-600/50 focus:bg-gray-700/80 transition-all duration-200 text-white placeholder:text-gray-400"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-gray-200 font-medium">Email Address</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="your@email.com"
            value={formData.email}
            onChange={handleChange}
            className="bg-gray-700/50 border-gray-600/50 focus:bg-gray-700/80 transition-all duration-200 text-white placeholder:text-gray-400"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="password" className="text-gray-200 font-medium">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Create a strong password"
              value={formData.password}
              onChange={handleChange}
              className="bg-gray-700/50 border-gray-600/50 focus:bg-gray-700/80 transition-all duration-200 text-white placeholder:text-gray-400"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-gray-200 font-medium">Confirm Password</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="bg-gray-700/50 border-gray-600/50 focus:bg-gray-700/80 transition-all duration-200 text-white placeholder:text-gray-400"
              required
            />
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => setStep(1)}
            className="flex-1 bg-gray-700/30 border-gray-600/50 text-gray-200 hover:bg-gray-600/40 backdrop-blur-sm"
          >
            Back to Plans
          </Button>
          <Button
            type="submit"
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
            disabled={loading}
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Processing...
              </div>
            ) : (
              "Proceed to Payment"
            )}
          </Button>
        </div>
      </form>
    </div>
  )

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black pt-16 p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(120,119,198,0.3),rgba(255,255,255,0))] pointer-events-none"></div>
      
      <Card className="w-full max-w-6xl p-8 bg-gray-800/95 backdrop-blur-md border border-gray-600/50 shadow-2xl relative overflow-hidden">
        {/* Glass Effect Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-700/10 to-transparent pointer-events-none"></div>
        
        <div className="relative z-10">
          <div className="flex flex-col items-center mb-8">
            <div className="p-4 bg-gradient-to-r from-blue-600/30 to-purple-600/30 rounded-2xl backdrop-blur-sm border border-gray-600/30 mb-4">
              <Dumbbell className="h-8 w-8 text-blue-400" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              {step === 1 ? 'Choose Your Plan' : 'Join POWER FITNESS'}
            </h1>
            <p className="text-gray-300 mt-2">
              {step === 1 ? 'Select the perfect membership for your fitness goals' : 'Complete your registration and start your journey'}
            </p>
          </div>

          {step === 1 ? renderPlanSelection() : renderRegistrationForm()}

          <div className="mt-8 text-center">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-600/50"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-gray-800/80 text-gray-400">Already a member?</span>
              </div>
            </div>
            <div className="mt-4">
              <a href="/login" className="text-blue-400 hover:text-blue-300 font-medium hover:underline transition-colors">
                Sign in to your account
              </a>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default Register
