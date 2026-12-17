import { withSetup } from '@/test-utils/withSetup'
import { useTags } from './useTags'
import api from '@/api/client'
import { ref } from 'vue'
import { QueryClient } from '@tanstack/vue-query'
import type { Tag } from './tag'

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
    const [result] = withSetup(() => useTags(boardId), queryClient)
    return [result, queryClient, boardId] as const
}

it('fetches tags via GET /tags?boardId=:id', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
        data: [{ id: 1, boardId: 1, name: 'urgent', color: 'red' }] as Tag[],
    })

    const [tags] = setup()

    await vi.waitFor(() => {
        expect(tags.tags.value).toHaveLength(1)
    })
    expect(tags.tags.value[0].name).toBe('urgent')
    expect(api.get).toHaveBeenCalledWith('/tags?boardId=1')
})

it('exposes an empty array before data has loaded', () => {
    vi.mocked(api.get).mockImplementation(() => new Promise(() => {}))

    const [tags] = setup()

    expect(tags.tags.value).toEqual([])
    expect(tags.isLoadingTags.value).toBe(true)
})

it('sets isErrorTags when the GET request fails', async () => {
    vi.mocked(api.get).mockRejectedValueOnce(new Error('network error'))

    const [tags] = setup()

    await vi.waitFor(() => {
        expect(tags.isErrorTags.value).toBe(true)
    })
})

it('calls POST /tags with name, color and boardId when addTag is called', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.post).mockResolvedValueOnce({
        data: { id: 1, boardId: 1, name: 'urgent', color: 'red' } as Tag,
    })

    const [tags] = setup()

    tags.addTag('urgent', 'red')

    await vi.waitFor(() => {
        expect(api.post).toHaveBeenCalledWith('/tags', {
            name: 'urgent',
            color: 'red',
            boardId: 1,
        })
    })
})

it('optimistically adds the tag to the tags cache before the server responds', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({ data: [] })
    vi.mocked(api.post).mockImplementation(() => new Promise(() => {}))

    const [tags, queryClient, boardId] = setup()

    await vi.waitFor(() => {
        expect(queryClient.getQueryData<Tag[]>(['tags', boardId])).toEqual([])
    })

    tags.addTag('urgent', 'red')

    await vi.waitFor(() => {
        const cached = queryClient.getQueryData<Tag[]>(['tags', boardId])
        expect(cached).toHaveLength(1)
    })
    expect(queryClient.getQueryData<Tag[]>(['tags', boardId])?.[0].name).toBe('urgent')
})

it('rolls back the tags cache when addTag fails', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
        data: [{ id: 1, boardId: 1, name: 'existing', color: 'blue' }] as Tag[],
    })
    vi.mocked(api.post).mockRejectedValueOnce(new Error('server error'))

    const [tags, queryClient, boardId] = setup()

    await vi.waitFor(() => {
        expect(tags.tags.value).toHaveLength(1)
    })

    tags.addTag('urgent', 'red')

    await vi.waitFor(() => {
        const cached = queryClient.getQueryData<Tag[]>(['tags', boardId])
        expect(cached).toHaveLength(1)
    })
    expect(queryClient.getQueryData<Tag[]>(['tags', boardId])?.[0].name).toBe('existing')
})

it('calls PATCH /tags/:id with name and color when updateTag is called', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.patch).mockResolvedValueOnce({
        data: { id: 1, boardId: 1, name: 'renamed', color: 'green' } as Tag,
    })

    const [tags] = setup()

    tags.updateTag(1, 'renamed', 'green')

    await vi.waitFor(() => {
        expect(api.patch).toHaveBeenCalledWith('/tags/1', {
            name: 'renamed',
            color: 'green',
        })
    })
})

it('optimistically updates the tag in the tags cache before the server responds', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
        data: [{ id: 1, boardId: 1, name: 'old name', color: 'blue' }] as Tag[],
    })
    vi.mocked(api.patch).mockImplementation(() => new Promise(() => {}))

    const [tags, queryClient, boardId] = setup()

    await vi.waitFor(() => {
        expect(tags.tags.value).toHaveLength(1)
    })

    tags.updateTag(1, 'new name', 'green')

    await vi.waitFor(() => {
        const cached = queryClient.getQueryData<Tag[]>(['tags', boardId])
        expect(cached?.[0].name).toBe('new name')
    })
    expect(queryClient.getQueryData<Tag[]>(['tags', boardId])?.[0].color).toBe('green')
})

it('calls DELETE /tags/:id when deleteTag is called', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.delete).mockResolvedValueOnce({ data: {} })

    const [tags] = setup()

    tags.deleteTag(1)

    await vi.waitFor(() => {
        expect(api.delete).toHaveBeenCalledWith('/tags/1')
    })
})

it('does not call DELETE when tagId is falsy', () => {
    const [tags] = setup()

    tags.deleteTag(0)

    expect(api.delete).not.toHaveBeenCalled()
})

it('optimistically removes the tag from the tags cache before the server responds', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
        data: [{ id: 1, boardId: 1, name: 'urgent', color: 'red' }] as Tag[],
    })
    vi.mocked(api.delete).mockImplementation(() => new Promise(() => {}))

    const [tags, queryClient, boardId] = setup()

    await vi.waitFor(() => {
        expect(tags.tags.value).toHaveLength(1)
    })

    tags.deleteTag(1)

    await vi.waitFor(() => {
        const cached = queryClient.getQueryData<Tag[]>(['tags', boardId])
        expect(cached).toHaveLength(0)
    })
})

it('invalidates the tags query for this board after addTag settles', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.post).mockResolvedValueOnce({
        data: { id: 1, boardId: 1, name: 'urgent', color: 'red' } as Tag,
    })

    const boardId = ref(1)
    const queryClient = createQueryClient()
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
    const [tags] = setup(boardId, queryClient)

    tags.addTag('urgent', 'red')

    await vi.waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['tags', boardId] })
    })
})