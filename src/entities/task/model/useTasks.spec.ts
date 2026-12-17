import { withSetup } from '@/test-utils/withSetup'
import { useTasks } from './useTasks'
import { useLists } from '@/entities/list'
import { useTasksCore } from './useTasksCore'
import { useTasksUI } from './useTasksUI'
import { useTasksSocket } from '@/composables/useTasksSocket'
import { useTasksActions } from './useTasksActions'
import { useTags } from '@/entities/tag'
import { ref } from 'vue'

vi.mock('@/entities/list', () => ({
    useLists: vi.fn(),
}))

vi.mock('./useTasksCore', () => ({
    useTasksCore: vi.fn(),
}))

vi.mock('./useTasksUI', () => ({
    useTasksUI: vi.fn(),
}))

vi.mock('@/composables/useTasksSocket', () => ({
    useTasksSocket: vi.fn(),
}))

vi.mock('./useTasksActions', () => ({
    useTasksActions: vi.fn(),
}))

vi.mock('@/entities/tag', () => ({
    useTags: vi.fn(),
}))

function mockDefaults() {
    const lists = ref([{ id: 1, boardId: 1, title: 'To do', order: 0 }])
    const listIds = ref([1])
    const tasks = ref([{ id: 1, listId: 1, title: 'test', priority: 'medium', order: 0, tagIds: [] }])
    const tags = ref([{ id: 1, boardId: 1, name: 'urgent', color: 'red' }])
    const isConnected = ref(true)

    vi.mocked(useLists).mockReturnValue({
        lists,
        listIds,
        addList: vi.fn(),
        updateList: vi.fn(),
        deleteList: vi.fn(),
        isCreatingList: ref(false),
        isDeletingList: ref(false),
        isUpdatingList: ref(false),
        deletingListId: ref(null),
    } as any)

    vi.mocked(useTasksCore).mockReturnValue({
        tasks,
        error: ref(null),
        isLoading: ref(false),
        isError: ref(false),
    } as any)

    vi.mocked(useTasksUI).mockReturnValue({
        taskStats: ref({ total: 1 }),
    } as any)

    vi.mocked(useTasksSocket).mockReturnValue({
        isConnected,
    } as any)

    vi.mocked(useTasksActions).mockReturnValue({
        addTask: vi.fn(),
        updateTask: vi.fn(),
        onDelete: vi.fn(),
        deleteTasksByListId: vi.fn(),
        reorderTask: vi.fn(),
        moveToDone: vi.fn(),
    } as any)

    vi.mocked(useTags).mockReturnValue({
        tags,
        addTag: vi.fn(),
        updateTag: vi.fn(),
        deleteTag: vi.fn(),
    } as any)

    return { lists, listIds, tasks, tags, isConnected }
}

it('passes listIds from useLists into useTasksCore', () => {
    const { listIds } = mockDefaults()

    withSetup(() => useTasks())

    expect(useTasksCore).toHaveBeenCalledWith(listIds)
})

it('passes tasks from useTasksCore into useTasksUI', () => {
    const { tasks } = mockDefaults()

    withSetup(() => useTasks())

    expect(useTasksUI).toHaveBeenCalledWith(tasks)
})

it('passes tasks, lists and isConnected into useTasksActions', () => {
    const { tasks, lists, isConnected } = mockDefaults()

    withSetup(() => useTasks())

    expect(useTasksActions).toHaveBeenCalledWith(tasks, lists, isConnected)
})

it('returns the combined API from all underlying composables', () => {
    const { lists, tasks, tags } = mockDefaults()

    const [result] = withSetup(() => useTasks())

    expect(result.lists).toBe(lists)
    expect(result.tasks).toBe(tasks)
    expect(result.tags).toBe(tags)
    expect(result.taskStats.value).toEqual({ total: 1 })
    expect(typeof result.addList).toBe('function')
    expect(typeof result.updateList).toBe('function')
    expect(typeof result.deleteList).toBe('function')
    expect(typeof result.addTask).toBe('function')
    expect(typeof result.updateTask).toBe('function')
    expect(typeof result.onDelete).toBe('function')
    expect(typeof result.reorderTask).toBe('function')
    expect(typeof result.deleteTasksByListId).toBe('function')
    expect(typeof result.moveToDone).toBe('function')
    expect(typeof result.addTag).toBe('function')
    expect(typeof result.updateTag).toBe('function')
    expect(typeof result.deleteTag).toBe('function')
})

it('uses the same boardId ref for both useLists and useTags', () => {
    mockDefaults()

    withSetup(() => useTasks())

    const listsBoardIdArg = vi.mocked(useLists).mock.calls[0][0]
    const tagsBoardIdArg = vi.mocked(useTags).mock.calls[0][0]

    expect(listsBoardIdArg).toBe(tagsBoardIdArg)
})