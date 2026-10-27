import { useTasksSocket } from '@/composables/useTasksSocket'
import { useTasksActions } from './useTasksActions'
import { useTasksCore } from './useTasksCore'
import { useTasksUI } from './useTasksUI'

export function useTasks() {
    const { tasks, error, isLoading, isError } = useTasksCore()
    const { taskStats, sortedTasks, allTasksDone } = useTasksUI(tasks)
    const { isConnected } = useTasksSocket()
    const { addTask, onDelete, toggleStatus } = useTasksActions(tasks, isConnected)

    return {
        tasks,
        error,
        isLoading,
        isError,
        isConnected,
        taskStats,
        sortedTasks,
        allTasksDone,
        addTask,
        onDelete,
        toggleStatus
    }
}
