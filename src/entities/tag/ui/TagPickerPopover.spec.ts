import { mount } from '@vue/test-utils'
import TagPickerPopover from './TagPickerPopover.vue'
import type { Tag } from '../model/tag'

const tags: Tag[] = [
    { id: 1, boardId: 1, name: 'urgent', color: 'red' },
    { id: 2, boardId: 1, name: 'bug', color: 'orange' },
]

function mountPopover(props: { tags: Tag[]; selectedTagIds: number[]; position: Record<string, string> }) {
    return mount(TagPickerPopover, { props, attachTo: document.body })
}

afterEach(() => {
    document.body.innerHTML = ''
})

it('shows the empty state when there are no tags', () => {
    const wrapper = mountPopover({ tags: [], selectedTagIds: [], position: {} })

    expect(document.querySelector('[data-test="tag-picker-popover-empty"]')).not.toBeNull()

    wrapper.unmount()
})

it('does not show the empty state when there are tags', () => {
    const wrapper = mountPopover({ tags, selectedTagIds: [], position: {} })

    expect(document.querySelector('[data-test="tag-picker-popover-empty"]')).toBeNull()

    wrapper.unmount()
})

it('renders an item for each tag', () => {
    const wrapper = mountPopover({ tags, selectedTagIds: [], position: {} })

    expect(document.querySelector('[data-test="tag-picker-popover-item-1"]')).not.toBeNull()
    expect(document.querySelector('[data-test="tag-picker-popover-item-2"]')).not.toBeNull()

    wrapper.unmount()
})

it('marks selected tags with the selected class', () => {
    const wrapper = mountPopover({ tags, selectedTagIds: [2], position: {} })

    const item1 = document.querySelector('[data-test="tag-picker-popover-item-1"]')!
    const item2 = document.querySelector('[data-test="tag-picker-popover-item-2"]')!

    expect(item1.classList.contains('tag-picker-popover__item--selected')).toBe(false)
    expect(item2.classList.contains('tag-picker-popover__item--selected')).toBe(true)

    wrapper.unmount()
})

it('emits toggle with the tag id when an item is clicked', async () => {
    const wrapper = mountPopover({ tags, selectedTagIds: [], position: {} })

    const item1 = document.querySelector('[data-test="tag-picker-popover-item-1"]')! as HTMLElement
    item1.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await wrapper.vm.$nextTick()

    expect(wrapper.emitted('toggle')).toEqual([[1]])

    wrapper.unmount()
})

it('applies the position style to the popover', () => {
    const wrapper = mountPopover({ tags, selectedTagIds: [], position: { top: '10px', left: '20px' } })

    const popover = document.querySelector('[data-test="tag-picker-popover"]') as HTMLElement
    expect(popover.getAttribute('style')).toContain('top: 10px')
    expect(popover.getAttribute('style')).toContain('left: 20px')

    wrapper.unmount()
})

it('emits close when clicking outside the popover', async () => {
    const wrapper = mountPopover({ tags, selectedTagIds: [], position: {} })

    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    await wrapper.vm.$nextTick()

    expect(wrapper.emitted('close')).toHaveLength(1)

    wrapper.unmount()
})

it('does not emit close when clicking inside the popover', async () => {
    const wrapper = mountPopover({ tags, selectedTagIds: [], position: {} })

    const item1 = document.querySelector('[data-test="tag-picker-popover-item-1"]')! as HTMLElement
    item1.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    await wrapper.vm.$nextTick()

    expect(wrapper.emitted('close')).toBeUndefined()

    wrapper.unmount()
})

it('emits close when Escape is pressed', async () => {
    const wrapper = mountPopover({ tags, selectedTagIds: [], position: {} })

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()

    expect(wrapper.emitted('close')).toHaveLength(1)

    wrapper.unmount()
})