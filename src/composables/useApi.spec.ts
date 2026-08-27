import api from "@/api/client"
import { createApp } from "vue"
import { useApi } from "./useApi"

vi.mock('@/api/client', () => ({
    default: {
        request: vi.fn()
    }
}))

export function withSetup<T>(composable: () => T): [T, ReturnType<typeof createApp>] {
    let result!: T

    const app = createApp({
        setup() {
            result = composable()
            return () => {}
        }
    })

    app.mount(document.createElement('div'))

    return [result, app]
}

it('checks if request is successfull', async () => {
    vi.mocked(api.request).mockResolvedValueOnce({ data: { id: 1, title: 'Test' } })

    const [api_] = withSetup(() => useApi('/tasks', 'get'))

    await api_.execute()

    expect(api_.data.value).toEqual({ id: 1, title: 'Test' })
    expect(api_.error.value).toBe(null)
    expect(api_.isLoading.value).toBe(false)
})

it('checks if it is a network error', async () => {
    vi.mocked(api.request).mockRejectedValueOnce({ isAxiosError: true })

    const [api_] = withSetup(() => useApi('/tasks', 'get'))

    await api_.execute()

    expect(api_.error.value).toEqual({ type: 'network', message: 'Check your internet connection' })
})

it('checks if it is a server error', async () => {
    vi.mocked(api.request).mockRejectedValueOnce({ isAxiosError: true, response: { status: 522 } })

    const [api_] = withSetup(() => useApi('/tasks', 'get'))

    await api_.execute()

    expect(api_.error.value).toEqual({ type: 'server', message: 'Server is currently unavailable, please try later' })
})

it('checks if it is a validation error', async () => {
    vi.mocked(api.request).mockRejectedValueOnce({ 
        isAxiosError: true, 
        response: { 
            status: 422,
            data: {
                message: 'Validation failed',
                errors: { email: ['Email is required'] }
            }
         }
     })

    const [api_] = withSetup(() => useApi('/tasks', 'get'))

    await api_.execute()

    expect(api_.error.value).toEqual({ type: 'validation', message: 'Validation failed', fields: { email: ['Email is required'] } })
})

it('checks if it is a client error', async () => {
    vi.mocked(api.request).mockRejectedValueOnce({
        isAxiosError: true,
        response: {
            status: 404,
            data: {
                message: 'Client error'
            }
        }
    })

    const [api_] = withSetup(() => useApi('/tasks', 'get'))

    await api_.execute()

    expect(api_.error.value).toEqual({ type: 'client', message: 'Client error' })
})

it('checks if is an error with default error message', async () => {
    vi.mocked(api.request).mockRejectedValueOnce({
        isAxiosError: true,
        response: {
            data: {} 
        }
    })

    const [api_] = withSetup(() => useApi('/tasks', 'get'))

    await api_.execute()

    expect(api_.error.value).toEqual({ type: 'client', message: 'Unexpected error occured' })
})

it('checks if AbortController is solving the race condition', async () => {
    vi.mocked(api.request)
      .mockImplementationOnce(() => new Promise((resolve) => setTimeout(resolve, 100)))
      .mockResolvedValueOnce({ data: { id:2 } })
    
    const [api_] = withSetup(() => useApi('tasks', 'get'))

    const firstRequest = api_.execute()
    const secondRequest = api_.execute()

    await Promise.all([firstRequest, secondRequest])

    expect(api_.data.value).toEqual({ id:2 })
    expect(api_.error.value).toBe(null)
})

it('leaves data and error untouched when request is cancelled', async () => {
    vi.mocked(api.request).mockRejectedValueOnce({
        __CANCEL__: true,
        name: 'CanceledError',
        code: 'ERR_CANCELED',
        message: 'canceled'
    })

    const [api_] = withSetup(() => useApi('tasks', 'get'))

    await api_.execute()

    expect(api_.data.value).toBe(null)
    expect(api_.error.value).toBe(null)
    expect(api_.isLoading.value).toBe(false)
})