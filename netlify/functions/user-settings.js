import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export const handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
  }

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' }
  }

  try {
    const { user } = context.clientContext || {}
    if (!user) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ error: 'Unauthorized' }),
      }
    }

    const userId = user.sub
    const method = event.httpMethod

    // GET - Get user settings
    if (method === 'GET') {
      let settings = await prisma.userSettings.findUnique({
        where: { userId },
      })

      // Create default settings if none exist
      if (!settings) {
        settings = await prisma.userSettings.create({
          data: { userId },
        })
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(settings),
      }
    }

    // PUT - Update user settings
    if (method === 'PUT') {
      const body = JSON.parse(event.body)

      const settings = await prisma.userSettings.upsert({
        where: { userId },
        create: {
          userId,
          ...body,
        },
        update: body,
      })

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(settings),
      }
    }

    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: 'Invalid request' }),
    }
  } catch (error) {
    console.error('Error:', error)
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message }),
    }
  } finally {
    await prisma.$disconnect()
  }
}
