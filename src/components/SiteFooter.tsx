import React from "react"
import Link from "next/link"

export default function SiteFooter() {
  return (
    <footer className="bg-gradient-to-br from-gray-900 to-gray-800 text-white py-16 relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-900/10 to-green-900/10"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center mb-6">
              <img src="/logo.png" alt="Zapra Logo" className="h-10 w-auto object-contain" />
              <div className="ml-4 px-3 py-1 bg-gray-800 rounded-full border border-gray-700 flex items-center gap-2">
                <span className="text-xs font-medium text-gray-300">by</span>
                <img src="https://www.designdelivergrow.store/ilogo.png" alt="Design Deliver Grow Logo" className="w-5 h-5 object-contain" />
              </div>
            </div>
            <p className="text-gray-300 mb-8 text-lg leading-relaxed">
              The most reliable WhatsApp bulk messaging platform for businesses of all sizes.
              Proudly developed and maintained by DesignDeliverGrow.
            </p>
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
              <li>
                <Link href="/about" className="text-gray-300 hover:text-white transition-colors duration-300 hover:underline">
                  About
                </Link>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors duration-300 hover:underline">Blog</a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors duration-300 hover:underline">Careers</a>
              </li>
              <li>
                <Link href="/contact" className="text-gray-300 hover:text-white transition-colors duration-300 hover:underline">Contact:6309063641</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-16 pt-10 text-center">
          <div className="flex flex-col md:flex-row items-center justify-center gap-2">
            <p className="text-gray-400 text-lg">© 2025 Zapra. All rights reserved. | Developed & Maintained by</p>
            <a href="https://www.designdelivergrow.store" target="_blank" rel="noopener noreferrer" className="font-semibold text-purple-400 hover:text-purple-300 transition-colors">
              DesignDeliverGrow
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}