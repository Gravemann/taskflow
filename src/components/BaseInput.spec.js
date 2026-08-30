import { mount } from '@vue/test-utils'
import BaseInput from "./BaseInput.vue"

describe('BaseInput', () => {
    it('shows default placeholder if it is not passed', () => {
        const wrapper = mount(BaseInput)

        const input = wrapper.find('input')
        expect(input.attributes('placeholder')).toBe('Enter text...')
    })

    it('shows the passed placeholder value', () => {
        const wrapper = mount(BaseInput, { props: { placeholder: 'Search...' } })

        expect(wrapper.find('input').attributes('placeholder')).toBe('Search...')
    })

    it('emits update:modelValue with new value on user input', async () => {
        const wrapper = mount(BaseInput)
        const input = wrapper.find('input')

        await input.setValue('hello')

        expect(wrapper.emitted('update:modelValue')).toBeTruthy()        
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['hello'])
    })

    it('merges custom class with the base custom-input clas', () => {
        const wrapper = mount(BaseInput, { attrs: { class: 'extra-class' } })
        const input = wrapper.find('input')
        
        expect(input.classes()).toContain('custom-input')
        expect(input.classes()).toContain('extra-class')
    })

    it('focus() moves focus to the input element', () => {
        const wrapper = mount(BaseInput, { attachTo: document.body })
        wrapper.vm.focus()
        expect(document.activeElement).toBe(wrapper.find('input').element)
    })

    it('checks if non-prop attribute reaches input', () => {
        const wrapper = mount(BaseInput, { attrs: { 'data-testid': 'my-input' } })
        const input = wrapper.find('input')

        expect(input.attributes('data-testid')).toBe('my-input')
    })

    it('renders the initial modelValue in the input', () => {
        const wrapper = mount(BaseInput, { props: { modelValue: 'hello' } })

        expect(wrapper.find('input').element.value).toBe('hello')
    })
})