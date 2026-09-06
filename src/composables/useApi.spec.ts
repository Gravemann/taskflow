import api from "@/api/client"
import { createApp } from "vue"
import { useApi } from "./useApi"
import { server } from "@/mocks/server"
import { delay, http, HttpResponse } from "msw"
import { createPinia, setActivePinia } from "pinia"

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

beforeEach(() => {
    setActivePinia(createPinia())
})

function cancelableDelay(ms: number, signal?: AbortSignal) {
    return new Promise<void>((resolve, reject) => {
        if (signal?.aborted) {
            return reject(new DOMException('Aborted', 'AbortError'))
        }

        const timer = setTimeout(() => resolve(), ms)

        signal?.addEventListener('abort', () => {
            clearTimeout(timer)
            reject(new DOMException('Aborted', 'AbortError'))
        }, { once: true })
    })
}


it('checks if request is successfull', async () => {
    server.use(
        http.get('*/tasks', () => {
            return HttpResponse.json([{ id: 1, title: 'Test' }])
        })
    )

    const [api_] = withSetup(() => useApi('/tasks', 'get'))

    await api_.execute()

    expect(api_.data.value).toEqual([{ id: 1, title: 'Test' }])
    expect(api_.error.value).toBe(null)
    expect(api_.isLoading.value).toBe(false)
})

it('checks if it is a network error', async () => {
    server.use(
        http.get('*/tasks', () => {
            return HttpResponse.error()
        })
    )

    const [api_] = withSetup(() => useApi('/tasks', 'get'))

    await api_.execute()

    expect(api_.error.value).toEqual({ type: 'network', message: 'Check your internet connection' })
    expect(api_.data.value).toBe(null)
    expect(api_.isLoading.value).toBe(false)
})

it('checks if it is a server error', async () => {
    server.use(
        http.get('*/tasks', () => {
            return HttpResponse.json({}, { status: 500 })
        })
    )

    const [api_] = withSetup(() => useApi('/tasks', 'get'))

    await api_.execute()

    expect(api_.error.value).toEqual({ type: 'server', message: 'Server is currently unavailable, please try later' })
    expect(api_.data.value).toBe(null)
    expect(api_.isLoading.value).toBe(false)
})

it('checks if it is a validation error', async () => {
    server.use(
        http.get('*/tasks', () => {
            return HttpResponse.json({ message: 'Validation failed', errors: { email: ['Email is required'] } }, { status: 422 })
        })
    )

    const [api_] = withSetup(() => useApi('/tasks', 'get'))

    await api_.execute()

    expect(api_.error.value).toEqual({ type: 'validation', message: 'Validation failed', fields: { email: ['Email is required'] } })
})

it('checks if it is a client error', async () => {
    server.use(
        http.get('*/tasks', () => {
            return HttpResponse.json({ message: 'Client error' }, { status: 404 })
        })
    )

    const [api_] = withSetup(() => useApi('/tasks', 'get'))

    await api_.execute()

    expect(api_.error.value).toEqual({ type: 'client', message: 'Client error' })
})

it('checks if is an error with default error message', async () => {
    server.use(
        http.get('*/tasks', () => {
            return HttpResponse.json({}, { status: 400 })
        })
    )

    const [api_] = withSetup(() => useApi('/tasks', 'get'))

    await api_.execute()

    expect(api_.error.value).toEqual({ type: 'client', message: 'Unexpected error occured' })
})

it('checks if AbortController is solving the race condition', async () => {
    let callCount = 0

    server.use(
        http.get('*/tasks', async ({ request }) => {
            callCount++
            if (callCount === 1) {
                await delay(100)
                return HttpResponse.json({ id: 1 })
            }
            return HttpResponse.json({ id: 2 })
        })
    )
    
    const [api_] = withSetup(() => useApi('/tasks', 'get'))

    const firstRequest = api_.execute()
    await new Promise((resolve) => setTimeout(resolve, 0))
    const secondRequest = api_.execute()

    await Promise.all([firstRequest, secondRequest])

    expect(api_.data.value).toEqual({ id: 2 })
    expect(api_.error.value).toBe(null)
})

it('leaves data and error untouched when request is cancelled', async () => {
    let callCount = 0

    server.use(
        http.get('*/tasks', async ({ request }) => {
            callCount++
            await delay(100)
            return HttpResponse.json({ id: callCount })
        })
    )

    const [api_] = withSetup(() => useApi('/tasks', 'get'))
    
    const firstRequest = api_.execute()
    await new Promise((resolve) => setTimeout(resolve, 0))

    api_.execute()

    await firstRequest

    expect(api_.data.value).toBe(null)
    expect(api_.error.value).toBe(null)
})