/** @type {import('next').NextConfig} */
const nextConfig = {
  // Basic configuration to avoid build issues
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

  // Disable problematic features
  experimental: {
    // Disable features that might cause critters dependency issues
    optimizeCss: false,
    // webVitalsAttribution removed to avoid Next.js warning
  },

  // Force dynamic rendering for problematic pages
  generateBuildId: async () => {
    return 'build-' + Date.now()
  },

  // Disable static optimization for error pages
  staticPageGenerationTimeout: 1000,
};

module.exports = nextConfig;