import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react'
import useTimerStore from '../../store/timerStore'
import useSettingsStore from '../../store/settingsStore'
import CircularTimer from './CircularTimer'
import BarTimer from './BarTimer'
import toast from 'react-hot-toast'

const Timer = () => {
  const {
    timeLeft,
    isRunning,
    isPaused,
    sessionType,
    pomodorosCompleted,
    workDuration,
    shortBreakDuration,
    longBreakDuration,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    skipSession,
    tick,
    nextSession,
    completeSession,
    autoStartNextSession,
  } = useTimerStore()

  const { timerStyle, soundEnabled, soundVolume } = useSettingsStore()

  // Timer tick effect
  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      tick()
    }, 1000)

    return () => clearInterval(interval)
  }, [isRunning, tick])

  // Session completion effect
  useEffect(() => {
    if (isRunning && timeLeft === 0) {
      handleSessionComplete()
    }
  }, [timeLeft, isRunning])

  const handleSessionComplete = () => {
    // Play notification sound
    if (soundEnabled) {
      playNotificationSound()
    }

    // Show notification
    const message =
      sessionType === 'work'
        ? 'Work session complete! Time for a break.'
        : 'Break complete! Ready to focus?'

    toast.success(message, {
      duration: 5000,
      icon: sessionType === 'work' ? '🎉' : '☕',
    })

    completeSession()

    // Auto-start next session or pause
    if (autoStartNextSession) {
      setTimeout(() => {
        nextSession()
        startTimer()
      }, 3000)
    } else {
      nextSession()
    }
  }

  const playNotificationSound = () => {
    const audio = new Audio('/sounds/notification.mp3')
    audio.volume = soundVolume
    audio.play().catch(() => {})
  }

  const handleStartPause = () => {
    if (isRunning) {
      pauseTimer()
    } else if (isPaused) {
      resumeTimer()
    } else {
      startTimer()
    }
  }

  const getTotalTime = () => {
    const durations = {
      work: workDuration,
      short_break: shortBreakDuration,
      long_break: longBreakDuration,
    }
    return durations[sessionType] || workDuration
  }

  const getSessionLabel = () => {
    const labels = {
      work: 'Focus Time',
      short_break: 'Short Break',
      long_break: 'Long Break',
    }
    return labels[sessionType]
  }

  const getSessionColor = () => {
    const colors = {
      work: 'bg-red-500',
      short_break: 'bg-green-500',
      long_break: 'bg-blue-500',
    }
    return colors[sessionType]
  }

  return (
    <div className="flex flex-col items-center justify-center py-12">
      {/* Session type indicator */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3">
          <span className={`w-3 h-3 rounded-full ${getSessionColor()}`} />
          <h2 className="text-2xl font-semibold">{getSessionLabel()}</h2>
        </div>
      </motion.div>

      {/* Pomodoros completed */}
      {sessionType === 'work' && pomodorosCompleted > 0 && (
        <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
          {pomodorosCompleted} Pomodoro{pomodorosCompleted !== 1 ? 's' : ''}{' '}
          completed today
        </div>
      )}

      {/* Timer display */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="mb-12"
      >
        {timerStyle === 'circular' ? (
          <CircularTimer
            timeLeft={timeLeft}
            totalTime={getTotalTime()}
            isRunning={isRunning}
          />
        ) : (
          <BarTimer
            timeLeft={timeLeft}
            totalTime={getTotalTime()}
            isRunning={isRunning}
          />
        )}
      </motion.div>

      {/* Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex gap-4"
      >
        {/* Start/Pause button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleStartPause}
          className="flex items-center gap-2 px-8 py-4 bg-primary-500 text-white rounded-full font-semibold shadow-lg hover:bg-primary-600 transition-colors"
        >
          {isRunning ? (
            <>
              <Pause size={20} />
              Pause
            </>
          ) : (
            <>
              <Play size={20} />
              {isPaused ? 'Resume' : 'Start'}
            </>
          )}
        </motion.button>

        {/* Reset button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={resetTimer}
          disabled={!isRunning && !isPaused}
          className="flex items-center gap-2 px-6 py-4 bg-gray-200 dark:bg-gray-700 rounded-full font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RotateCcw size={20} />
          Reset
        </motion.button>

        {/* Skip button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={skipSession}
          className="flex items-center gap-2 px-6 py-4 bg-gray-200 dark:bg-gray-700 rounded-full font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          <SkipForward size={20} />
          Skip
        </motion.button>
      </motion.div>
    </div>
  )
}

export default Timer
