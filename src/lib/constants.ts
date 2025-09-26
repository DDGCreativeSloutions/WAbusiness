// Site configuration constants
export const SITE_CONFIG = {
  name: "WhatsApp Bulk Pro",
  tagline: "Bulk WhatsApp Messaging Platform",
  description: "Send personalized WhatsApp messages to thousands of contacts instantly. Upload your list, compose your message, and reach your audience with ease.",
  logo: "W"
} as const

// Navigation links
export const NAVIGATION_LINKS = [
  { id: "signin", href: "/auth/signin", text: "Sign In" },
//   { id: "signup", href: "/auth/signup", text: "Get Started" }
] as const

// Excel format requirements
export const EXCEL_REQUIREMENTS = [
  "First column: Name (text)",
  "Second column: Phone (numbers only, minimum 10 digits)",
  "Maximum 1000 contacts per file",
  "Only .xlsx or .xls files accepted"
] as const

// Feature data - SVG icons will be handled as strings to avoid JSX parsing issues
export const FEATURES = [
  {
    id: "upload",
    title: "Easy Upload",
    description: "Upload Excel files with names and phone numbers. Support for multiple formats.",
    gradient: "from-blue-500 to-blue-600",
    iconPath: "M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"
  },
  {
    id: "messages",
    title: "Rich Messages",
    description: "Add URLs, call buttons, and unsubscribe links to your messages.",
    gradient: "from-green-500 to-green-600",
    iconPath: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
  },
  {
    id: "approval",
    title: "Admin Approval",
    description: "All campaigns go through admin review for quality control.",
    gradient: "from-purple-500 to-purple-600",
    iconPath: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
  },
  {
    id: "delivery",
    title: "Instant Delivery",
    description: "Messages are delivered instantly to all contacts in your list.",
    gradient: "from-orange-500 to-orange-600",
    iconPath: "M13 10V3L4 14h7v7l9-11h-7z"
  },
  {
    id: "analytics",
    title: "Analytics",
    description: "Track delivery status and campaign performance.",
    gradient: "from-red-500 to-red-600",
    iconPath: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
  },
  {
    id: "security",
    title: "Secure",
    description: "Enterprise-grade security with role-based access control.",
    gradient: "from-indigo-500 to-indigo-600",
    iconPath: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
  }
] as const

// Pricing plans
export const PRICING_PLANS = [
  {
    id: "starter",
    name: "Starter",
    description: "Perfect for small businesses",
    price: "₹2500",
    period: "/month",
    features: [
      "4800 messages per day (4800 messages)/month",
      "Excel file upload",
      "Basic analytics",
      "Email support"
    ],
    buttonText: "Get Started",
    popular: false
  },
  {
    id: "professional",
    name: "Professional",
    description: "For growing businesses",
    price: "₹5000",
    period: "/month",
    features: [
      "10,000 messages/month",
      "Advanced analytics",
      "Priority support",
      "Custom branding"
    ],
    buttonText: "Get Started",
    popular: true
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For large organizations",
    price: "₹15000",
    period: "/month",
    features: [
      "Unlimited messages",
      "White-label solution",
      "Dedicated support",
      "API access"
    ],
    buttonText: "Contact Sales",
    popular: false
  }
] as const

// Social media links - using path strings instead of JSX
export const SOCIAL_LINKS = [
  {
    id: "twitter",
    href: "#",
    label: "Follow us on Twitter",
    iconPath: "M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"
  },
  {
    id: "facebook",
    href: "#",
    label: "Follow us on Facebook",
    iconPath: "M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"
  },
  {
    id: "instagram",
    href: "#",
    label: "Follow us on Instagram",
    iconPath: "M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.097.118.112.221.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.748-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24.009c6.624 0 11.99-5.367 11.99-11.987C24.007 5.367 18.641.001.012.001z"
  }
] as const

// Footer links
export const FOOTER_LINKS = {
  product: [
    { id: "features", href: "#", text: "Features" },
    { id: "pricing", href: "#", text: "Pricing" },
    { id: "api", href: "#", text: "API" },
    { id: "docs", href: "#", text: "Documentation" }
  ],
  company: [
    { id: "about", href: "#", text: "About" },
    { id: "blog", href: "#", text: "Blog" },
    { id: "careers", href: "#", text: "Careers" },
    { id: "contact", href: "#", text: "Contact" }
  ]
} as const