import { useTasksSocket } from '@/composables/useTasksSocket'
import { useTasksActions } from './useTasksActions'
import { useTasksCore } from './useTasksCore'
import { useTasksUI } from './useTasksUI'
import { computed, ref } from 'vue'
import { useLists } from '@/entities/list'

export function useTasks() {
    const boardId = ref(1)

    const { lists } = useLists(boardId)

    const listIds = computed(() => lists.value.map((l) => l.id))

    const { tasks, error, isLoading, isError } = useTasksCore(listIds)
    const { taskStats, allTasksDone } = useTasksUI(tasks, lists)
    const { isConnected } = useTasksSocket()
    const { addTask, onDelete, moveToDone } = useTasksActions(tasks, lists, isConnected)

    return {
        tasks,
        lists,
        error,
        isLoading,
        isError,
        isConnected,
        taskStats,
        allTasksDone,
        addTask,
        onDelete,
        moveToDone
    }
}
