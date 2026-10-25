import { createPinia, setActivePinia } from 'pinia'
import { useAuthStore } from './useAuthStore'
import api from '@/api/client'
import { withSetup } from '@/test-utils/withSetup'

vi.mock('@/api/client', () => ({
    default: {
        request: vi.fn(),
        post: vi.fn()
    },
}))

beforeEach(() => {
    setActivePinia(createPinia())
})

it('tests the intial state of the store', () => {
    const [auth] = withSetup(() => useAuthStore())

    expect(auth.isAuthenticated).toBe(false)
    expect(auth.token).toBe(null)
    expect(auth.user).toBe(null)
})

it('sets auth state on successful login', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({
        data: { token: 'fake-jwt-token', user: { name: 'Timur' } },
    })

    const [auth] = withSetup(() => useAuthStore())

    await auth.login({ email: 'test@test.com', password: 'password123' })

    expect(auth.token).toBe('fake-jwt-token')
    expect(auth.user).toEqual({ name: 'Timur' })
    expect(auth.isAuthenticated).toBe(true)
    expect(auth.lastLoginAt).toBeInstanceOf(Date)
    expect(auth.isLoading).toBe(false)
})

it('throws error and leaves token/user value as null when login fails', async () => {
    vi.mocked(api.post).mockRejectedValueOnce({
        isAxiosError: true,
        response: {
            status: 422,
            data: {
                message: 'Validation failed',
                errors: {
                    email: 'Email error',
                    password: 'Password error',
                },
            },
        },
    })

    const [auth] = withSetup(() => useAuthStore())

    await expect(auth.login({ email: 'test@test.com', password: 'password123' })).rejects.toEqual({
        type: 'validation',
        message: 'Validation failed',
        fields: { email: 'Email error', password: 'Password error' },
    })
    expect(auth.token).toBe(null)
    expect(auth.user).toBe(null)
    expect(auth.isLoading).toBe(false)
})

it('clears token and user but preserves lastLoginAt on logout', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({
        data: { token: 'jwt-fake-token', user: { name: 'Timur' } },
    })

    const [auth] = withSetup(() => useAuthStore())

    await auth.login({ email: 'test@test.com', password: 'password123' })

    auth.logout()

    expect(auth.token).toBe(null)
    expect(auth.user).toBe(null)
    expect(auth.lastLoginAt).toBeInstanceOf(Date)
})