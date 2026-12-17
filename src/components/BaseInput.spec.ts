import { mount } from '@vue/test-utils'
import BaseInput from './BaseInput.vue'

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

    it('merges custom class with the base custom-input class', () => {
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

    it('renders a numeric initial modelValue in the input', () => {
        const wrapper = mount(BaseInput, { props: { modelValue: 42, type: 'number' } })

        expect(wrapper.find('input').element.value).toBe('42')
    })

    it('emits update:modelValue with a numeric value when type is number', async () => {
        const wrapper = mount(BaseInput, { props: { type: 'number' } })
        const input = wrapper.find('input')

        await input.setValue('99')

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([99])
    })

    it('passes through multiple native attributes at once (type, maxlength) alongside custom class merging', () => {
        const wrapper = mount(BaseInput, {
            attrs: { type: 'email', maxlength: '40', class: 'extra-class' },
        })
        const input = wrapper.find('input')

        expect(input.attributes('type')).toBe('email')
        expect(input.attributes('maxlength')).toBe('40')
        expect(input.classes()).toContain('extra-class')
    })

    it('passes through the disabled attribute', () => {
        const wrapper = mount(BaseInput, { attrs: { disabled: true } })

        expect(wrapper.find('input').attributes('disabled')).toBeDefined()
    })
})
