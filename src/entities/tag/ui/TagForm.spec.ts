import { mount } from '@vue/test-utils'
import TagForm from './TagForm.vue'

it('renders empty name input and first color selected when no tag is passed', () => {
    const wrapper = mount(TagForm)

    const input = wrapper.get<HTMLInputElement>('[data-test="tag-form-name-input"]')
    expect(input.element.value).toBe('')

    const selectedSwatch = wrapper.find('.color-swatch.is-selected')
    expect(selectedSwatch.attributes('aria-label')).toBe('Color: red')
})

it('pre-fills name and color when a tag is passed', () => {
    const wrapper = mount(TagForm, {
        props: {
            tag: { id: 1, boardId: 1, name: 'urgent', color: 'blue' },
        },
    })

    const input = wrapper.get<HTMLInputElement>('[data-test="tag-form-name-input"]')
    expect(input.element.value).toBe('urgent')

    expect(wrapper.find('[data-test="tag-form-color-blue"]').classes()).toContain('is-selected')
})

it('shows "Create" on the submit button when no tag is passed', () => {
    const wrapper = mount(TagForm)

    expect(wrapper.get('[data-test="tag-form-submit"]').text()).toBe('Create')
})

it('shows "Save" on the submit button when a tag is passed', () => {
    const wrapper = mount(TagForm, {
        props: {
            tag: { id: 1, boardId: 1, name: 'urgent', color: 'blue' },
        },
    })

    expect(wrapper.get('[data-test="tag-form-submit"]').text()).toBe('Save')
})

it('disables the submit button when the name is empty', () => {
    const wrapper = mount(TagForm)

    expect(wrapper.get('[data-test="tag-form-submit"]').attributes('disabled')).toBeDefined()
})

it('enables the submit button once a name is entered', async () => {
    const wrapper = mount(TagForm)

    await wrapper.get('[data-test="tag-form-name-input"]').setValue('urgent')

    expect(wrapper.get('[data-test="tag-form-submit"]').attributes('disabled')).toBeUndefined()
})

it('updates the preview badge as the name is typed', async () => {
    const wrapper = mount(TagForm)

    await wrapper.get('[data-test="tag-form-name-input"]').setValue('urgent')

    expect(wrapper.get('[data-test="tag-form-preview"]').text()).toBe('urgent')
})

it('shows a placeholder preview name when the name is empty', () => {
    const wrapper = mount(TagForm)

    expect(wrapper.get('[data-test="tag-form-preview"]').text()).toBe('Tag preview')
})

it('selects a color when its swatch is clicked', async () => {
    const wrapper = mount(TagForm)

    const blueSwatch = wrapper.get('[data-test="tag-form-color-blue"]')
    await blueSwatch.trigger('click')

    expect(blueSwatch.classes()).toContain('is-selected')
    expect(wrapper.findComponent({ name: 'TagBadge' }).props('color')).toBe('blue')
})

it('emits submit with trimmed name and selected color when the form is submitted', async () => {
    const wrapper = mount(TagForm)

    await wrapper.get('[data-test="tag-form-name-input"]').setValue('  urgent  ')
    await wrapper.find('form').trigger('submit.prevent')

    expect(wrapper.emitted('submit')).toHaveLength(1)
    expect(wrapper.emitted('submit')![0][0]).toEqual({
        name: 'urgent',
        color: 'red',
    })
})

it('includes the tag id in the submit payload when editing an existing tag', async () => {
    const wrapper = mount(TagForm, {
        props: {
            tag: { id: 7, boardId: 1, name: 'urgent', color: 'blue' },
        },
    })

    await wrapper.find('form').trigger('submit.prevent')

    expect(wrapper.emitted('submit')![0][0]).toEqual({
        id: 7,
        name: 'urgent',
        color: 'blue',
    })
})

it('does not emit submit when the name is empty or only whitespace', async () => {
    const wrapper = mount(TagForm)

    await wrapper.get('[data-test="tag-form-name-input"]').setValue('   ')
    await wrapper.get('[data-test="tag-form"]').trigger('submit.prevent')

    expect(wrapper.emitted('submit')).toBeUndefined()
})

it('emits cancel when the cancel button is clicked', async () => {
    const wrapper = mount(TagForm)

    await wrapper.get('[data-test="tag-form-cancel"]').trigger('click')

    expect(wrapper.emitted('cancel')).toHaveLength(1)
})
