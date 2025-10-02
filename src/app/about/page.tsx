import Link from "next/link"
import React from "react"
import SiteHeader from "@/components/SiteHeader"
import SiteFooter from "@/components/SiteFooter"


export default function About() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-200/30 to-green-200/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-green-200/30 to-blue-200/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-blue-100/20 to-green-100/20 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>
      <SiteHeader />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:py-32 lg:px-8 relative">
        {/* Hero Section */}
        <div className="text-center mb-20 animate-fade-in-up">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-green-600 rounded-3xl flex items-center justify-center shadow-2xl">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <h1 className="text-6xl font-extrabold text-gray-900 sm:text-7xl md:text-8xl leading-tight">
            <span className="block animate-fade-in-up">About</span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-green-600 animate-gradient-x animate-fade-in-up delay-200">
              Zapra
            </span>
          </h1>
          <p className="mt-8 max-w-3xl mx-auto text-xl text-gray-600 sm:text-2xl md:mt-10 animate-fade-in-up delay-400 leading-relaxed">
            Revolutionizing business communication with the most reliable 
            WhatsApp bulk messaging platform for businesses of all sizes.
          </p>
        </div>

        {/* Mission Section */}
        <div className="mb-20">
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border border-white/20 animate-fade-in-up delay-600">
            <div className="text-center mb-10">
              <h2 className="text-4xl font-bold text-gray-900 mb-6">Our Mission</h2>
              <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
                To empower businesses with seamless, efficient, and scalable WhatsApp messaging solutions 
                that transform how they connect with their customers, drive engagement, and grow their reach.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
              {[
                {
                  icon: "M13 10V3L4 14h7v7l9-11h-7z",
                  title: "Innovation",
                  description: "Cutting-edge technology that makes bulk messaging simple and effective"
                },
                {
                  icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
                  title: "Reliability",
                  description: "99.9% delivery rate with enterprise-grade infrastructure and security"
                },
                {
                  icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
                  title: "Customer Success",
                  description: "Dedicated support and tools to help businesses achieve their messaging goals"
                }
              ].map((item, index) => (
                <div key={index} className="text-center group">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-green-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
                  <p className="text-gray-600">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Story Section */}
        <div className="mb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in-up delay-800">
              <h2 className="text-4xl font-bold text-gray-900 mb-6 flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-4"></div>
                Our Story
              </h2>
              <div className="space-y-6 text-lg text-gray-600 leading-relaxed">
                <p>
                  Zapra was born from a simple observation: businesses were struggling to reach their customers 
                  effectively through traditional communication channels. With WhatsApp becoming the world's most 
                  popular messaging platform, we saw an opportunity to bridge this gap.
                </p>
                <p>
                  Founded in 2025, our team of experienced developers and marketing professionals came together 
                  with a shared vision: to create a platform that makes WhatsApp business messaging accessible, 
                  reliable, and scalable for businesses of all sizes.
                </p>
                <p>
                  Today, Zapra serves thousands of businesses worldwide, delivering millions of messages monthly 
                  with industry-leading reliability and performance. We continue to innovate and expand our 
                  platform to meet the evolving needs of modern businesses.
                </p>
              </div>
            </div>
            
            <div className="animate-fade-in-up delay-1000">
              <div className="bg-gradient-to-br from-blue-50/80 to-green-50/80 backdrop-blur-sm rounded-3xl p-8 border border-blue-200/50">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Platform Highlights</h3>
                <div className="space-y-4">
                  {[
                    { label: "Messages Delivered", value: "10M+", icon: "📊" },
                    { label: "Active Customers", value: "50K+", icon: "👥" },
                    { label: "Delivery Success Rate", value: "99.9%", icon: "✅" },
                    { label: "Countries Served", value: "25+", icon: "🌍" },
                    { label: "Average Response Time", value: "<2hrs", icon: "⚡" }
                  ].map((stat, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-white/60 rounded-2xl border border-gray-200/50">
                      <div className="flex items-center">
                        <span className="text-2xl mr-3">{stat.icon}</span>
                        <span className="font-medium text-gray-900">{stat.label}</span>
                      </div>
                      <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                        {stat.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Values Section */}
        <div className="mb-20">
          <div className="text-center mb-12 animate-fade-in-up">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">Our Values</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              The principles that guide everything we do at Zapra
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",
                title: "Security First",
                description: "Enterprise-grade security protocols protect your data and your customers' privacy",
                gradient: "from-red-500 to-red-600"
              },
              {
                icon: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6",
                title: "Continuous Growth",
                description: "We're constantly evolving our platform to meet the changing needs of businesses",
                gradient: "from-green-500 to-green-600"
              },
              {
                icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
                title: "Customer Focus",
                description: "Every feature we build is designed with our customers' success in mind",
                gradient: "from-blue-500 to-blue-600"
              },
              {
                icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
                title: "Transparency",
                description: "Clear pricing, honest communication, and transparent business practices",
                gradient: "from-purple-500 to-purple-600"
              }
            ].map((value, index) => (
              <div key={index} className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-8 border border-white/20 animate-fade-in-up hover:shadow-2xl transition-all duration-500 transform hover:scale-105" style={{animationDelay: `${1200 + index * 100}ms`}}>
                <div className={`w-16 h-16 bg-gradient-to-r ${value.gradient} rounded-2xl flex items-center justify-center mb-6 shadow-lg mx-auto`}>
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={value.icon} />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">{value.title}</h3>
                <p className="text-gray-600 text-center leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
        {/* Technology Section */}
        <div className="mb-20">
          <div className="bg-gradient-to-r from-white/90 to-gray-50/90 backdrop-blur-sm shadow-xl rounded-3xl p-10 border border-white/20 animate-fade-in-up delay-2000">
            <div className="text-center mb-10">
              <h2 className="text-4xl font-bold text-gray-900 mb-6">Built on Modern Technology</h2>
              <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
                Zapra leverages cutting-edge technology to deliver fast, reliable, and secure messaging services
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { name: "Next.js", description: "React Framework", icon: "⚡" },
                { name: "TypeScript", description: "Type Safety", icon: "🔒" },
                { name: "Prisma", description: "Database ORM", icon: "🗄️" },
                { name: "WhatsApp API", description: "Official Integration", icon: "💬" },
                { name: "AWS", description: "Cloud Infrastructure", icon: "☁️" },
                { name: "Redis", description: "Caching & Queues", icon: "⚡" },
                { name: "MongoDB", description: "Document Database", icon: "🍃" },
                { name: "Docker", description: "Containerization", icon: "🐳" }
              ].map((tech, index) => (
                <div key={index} className="text-center group">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-100 to-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-200/50 group-hover:shadow-lg transition-all duration-300 group-hover:scale-110">
                    <span className="text-2xl">{tech.icon}</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-1">{tech.name}</h3>
                  <p className="text-sm text-gray-600">{tech.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="bg-gradient-to-r from-blue-600 to-green-600 rounded-3xl shadow-2xl p-12 text-center text-white animate-fade-in-up delay-2200">
          <h2 className="text-4xl font-bold mb-6">Ready to Transform Your Business Communication?</h2>
          <p className="text-xl mb-8 opacity-90 max-w-3xl mx-auto">
            Join thousands of businesses already using Zapra to reach their customers more effectively through WhatsApp messaging.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/signin"
              className="bg-white text-blue-600 px-8 py-4 rounded-2xl hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-bold text-lg"
            >
              Get Started
            </Link>
            <Link
              href="/contact"
              className="border-2 border-white text-white px-8 py-4 rounded-2xl hover:bg-white hover:text-blue-600 transition-all duration-300 transform hover:scale-105 font-bold text-lg"
            >
              Contact Sales
            </Link>
          </div>
        </div>
      </div>
      <SiteFooter />

    </div>
  )
}