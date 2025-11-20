import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export const handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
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
    const params = event.queryStringParameters || {}
    const { period = 'week', startDate, endDate } = params

    // Calculate date range based on period
    const now = new Date()
    let start, end

    if (startDate && endDate) {
      start = new Date(startDate)
      end = new Date(endDate)
    } else if (period === 'day') {
      start = new Date(now)
      start.setHours(0, 0, 0, 0)
      end = new Date(now)
      end.setHours(23, 59, 59, 999)
    } else if (period === 'week') {
      start = new Date(now)
      start.setDate(now.getDate() - 7)
      start.setHours(0, 0, 0, 0)
      end = now
    } else if (period === 'month') {
      start = new Date(now)
      start.setDate(now.getDate() - 30)
      start.setHours(0, 0, 0, 0)
      end = now
    }

    // Get daily stats
    const dailyStats = await prisma.dailyStats.findMany({
      where: {
        userId,
        date: {
          gte: start,
          lte: end,
        },
      },
      orderBy: {
        date: 'asc',
      },
    })

    // Get sessions for detailed breakdown
    const sessions = await prisma.session.findMany({
      where: {
        userId,
        completed: true,
        startedAt: {
          gte: start,
          lte: end,
        },
      },
      include: {
        task: {
          select: {
            id: true,
            title: true,
            category: true,
          },
        },
      },
    })

    // Calculate aggregated stats
    const totalWorkMinutes = dailyStats.reduce((sum, day) => sum + day.totalWorkMinutes, 0)
    const totalBreakMinutes = dailyStats.reduce((sum, day) => sum + day.totalBreakMinutes, 0)
    const totalPomodoros = dailyStats.reduce((sum, day) => sum + day.pomodorosCompleted, 0)
    const totalTasks = dailyStats.reduce((sum, day) => sum + day.tasksCompleted, 0)
    const totalXP = dailyStats.reduce((sum, day) => sum + day.xpEarned, 0)

    // Peak productivity hours
    const hourMap = new Array(24).fill(0)
    sessions.forEach((session) => {
      if (session.type === 'work') {
        const hour = new Date(session.startedAt).getHours()
        hourMap[hour] += session.duration
      }
    })
    const peakHour = hourMap.indexOf(Math.max(...hourMap))

    // Get streaks
    const streaks = await prisma.streak.findMany({
      where: { userId },
    })

    // Category breakdown
    const categoryMap = {}
    sessions.forEach((session) => {
      if (session.type === 'work' && session.task?.category) {
        const categoryName = session.task.category.name
        if (!categoryMap[categoryName]) {
          categoryMap[categoryName] = {
            name: categoryName,
            color: session.task.category.color,
            minutes: 0,
            sessions: 0,
          }
        }
        categoryMap[categoryName].minutes += Math.floor(session.duration / 60)
        categoryMap[categoryName].sessions += 1
      }
    })

    const analytics = {
      summary: {
        totalWorkMinutes,
        totalBreakMinutes,
        totalPomodoros,
        totalTasks,
        totalXP,
        peakHour,
        averageDailyPomodoros: totalPomodoros / Math.max(dailyStats.length, 1),
      },
      dailyStats,
      streaks,
      categoryBreakdown: Object.values(categoryMap),
      sessions: sessions.map((s) => ({
        id: s.id,
        type: s.type,
        duration: s.duration,
        startedAt: s.startedAt,
        task: s.task,
      })),
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(analytics),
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
