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

  // Workaround for Windows file-locking antivirus/OS issues with
  // webpack's filesystem pack cache. In development use an
  // in-memory cache to avoid errors like:
  // Error: ENOENT: no such file or directory, rename '.next/cache/webpack/.../0.pack.gz_' -> '.next/cache/webpack/.../0.pack.gz'
  webpack: (config, { dev }) => {
    try {
      if (dev && config.cache) {
        // Disable webpack persistent cache in development on Windows to avoid
        // ENOENT rename errors coming from the pack file strategy. Using
        // `false` satisfies webpack's schema (unlike setting `memory`) and
        // prevents filesystem temp-file renames.
        config.cache = false
      }
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('Could not modify webpack cache settings:', e)
    }

    return config
  },

  // Disable static optimization for error pages
  staticPageGenerationTimeout: 1000,
};

module.exports = nextConfig;