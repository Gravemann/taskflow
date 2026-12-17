import { mount } from '@vue/test-utils'
import BaseButton from './BaseButton.vue'

describe('BaseButton', () => {
  it('renders slot content', () => {
    const wrapper = mount(BaseButton, {
      slots: { default: 'Click me' },
    })
    expect(wrapper.text()).toBe('Click me')
  })

  it('renders as a native button element', () => {
    const wrapper = mount(BaseButton)
    expect(wrapper.element.tagName).toBe('BUTTON')
  })

  it('defaults to type="button" and variant="primary"', () => {
    const wrapper = mount(BaseButton)
    expect(wrapper.attributes('type')).toBe('button')
    expect(wrapper.classes()).toContain('base-btn--primary')
  })

  it('applies the given type attribute', () => {
    const wrapper = mount(BaseButton, {
      props: { type: 'submit' },
    })
    expect(wrapper.attributes('type')).toBe('submit')
  })

  it.each([
    'primary',
    'danger',
    'warning',
    'ghost',
    'outline',
    'dark',
    'dashed',
    'icon',
    'action'
  ] as const)('applies the base-btn--%s class for variant="%s"', (variant) => {
    const wrapper = mount(BaseButton, {
      props: { variant },
    })
    expect(wrapper.classes()).toContain(`base-btn--${variant}`)
  })

  it('is not disabled by default', () => {
    const wrapper = mount(BaseButton)
    expect(wrapper.attributes('disabled')).toBeUndefined()
  })

  it('applies the disabled attribute when disabled is true', () => {
    const wrapper = mount(BaseButton, {
      props: { disabled: true },
    })
    expect(wrapper.attributes('disabled')).toBeDefined()
  })

  it('emits a click event when clicked', async () => {
    const wrapper = mount(BaseButton)
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeTruthy()
  })

  it('does not emit a click event when disabled', async () => {
    const wrapper = mount(BaseButton, {
      props: { disabled: true },
    })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeFalsy()
  })
})