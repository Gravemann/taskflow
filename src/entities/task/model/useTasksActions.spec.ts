import { withSetup } from "@/test-utils/withSetup"
import { useTasksActions } from "./useTasksActions"
import api from "@/api/client"
import { ref } from "vue"
import type { Task } from "./task"

vi.mock('@/api/client', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        delete: vi.fn(),
        patch: vi.fn()
    },
}))

it('calls POST /tasks with correct data when addTask is called', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({ data: { id: 1, title: 'Buy milk', status: 'todo', priority: 'medium' } })

    const tasks = ref<Task[]>([])
    const [actions] = withSetup(() => useTasksActions(tasks))

    actions.addTask('Buy milk')

    await vi.waitFor(() => {
        expect(api.post).toHaveBeenCalledWith('/tasks', {
            title: 'Buy milk',
            status: 'todo',
            priority: 'medium',
        })
    })
})

it('does not call POST when title is empty', () => {
    const tasks = ref<Task[]>([])

    const [actions] = withSetup(() => useTasksActions(tasks))

    actions.addTask('')

    expect(api.post).not.toHaveBeenCalled()
})

it('calls PATCH /tasks/:id with toggled status', async () => {
    const tasks = ref<Task[]>([{ id: 1, title: 'test', status: 'todo', priority: 'medium' }])

    const [actions] = withSetup(() => useTasksActions(tasks))

    actions.toggleStatus(1)

    await vi.waitFor(() => {
        expect(api.patch).toHaveBeenCalledWith('/tasks/1', { status: 'done' })
    })
})

it('does not call PATCH when task id does not exist', () => {
    const tasks = ref<Task[]>([{ id: 1, title: 'test', status: 'todo', priority: 'medium' }])

    const [actions] = withSetup(() => useTasksActions(tasks))

    actions.toggleStatus(154319)

    expect(api.patch).not.toHaveBeenCalled()
})

it('calls DELETE /tasks/:id when onDelete is called', async () => {
    const tasks = ref<Task[]>([{ id: 1, title: 'test', status: 'todo', priority: 'medium' }])
    
    const [actions] = withSetup(() => useTasksActions(tasks))

    actions.onDelete(1)

    await vi.waitFor(() => {
        expect(api.delete).toHaveBeenCalledWith('/tasks/1')
    })
})