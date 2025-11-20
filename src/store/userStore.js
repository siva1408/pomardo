import { create } from 'zustand'

const useUserStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  loading: true,
  error: null,

  // XP and leveling
  totalXP: 0,
  level: 1,

  // Stats
  stats: {
    totalPomodoros: 0,
    totalMinutes: 0,
    tasksCompleted: 0,
    currentStreak: 0,
    longestStreak: 0,
  },

  // Achievements
  achievements: [],
  unlockedAchievements: [],

  // Initialize user (from Netlify Identity)
  initUser: (netlifyUser) => {
    if (netlifyUser) {
      set({
        user: {
          id: netlifyUser.id,
          email: netlifyUser.email,
          name: netlifyUser.user_metadata?.full_name,
          avatarUrl: netlifyUser.user_metadata?.avatar_url,
        },
        isAuthenticated: true,
        loading: false,
      })
      get().fetchUserStats()
    } else {
      set({ loading: false })
    }
  },

  // Fetch user stats
  fetchUserStats: async () => {
    try {
      const response = await fetch('/api/analytics?period=all')
      const data = await response.json()

      const totalXP = data.summary?.totalXP || 0
      const level = Math.floor(totalXP / 100) + 1

      set({
        stats: {
          totalPomodoros: data.summary?.totalPomodoros || 0,
          totalMinutes: data.summary?.totalWorkMinutes || 0,
          tasksCompleted: data.summary?.totalTasks || 0,
          currentStreak: data.streaks?.find(s => s.type === 'daily')?.currentStreak || 0,
          longestStreak: data.streaks?.find(s => s.type === 'daily')?.longestStreak || 0,
        },
        totalXP,
        level,
      })
    } catch (error) {
      console.error('Failed to fetch user stats:', error)
    }
  },

  // Add XP
  addXP: (amount, reason) => {
    set((state) => {
      const newTotalXP = state.totalXP + amount
      const newLevel = Math.floor(newTotalXP / 100) + 1
      return {
        totalXP: newTotalXP,
        level: newLevel,
      }
    })
  },

  // Logout
  logout: () => {
    set({
      user: null,
      isAuthenticated: false,
      totalXP: 0,
      level: 1,
      stats: {
        totalPomodoros: 0,
        totalMinutes: 0,
        tasksCompleted: 0,
        currentStreak: 0,
        longestStreak: 0,
      },
    })
  },
}))

export default useUserStore
