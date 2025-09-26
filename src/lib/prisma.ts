import { PrismaClient } from '@prisma/client'

// Prevent multiple instances of Prisma Client in development
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Check if we're using Prisma Accelerate
const isPrismaAccelerate = process.env.DATABASE_URL?.includes('accelerate.prisma-data.net')

// Create Prisma Client with optimized settings for both regular and Accelerate
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    // Logging configuration
    log: process.env.NODE_ENV === 'production'
      ? ['error', 'warn']
      : ['query', 'error', 'warn', 'info'],

    // Use datasourceUrl for both regular and Accelerate (can't use both datasources and datasourceUrl)
    datasourceUrl: isPrismaAccelerate
      ? process.env.DATABASE_URL  // For Prisma Accelerate
      : process.env.NODE_ENV === 'production'
        ? process.env.DATABASE_URL + '?connect_timeout=10&pool_timeout=20&socket_timeout=45'  // Production optimizations
        : process.env.DATABASE_URL,  // Development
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
    console.log(`📍 Using: ${isPrismaAccelerate ? 'Prisma Accelerate' : 'Direct PostgreSQL'}`)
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
    isPrismaAccelerate,
    databaseUrl: process.env.DATABASE_URL?.replace(/api_key=[^&]*/, 'api_key=***'),
    nodeEnv: process.env.NODE_ENV,
  }
}