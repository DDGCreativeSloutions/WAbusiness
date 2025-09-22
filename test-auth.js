const bcrypt = require('bcryptjs');

async function testAuth() {
  try {
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();

    // Test admin user credentials
    const adminUser = await prisma.user.findUnique({
      where: { email: 'admin@example.com' }
    });

    console.log('Admin user found:', adminUser);

    if (adminUser) {
      // Test password verification
      const isPasswordValid = await bcrypt.compare('admin@123', adminUser.password);
      console.log('Password valid:', isPasswordValid);

      // Test different password
      const isWrongPasswordValid = await bcrypt.compare('wrongpassword', adminUser.password);
      console.log('Wrong password valid:', isWrongPasswordValid);
    }

    await prisma.$disconnect();
  } catch (error) {
    console.error('Test error:', error);
  }
}

testAuth();