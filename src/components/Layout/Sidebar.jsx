import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Timer,
  ListTodo,
  BarChart3,
  Settings,
  BookOpen,
  Layers,
  Sparkles,
  Moon,
  Sun,
} from 'lucide-react'
import useSettingsStore from '../../store/settingsStore'
import useUserStore from '../../store/userStore'

const Sidebar = () => {
  const { theme, setTheme } = useSettingsStore()
  const { user, level, totalXP } = useUserStore()

  const navItems = [
    { icon: Timer, label: 'Timer', path: '/' },
    { icon: ListTodo, label: 'Tasks', path: '/tasks' },
    { icon: BarChart3, label: 'Analytics', path: '/analytics' },
    { icon: Sparkles, label: 'Achievements', path: '/achievements' },
    { icon: BookOpen, label: 'Journal', path: '/journal' },
    { icon: Layers, label: 'Workspaces', path: '/workspaces' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ]

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
  }

  const xpForNextLevel = level * 100
  const xpProgress = (totalXP % 100) / 100

  return (
    <div className="w-64 h-screen bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-bold text-primary-500">🍅 Pomardo</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Focus & Productivity</p>
      </div>

      {/* User info */}
      {user && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold">
              {user.name?.charAt(0) || user.email?.charAt(0) || 'U'}
            </div>
            <div>
              <p className="font-medium text-gray-900 dark:text-white truncate">
                {user.name || user.email}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Level {level}
              </p>
            </div>
          </div>
          {/* XP progress bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-gray-500">
              <span>XP</span>
              <span>{totalXP % 100}/{xpForNextLevel}</span>
            </div>
            <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-primary-400 to-primary-600"
                initial={{ width: 0 }}
                animate={{ width: `${xpProgress * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`
            }
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Theme toggle */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 px-4 py-3 rounded-lg w-full text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          <span className="font-medium">
            {theme === 'light' ? 'Dark' : 'Light'} Mode
          </span>
        </button>
      </div>
    </div>
  )
}

export default Sidebar
