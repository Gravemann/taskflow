import { mount } from '@vue/test-utils'
import TaskFilterBar from './TaskFilterBar.vue'

it('emits update:search when the search input changes', async () => {
    const wrapper = mount(TaskFilterBar, {
        props: {
            search: '',
            priorityFilter: [],
            prioritySort: 'none',
        },
    })

    await wrapper.find('[data-test="task-filter-search"]').setValue('milk')

    expect(wrapper.emitted('update:search')).toEqual([['milk']])
})

it('renders a checkbox for each priority', () => {
    const wrapper = mount(TaskFilterBar, {
        props: { search: '', priorityFilter: [], prioritySort: 'none' },
    })

    expect(wrapper.find('[data-test="task-filter-priority-low"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="task-filter-priority-medium"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="task-filter-priority-high"]').exists()).toBe(true)
})

it('checks the checkbox for priorities included in priorityFilter', () => {
    const wrapper = mount(TaskFilterBar, {
        props: { search: '', priorityFilter: ['high'], prioritySort: 'none' },
    })

    const lowCheckbox = wrapper.find<HTMLInputElement>('[data-test="task-filter-priority-low"]')
    const highCheckbox = wrapper.find<HTMLInputElement>('[data-test="task-filter-priority-high"]')

    expect(lowCheckbox.element.checked).toBe(false)
    expect(highCheckbox.element.checked).toBe(true)
})

it('emits update:priorityFilter with the priority added when an unchecked checkbox is checked', async () => {
    const wrapper = mount(TaskFilterBar, {
        props: { search: '', priorityFilter: ['low'], prioritySort: 'none' },
    })

    await wrapper.find('[data-test="task-filter-priority-high"]').trigger('change')

    expect(wrapper.emitted('update:priorityFilter')).toEqual([[['low', 'high']]])
})

it('emits update:priorityFilter with the priority removed when a checked checkbox is unchecked', async () => {
    const wrapper = mount(TaskFilterBar, {
        props: { search: '', priorityFilter: ['low', 'high'], prioritySort: 'none' },
    })

    await wrapper.find('[data-test="task-filter-priority-low"]').trigger('change')

    expect(wrapper.emitted('update:priorityFilter')).toEqual([[['high']]])
})

it('emits update:prioritySort with asc when the ascending sort button is clicked', async () => {
    const wrapper = mount(TaskFilterBar, {
        props: { search: '', priorityFilter: [], prioritySort: 'none' },
    })

    await wrapper.find('[data-test="task-filter-sort-asc"]').trigger('click')

    expect(wrapper.emitted('update:prioritySort')).toEqual([['asc']])
})

it('emits update:prioritySort with desc when the descending sort button is clicked', async () => {
    const wrapper = mount(TaskFilterBar, {
        props: { search: '', priorityFilter: [], prioritySort: 'none' },
    })

    await wrapper.find('[data-test="task-filter-sort-desc"]').trigger('click')

    expect(wrapper.emitted('update:prioritySort')).toEqual([['desc']])
})

it('emits update:prioritySort with none when clicking the already-active asc button', async () => {
    const wrapper = mount(TaskFilterBar, {
        props: { search: '', priorityFilter: [], prioritySort: 'asc' },
    })

    await wrapper.find('[data-test="task-filter-sort-asc"]').trigger('click')

    expect(wrapper.emitted('update:prioritySort')).toEqual([['none']])
})

it('emits update:prioritySort with none when clicking the already-active desc button', async () => {
    const wrapper = mount(TaskFilterBar, {
        props: { search: '', priorityFilter: [], prioritySort: 'desc' },
    })

    await wrapper.find('[data-test="task-filter-sort-desc"]').trigger('click')

    expect(wrapper.emitted('update:prioritySort')).toEqual([['none']])
})

it('switches from asc to desc when the descending button is clicked while asc is active', async () => {
    const wrapper = mount(TaskFilterBar, {
        props: { search: '', priorityFilter: [], prioritySort: 'asc' },
    })

    await wrapper.find('[data-test="task-filter-sort-desc"]').trigger('click')

    expect(wrapper.emitted('update:prioritySort')).toEqual([['desc']])
})

it('marks the active sort button with the is-active class', () => {
    const wrapper = mount(TaskFilterBar, {
        props: { search: '', priorityFilter: [], prioritySort: 'asc' },
    })

    expect(wrapper.find('[data-test="task-filter-sort-asc"]').classes()).toContain('is-active')
    expect(wrapper.find('[data-test="task-filter-sort-desc"]').classes()).not.toContain('is-active')
})