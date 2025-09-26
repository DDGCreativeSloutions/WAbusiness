// Load environment variables from .env so Prisma can read DATABASE_URL
require('dotenv').config()
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

// Basic validation to avoid confusing Prisma errors when DATABASE_URL is missing
const dbUrl = process.env.DATABASE_URL
if (!dbUrl) {
  console.error('\nError: DATABASE_URL is not set in your environment.\nPlease add a valid DATABASE_URL to your .env file.\n')
  process.exit(1)
}
if (dbUrl.includes('your-postgresql-connection-string-here')) {
  console.error('\nError: DATABASE_URL in .env appears to be the placeholder value.\nReplace it with your actual PostgreSQL connection string.\n')
  process.exit(1)
}

const prisma = new PrismaClient()

async function fixUsers() {
  try {
    // Delete existing users if they exist
    const existingAdmin = await prisma.user.findUnique({
      where: { email: 'admin@example.com' }
    })

    if (existingAdmin) {
      await prisma.user.delete({
        where: { id: existingAdmin.id }
      })
      console.log('Deleted existing admin user')
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: 'user@example.com' }
    })

    if (existingUser) {
      await prisma.user.delete({
        where: { id: existingUser.id }
      })
      console.log('Deleted existing user')
    }

    console.log('Creating admin user...')

    // Hash password properly
    const hashedPassword = await bcrypt.hash('admin@123', 12)

    // Create admin user
    const newAdmin = await prisma.user.create({
      data: {
        email: 'admin@example.com',
        password: hashedPassword,
        name: 'Admin User',
        role: 'ADMIN'
      }
    })
    console.log('Admin user created:', newAdmin)

    console.log('Creating regular user...')

    // Create regular user
    const hashedUserPassword = await bcrypt.hash('user@123', 12)
    const newUser = await prisma.user.create({
      data: {
        email: 'user@example.com',
        password: hashedUserPassword,
        name: 'Regular User',
        role: 'USER'
      }
    })
    console.log('Regular user created:', newUser)

    // Verify passwords
    const isAdminPasswordValid = await bcrypt.compare('admin@123', newAdmin.password)
    const isUserPasswordValid = await bcrypt.compare('user@123', newUser.password)
    console.log('Admin password verification test:', isAdminPasswordValid)
    console.log('User password verification test:', isUserPasswordValid)

    // List all users
    const allUsers = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true
      }
    })
    console.log('All users:', allUsers)

  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

fixUsers()