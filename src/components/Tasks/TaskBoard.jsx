import { useEffect, useState } from 'react'
import { DndContext, closestCorners, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import { motion } from 'framer-motion'
import useTaskStore from '../../store/taskStore'
import useWorkspaceStore from '../../store/workspaceStore'
import TaskCard from './TaskCard'
import toast from 'react-hot-toast'

const TaskBoard = () => {
  const { tasks, fetchTasks, moveTask } = useTaskStore()
  const { currentWorkspace } = useWorkspaceStore()
  const [selectedTask, setSelectedTask] = useState(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  useEffect(() => {
    fetchTasks(currentWorkspace?.id)
  }, [currentWorkspace])

  const getTasksByStatus = (status) => {
    return tasks.filter((task) => task.status === status)
  }

  const todoTasks = getTasksByStatus('todo')
  const doingTasks = getTasksByStatus('doing')
  const doneTasks = getTasksByStatus('done')

  const handleDragEnd = (event) => {
    const { active, over } = event

    if (!over) return

    const activeTask = tasks.find((t) => t.id === active.id)
    const overColumn = over.data.current?.column || activeTask.status

    if (activeTask && activeTask.status !== overColumn) {
      moveTask(active.id, overColumn, 0)
      toast.success(`Task moved to ${overColumn.replace('_', ' ')}`)
    }
  }

  const Column = ({ title, status, tasks, color }) => (
    <div
      className="flex-1 min-w-[300px] bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4"
      data-column={status}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${color}`} />
          <h3 className="font-semibold text-gray-900 dark:text-white">
            {title}
          </h3>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {tasks.length}
          </span>
        </div>
        <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
          <Plus size={18} />
        </button>
      </div>

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-3 min-h-[400px]">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={() => setSelectedTask(task)}
            />
          ))}
        </div>
      </SortableContext>
    </div>
  )

  return (
    <div className="py-6">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-6 overflow-x-auto pb-4">
          <Column
            title="To Do"
            status="todo"
            tasks={todoTasks}
            color="bg-gray-400"
          />
          <Column
            title="Doing"
            status="doing"
            tasks={doingTasks}
            color="bg-blue-500"
          />
          <Column
            title="Done"
            status="done"
            tasks={doneTasks}
            color="bg-green-500"
          />
        </div>
      </DndContext>

      {/* Task detail modal would go here */}
    </div>
  )
}

export default TaskBoard
