import MockAdapter from 'axios-mock-adapter'
import { createPinia, setActivePinia } from 'pinia'
import api from './client'
import { useAuthStore } from '@/stores/useAuthStore'
import { withSetup } from '@/test-utils/withSetup'

let mockAxios: MockAdapter

beforeEach(() => {
    setActivePinia(createPinia())
    mockAxios = new MockAdapter(api)
})

afterEach(() => {
    mockAxios.restore()
})

it('adds Authorization header when token exists', async () => {
    const [authStore] = withSetup(() => useAuthStore())
    authStore.token = 'test-jwt-token'

    mockAxios.onGet('/test').reply(200)
    await api.get('/test')

    expect(mockAxios.history.get[0].headers?.Authorization).toBe('Bearer test-jwt-token')
})

it('does not add Authorization header when token is missing', async () => {
    withSetup(() => useAuthStore())
    mockAxios.onGet('/test').reply(200)
    await api.get('/test')

    expect(mockAxios.history.get[0].headers?.Authorization).toBeUndefined()
})

it('triggers logout on 401 response error', async () => {
    const [authStore] = withSetup(() => useAuthStore())
    const logoutSpy = vi.spyOn(authStore, 'logout')

    mockAxios.onGet('/test').reply(401)

    await expect(api.get('/test')).rejects.toThrow()

    expect(logoutSpy).toHaveBeenCalledOnce()
})

it('does not call logout on non-401 error', async () => {
    const [authStore] = withSetup(() => useAuthStore())
    const logoutSpy = vi.spyOn(authStore, 'logout')

    mockAxios.onGet('/test').reply(500)

    await expect(api.get('/test')).rejects.toThrow()

    expect(logoutSpy).not.toHaveBeenCalled()
})

it('does not call logout on successful response', async () => {
    const [authStore] = withSetup(() => useAuthStore())
    const logoutSpy = vi.spyOn(authStore, 'logout')

    mockAxios.onGet('/test').reply(200)

    await api.get('/test')

    expect(logoutSpy).not.toHaveBeenCalled()
})
