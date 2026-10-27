export class MockWebSocket {
    static instances: MockWebSocket[] = []

    onopen: (() => void) | null = null
    onclose: (() => void) | null = null
    onmessage: ((event: { data: string }) => void) | null = null
    onerror: ((error: Event) => void) | null = null
    readyState = 0

    constructor(public url: string) {
        MockWebSocket.instances.push(this)
    }

    send() {}

    close() {
        this.readyState = 3
        this.onclose?.()
    }
}