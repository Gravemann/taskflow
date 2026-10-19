import { mount } from '@vue/test-utils'
import BaseInputPreview from './BaseInputPreview.vue'

describe('BaseInputPreview', () => {
  it('renders without errors', () => {
    const wrapper = mount(BaseInputPreview)
    expect(wrapper.exists()).toBe(true)
  })

  it('shows placeholder text when input is empty', () => {
    const wrapper = mount(BaseInputPreview)
    const previewText = wrapper.find('[data-test="preview-text"]')
    expect(previewText.text()).not.toBe('')
  })

  it('reflects typed text in the preview', async () => {
    const wrapper = mount(BaseInputPreview)
    const input = wrapper.find('[data-test="preview-input"]')

    await input.setValue('hello world')

    const previewText = wrapper.find('[data-test="preview-text"]')
    expect(previewText.text()).toBe('hello world')
  })

  it('falls back to placeholder text after clearing input', async () => {
    const wrapper = mount(BaseInputPreview)
    const input = wrapper.find('[data-test="preview-input"]')

    await input.setValue('hello')
    await input.setValue('')

    const previewText = wrapper.find('[data-test="preview-text"]')
    expect(previewText.text()).not.toBe('')
    expect(previewText.text()).not.toBe('hello')
  })

  it('focuses the input when the focus button is clicked', async () => {
    const wrapper = mount(BaseInputPreview, {
      attachTo: document.body,
    })

    const focusButton = wrapper.find('[data-test="focus-button"]')
    await focusButton.trigger('click')

    const inputEl = wrapper.find('[data-test="preview-input"]').element
    expect(document.activeElement).toBe(inputEl)

    wrapper.unmount()
  })
})