import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export const handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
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
    const body = event.body ? JSON.parse(event.body) : {}
    const params = event.queryStringParameters || {}

    // GET - List all workspaces
    if (method === 'GET' && !params.id) {
      const workspaces = await prisma.workspace.findMany({
        where: { userId },
        include: {
          settings: true,
          _count: {
            select: {
              tasks: true,
            },
          },
        },
        orderBy: { order: 'asc' },
      })

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(workspaces),
      }
    }

    // GET - Get single workspace
    if (method === 'GET' && params.id) {
      const workspace = await prisma.workspace.findFirst({
        where: {
          id: params.id,
          userId,
        },
        include: {
          settings: true,
          tasks: {
            include: {
              subtasks: true,
              category: true,
            },
            orderBy: { order: 'asc' },
          },
        },
      })

      if (!workspace) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Workspace not found' }),
        }
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(workspace),
      }
    }

    // POST - Create workspace
    if (method === 'POST') {
      const { name, description, color, icon, settings: workspaceSettings } = body

      const workspace = await prisma.workspace.create({
        data: {
          userId,
          name,
          description,
          color,
          icon,
          isDefault: false,
          settings: workspaceSettings
            ? {
                create: workspaceSettings,
              }
            : undefined,
        },
        include: {
          settings: true,
        },
      })

      return {
        statusCode: 201,
        headers,
        body: JSON.stringify(workspace),
      }
    }

    // PUT - Update workspace
    if (method === 'PUT' && params.id) {
      const { settings: workspaceSettings, ...workspaceData } = body

      const workspace = await prisma.workspace.updateMany({
        where: {
          id: params.id,
          userId,
        },
        data: workspaceData,
      })

      if (workspace.count === 0) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Workspace not found' }),
        }
      }

      // Update settings if provided
      if (workspaceSettings) {
        await prisma.workspaceSettings.upsert({
          where: { workspaceId: params.id },
          create: {
            workspaceId: params.id,
            ...workspaceSettings,
          },
          update: workspaceSettings,
        })
      }

      const updatedWorkspace = await prisma.workspace.findUnique({
        where: { id: params.id },
        include: { settings: true },
      })

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(updatedWorkspace),
      }
    }

    // DELETE - Delete workspace
    if (method === 'DELETE' && params.id) {
      const result = await prisma.workspace.deleteMany({
        where: {
          id: params.id,
          userId,
        },
      })

      if (result.count === 0) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Workspace not found' }),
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
