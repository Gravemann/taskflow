import { useTasksSocket } from '@/composables/useTasksSocket'
import { useTasksActions } from './useTasksActions'
import { useTasksCore } from './useTasksCore'
import { useTasksUI } from './useTasksUI'
import { ref } from 'vue'
import { useLists } from '@/entities/list'
import { useTags } from '@/entities/tag'

export function useTasks() {
    const boardId = ref(1)

    const { lists, listIds, addList, updateList, deleteList, isCreatingList, isDeletingList, isUpdatingList, deletingListId } = useLists(boardId)
    const { tasks, error, isLoading, isError } = useTasksCore(listIds)
    const { taskStats } = useTasksUI(tasks)
    const { isConnected } = useTasksSocket()
    const { addTask, updateTask, onDelete, deleteTasksByListId, reorderTask, moveToDone } = useTasksActions(tasks, lists, isConnected)
    const { tags, addTag, updateTag, deleteTag } = useTags(boardId)

    return {
        lists,
        addList,
        updateList,
        deleteList,
        isCreatingList,
        isDeletingList,
        isUpdatingList,
        deletingListId,
        tasks,
        error,
        isLoading,
        isError,
        isConnected,
        taskStats,
        addTask,
        updateTask,
        onDelete,
        reorderTask,
        deleteTasksByListId,
        moveToDone,
        tags,
        addTag,
        updateTag,
        deleteTag
    }
}
