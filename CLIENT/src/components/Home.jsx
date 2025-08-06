import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "./ui/Button";
import { Card } from "./ui/Card";
import { 
  CheckCircle, 
  Clock, 
  Star, 
  Users, 
  Dumbbell,
  ArrowRight,
  Play,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

const Home = () => {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  const membershipPlans = [
    {
      name: "Basic",
      price: 3900,
      color: "from-gray-600 to-gray-800",
      image: "/images/basic-plan.jpg",
      features: [
        "Digital check-in/check-out system",
        "Standard gym equipment access",
        "Access hours: 6AM - 10PM",
        "Online payment processing",
        "Access to gym announcements"
      ]
    },
    {
      name: "Premium",
      price: 5900,
      color: "from-blue-600 to-blue-800",
      popular: true,
      image: "/images/premium-plan.jpg",
      features: [
        "All Basic features included",
        "24/7 gym access",
        "Premium equipment access",
        "Detailed workout history tracking",
        "Personalized fitness dashboard"
      ]
    },
    {
      name: "VIP",
      price: 9900,
      color: "from-purple-600 to-purple-800",
      image: "/images/vip-plan.jpg",
      features: [
        "All Premium features included",
        "Priority access to all equipment",
        "Monthly fitness consultation",
        "Advanced analytics and reports",
        "Dedicated VIP support"
      ]
    }
  ];

  const testimonials = [
    {
      name: "Sam Johnson",
      role: "Premium Member",
      image: "/images/testimonial-1.jpg",
      text: "This gym has completely transformed my fitness journey. The equipment is top-notch and the staff is incredibly supportive.",
      rating: 5
    },
    {
      name: "Mike Chen",
      role: "VIP Member", 
      image: "/images/testimonial-2.jpg",
      text: "The 24/7 access is a game-changer for my busy schedule. I can work out anytime and the facilities are always clean.",
      rating: 5
    },
    {
      name: "Sam Sulek",
      role: "Basic Member",
      image: "/images/testimonial-3.png",
      text: "Great value for money! The basic plan gives me everything I need to stay fit and healthy.",
      rating: 5
    }
  ];

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  useEffect(() => {
    const interval = setInterval(nextTestimonial, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/images/hero-bg.jpg')" }}
        ></div>
        <div className="absolute inset-0 bg-black/50"></div>
        
        <div className="relative z-10 text-center text-white max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Dumbbell className="h-16 w-16 mx-auto mb-4 text-blue-400" />
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              Transform Your
              <span className="block bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Fitness Journey
              </span>
            </h1>
            <p className="text-lg sm:text-xl md:text-2xl mb-8 text-gray-200 max-w-3xl mx-auto">
              Join thousands of members who have achieved their fitness goals with our 
              state-of-the-art facilities and expert guidance.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link to="/register">
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg font-semibold transition-all transform hover:scale-105 w-full sm:w-auto">
                Start Your Journey
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Button
              variant="outline"
              className="!border-white !text-white !bg-transparent hover:!bg-white hover:!text-gray-900 px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg font-semibold transition-all w-full sm:w-auto"
            >
              <Play className="mr-2 h-5 w-5" />
              Watch Tour
            </Button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 max-w-2xl mx-auto">
            <div className="text-center">
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-blue-400">1000+</div>
              <div className="text-sm sm:text-base text-gray-300">Active Members</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-purple-400">24/7</div>
              <div className="text-sm sm:text-base text-gray-300">Access Available</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-green-400">5★</div>
              <div className="text-sm sm:text-base text-gray-300">Average Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 sm:py-20 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
              Why Choose Our Gym?
            </h2>
            <p className="text-lg sm:text-xl text-gray-300 max-w-3xl mx-auto">
              We provide everything you need to achieve your fitness goals in a supportive,
              state-of-the-art environment.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <Card className="group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden bg-gray-800 border-gray-700">
              <div className="relative h-48 sm:h-56 overflow-hidden">
                <img
                  src="/images/features-2.jpg"
                  alt="Premium Equipment"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/40"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Dumbbell className="h-16 w-16 text-white" />
                </div>
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="text-xl font-bold">Premium Equipment</h3>
                </div>
              </div>
              <div className="p-6">
                <p className="text-gray-300">State-of-the-art fitness equipment from leading brands</p>
              </div>
            </Card>

            <Card className="group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden bg-gray-800 border-gray-700">
              <div className="relative h-48 sm:h-56 overflow-hidden">
                <img
                  src="/images/features-1.png"
                  alt="24/7 Access"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/40"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Clock className="h-16 w-16 text-white" />
                </div>
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="text-xl font-bold">24/7 Access</h3>
                </div>
              </div>
              <div className="p-6">
                <p className="text-gray-300">Work out on your schedule with round-the-clock access</p>
              </div>
            </Card>

            <Card className="group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden sm:col-span-2 lg:col-span-1 bg-gray-800 border-gray-700">
              <div className="relative h-48 sm:h-56 overflow-hidden">
                <img
                  src="/images/features-3.jpg"
                  alt="Expert Trainers"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/40"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Users className="h-16 w-16 text-white" />
                </div>
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="text-xl font-bold">Expert Trainers</h3>
                </div>
              </div>
              <div className="p-6">
                <p className="text-gray-300">Certified personal trainers to help you reach your goals</p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Membership Plans */}
      <section className="py-16 sm:py-20 bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
              Choose Your Plan
            </h2>
            <p className="text-lg sm:text-xl text-gray-300 max-w-3xl mx-auto">
              Select the membership that best fits your lifestyle and fitness goals.
              All plans include our core features with additional benefits as you upgrade.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {membershipPlans.map((plan, index) => (
              <Card
                key={index}
                className={`relative overflow-hidden transition-all duration-300 transform hover:-translate-y-2 bg-gray-700 border-gray-600 ${
                  plan.popular
                    ? 'ring-4 ring-blue-500 shadow-2xl scale-105'
                    : 'hover:shadow-xl'
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-center py-2 text-sm font-semibold z-10">
                    <Star className="inline h-4 w-4 mr-1" />
                    Most Popular
                  </div>
                )}
                
                <div className={`relative h-48 sm:h-56 overflow-hidden ${plan.popular ? 'mt-10' : ''}`}>
                  <img
                    src={plan.image}
                    alt={`${plan.name} Membership`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50"></div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                    <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                    <div className="flex items-baseline">
                      <span className="text-3xl sm:text-4xl font-bold">LKR {plan.price}</span>
                      <span className="text-lg ml-1">/month</span>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-start">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-200 text-sm sm:text-base">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Link to={`/register?plan=${plan.name.toLowerCase()}`}>
                    <Button
                      className={`w-full py-3 text-base sm:text-lg font-semibold transition-all transform hover:scale-105 border-0 ${
                        plan.popular
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white'
                          : 'bg-gray-900 hover:bg-gray-800 text-white'
                      }`}
                    >
                      Start {plan.name} Plan
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
<section className="py-16 sm:py-20 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white relative overflow-hidden">
  {/* Background Pattern */}
  <div className="absolute inset-0 opacity-5">
    <div className="absolute top-20 left-10 w-32 h-32 bg-blue-500 rounded-full blur-3xl"></div>
    <div className="absolute bottom-20 right-10 w-48 h-48 bg-purple-500 rounded-full blur-3xl"></div>
  </div>
  
  <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
    <div className="text-center mb-12 sm:mb-16">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/10 rounded-full mb-6">
        <Users className="h-8 w-8 text-blue-400" />
      </div>
      <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
        What Our Members Say
      </h2>
      <p className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto">
        Real stories from real people who transformed their lives with our fitness programs
      </p>
    </div>

    <div className="relative max-w-4xl mx-auto">
      {/* Main Testimonial Card */}
      <div className="relative group">
        <Card className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 border-gray-700/50 backdrop-blur-sm p-8 sm:p-10 shadow-2xl transition-all duration-500 hover:shadow-blue-500/10 hover:shadow-3xl">
          <div className="text-center">
            {/* Profile Image with Enhanced Styling */}
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-6">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full animate-pulse"></div>
              <div className="relative w-full h-full rounded-full overflow-hidden border-4 border-white/20 backdrop-blur-sm">
                <img
                  src={testimonials[currentTestimonial].image}
                  alt={testimonials[currentTestimonial].name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
            </div>
            
            {/* Quote Icon */}
            <div className="text-blue-400/30 text-6xl font-serif mb-4">&ldquo;</div>
            
            {/* Testimonial Text */}
            <p className="text-lg sm:text-xl text-gray-300 mb-6 leading-relaxed max-w-3xl mx-auto font-light italic">
              {testimonials[currentTestimonial].text}
            </p>
            
            {/* Rating Stars */}
            <div className="flex justify-center space-x-1 mb-6">
              {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => (
                <Star 
                  key={i} 
                  className="h-5 w-5 fill-yellow-400 text-yellow-400 transition-transform duration-300 hover:scale-125" 
                />
              ))}
            </div>
            
            {/* Member Info */}
            <div className="border-t border-gray-700/50 pt-6">
              <h4 className="font-bold text-white text-xl mb-1">
                {testimonials[currentTestimonial].name}
              </h4>
              <p className="text-blue-400 font-medium">
                {testimonials[currentTestimonial].role}
              </p>
            </div>
          </div>
        </Card>

        {/* Enhanced Navigation Buttons */}
        <button
          onClick={prevTestimonial}
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-6 sm:-translate-x-16 bg-gradient-to-r from-blue-500/20 to-purple-500/20 hover:from-blue-500/30 hover:to-purple-500/30 backdrop-blur-sm p-3 rounded-full transition-all duration-300 border border-white/10 hover:border-white/20 hover:scale-110 group"
          aria-label="Previous testimonial"
        >
          <ChevronLeft className="h-6 w-6 transition-transform group-hover:-translate-x-1" />
        </button>
        
        <button
          onClick={nextTestimonial}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-6 sm:translate-x-16 bg-gradient-to-r from-purple-500/20 to-blue-500/20 hover:from-purple-500/30 hover:to-blue-500/30 backdrop-blur-sm p-3 rounded-full transition-all duration-300 border border-white/10 hover:border-white/20 hover:scale-110 group"
          aria-label="Next testimonial"
        >
          <ChevronRight className="h-6 w-6 transition-transform group-hover:translate-x-1" />
        </button>
      </div>

      {/* Enhanced Dots Indicator */}
      <div className="flex justify-center space-x-3 mt-10">
        {testimonials.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentTestimonial(index)}
            className={`relative transition-all duration-300 ${
              index === currentTestimonial 
                ? 'w-8 h-3 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full' 
                : 'w-3 h-3 bg-gray-600 hover:bg-gray-500 rounded-full hover:scale-125'
            }`}
            aria-label={`Go to testimonial ${index + 1}`}
          >
            {index === currentTestimonial && (
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full animate-pulse"></div>
            )}
          </button>
        ))}
      </div>
    </div>

    {/* Trust Indicators */}
    <div className="grid grid-cols-3 gap-8 mt-16 pt-16 border-t border-gray-700/30">
      <div className="text-center">
        <div className="text-3xl font-bold text-blue-400 mb-2">500+</div>
        <div className="text-gray-400 text-sm">Happy Members</div>
      </div>
      <div className="text-center">
        <div className="text-3xl font-bold text-blue-400 mb-2">4.9</div>
        <div className="text-gray-400 text-sm">Average Rating</div>
      </div>
      <div className="text-center">
        <div className="text-3xl font-bold text-blue-400 mb-2">3+</div>
        <div className="text-gray-400 text-sm">Years of Excellence</div>
      </div>
    </div>
  </div>
</section>


      {/* CTA Section */}
      <section className="py-16 sm:py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6">
            Ready to Start Your Fitness Journey?
          </h2>
          <p className="text-lg sm:text-xl mb-8 text-blue-100">
            Join thousands of satisfied members and transform your life today. 
            Choose your plan and get started in minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button
              variant="default"
              size="lg"
              className="group transition-all duration-300 transform hover:scale-105 w-full sm:w-auto shadow-lg hover:shadow-xl !bg-white !text-blue-600 hover:!bg-gray-100"
              aria-label="Get started with gym membership registration"
              type="button"
            >
              Get Started Now
              <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Button>

            </Link>
            <Link to="/login">
              <Button
                variant="outline"
                size="lg"
                className="group !border-white !text-white !bg-transparent hover:!bg-white hover:!text-blue-600 transition-all duration-300 transform hover:scale-105 w-full sm:w-auto shadow-lg hover:shadow-xl"
                aria-label="Login to existing gym member account"
                type="button"
              >
                Member Login
              </Button>

            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="sm:col-span-2 lg:col-span-1">
              <h3 className="text-2xl font-bold mb-4 flex items-center">
                <Dumbbell className="h-8 w-8 mr-2 text-blue-400" />
                POWER FITNESS
              </h3>
              <p className="text-gray-400 mb-4">
                Transform your fitness journey with our state-of-the-art facilities 
                and expert guidance.
              </p>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Classes</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Trainers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Membership</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Basic Plan</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Premium Plan</a></li>
                <li><a href="#" className="hover:text-white transition-colors">VIP Plan</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Corporate</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Contact</h4>
              <div className="space-y-2 text-gray-400 text-sm">
                <p>123 Fitness Street</p>
                <p>Gym City, GC 12345</p>
                <p>Phone: (555) 123-4567</p>
                <p>Email: info@powerfitness.com</p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 sm:mt-12 pt-6 sm:pt-8 text-center text-gray-400 text-sm">
            <p>&copy; 2024 POWER FITNESS. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
