// Simple test to verify the new features work
// This file is for testing purposes only

const testUnsubscribeFeature = async () => {
  console.log('Testing unsubscribe feature...')
  
  // Test the unsubscribe endpoint
  try {
    const response = await fetch('/api/whatsapp/unsubscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        phone: '1234567890',
        campaignId: 'test-campaign-id',
        submissionId: 'test-submission-id'
      })
    })
    
    const result = await response.json()
    console.log('Unsubscribe test result:', result)
  } catch (error) {
    console.error('Unsubscribe test failed:', error)
  }
}

// This would be called from the browser console
// testUnsubscribeFeature()

export { testUnsubscribeFeature }