import { withSetup } from '@/test-utils/withSetup'
import { useTasksActions } from './useTasksActions'
import api from '@/api/client'
import { ref } from 'vue'
import { QueryClient } from '@tanstack/vue-query'
import type { Task } from './task'

vi.mock('@/api/client', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        delete: vi.fn(),
        patch: vi.fn(),
    },
}))

function createQueryClient(initialTasks: Task[] = []) {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
        },
    })
    queryClient.setQueryData<Task[]>(['tasks'], initialTasks)
    return queryClient
}

function setup(tasks = ref<Task[]>([]), isConnected = ref(true), queryClient?: QueryClient) {
    const client = queryClient ?? createQueryClient(tasks.value)
    const [actions, app] = withSetup(
        () => useTasksActions(tasks, ref([]), isConnected),
        client,
    )
    return [actions, app, client] as const
}

it('calls POST /tasks with correct data when addTask is called', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({
        data: { id: 1, listId: 1, title: 'Buy milk', priority: 'medium', order: 0, tagIds: [] },
    })

    const [actions] = setup()

    actions.addTask('Buy milk', 'medium', 1)

    await vi.waitFor(() => {
        expect(api.post).toHaveBeenCalledWith('/tasks', {
            title: 'Buy milk',
            listId: 1,
            priority: 'medium',
            order: 0,
            tagIds: [],
        })
    })
})

it('does not call POST when title is empty', () => {
    const [actions] = setup()

    actions.addTask('', 'medium', 1)

    expect(api.post).not.toHaveBeenCalled()
})

it('optimistically adds the task to the tasks list before the server responds', async () => {
    vi.mocked(api.post).mockImplementation(() => new Promise(() => {}))

    const [actions, , queryClient] = setup()

    actions.addTask('Buy milk', 'medium', 1)

    await vi.waitFor(() => {
        const cached = queryClient.getQueryData<Task[]>(['tasks'])
        expect(cached).toHaveLength(1)
    })
    expect(queryClient.getQueryData<Task[]>(['tasks'])?.[0].title).toBe('Buy milk')
})

it('calls PATCH /tasks/:id when moveToDone is called', async () => {
    const tasks = ref<Task[]>([
        { id: 1, listId: 1, title: 'test', priority: 'medium', order: 0, tagIds: [] },
    ])
    const lists = ref([
        { id: 1, boardId: 1, title: 'To do', order: 0 },
        { id: 2, boardId: 1, title: 'Done', order: 1, isDoneColumn: true },
    ])
    const queryClient = createQueryClient(tasks.value)

    const [actions] = withSetup(() => useTasksActions(tasks, lists, ref(true)), queryClient)

    actions.moveToDone(1)

    await vi.waitFor(() => {
        expect(api.patch).toHaveBeenCalledWith('/tasks/1', { listId: 2 })
    })
})

it('does not call moveToDone when task is already in a done column', () => {
    const tasks = ref<Task[]>([
        { id: 1, listId: 2, title: 'test', priority: 'medium', order: 0, tagIds: [] },
    ])
    const lists = ref([{ id: 2, boardId: 1, title: 'Done', order: 0, isDoneColumn: true }])
    const queryClient = createQueryClient(tasks.value)

    const [actions] = withSetup(() => useTasksActions(tasks, lists, ref(true)), queryClient)

    actions.moveToDone(1)

    expect(api.patch).not.toHaveBeenCalled()
})

it('calls DELETE /tasks/:id when onDelete is called', async () => {
    const tasks = ref<Task[]>([
        { id: 1, listId: 1, title: 'test', priority: 'medium', order: 0, tagIds: [] },
    ])

    const [actions] = setup(tasks)

    actions.onDelete(1)

    await vi.waitFor(() => {
        expect(api.delete).toHaveBeenCalledWith('/tasks/1')
    })
})

it('calls PATCH /tasks/:id with updated fields when updateTask is called', async () => {
    const tasks = ref<Task[]>([
        { id: 1, listId: 1, title: 'old title', priority: 'low', order: 0, tagIds: [] },
    ])

    const [actions] = setup(tasks)

    actions.updateTask(1, 'new title', 'high', [2, 3])

    await vi.waitFor(() => {
        expect(api.patch).toHaveBeenCalledWith('/tasks/1', {
            title: 'new title',
            priority: 'high',
            tagIds: [2, 3],
        })
    })
})

it('optimistically updates the task fields before the server responds', async () => {
    vi.mocked(api.patch).mockImplementation(() => new Promise(() => {}))

    const tasks = ref<Task[]>([
        { id: 1, listId: 1, title: 'old title', priority: 'low', order: 0, tagIds: [] },
    ])
    const [actions, , queryClient] = setup(tasks)

    actions.updateTask(1, 'new title', 'high', [2, 3])

    await vi.waitFor(() => {
        const cached = queryClient.getQueryData<Task[]>(['tasks'])
        expect(cached?.[0].title).toBe('new title')
    })
    expect(queryClient.getQueryData<Task[]>(['tasks'])?.[0].priority).toBe('high')
})

it('calls PATCH /tasks/:id with listId and order when reorderTask is called', async () => {
    const tasks = ref<Task[]>([
        { id: 1, listId: 1, title: 'test', priority: 'medium', order: 0, tagIds: [] },
    ])

    const [actions] = setup(tasks)

    actions.reorderTask(1, 2, 3)

    await vi.waitFor(() => {
        expect(api.patch).toHaveBeenCalledWith('/tasks/1', { listId: 2, order: 3 })
    })
})

it('calls DELETE for every task in the list when deleteTasksByListId is called', async () => {
    vi.mocked(api.delete).mockResolvedValue({ data: {} })

    const tasks = ref<Task[]>([
        { id: 1, listId: 1, title: 'a', priority: 'low', order: 0, tagIds: [] },
        { id: 2, listId: 2, title: 'b', priority: 'low', order: 0, tagIds: [] },
        { id: 3, listId: 1, title: 'c', priority: 'low', order: 1, tagIds: [] },
    ])

    const [actions] = setup(tasks)

    await actions.deleteTasksByListId(1)

    expect(api.delete).toHaveBeenCalledTimes(2)
    expect(api.delete).toHaveBeenCalledWith('/tasks/1')
    expect(api.delete).toHaveBeenCalledWith('/tasks/3')
})

it('does not call DELETE for tasks in other lists', async () => {
    vi.mocked(api.delete).mockResolvedValue({ data: {} })

    const tasks = ref<Task[]>([
        { id: 1, listId: 1, title: 'a', priority: 'low', order: 0, tagIds: [] },
        { id: 2, listId: 2, title: 'b', priority: 'low', order: 0, tagIds: [] },
    ])

    const [actions] = setup(tasks)

    await actions.deleteTasksByListId(1)

    expect(api.delete).not.toHaveBeenCalledWith('/tasks/2')
})