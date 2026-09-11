import { nextTick } from 'vue'
import LoginView from './LoginView.vue'
import { flushPromises, mount } from '@vue/test-utils'

const mockPush = vi.fn()
vi.mock('vue-router', () => ({
    useRouter: () => ({
        push: mockPush,
    }),
}))

const mockLogin = vi.fn()
vi.mock('@/stores/useAuthStore', () => ({
    useAuthStore: () => ({
        login: mockLogin,
    }),
}))

const waitForValidation = () => new Promise((resolve) => setTimeout(resolve, 50))

describe('LoginView', () => {
    beforeEach(() => {
        mockPush.mockClear()
        mockLogin.mockClear()
    })

    afterEach(async () => {
        await waitForValidation()
    })

    it('renders email, password and submit', () => {
        const wrapper = mount(LoginView)

        expect(wrapper.find('[data-test="email"]').exists()).toBe(true)
        expect(wrapper.find('[data-test="password"]').exists()).toBe(true)
        expect(wrapper.find('[data-test="submit-button"]').exists()).toBe(true)
    })

    it('toggles visibility without affecting existing validation error', async () => {
        const wrapper = mount(LoginView)

        const passwordInput = wrapper.find('[data-test="password"]')

        expect(passwordInput.attributes('type')).toBe('password')

        await passwordInput.trigger('blur')
        await waitForValidation()

        expect(wrapper.find('[data-test="password-error"]').text()).toBe('Password is required')

        await wrapper.find('[data-test="toggle-password"]').trigger('click')

        expect(passwordInput.attributes('type')).toBe('text')

        expect(wrapper.find('[data-test="password-error"]').text()).toBe('Password is required')
    })

    it('shows required errors on blur when fields are empty', async () => {
        const wrapper = mount(LoginView)

        const emailInput = wrapper.find('[data-test="email"]')
        const passwordInput = wrapper.find('[data-test="password"]')

        await emailInput.trigger('blur')

        await waitForValidation()

        expect(wrapper.text()).toContain('Email is required')

        await passwordInput.trigger('blur')

        await waitForValidation()

        expect(wrapper.text()).toContain('Password is required')
    })

    it('shows email format error on blur with invalid email', async () => {
        const wrapper = mount(LoginView)

        const emailInput = wrapper.find('[data-test="email"]')

        await emailInput.setValue('false email')

        await emailInput.trigger('blur')

        await waitForValidation()

        expect(wrapper.text()).toContain('Incorrect email')
    })

    it('tests submit on form with empty fields', async () => {
        const wrapper = mount(LoginView)

        await wrapper.find('[data-test="login-form"]').trigger('submit')
        await waitForValidation()

        expect(wrapper.text()).toContain('Email is required')
        expect(wrapper.text()).toContain('Password is required')
        expect(mockLogin).not.toHaveBeenCalled()
    })

    it('shows loading state during submit', async () => {
        const wrapper = mount(LoginView)

        let resolveLogin
        const loginPromise = new Promise((resolve) => {
            resolveLogin = resolve
        })

        mockLogin.mockReturnValueOnce(loginPromise)

        await wrapper.find('[data-test="email"]').setValue('test@test.com')
        await wrapper.find('[data-test="password"]').setValue('password123')
        await wrapper.find('[data-test="login-form"]').trigger('submit')

        await nextTick()

        expect(wrapper.find('[data-test="submit-button"]').attributes('disabled')).toBeDefined()
        expect(wrapper.text()).toContain('Logging in...')

        resolveLogin!({ token: 'fake-token' })

        await flushPromises()
    })

    it('tests successful scenario by clicking on submit button', async () => {
        const wrapper = mount(LoginView)

        mockLogin.mockResolvedValueOnce({ token: 'fake-jwt-token', user: { name: 'Timur' } })

        await wrapper.find('[data-test="email"]').setValue('test@test.com')
        await wrapper.find('[data-test="password"]').setValue('password123')
        await wrapper.find('[data-test="login-form"]').trigger('submit')

        await waitForValidation()

        expect(mockLogin).toHaveBeenCalledWith({ email: 'test@test.com', password: 'password123' })
        expect(mockPush).toHaveBeenCalledWith({ name: 'task-list' })
    })

    it('tests server validation error', async () => {
        const wrapper = mount(LoginView)

        mockLogin.mockRejectedValueOnce({
            type: 'validation',
            fields: {
                email: ['These credentials do not match our records'],
            },
        })

        await wrapper.find('[data-test="email"]').setValue('graveman@gmail.com')
        await wrapper.find('[data-test="password"]').setValue('password123')
        await wrapper.find('[data-test="login-form"]').trigger('submit')

        await waitForValidation()

        expect(wrapper.text()).toContain('These credentials do not match our records')
        expect(mockPush).not.toHaveBeenCalled()
    })

    it('clears email error when field value changes, regardless of validity', async () => {
        const wrapper = mount(LoginView)

        await wrapper.find('[data-test="email"]').setValue('test')
        await wrapper.find('[data-test="email"]').trigger('blur')
        await waitForValidation()

        expect(wrapper.find('[data-test="email-error"]').text()).toBe('Incorrect email')

        await wrapper.find('[data-test="email"]').setValue('ag')
        await nextTick()

        expect(wrapper.find('[data-test="email-error"]').exists()).toBe(false)
    })

    it('clears password error when field value changes, regardless of validity', async () => {
        const wrapper = mount(LoginView)

        await wrapper.find('[data-test="password"]').trigger('blur')
        await waitForValidation()

        expect(wrapper.find('[data-test="password-error"]').text()).toBe('Password is required')

        await wrapper.find('[data-test="password"]').setValue('ag')
        await nextTick()

        expect(wrapper.find('[data-test="password-error"]').exists()).toBe(false)
    })

    it('ignores unknown fields in server validation error response', async () => {
        mockLogin.mockRejectedValueOnce({
            type: 'validation',
            fields: { username: ['Some unexpected field error'] },
        })

        const wrapper = mount(LoginView)

        await wrapper.find('[data-test="email"]').setValue('graveman@gmail.com')
        await wrapper.find('[data-test="password"]').setValue('password123')
        await wrapper.find('[data-test="login-form"]').trigger('submit')
        await waitForValidation()

        expect(wrapper.text()).not.toContain('Some unexpected field error')
    })

    it('does not attempt to set field errors on non-validation errors', async () => {
        mockLogin.mockRejectedValueOnce({
            type: 'server',
            message: 'Internal server error',
        })

        const wrapper = mount(LoginView)

        await wrapper.find('[data-test="email"]').setValue('graveman@gmail.com')
        await wrapper.find('[data-test="password"]').setValue('password123')
        await wrapper.find('[data-test="login-form"]').trigger('submit')
        await waitForValidation()

        expect(wrapper.find('[data-test="email-error"]').exists()).toBe(false)
        expect(wrapper.find('[data-test="password-error"]').exists()).toBe(false)
        expect(mockPush).not.toHaveBeenCalled()
    })
})
