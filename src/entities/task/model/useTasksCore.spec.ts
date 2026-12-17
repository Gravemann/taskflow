import api from "@/api/client"
import { useTasksCore } from "./useTasksCore"
import { withSetup } from "@/test-utils/withSetup"
import { ref } from "vue"

vi.mock('@/api/client', () => ({
    default: {
        get: vi.fn(),
    },
}))

it('test fetching of the tasks filtered by listIds', async () => {
    const taskData = [
        { id: 1, listId: 1, title: 'test_1', priority: 'high', order: 0, tagIds: [] },
        { id: 2, listId: 2, title: 'test_2', priority: 'low', order: 0, tagIds: [] },
        { id: 3, listId: 1, title: 'test_3', priority: 'medium', order: 1, tagIds: [] },
    ]
    vi.mocked(api.get).mockResolvedValueOnce({ data: taskData })

    const listIds = ref([1])
    const [core] = withSetup(() => useTasksCore(listIds))

    await vi.waitFor(() => {
        expect(core.tasks.value).toEqual([taskData[0], taskData[2]])
    })
})

it('returns an empty array when listIds matches no tasks', async () => {
    const taskData = [
        { id: 1, listId: 1, title: 'test_1', priority: 'high', order: 0, tagIds: [] },
        { id: 2, listId: 2, title: 'test_2', priority: 'low', order: 0, tagIds: [] },
    ]
    vi.mocked(api.get).mockResolvedValueOnce({ data: taskData })

    const listIds = ref([999])
    const [core] = withSetup(() => useTasksCore(listIds))

    await vi.waitFor(() => {
        expect(api.get).toHaveBeenCalled()
    })

    expect(core.tasks.value).toEqual([])
})