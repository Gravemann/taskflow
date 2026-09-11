import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import App from './App.vue'
import { useAuthStore } from '@/stores/useAuthStore'
import { defineComponent, inject, nextTick } from 'vue'
import { TasksKey, type TasksContext } from '@/constants/injectionKeys.ts'

const mockPush = vi.fn()
vi.mock('vue-router', () => ({
    useRouter: () => ({
        push: mockPush,
    }),
}))

let injectedContext: TasksContext | undefined

const TasksInjectSpy = defineComponent({
    setup() {
        injectedContext = inject(TasksKey)
        return () => null
    },
})

beforeEach(() => {
    mockPush.mockClear()
    setActivePinia(createPinia())
    injectedContext = undefined
})

describe('App', () => {
    it('tests that header is missing when user is unauthorized', () => {
        const wrapper = mount(App, {
            global: {
                stubs: {
                    RouterView: true,
                },
            },
        })

        const authStore = useAuthStore()

        expect(authStore.isAuthenticated).toBe(false)
        expect(wrapper.find('[data-test="app-header"]').exists()).toBe(false)
    })

    it('tests that header is rendered when user is authenticated', async () => {
        const wrapper = mount(App, {
            global: {
                stubs: {
                    RouterView: true,
                },
            },
        })

        const authStore = useAuthStore()

        authStore.$patch({ token: 'fake-token', user: { name: 'Timur' } })

        await nextTick()

        expect(authStore.isAuthenticated).toBe(true)
        expect(wrapper.find('[data-test="app-header"]').exists()).toBe(true)
    })

    it('tests that user name is rendered correctly', async () => {
        const wrapper = mount(App, {
            global: {
                stubs: {
                    RouterView: true,
                },
            },
        })

        const authStore = useAuthStore()
        authStore.$patch({ token: 'fake-token', user: { name: 'Timur' } })
        await nextTick()

        expect(wrapper.find('[data-test="user-name"]').text()).toBe('Timur')
    })

    it('shows fallback "User" when user has no name', async () => {
        const wrapper = mount(App, {
            global: {
                stubs: {
                    RouterView: true,
                },
            },
        })

        const authStore = useAuthStore()
        authStore.$patch({ token: 'fake-token', user: { name: '' } })
        await nextTick()

        expect(wrapper.find('[data-test="user-name"]').text()).toBe('User')
    })

    it('calls logout and redirects to login on logout button click', async () => {
        const wrapper = mount(App, {
            global: {
                stubs: {
                    RouterView: true,
                },
            },
        })

        const authStore = useAuthStore()
        authStore.$patch({ token: 'fake-token', user: { name: 'Timur' } })
        await nextTick()

        await wrapper.find('[data-test="logout-button"]').trigger('click')

        expect(authStore.isAuthenticated).toBe(false)
        expect(mockPush).toHaveBeenCalledWith({ name: 'login' })
    })

    it('provides tasks context accessible to child components', () => {
        mount(App, {
            global: {
                stubs: {
                    RouterView: TasksInjectSpy,
                },
            },
        })

        expect(injectedContext).toBeDefined()

        if (injectedContext) {
            expect(typeof injectedContext.addTask).toBe('function')
            expect(injectedContext.taskStats.value).toEqual({
                total: 0,
                done: 0,
                inProgress: 0,
                todo: 0,
            })
        }
    })
})
