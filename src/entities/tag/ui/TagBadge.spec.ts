import { mount } from '@vue/test-utils'
import TagBadge from './TagBadge.vue'
import type { TagColor } from '../model/types.ts'

it('renders the tag name as its text content', () => {
    const wrapper = mount(TagBadge, {
        props: { name: 'urgent', color: 'red' },
    })

    expect(wrapper.get('[data-test="tag-badge"]').text()).toBe('urgent')
})

it('applies the hex color for the given color as background-color', () => {
    const wrapper = mount(TagBadge, {
        props: { name: 'urgent', color: 'red' },
    })

    expect(wrapper.get('[data-test="tag-badge"]').attributes('style')).toContain('background-color: rgb(229, 62, 62)')
})

it('updates the background color when the color prop changes', async () => {
    const wrapper = mount(TagBadge, {
        props: { name: 'urgent', color: 'red' },
    })

    await wrapper.setProps({ color: 'blue' })

    expect(wrapper.attributes('style')).toContain('background-color: rgb(49, 130, 206)')
})

it.each([
    ['red', 'rgb(229, 62, 62)'],
    ['orange', 'rgb(237, 137, 54)'],
    ['yellow', 'rgb(214, 158, 46)'],
    ['green', 'rgb(56, 161, 105)'],
    ['teal', 'rgb(49, 151, 149)'],
    ['blue', 'rgb(49, 130, 206)'],
    ['purple', 'rgb(128, 90, 213)'],
])('renders %s with the correct background color', (color, expectedRgb) => {
    const wrapper = mount(TagBadge, {
        props: { name: 'test', color: color as TagColor },
    })

    expect(wrapper.attributes('style')).toContain(`background-color: ${expectedRgb}`)
})