import { PrismaClient } from '@prisma/client'

// Prevent multiple instances of Prisma Client in development
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Check if we're using Accelerate (production) or regular Prisma (development)
const isAccelerate = process.env.DATABASE_URL?.includes('prisma-data.net')
const isSQLite = process.env.DATABASE_URL?.startsWith('file:')

// Create Prisma Client with optimized settings for serverless
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    // Logging configuration - minimal in production for better performance
    log: process.env.NODE_ENV === 'production'
      ? ['error']
      : ['query', 'error', 'warn', 'info'],
    // Optimize for serverless environments
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
    // Connection pool settings for serverless
    ...(process.env.NODE_ENV === 'production' && {
      errorFormat: 'minimal',
    }),
  })

// In development, store Prisma Client on global object to prevent
// multiple instances during hot reloading
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

// Export a function to disconnect Prisma Client gracefully
export const disconnectPrisma = async () => {
  try {
    if (prisma) {
      await prisma.$disconnect()
      console.log('✅ Prisma Client disconnected successfully')
    }
  } catch (error) {
    console.error('❌ Error disconnecting Prisma Client:', error)
  }
}

// Export a function to test database connection
export const testDatabaseConnection = async () => {
  try {
    // Test the connection
    await prisma.$connect()

    // Run a simple query to verify everything works
    await prisma.$queryRaw`SELECT 1 as test`

    console.log('✅ Database connection successful')
    console.log(`📍 Using: ${isSQLite ? 'SQLite' : 'PostgreSQL'}`)
    return true
  } catch (error) {
    console.error('❌ Database connection failed:', error)
    console.error('🔍 Troubleshooting tips:')
    console.error('   - Check if DATABASE_URL is correct')
    console.error('   - Verify API key is valid (for Accelerate)')
    console.error('   - Ensure database is accessible')
    return false
  }
}

// Export connection info for debugging
export const getConnectionInfo = () => {
  return {
    isSQLite,
    databaseUrl: process.env.DATABASE_URL?.replace(/api_key=[^&]*/, 'api_key=***'),
    nodeEnv: process.env.NODE_ENV,
  }
}