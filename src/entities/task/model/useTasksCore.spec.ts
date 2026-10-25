import api from "@/api/client"
import { useTasksCore } from "./useTasksCore"
import { withSetup } from "@/test-utils/withSetup"

vi.mock('@/api/client', () => ({
    default: {
        get: vi.fn(),
    },
}))

it('test fetching of the tasks', async () => {
    const taskData = [
        { id: 1, title: 'test_1', status: 'todo', priority: 'high' },
        { id: 2, title: 'test_2', status: 'in-progress', priority: 'low' },
        { id: 3, title: 'test_3', status: 'done', priority: 'medium' },
        { id: 4, title: 'test_4', status: 'in-progress', priority: 'low' },
        { id: 5, title: 'test_5', status: 'done', priority: 'medium' },
        { id: 6, title: 'test_6', status: 'todo', priority: 'high' },
    ]
    vi.mocked(api.get).mockResolvedValueOnce({ data: taskData })

    const [core] = withSetup(() => useTasksCore())

    await vi.waitFor(() => {
        expect(core.tasks.value).toEqual(taskData)
    })
})