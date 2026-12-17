import { mount } from '@vue/test-utils'
import TagsView from './TagsView.vue'
import type { Tag } from '../model/tag'

const tags: Tag[] = [
    { id: 1, boardId: 1, name: 'urgent', color: 'red' },
    { id: 2, boardId: 1, name: 'bug', color: 'orange' },
]

it('shows the empty state when there are no tags and no form is open', () => {
    const wrapper = mount(TagsView, { props: { tags: [] } })

    expect(wrapper.find('[data-test="tags-view-empty"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="tags-view-list"]').exists()).toBe(false)
})

it('renders a row for each tag', () => {
    const wrapper = mount(TagsView, { props: { tags } })

    expect(wrapper.find('[data-test="tags-view-row-1"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="tags-view-row-2"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="tags-view-empty"]').exists()).toBe(false)
})

it('does not show a usage count when usageCountByTagId is not provided', () => {
    const wrapper = mount(TagsView, { props: { tags } })

    expect(wrapper.find('[data-test="tags-view-usage-1"]').exists()).toBe(false)
})

it('shows the usage count for each tag when usageCountByTagId is provided', () => {
    const wrapper = mount(TagsView, {
        props: { tags, usageCountByTagId: { 1: 3 } },
    })

    expect(wrapper.find('[data-test="tags-view-usage-1"]').text()).toBe('3 tasks')
    expect(wrapper.find('[data-test="tags-view-usage-2"]').text()).toBe('0 tasks')
})

it('opens the create form when the create button is clicked', async () => {
    const wrapper = mount(TagsView, { props: { tags: [] } })

    await wrapper.find('[data-test="tags-view-create-button"]').trigger('click')

    expect(wrapper.find('[data-test="tags-view-form"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="tags-view-create-button"]').exists()).toBe(false)
})

it('emits create-tag with the form payload when creating a new tag', async () => {
    const wrapper = mount(TagsView, { props: { tags: [] } })

    await wrapper.find('[data-test="tags-view-create-button"]').trigger('click')
    await wrapper.findComponent({ name: 'TagForm' }).vm.$emit('submit', { name: 'urgent', color: 'red' })

    expect(wrapper.emitted('create-tag')).toEqual([['urgent', 'red']])
    expect(wrapper.find('[data-test="tags-view-form"]').exists()).toBe(false)
})

it('opens the edit form with the selected tag when the edit button is clicked', async () => {
    const wrapper = mount(TagsView, { props: { tags } })

    await wrapper.find('[data-test="tags-view-edit-1"]').trigger('click')

    expect(wrapper.find('[data-test="tags-view-form"]').exists()).toBe(true)
    expect(wrapper.findComponent({ name: 'TagForm' }).props('tag')).toEqual(tags[0])
})

it('emits update-tag with the form payload when editing an existing tag', async () => {
    const wrapper = mount(TagsView, { props: { tags } })

    await wrapper.find('[data-test="tags-view-edit-1"]').trigger('click')
    await wrapper.findComponent({ name: 'TagForm' }).vm.$emit('submit', { id: 1, name: 'renamed', color: 'blue' })

    expect(wrapper.emitted('update-tag')).toEqual([[1, 'renamed', 'blue']])
})

it('closes the form when the form emits cancel', async () => {
    const wrapper = mount(TagsView, { props: { tags: [] } })

    await wrapper.find('[data-test="tags-view-create-button"]').trigger('click')
    await wrapper.findComponent({ name: 'TagForm' }).vm.$emit('cancel')

    expect(wrapper.find('[data-test="tags-view-form"]').exists()).toBe(false)
})

it('shows a delete confirmation when the delete button is clicked', async () => {
    const wrapper = mount(TagsView, { props: { tags } })

    await wrapper.find('[data-test="tags-view-delete-1"]').trigger('click')

    expect(wrapper.find('[data-test="tags-view-confirm-1"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="tags-view-edit-1"]').exists()).toBe(false)
})

it('emits delete-tag when the confirmation is accepted', async () => {
    const wrapper = mount(TagsView, { props: { tags } })

    await wrapper.find('[data-test="tags-view-delete-1"]').trigger('click')
    await wrapper.find('[data-test="tags-view-confirm-yes-1"]').trigger('click')

    expect(wrapper.emitted('delete-tag')).toEqual([[1]])
    expect(wrapper.find('[data-test="tags-view-confirm-1"]').exists()).toBe(false)
})

it('does not emit delete-tag when the confirmation is declined', async () => {
    const wrapper = mount(TagsView, { props: { tags } })

    await wrapper.find('[data-test="tags-view-delete-1"]').trigger('click')
    await wrapper.find('[data-test="tags-view-confirm-no-1"]').trigger('click')

    expect(wrapper.emitted('delete-tag')).toBeUndefined()
    expect(wrapper.find('[data-test="tags-view-confirm-1"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="tags-view-edit-1"]').exists()).toBe(true)
})

it('closes the delete confirmation and opens the create form when create is clicked', async () => {
    const wrapper = mount(TagsView, { props: { tags } })

    await wrapper.find('[data-test="tags-view-delete-1"]').trigger('click')
    expect(wrapper.find('[data-test="tags-view-confirm-1"]').exists()).toBe(true)

    await wrapper.find('[data-test="tags-view-create-button"]').trigger('click')

    expect(wrapper.find('[data-test="tags-view-confirm-1"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="tags-view-form"]').exists()).toBe(true)
})

it('closes the delete confirmation when edit is clicked for another tag', async () => {
    const wrapper = mount(TagsView, { props: { tags } })

    await wrapper.find('[data-test="tags-view-delete-1"]').trigger('click')
    await wrapper.find('[data-test="tags-view-edit-2"]').trigger('click')

    expect(wrapper.find('[data-test="tags-view-confirm-1"]').exists()).toBe(false)
    expect(wrapper.findComponent({ name: 'TagForm' }).props('tag')).toEqual(tags[1])
})