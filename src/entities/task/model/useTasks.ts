import { useTasksActions } from './useTasksActions'
import { useTasksCore } from './useTasksCore'
import { useTasksUI } from './useTasksUI'

export function useTasks() {
    const { tasks, error, isLoading, fetchTasks } = useTasksCore()
    const { taskStats, sortedTasks, allTasksDone } = useTasksUI(tasks)
    const { addTask, onDelete, toggleStatus } = useTasksActions(tasks)

    return {
        tasks,
        error,
        isLoading,
        fetchTasks,
        taskStats,
        sortedTasks,
        allTasksDone,
        addTask,
        onDelete,
        toggleStatus,
    }
}
