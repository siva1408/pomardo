import { create } from 'zustand'

const useWorkspaceStore = create((set, get) => ({
  workspaces: [],
  currentWorkspace: null,
  loading: false,
  error: null,

  // Fetch all workspaces
  fetchWorkspaces: async () => {
    set({ loading: true, error: null })
    try {
      const response = await fetch('/api/workspaces')
      const workspaces = await response.json()
      set({
        workspaces,
        currentWorkspace: workspaces.find((w) => w.isDefault) || workspaces[0] || null,
        loading: false,
      })
    } catch (error) {
      set({ error: error.message, loading: false })
    }
  },

  // Create workspace
  createWorkspace: async (workspaceData) => {
    set({ loading: true, error: null })
    try {
      const response = await fetch('/api/workspaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(workspaceData),
      })
      const newWorkspace = await response.json()
      set((state) => ({
        workspaces: [...state.workspaces, newWorkspace],
        loading: false,
      }))
      return newWorkspace
    } catch (error) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  // Update workspace
  updateWorkspace: async (workspaceId, workspaceData) => {
    set({ loading: true, error: null })
    try {
      const response = await fetch(`/api/workspaces?id=${workspaceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(workspaceData),
      })
      const updatedWorkspace = await response.json()
      set((state) => ({
        workspaces: state.workspaces.map((w) =>
          w.id === workspaceId ? updatedWorkspace : w
        ),
        currentWorkspace:
          state.currentWorkspace?.id === workspaceId
            ? updatedWorkspace
            : state.currentWorkspace,
        loading: false,
      }))
      return updatedWorkspace
    } catch (error) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  // Delete workspace
  deleteWorkspace: async (workspaceId) => {
    set({ loading: true, error: null })
    try {
      await fetch(`/api/workspaces?id=${workspaceId}`, {
        method: 'DELETE',
      })
      set((state) => ({
        workspaces: state.workspaces.filter((w) => w.id !== workspaceId),
        currentWorkspace:
          state.currentWorkspace?.id === workspaceId
            ? state.workspaces.find((w) => w.id !== workspaceId) || null
            : state.currentWorkspace,
        loading: false,
      }))
    } catch (error) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  // Set current workspace
  setCurrentWorkspace: (workspace) => {
    set({ currentWorkspace: workspace })
  },
}))

export default useWorkspaceStore
