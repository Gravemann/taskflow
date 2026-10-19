import { mount } from "@vue/test-utils"
import ErrorBoundary from "./ErrorBoundary.vue"
import { defineComponent, h, nextTick } from "vue"

describe('ErrorBoundary', () => {
    it('renders slot content when there is no error', () => {
        const wrapper = mount(ErrorBoundary, {
            slots: {
                default: '<div class="child">OK</div>'
            }
        })

        expect(wrapper.find('.child').exists()).toBe(true)
        expect(wrapper.find('[data-test="default-error-boundary"]').exists()).toBe(false)
    })

    it('shows fallback slot default content when no custom #fallback is provided', async () => {
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

        const errorComponent = defineComponent({
            setup() {
                throw new Error('error')
            },
            render: () => h('div')
        })

        const wrapper = mount(ErrorBoundary, {
            slots: {
                default: () => h(errorComponent)
            }
        })

        await nextTick()

        expect(wrapper.find('[data-test="default-error-boundary"]').exists()).toBe(true)
        
        errorSpy.mockRestore()
    })

    it('shows custom #fallback slot content when provided', async () => {
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

        const errorComponent = defineComponent({
            setup() {
                throw new Error('error')
            },
            render: () => h('div')
        })

        const wrapper = mount(ErrorBoundary, {
            slots: {
                default: () => h(errorComponent),
                fallback: '<p class="custom">Custom error</p>'
            }
        })

        await nextTick()

        expect(wrapper.find('.custom').exists()).toBe(true)
        expect(wrapper.find('[data-test="default-error-boundary"]').exists()).toBe(false)
        expect(wrapper.find('.custom').text()).toBe('Custom error')

        errorSpy.mockRestore()
    })
})