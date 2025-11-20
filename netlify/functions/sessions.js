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

    // GET - List sessions
    if (method === 'GET') {
      const { startDate, endDate, type, limit = '50' } = params

      const where = {
        userId,
        ...(type && { type }),
        ...(startDate && {
          startedAt: {
            gte: new Date(startDate),
            ...(endDate && { lte: new Date(endDate) }),
          },
        }),
      }

      const sessions = await prisma.session.findMany({
        where,
        include: {
          task: {
            select: {
              id: true,
              title: true,
            },
          },
          workspace: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { startedAt: 'desc' },
        take: parseInt(limit),
      })

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(sessions),
      }
    }

    // POST - Create session
    if (method === 'POST') {
      const { type, targetDuration, taskId, workspaceId } = body

      const session = await prisma.session.create({
        data: {
          userId,
          type,
          targetDuration,
          taskId: taskId || null,
          workspaceId: workspaceId || null,
          startedAt: new Date(),
          duration: 0,
          completed: false,
        },
      })

      return {
        statusCode: 201,
        headers,
        body: JSON.stringify(session),
      }
    }

    // PUT - Update session (complete it)
    if (method === 'PUT' && params.id) {
      const { duration, completed } = body

      const session = await prisma.session.updateMany({
        where: {
          id: params.id,
          userId,
        },
        data: {
          duration,
          completed,
          endedAt: completed ? new Date() : null,
        },
      })

      if (session.count === 0) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Session not found' }),
        }
      }

      const updatedSession = await prisma.session.findUnique({
        where: { id: params.id },
      })

      // Update daily stats and task if completed
      if (completed && updatedSession.type === 'work') {
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        // Update or create daily stats
        await prisma.dailyStats.upsert({
          where: {
            userId_date: {
              userId,
              date: today,
            },
          },
          create: {
            userId,
            date: today,
            totalWorkMinutes: Math.floor(duration / 60),
            pomodorosCompleted: 1,
            xpEarned: 10,
          },
          update: {
            totalWorkMinutes: {
              increment: Math.floor(duration / 60),
            },
            pomodorosCompleted: {
              increment: 1,
            },
            xpEarned: {
              increment: 10,
            },
          },
        })

        // Update task pomodoros if linked
        if (updatedSession.taskId) {
          await prisma.task.update({
            where: { id: updatedSession.taskId },
            data: {
              completedPomodoros: {
                increment: 1,
              },
            },
          })
        }

        // Add XP history
        await prisma.xpHistory.create({
          data: {
            userId,
            amount: 10,
            reason: 'Completed Pomodoro',
          },
        })

        // Update streak
        const dailyStreak = await prisma.streak.findUnique({
          where: {
            userId_type: {
              userId,
              type: 'daily',
            },
          },
        })

        const yesterday = new Date(today)
        yesterday.setDate(yesterday.getDate() - 1)

        if (!dailyStreak) {
          await prisma.streak.create({
            data: {
              userId,
              type: 'daily',
              currentStreak: 1,
              longestStreak: 1,
              lastActiveDate: today,
            },
          })
        } else if (
          dailyStreak.lastActiveDate &&
          dailyStreak.lastActiveDate.getTime() === yesterday.getTime()
        ) {
          const newStreak = dailyStreak.currentStreak + 1
          await prisma.streak.update({
            where: {
              userId_type: {
                userId,
                type: 'daily',
              },
            },
            data: {
              currentStreak: newStreak,
              longestStreak: Math.max(newStreak, dailyStreak.longestStreak),
              lastActiveDate: today,
            },
          })
        } else if (
          !dailyStreak.lastActiveDate ||
          dailyStreak.lastActiveDate.getTime() !== today.getTime()
        ) {
          await prisma.streak.update({
            where: {
              userId_type: {
                userId,
                type: 'daily',
              },
            },
            data: {
              currentStreak: 1,
              lastActiveDate: today,
            },
          })
        }
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(updatedSession),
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
