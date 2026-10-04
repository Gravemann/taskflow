import { mount } from "@vue/test-utils"
import ToggleAllCheckbox from "./ToggleAllCheckbox.vue"

describe('ToggleAllCheckbox', () => {
    it('smoke test, cheching the render', () => {
        const wrapper = mount(ToggleAllCheckbox, {
            props: {
                modelValue: false
            }
        })

        expect(wrapper.find('[data-test="toggle-container"]').exists()).toBe(true)
    })

    it('renders unchecked when modelValue is false', () => {
        const wrapper = mount(ToggleAllCheckbox, {
            props: {
                modelValue: false
            }
        })

        const checkbox = wrapper.find<HTMLInputElement>('[data-test="mark-all-checkbox"]')

        expect(checkbox.element.checked).toBe(false)
    })

    it('renders checked when modelValue is true', () => {
        const wrapper = mount(ToggleAllCheckbox, {
            props: {
                modelValue: true
            }
        })

        const checkbox = wrapper.find<HTMLInputElement>('[data-test="mark-all-checkbox"]')

        expect(checkbox.element.checked).toBe(true)
    })

    it('checks effect of emit on the parent component', async () => {
        const wrapper = mount(ToggleAllCheckbox, {
            props: {
                modelValue: false
            }
        })

        await wrapper.find('[data-test="mark-all-checkbox"]').setValue(true)

        expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
        expect(wrapper.emitted('update:modelValue')![0]).toEqual([true])
    })


})