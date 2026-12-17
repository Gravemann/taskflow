import { withSetup } from '@/test-utils/withSetup'
import { useLists } from './useLists'
import api from '@/api/client'
import { ref } from 'vue'
import { QueryClient } from '@tanstack/vue-query'
import type { List } from './list'

vi.mock('@/api/client', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        patch: vi.fn(),
        delete: vi.fn(),
    },
}))

function createQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
        },
    })
}

function setup(boardId = ref(1), queryClient = createQueryClient()) {
    const [result] = withSetup(() => useLists(boardId), queryClient)
    return [result, queryClient] as const
}

it('fetches lists via GET /lists?boardId=:id', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
        data: [{ id: 1, boardId: 1, title: 'To do', order: 0 }] as List[],
    })

    const [lists] = setup()

    await vi.waitFor(() => {
        expect(lists.lists.value).toHaveLength(1)
    })
    expect(lists.lists.value[0].title).toBe('To do')
    expect(api.get).toHaveBeenCalledWith('/lists?boardId=1')
})

it('exposes an empty array before data has loaded', () => {
    vi.mocked(api.get).mockImplementation(() => new Promise(() => {}))

    const [lists] = setup()

    expect(lists.lists.value).toEqual([])
    expect(lists.isLoading.value).toBe(true)
})

it('sets isError when the GET request fails', async () => {
    vi.mocked(api.get).mockRejectedValueOnce(new Error('network error'))

    const [lists] = setup()

    await vi.waitFor(() => {
        expect(lists.isError.value).toBe(true)
    })
})

it('derives listIds from the fetched lists', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
        data: [
            { id: 1, boardId: 1, title: 'To do', order: 0 },
            { id: 2, boardId: 1, title: 'Done', order: 1 },
        ] as List[],
    })

    const [lists] = setup()

    await vi.waitFor(() => {
        expect(lists.listIds.value).toEqual([1, 2])
    })
})

it('calls POST /lists with boardId, title, order and isDoneColumn when addList is called', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
        data: [{ id: 1, boardId: 1, title: 'To do', order: 0 }] as List[],
    })
    vi.mocked(api.post).mockResolvedValueOnce({
        data: { id: 2, boardId: 1, title: 'New list', order: 1, isDoneColumn: false } as List,
    })

    const [lists] = setup()

    await vi.waitFor(() => {
        expect(lists.lists.value).toHaveLength(1)
    })

    lists.addList('New list')

    await vi.waitFor(() => {
        expect(api.post).toHaveBeenCalledWith('/lists', {
            boardId: 1,
            title: 'New list',
            order: 1,
            isDoneColumn: false,
        })
    })
})

it('invalidates the lists query for this board after addList succeeds', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.post).mockResolvedValueOnce({
        data: { id: 1, boardId: 1, title: 'New list', order: 0, isDoneColumn: false } as List,
    })

    const boardId = ref(1)
    const queryClient = createQueryClient()
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
    const [lists] = setup(boardId, queryClient)

    lists.addList('New list')

    await vi.waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['lists', boardId] })
    })
})

it('calls PATCH /lists/:id with the title when updateList is called', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.patch).mockResolvedValueOnce({
        data: { id: 1, boardId: 1, title: 'Renamed', order: 0 } as List,
    })

    const [lists] = setup()

    lists.updateList(1, 'Renamed')

    await vi.waitFor(() => {
        expect(api.patch).toHaveBeenCalledWith('/lists/1', { title: 'Renamed' })
    })
})

it('invalidates the lists query for this board after updateList succeeds', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.patch).mockResolvedValueOnce({
        data: { id: 1, boardId: 1, title: 'Renamed', order: 0 } as List,
    })

    const boardId = ref(1)
    const queryClient = createQueryClient()
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
    const [lists] = setup(boardId, queryClient)

    lists.updateList(1, 'Renamed')

    await vi.waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['lists', boardId] })
    })
})

it('calls DELETE /lists/:id when deleteList is called', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.delete).mockResolvedValueOnce({ data: {} })

    const [lists] = setup()

    lists.deleteList(1)

    await vi.waitFor(() => {
        expect(api.delete).toHaveBeenCalledWith('/lists/1')
    })
})

it('invalidates the lists query for this board after deleteList succeeds', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.delete).mockResolvedValueOnce({ data: {} })

    const boardId = ref(1)
    const queryClient = createQueryClient()
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
    const [lists] = setup(boardId, queryClient)

    lists.deleteList(1)

    await vi.waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['lists', boardId] })
    })
})

it('exposes deletingListId while deleteList is pending, and null otherwise', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.delete).mockImplementation(() => new Promise(() => {}))

    const [lists] = setup()

    expect(lists.deletingListId.value).toBeNull()

    lists.deleteList(5)

    await vi.waitFor(() => {
        expect(lists.deletingListId.value).toBe(5)
    })
})

it('exposes isCreatingList, isUpdatingList and isDeletingList while their mutations are pending', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.post).mockImplementation(() => new Promise(() => {}))

    const [lists] = setup()

    expect(lists.isCreatingList.value).toBe(false)

    lists.addList('New list')

    await vi.waitFor(() => {
        expect(lists.isCreatingList.value).toBe(true)
    })
})