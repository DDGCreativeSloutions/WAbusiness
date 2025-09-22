const { PrismaClient } = require('@prisma/client');

async function testAdminAccess() {
  try {
    console.log('Testing admin access...');

    // Check if admin user exists
    const prisma = new PrismaClient();
    const adminUser = await prisma.user.findUnique({
      where: { email: 'admin@example.com' }
    });

    console.log('Admin user found:', adminUser);

    if (!adminUser) {
      console.log('Admin user not found. Creating...');
      const hashedPassword = require('bcryptjs').hashSync('admin@123', 12);
      const newAdmin = await prisma.user.create({
        data: {
          email: 'admin@example.com',
          password: hashedPassword,
          name: 'Admin',
          role: 'ADMIN'
        }
      });
      console.log('Admin user created:', newAdmin);
    }

    // Test API endpoints
    const baseUrl = 'http://localhost:3000';

    // Test campaigns endpoint
    try {
      const campaignsRes = await fetch(`${baseUrl}/api/campaigns`, {
        headers: {
          'Content-Type': 'application/json',
        }
      });
      console.log('Campaigns endpoint status:', campaignsRes.status);
      if (campaignsRes.ok) {
        const data = await campaignsRes.json();
        console.log('Campaigns data:', data);
      } else {
        const error = await campaignsRes.text();
        console.log('Campaigns error:', error);
      }
    } catch (error) {
      console.log('Campaigns fetch error:', error.message);
    }

    // Test submissions endpoint
    try {
      const submissionsRes = await fetch(`${baseUrl}/api/submissions`, {
        headers: {
          'Content-Type': 'application/json',
        }
      });
      console.log('Submissions endpoint status:', submissionsRes.status);
      if (submissionsRes.ok) {
        const data = await submissionsRes.json();
        console.log('Submissions data:', data);
      } else {
        const error = await submissionsRes.text();
        console.log('Submissions error:', error);
      }
    } catch (error) {
      console.log('Submissions fetch error:', error.message);
    }

    // Test users endpoint
    try {
      const usersRes = await fetch(`${baseUrl}/api/admin/users`, {
        headers: {
          'Content-Type': 'application/json',
        }
      });
      console.log('Users endpoint status:', usersRes.status);
      if (usersRes.ok) {
        const data = await usersRes.json();
        console.log('Users data:', data);
      } else {
        const error = await usersRes.text();
        console.log('Users error:', error);
      }
    } catch (error) {
      console.log('Users fetch error:', error.message);
    }

    await prisma.$disconnect();
  } catch (error) {
    console.error('Test error:', error);
  }
}

testAdminAccess();