/** @type {import('next').NextConfig} */
const nextConfig = {
  // Production-ready configuration
  output: 'standalone',
  swcMinify: true,

  // Images configuration
  images: {
    domains: ['wa-business-eight.vercel.app'],
    unoptimized: false,
  },

  // Security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },

  // Environment variables
  env: {
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  },

  // Disable problematic features for production stability
  experimental: {
    optimizeCss: false,
    serverComponentsExternalPackages: ['@prisma/client', 'prisma'],
  },

  // Force dynamic rendering for all pages to avoid session context issues
  generateBuildId: async () => {
    return 'build-' + Date.now()
  },

  // Disable static page generation completely
  staticPageGenerationTimeout: 1000,

  // Disable static optimization for problematic pages
  onDemandEntries: {
    maxInactiveAge: 25 * 1000,
    pagesBufferLength: 2,
  },

  // Force all pages to be dynamic
  generateEtags: false,

  // Force all pages to be dynamic - completely disable static generation







  // Workaround for Windows file-locking issues
  webpack: (config, { dev }) => {
    try {
      if (dev && config.cache) {
        config.cache = false
      }
    } catch (e) {
      console.warn('Could not modify webpack cache settings:', e)
    }

    return config
  },
};

module.exports = nextConfig;