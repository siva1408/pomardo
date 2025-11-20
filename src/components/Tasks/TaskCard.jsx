import { motion } from 'framer-motion'
import { MoreVertical, CheckCircle, Circle, Clock } from 'lucide-react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

const TaskCard = ({ task, onClick }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const completedSubtasks = task.subtasks?.filter((st) => st.completed).length || 0
  const totalSubtasks = task.subtasks?.length || 0

  const getCategoryColor = () => {
    return task.category?.color || '#64748b'
  }

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ scale: 1.02 }}
      onClick={onClick}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 cursor-pointer hover:shadow-lg transition-shadow border-l-4"
      style={{ borderLeftColor: getCategoryColor() }}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-start gap-2 flex-1">
          {task.status === 'done' ? (
            <CheckCircle className="text-green-500 flex-shrink-0 mt-0.5" size={20} />
          ) : (
            <Circle className="text-gray-400 flex-shrink-0 mt-0.5" size={20} />
          )}
          <h3 className="font-semibold text-gray-900 dark:text-white">
            {task.title}
          </h3>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation()
            // Handle options menu
          }}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          <MoreVertical size={18} />
        </button>
      </div>

      {task.description && (
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Category */}
      {task.category && (
        <div className="flex items-center gap-2 mb-3">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: task.category.color }}
          />
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {task.category.name}
          </span>
        </div>
      )}

      {/* Subtasks progress */}
      {totalSubtasks > 0 && (
        <div className="mb-3">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            <span>Subtasks</span>
            <span>
              {completedSubtasks}/{totalSubtasks}
            </span>
          </div>
          <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-500 rounded-full transition-all"
              style={{ width: `${(completedSubtasks / totalSubtasks) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Pomodoros */}
      <div className="flex items-center gap-4 text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <Clock size={14} />
          <span>
            {task.completedPomodoros}/{task.estimatedPomodoros || 0}
          </span>
        </div>
      </div>
    </motion.div>
  )
}

export default TaskCard
