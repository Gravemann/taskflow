import { afterEach } from 'vitest'
import { server } from '@/mocks/server'

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))

afterEach(() => {
    document.body.innerHTML = ''
    server.resetHandlers()
})

afterAll(() => server.close())
