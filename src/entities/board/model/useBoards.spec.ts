import { withSetup } from '@/test-utils/withSetup'
import { useBoards } from './useBoards'
import api from '@/api/client'
import { QueryClient } from '@tanstack/vue-query'
import type { Board } from './board'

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

function setup(queryClient = createQueryClient()) {
    const [result] = withSetup(() => useBoards(), queryClient)
    return [result, queryClient] as const
}

it('fetches boards via GET /boards', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
        data: [{ id: 1, title: 'My board' }] as Board[],
    })

    const [boards] = setup()

    await vi.waitFor(() => {
        expect(boards.boards.value).toHaveLength(1)
    })
    expect(boards.boards.value[0].title).toBe('My board')
    expect(api.get).toHaveBeenCalledWith('/boards')
})

it('exposes an empty array before data has loaded', () => {
    vi.mocked(api.get).mockImplementation(() => new Promise(() => {}))

    const [boards] = setup()

    expect(boards.boards.value).toEqual([])
    expect(boards.isLoading.value).toBe(true)
})

it('sets isError when the GET request fails', async () => {
    vi.mocked(api.get).mockRejectedValueOnce(new Error('network error'))

    const [boards] = setup()

    await vi.waitFor(() => {
        expect(boards.isError.value).toBe(true)
    })
})

it('calls POST /boards with the title when createBoard is called', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.post).mockResolvedValueOnce({
        data: { id: 1, title: 'New board' } as Board,
    })

    const [boards] = setup()

    boards.createBoard.mutate('New board')

    await vi.waitFor(() => {
        expect(api.post).toHaveBeenCalledWith('/boards', { title: 'New board' })
    })
})

it('invalidates the boards query after createBoard succeeds', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.post).mockResolvedValueOnce({
        data: { id: 1, title: 'New board' } as Board,
    })

    const queryClient = createQueryClient()
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
    const [boards] = setup(queryClient)

    boards.createBoard.mutate('New board')

    await vi.waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['boards'] })
    })
})

it('calls PATCH /boards/:id with the title when updateBoard is called', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.patch).mockResolvedValueOnce({
        data: { id: 1, title: 'Renamed' } as Board,
    })

    const [boards] = setup()

    boards.updateBoard.mutate({ id: 1, title: 'Renamed' })

    await vi.waitFor(() => {
        expect(api.patch).toHaveBeenCalledWith('/boards/1', { title: 'Renamed' })
    })
})

it('invalidates the boards query after updateBoard succeeds', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.patch).mockResolvedValueOnce({
        data: { id: 1, title: 'Renamed' } as Board,
    })

    const queryClient = createQueryClient()
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
    const [boards] = setup(queryClient)

    boards.updateBoard.mutate({ id: 1, title: 'Renamed' })

    await vi.waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['boards'] })
    })
})

it('calls DELETE /boards/:id when deleteBoard is called', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.delete).mockResolvedValueOnce({ data: {} })

    const [boards] = setup()

    boards.deleteBoard.mutate(1)

    await vi.waitFor(() => {
        expect(api.delete).toHaveBeenCalledWith('/boards/1')
    })
})

it('invalidates the boards query after deleteBoard succeeds', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.delete).mockResolvedValueOnce({ data: {} })

    const queryClient = createQueryClient()
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
    const [boards] = setup(queryClient)

    boards.deleteBoard.mutate(1)

    await vi.waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['boards'] })
    })
})