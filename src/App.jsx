import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useEffect } from 'react'
import Sidebar from './components/Layout/Sidebar'
import Timer from './components/Timer/Timer'
import TaskBoard from './components/Tasks/TaskBoard'
import AnalyticsDashboard from './components/Analytics/AnalyticsDashboard'
import useSettingsStore from './store/settingsStore'
import useUserStore from './store/userStore'

function App() {
  const { theme, fetchSettings } = useSettingsStore()
  const { initUser } = useUserStore()

  useEffect(() => {
    // Initialize theme
    document.documentElement.classList.add(theme)

    // Initialize user (Netlify Identity will be added later)
    // For now, we'll use a mock user
    initUser({
      id: 'demo-user',
      email: 'demo@pomardo.app',
      user_metadata: {
        full_name: 'Demo User',
      },
    })

    // Fetch settings
    fetchSettings().catch(() => {
      // Settings will use defaults if fetch fails
      console.log('Using default settings')
    })
  }, [])

  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark', 'amoled', 'gradient')
    document.documentElement.classList.add(theme)
  }, [theme])

  return (
    <Router>
      <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
        <Sidebar />

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-6">
            <Routes>
              <Route path="/" element={<Timer />} />
              <Route path="/tasks" element={<TaskBoard />} />
              <Route path="/analytics" element={<AnalyticsDashboard />} />
              <Route
                path="/achievements"
                element={
                  <div className="py-12 text-center">
                    <h1 className="text-3xl font-bold mb-4">Achievements</h1>
                    <p className="text-gray-600 dark:text-gray-400">
                      Coming soon...
                    </p>
                  </div>
                }
              />
              <Route
                path="/journal"
                element={
                  <div className="py-12 text-center">
                    <h1 className="text-3xl font-bold mb-4">Journal</h1>
                    <p className="text-gray-600 dark:text-gray-400">
                      Coming soon...
                    </p>
                  </div>
                }
              />
              <Route
                path="/workspaces"
                element={
                  <div className="py-12 text-center">
                    <h1 className="text-3xl font-bold mb-4">Workspaces</h1>
                    <p className="text-gray-600 dark:text-gray-400">
                      Coming soon...
                    </p>
                  </div>
                }
              />
              <Route
                path="/settings"
                element={
                  <div className="py-12 text-center">
                    <h1 className="text-3xl font-bold mb-4">Settings</h1>
                    <p className="text-gray-600 dark:text-gray-400">
                      Coming soon...
                    </p>
                  </div>
                }
              />
            </Routes>
          </div>
        </main>
      </div>

      <Toaster position="top-right" />
    </Router>
  )
}

export default App
