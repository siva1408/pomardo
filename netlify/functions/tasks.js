import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export const handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  }

  // Handle preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' }
  }

  try {
    // Get user from Netlify Identity context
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
    const path = event.path
    const body = event.body ? JSON.parse(event.body) : {}
    const params = event.queryStringParameters || {}

    // GET - List all tasks for user
    if (method === 'GET' && !params.id) {
      const { workspaceId, status } = params
      const where = {
        userId,
        ...(workspaceId && { workspaceId }),
        ...(status && { status }),
      }

      const tasks = await prisma.task.findMany({
        where,
        include: {
          subtasks: { orderBy: { order: 'asc' } },
          category: true,
          notes: true,
        },
        orderBy: { order: 'asc' },
      })

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(tasks),
      }
    }

    // GET - Get single task
    if (method === 'GET' && params.id) {
      const task = await prisma.task.findFirst({
        where: {
          id: params.id,
          userId,
        },
        include: {
          subtasks: { orderBy: { order: 'asc' } },
          category: true,
          notes: { orderBy: { createdAt: 'desc' } },
          sessions: { orderBy: { createdAt: 'desc' }, take: 10 },
        },
      })

      if (!task) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Task not found' }),
        }
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(task),
      }
    }

    // POST - Create new task
    if (method === 'POST') {
      const task = await prisma.task.create({
        data: {
          ...body,
          userId,
        },
        include: {
          subtasks: true,
          category: true,
        },
      })

      return {
        statusCode: 201,
        headers,
        body: JSON.stringify(task),
      }
    }

    // PUT - Update task
    if (method === 'PUT' && params.id) {
      const task = await prisma.task.updateMany({
        where: {
          id: params.id,
          userId,
        },
        data: body,
      })

      if (task.count === 0) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Task not found' }),
        }
      }

      const updatedTask = await prisma.task.findUnique({
        where: { id: params.id },
        include: {
          subtasks: true,
          category: true,
        },
      })

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(updatedTask),
      }
    }

    // DELETE - Delete task
    if (method === 'DELETE' && params.id) {
      const result = await prisma.task.deleteMany({
        where: {
          id: params.id,
          userId,
        },
      })

      if (result.count === 0) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Task not found' }),
        }
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true }),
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
