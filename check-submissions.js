const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function checkSubmissions() {
  try {
    console.log('Checking submissions in database...')

    const submissions = await prisma.submission.findMany({
      where: {
        mediaFile: {
          not: null
        }
      },
      select: {
        id: true,
        mediaFile: true,
        campaignId: true
      }
    })

    console.log(`Found ${submissions.length} submissions with media files:`)
    submissions.forEach(sub => {
      console.log(`- ID: ${sub.id}, Campaign: ${sub.campaignId}, MediaFile: ${sub.mediaFile}`)
    })

    // Also check all submissions
    const allSubmissions = await prisma.submission.findMany({
      select: {
        id: true,
        mediaFile: true,
        campaignId: true
      }
    })

    console.log(`\nTotal submissions: ${allSubmissions.length}`)
    allSubmissions.forEach(sub => {
      if (sub.mediaFile) {
        console.log(`- ID: ${sub.id}, Campaign: ${sub.campaignId}, MediaFile: ${sub.mediaFile}`)
      }
    })

  } catch (error) {
    console.error('Error checking submissions:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkSubmissions()