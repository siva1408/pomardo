import { motion } from 'framer-motion'

const CircularTimer = ({ timeLeft, totalTime, isRunning }) => {
  const radius = 120
  const circumference = 2 * Math.PI * radius
  const progress = 1 - timeLeft / totalTime
  const strokeDashoffset = circumference * progress

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  return (
    <div className="relative w-80 h-80 flex items-center justify-center">
      {/* Background circle */}
      <svg className="absolute w-full h-full transform -rotate-90">
        <circle
          cx="160"
          cy="160"
          r={radius}
          stroke="currentColor"
          strokeWidth="12"
          fill="none"
          className="text-gray-200 dark:text-gray-700"
        />
        {/* Progress circle */}
        <motion.circle
          cx="160"
          cy="160"
          r={radius}
          stroke="currentColor"
          strokeWidth="12"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="text-primary-500 transition-all duration-1000 ease-linear"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
        />
      </svg>

      {/* Timer display */}
      <motion.div
        className="text-center"
        animate={isRunning ? { scale: [1, 1.02, 1] } : { scale: 1 }}
        transition={{ duration: 1, repeat: isRunning ? Infinity : 0 }}
      >
        <div className="text-6xl font-bold tracking-tight">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </motion.div>
    </div>
  )
}

export default CircularTimer
