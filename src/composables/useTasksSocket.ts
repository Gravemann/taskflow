import { useQueryClient } from "@tanstack/vue-query"
import { isConnected } from "./connectionState"

export function useTasksSocket() {
    let socket: WebSocket | null = null
    let reconnectAttempt = 0
    const queryClient = useQueryClient()

    function connect() {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
        socket = new WebSocket(`${protocol}//${window.location.host}/ws`)

        socket.onopen = () => {
            console.log('WS connected')
            reconnectAttempt = 0
            isConnected.value = true
        }

        socket.onclose = () => {
            console.log('WS disconnected, reconnecting...')
            setTimeout(connect, getReconnectDelay())
            reconnectAttempt++
            isConnected.value = false
        }

        socket.onerror = (error) => {
            console.error('WS error', error)
        }

        socket.onmessage = (event) => {
            const message = JSON.parse(event.data)

            if (message.type === 'tasks:updated') {
                queryClient.setQueryData(['tasks'], message.payload)
            }
        }
    }

    function getReconnectDelay() {
        const baseDelay = 1000
        const maxDelay = 30000

        return Math.min(baseDelay * 2 ** reconnectAttempt, maxDelay)
    }

    connect()

    return { isConnected }
}