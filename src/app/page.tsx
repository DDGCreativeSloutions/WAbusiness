import Link from "next/link"
import React from "react"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-200/30 to-green-200/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-green-200/30 to-blue-200/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-blue-100/20 to-green-100/20 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center group">
  <img 
    src="/logo.png"   // replace with your logo path
    alt="Zapra Logo" 
    className="ml-3 h-8 object-contain"
  />
</div>

            <div className="flex items-center space-x-4">
              
              <Link
                href="/auth/signin"
                className="bg-gradient-to-r from-blue-600 to-green-600 text-white px-6 py-3 rounded-xl text-sm font-medium hover:from-blue-700 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:py-32 lg:px-8 relative">
        <div className="text-center">
          {/* Floating Icons */}
          <div className="absolute top-10 left-10 opacity-20 animate-bounce delay-100">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-green-400 rounded-2xl flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347"/>
              </svg>
            </div>
          </div>
          
          <div className="absolute top-20 right-20 opacity-20 animate-bounce delay-300">
            <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-blue-400 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.627 0-12 5.373-12 12 0 2.25.631 4.35 1.717 6.156l-1.698 5.844 6.134-1.612c1.732.946 3.735 1.478 5.847 1.478 6.627 0 12-5.373 12-12s-5.373-12-12-12z"/>
              </svg>
            </div>
          </div>

          <h1 className="text-6xl font-extrabold text-gray-900 sm:text-7xl md:text-8xl leading-tight">
            <span className="block animate-fade-in-up">Bulk WhatsApp</span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-green-600 animate-gradient-x animate-fade-in-up delay-200">
              Messaging Platform
            </span>
          </h1>
          
          <p className="mt-8 max-w-3xl mx-auto text-xl text-gray-600 sm:text-2xl md:mt-10 animate-fade-in-up delay-400 leading-relaxed">
            Send personalized WhatsApp messages to thousands of contacts instantly.
            Upload your list, compose your message, and reach your audience with ease.
          </p>
          
          <div className="mt-12 max-w-md mx-auto sm:flex sm:justify-center md:mt-16 animate-fade-in-up delay-600">
            <div className="rounded-2xl shadow-2xl">
              <Link
                href="/auth/signup"
                className="w-full flex items-center justify-center px-10 py-5 border border-transparent text-lg font-semibold rounded-2xl text-white bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-3xl"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Contact
              </Link>
            </div>
            <div className="mt-4 rounded-2xl shadow-lg sm:mt-0 sm:ml-4">
              <Link
                href="/auth/signin"
                className="w-full flex items-center justify-center px-10 py-5 border border-gray-200 text-lg font-semibold rounded-2xl text-gray-700 bg-white/80 backdrop-blur-sm hover:bg-white transition-all duration-300 hover:shadow-xl"
              >
                Sign In
              </Link>
            </div>
          </div>

          {/* Stats Section */}
          <div className="mt-20 grid grid-cols-1 gap-8 sm:grid-cols-3 animate-fade-in-up delay-800">
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">10M+</div>
              <div className="text-gray-600 mt-2">Messages Sent</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">50K+</div>
              <div className="text-gray-600 mt-2">Happy Customers</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 bg-gradient-to-r from-purple-600 to-green-600 bg-clip-text text-transparent">99.9%</div>
              <div className="text-gray-600 mt-2">Delivery Rate</div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-32">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold text-gray-900 sm:text-5xl animate-fade-in-up">
              Everything you need for bulk messaging
            </h2>
            <p className="mt-6 text-xl text-gray-600 animate-fade-in-up delay-200">
              Powerful features to help you reach your audience effectively
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: "M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10",
                title: "Easy Upload",
                description: "Upload Excel files with names and phone numbers. Support for multiple formats.",
                gradient: "from-blue-500 to-blue-600",
                delay: "100"
              },
              {
                icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
                title: "Rich Messages",
                description: "Add URLs, call buttons, and unsubscribe links to your messages.",
                gradient: "from-green-500 to-green-600",
                delay: "200"
              },
              {
                icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
                title: "Admin Approval",
                description: "All campaigns go through admin review for quality control.",
                gradient: "from-purple-500 to-purple-600",
                delay: "300"
              },
              {
                icon: "M13 10V3L4 14h7v7l9-11h-7z",
                title: "Instant Delivery",
                description: "Messages are delivered instantly to all contacts in your list.",
                gradient: "from-orange-500 to-orange-600",
                delay: "400"
              },
              {
                icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
                title: "Analytics",
                description: "Track delivery status and campaign performance.",
                gradient: "from-red-500 to-red-600",
                delay: "500"
              },
              {
                icon: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",
                title: "Secure",
                description: "Enterprise-grade security with role-based access control.",
                gradient: "from-indigo-500 to-indigo-600",
                delay: "600"
              }
            ].map((feature, index) => (
              <div 
                key={index}
                className={`bg-white/80 backdrop-blur-sm overflow-hidden shadow-xl rounded-3xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 animate-fade-in-up delay-${feature.delay} group`}
              >
                <div className="p-10">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className={`w-16 h-16 bg-gradient-to-r ${feature.gradient} rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110`}>
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feature.icon} />
                        </svg>
                      </div>
                    </div>
                    <div className="ml-6">
                      <h3 className="text-2xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                        {feature.title}
                      </h3>
                      <p className="mt-3 text-gray-600 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sample Excel Section - Enhanced */}
        <div className="mt-24 bg-gradient-to-r from-white/90 to-gray-50/90 backdrop-blur-sm shadow-2xl rounded-3xl p-10 border border-white/20 animate-fade-in-up delay-700">
          <div className="flex items-start space-x-6">
            <div className="flex-shrink-0">
              <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
            <div className="flex-1">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Sample Excel Format
              </h2>
              <p className="text-gray-600 mb-6 text-lg">
                Download our sample Excel file to see the correct format:
              </p>
              <a
                href="/sample-contacts.xlsx"
                download
                className="inline-flex items-center px-8 py-4 border border-transparent text-lg font-semibold rounded-2xl text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download Sample Excel
              </a>
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50">
                  <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    Format Requirements
                  </h4>
                  <ul className="space-y-2 text-gray-600">
                    <li className="flex items-center"><span className="w-1 h-1 bg-gray-400 rounded-full mr-2"></span>First column: Name (text)</li>
                    <li className="flex items-center"><span className="w-1 h-1 bg-gray-400 rounded-full mr-2"></span>Second column: Phone (numbers only)</li>
                  </ul>
                </div>
                <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50">
                  <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    File Specifications
                  </h4>
                  <ul className="space-y-2 text-gray-600">
                    <li className="flex items-center"><span className="w-1 h-1 bg-gray-400 rounded-full mr-2"></span>Maximum 1000 contacts per file</li>
                    <li className="flex items-center"><span className="w-1 h-1 bg-gray-400 rounded-full mr-2"></span>Only .xlsx or .xls files accepted</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Section - Enhanced */}
      <div className="mt-32 bg-gradient-to-br from-gray-50/90 to-blue-50/90 py-24 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-200/20 to-green-200/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-gradient-to-r from-green-200/20 to-purple-200/20 rounded-full blur-3xl"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold text-gray-900 sm:text-5xl animate-fade-in-up">
              Simple, Transparent Pricing
            </h2>
            <p className="mt-6 text-xl text-gray-600 animate-fade-in-up delay-200">
              Choose the plan that fits your messaging needs
            </p>
          </div>

          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                name: "Starter",
                price: "₹599",
                description: "Perfect for small businesses",
                features: ["1,000 messages/month", "Excel file upload", "Basic analytics", "Email support"],
                popular: false,
                delay: "100"
              },
              {
                name: "Professional",
                price: "₹799",
                description: "For growing businesses",
                features: ["10,000 messages/month", "Advanced analytics", "Priority support", "Custom branding"],
                popular: true,
                delay: "200"
              },
              {
                name: "Enterprise",
                price: "₹1,999",
                description: "For large organizations",
                features: ["Unlimited messages", "White-label solution", "Dedicated support", "API access"],
                popular: false,
                delay: "300"
              }
            ].map((plan, index) => (
              <div 
                key={index}
                className={`bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden transition-all duration-500 transform hover:scale-105 hover:-translate-y-4 animate-fade-in-up delay-${plan.delay} ${plan.popular ? 'border-4 border-blue-500 relative' : 'border border-gray-200/50'}`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-blue-500 to-green-500 text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                      Most Popular
                    </span>
                  </div>
                )}
                <div className="p-10">
                  <h3 className="text-3xl font-bold text-gray-900">{plan.name}</h3>
                  <p className="mt-3 text-gray-600">{plan.description}</p>
                  <div className="mt-6">
                    <span className="text-5xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                      {plan.price}
                    </span>
                    <span className="text-gray-600 text-xl">/month</span>
                  </div>
                  <ul className="mt-8 space-y-4">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center">
                        <svg className="w-6 h-6 text-green-500 mr-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <button className={`mt-10 w-full py-4 px-8 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                    plan.popular 
                      ? 'bg-gradient-to-r from-blue-600 to-green-600 text-white hover:from-blue-700 hover:to-green-700' 
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                  }`}>
                    {plan.name === 'Enterprise' ? 'Contact Sales' : 'Get Started'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer - Enhanced */}
      <footer className="bg-gradient-to-br from-gray-900 to-gray-800 text-white py-16 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-900/10 to-green-900/10"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center mb-6">
  <img 
    src="/logo.png"   // replace with your logo path
    alt="Zapra Logo" 
    className="ml-3 h-8 object-contain"
  />

              </div>
              <p className="text-gray-300 mb-8 text-lg leading-relaxed">
                The most reliable WhatsApp bulk messaging platform for businesses of all sizes.
              </p>
              <div className="flex space-x-6">
                {[
                  "M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z",
                  "M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z",
                  "M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.097.118.112.221.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.748-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24.009c6.624 0 11.99-5.367 11.99-11.987C24.007 5.367 18.641.001.012.001z"
                ].map((path, index) => (
                  <a key={index} href="#" className="text-gray-400 hover:text-white transition-all duration-300 transform hover:scale-110">
                    <div className="w-10 h-10 bg-gray-700 rounded-xl flex items-center justify-center hover:bg-gray-600 transition-colors duration-300">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d={path}/>
                      </svg>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold mb-6 text-white">Product</h3>
              <ul className="space-y-4">
                {["Features", "Pricing", "API", "Documentation"].map((item, index) => (
                  <li key={index}>
                    <a href="#" className="text-gray-300 hover:text-white transition-colors duration-300 hover:underline">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-bold mb-6 text-white">Company</h3>
              <ul className="space-y-4">
                {["About", "Blog", "Careers", "Contact"].map((item, index) => (
                  <li key={index}>
                    <a href="#" className="text-gray-300 hover:text-white transition-colors duration-300 hover:underline">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-700 mt-16 pt-10 text-center">
            <p className="text-gray-400 text-lg">
              © 2025 Zapra. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* moved animations and utility delays into globals.css to keep this a Server Component */}
    </div>
  )
}
