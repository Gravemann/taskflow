import { MockWebSocket } from "@/test-utils/mockWebSocket"
import { withSetup } from "@/test-utils/withSetup"
import { QueryClient } from "@tanstack/vue-query"
import { useTasksSocket } from "./useTasksSocket"

describe('useTasksSocket', () => {
    let queryClient: QueryClient

    beforeEach(() => {
        MockWebSocket.instances = []
        vi.stubGlobal('WebSocket', MockWebSocket)
        queryClient = new QueryClient({
            defaultOptions: {
                queries: { retry: false },
                mutations: { retry: false }
            }
        })
    })

    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it('updates all tasks on tasks:updated message', () => {
        withSetup(() => useTasksSocket(), queryClient)

        const instance = MockWebSocket.instances[0]
        const payload = [{ id: 1, title: 'test', status: 'todo', priority: 'low' }]

        instance.onmessage?.({ data: JSON.stringify({ type: 'tasks:updated', payload }) })

        expect(queryClient.getQueryData(['tasks'])).toEqual(payload)
    })

    it('sets isConnected to true on open and false on close', () => {
        const [result] = withSetup(() => useTasksSocket(), queryClient)
        const instance = MockWebSocket.instances[0]

        instance.onopen?.()
        expect(result.isConnected.value).toBe(true)

        instance.onclose?.()
        expect(result.isConnected.value).toBe(false)
    })

    it('reconnects after connection closes', () => {
        vi.useFakeTimers()

        withSetup(() => useTasksSocket(), queryClient)
        const firstInstance = MockWebSocket.instances[0]

        firstInstance.onclose?.()

        expect(MockWebSocket.instances).toHaveLength(1)

        vi.advanceTimersByTime(1000)

        expect(MockWebSocket.instances).toHaveLength(2)

        vi.useRealTimers()
    })
})