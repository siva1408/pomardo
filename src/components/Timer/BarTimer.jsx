import { motion } from 'framer-motion'

const BarTimer = ({ timeLeft, totalTime, isRunning }) => {
  const progress = ((totalTime - timeLeft) / totalTime) * 100

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  return (
    <div className="w-full max-w-2xl">
      {/* Timer display */}
      <motion.div
        className="text-center mb-8"
        animate={isRunning ? { scale: [1, 1.02, 1] } : { scale: 1 }}
        transition={{ duration: 1, repeat: isRunning ? Infinity : 0 }}
      >
        <div className="text-8xl font-bold tracking-tight">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </motion.div>

      {/* Progress bar */}
      <div className="w-full h-6 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-primary-400 to-primary-600 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      {/* Time labels */}
      <div className="flex justify-between mt-2 text-sm text-gray-500 dark:text-gray-400">
        <span>0:00</span>
        <span>
          {Math.floor(totalTime / 60)}:{String(totalTime % 60).padStart(2, '0')}
        </span>
      </div>
    </div>
  )
}

export default BarTimer
