const { PrismaClient } = require('@prisma/client')
const path = require('path')

const prisma = new PrismaClient()

async function updateFilePaths() {
  try {
    console.log('Starting file path updates...')

    // Update first campaign media file (with leading slash)
    const result1 = await prisma.submission.updateMany({
      where: {
        mediaFile: '/uploads/campaigns/cmfu998vb0001u13cu7vl5n1k_media_Open 20 (3).png'
      },
      data: {
        mediaFile: '/uploads/campaigns/cmfu998vb0001u13cu7vl5n1k/images/cmfu998vb0001u13cu7vl5n1k_media_Open 20 (3).png'
      }
    })
    console.log(`Updated ${result1.count} records for campaign cmfu998vb0001u13cu7vl5n1k`)

    // Update second campaign media file (with leading slash)
    const result2 = await prisma.submission.updateMany({
      where: {
        mediaFile: '/uploads/campaigns/cmfu8uoth0002u1goxoku91s7_media_Open 20 (3).png'
      },
      data: {
        mediaFile: '/uploads/campaigns/cmfu8uoth0002u1goxoku91s7/images/cmfu8uoth0002u1goxoku91s7_media_Open 20 (3).png'
      }
    })
    console.log(`Updated ${result2.count} records for campaign cmfu8uoth0002u1goxoku91s7`)

    console.log('File path updates completed successfully!')
  } catch (error) {
    console.error('Error updating file paths:', error)
  } finally {
    await prisma.$disconnect()
  }
}

updateFilePaths()