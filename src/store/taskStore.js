import { create } from 'zustand'

const useTaskStore = create((set, get) => ({
  tasks: [],
  categories: [],
  currentTask: null,
  loading: false,
  error: null,

  // Fetch tasks
  fetchTasks: async (workspaceId = null) => {
    set({ loading: true, error: null })
    try {
      const url = workspaceId
        ? `/api/tasks?workspaceId=${workspaceId}`
        : '/api/tasks'
      const response = await fetch(url)
      const tasks = await response.json()
      set({ tasks, loading: false })
    } catch (error) {
      set({ error: error.message, loading: false })
    }
  },

  // Create task
  createTask: async (taskData) => {
    set({ loading: true, error: null })
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData),
      })
      const newTask = await response.json()
      set((state) => ({
        tasks: [...state.tasks, newTask],
        loading: false,
      }))
      return newTask
    } catch (error) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  // Update task
  updateTask: async (taskId, taskData) => {
    set({ loading: true, error: null })
    try {
      const response = await fetch(`/api/tasks?id=${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData),
      })
      const updatedTask = await response.json()
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === taskId ? updatedTask : t)),
        loading: false,
      }))
      return updatedTask
    } catch (error) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  // Delete task
  deleteTask: async (taskId) => {
    set({ loading: true, error: null })
    try {
      await fetch(`/api/tasks?id=${taskId}`, {
        method: 'DELETE',
      })
      set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== taskId),
        loading: false,
      }))
    } catch (error) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  // Move task (drag and drop)
  moveTask: async (taskId, newStatus, newOrder) => {
    const task = get().tasks.find((t) => t.id === taskId)
    if (!task) return

    // Optimistically update UI
    set((state) => ({
      tasks: state.tasks.map((t) => {
        if (t.id === taskId) {
          return { ...t, status: newStatus, order: newOrder }
        }
        return t
      }),
    }))

    // Update backend
    try {
      await get().updateTask(taskId, { status: newStatus, order: newOrder })
    } catch (error) {
      // Revert on error
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === taskId ? task : t)),
      }))
    }
  },

  // Set current task for timer
  setCurrentTask: (taskId) => {
    const task = get().tasks.find((t) => t.id === taskId)
    set({ currentTask: task })
  },

  // Complete task
  completeTask: async (taskId) => {
    await get().updateTask(taskId, {
      status: 'done',
      completedAt: new Date().toISOString(),
    })
  },
}))

export default useTaskStore
