import { mount } from '@vue/test-utils'
import ListColumn from './ListColumn.vue'
import type { List } from '../model/list'
import type { Task } from '@/entities/task'
import type { Tag } from '@/entities/tag'
import { defineComponent, nextTick } from 'vue'

const DraggableStub = defineComponent({
    props: {
        modelValue: { type: Array as () => Task[], required: true },
    },
    emits: ['change', 'update:modelValue'],
    template: `<ul><slot v-for="(element, index) in modelValue" :key="element.id" name="item" :element="element" :index="index" /></ul>`,
    methods: {
        simulateMove(oldIndex: number, newIndex: number) {
            const items = [...this.modelValue]
            const [moved] = items.splice(oldIndex, 1)
            items.splice(newIndex, 0, moved)
            this.$emit('update:modelValue', items)
            this.$emit('change', { moved: { element: moved, oldIndex, newIndex } })
        },
    },
})

const baseList: List = { id: 1, boardId: 1, title: 'To do', order: 0 }

const baseTasks: Task[] = [
    { id: 1, listId: 1, title: 'Buy milk', priority: 'low', order: 0, tagIds: [] },
    { id: 2, listId: 1, title: 'Walk dog', priority: 'medium', order: 1, tagIds: [] },
]

const baseTags: Tag[] = []

function mountListColumn(props: Partial<InstanceType<typeof ListColumn>['$props']> = {}) {
    return mount(ListColumn, {
        props: {
            lists: [baseList],
            list: baseList,
            tasks: baseTasks,
            tags: baseTags,
            isDeletingList: false,
            isUpdatingList: false,
            deletingListId: null,
            isFilterActive: false,
            ...props,
        },
        global: {
            stubs: {
                draggable: DraggableStub,
            },
        },
    })
}

it('renders the list title and task count', () => {
    const wrapper = mountListColumn()

    expect(wrapper.find(`[data-test="list-${baseList.id}"]`).exists()).toBe(true)
    expect(wrapper.find('[data-test="list-count"]').text()).toBe('2')
})

it('renders a task card for each task belonging to this list', () => {
    const wrapper = mountListColumn()

    expect(wrapper.findAllComponents({ name: 'TaskCard' })).toHaveLength(2)
})

it('excludes tasks belonging to other lists', () => {
    const tasks: Task[] = [
        ...baseTasks,
        { id: 3, listId: 2, title: 'Other list task', priority: 'low', order: 0, tagIds: [] },
    ]
    const wrapper = mountListColumn({ tasks })

    expect(wrapper.findAllComponents({ name: 'TaskCard' })).toHaveLength(2)
    expect(wrapper.find('[data-test="list-count"]').text()).toBe('2')
})

it('shows the add-task trigger and opens the task form when clicked', async () => {
    const wrapper = mountListColumn()

    expect(wrapper.find('[data-test="add-task-trigger"]').exists()).toBe(true)

    await wrapper.find('[data-test="add-task-trigger"]').trigger('click')

    expect(wrapper.find('[data-test="add-task-trigger"]').exists()).toBe(false)
    expect(wrapper.findComponent({ name: 'TaskForm' }).exists()).toBe(true)
})

it('emits add-task with the list id when the task form is submitted', async () => {
    const wrapper = mountListColumn()

    await wrapper.find('[data-test="add-task-trigger"]').trigger('click')
    await wrapper.findComponent({ name: 'TaskForm' }).vm.$emit('submit', 'New task', 'high', [1])

    expect(wrapper.emitted('add-task')).toEqual([['New task', 'high', baseList.id, [1]]])
})

it('closes the task form when it emits cancel', async () => {
    const wrapper = mountListColumn()

    await wrapper.find('[data-test="add-task-trigger"]').trigger('click')
    await wrapper.findComponent({ name: 'TaskForm' }).vm.$emit('cancel')

    expect(wrapper.findComponent({ name: 'TaskForm' }).exists()).toBe(false)
    expect(wrapper.find('[data-test="add-task-trigger"]').exists()).toBe(true)
})

it('emits update-task when a task card emits update', async () => {
    const wrapper = mountListColumn()

    await wrapper.findAllComponents({ name: 'TaskCard' })[0].vm.$emit('update', 1, 'renamed', 'high', [2])

    expect(wrapper.emitted('update-task')).toEqual([[1, 'renamed', 'high', [2]]])
})

it('emits move-to-done when a task card emits toggle-status', async () => {
    const wrapper = mountListColumn()

    await wrapper.findAllComponents({ name: 'TaskCard' })[0].vm.$emit('toggle-status', 1)

    expect(wrapper.emitted('move-to-done')).toEqual([[1]])
})

it('emits delete-task when a task card emits delete', async () => {
    const wrapper = mountListColumn()

    await wrapper.findAllComponents({ name: 'TaskCard' })[0].vm.$emit('delete', 1)

    expect(wrapper.emitted('delete-task')).toEqual([[1]])
})

it('emits select-task when a task card emits select', async () => {
    const wrapper = mountListColumn()

    await wrapper.findAllComponents({ name: 'TaskCard' })[0].vm.$emit('select', 1)

    expect(wrapper.emitted('select-task')).toEqual([[1]])
})

it('starts editing the title when the rename button is clicked', async () => {
    const wrapper = mountListColumn()

    await wrapper.find('[data-test="edit-list-title"]').trigger('click')

    expect(wrapper.findComponent({ name: 'ListForm' }).exists()).toBe(true)
})

it('emits update-list with the list id and new title when the rename form is submitted', async () => {
    const wrapper = mountListColumn()

    await wrapper.find('[data-test="edit-list-title"]').trigger('click')
    await wrapper.findComponent({ name: 'ListForm' }).vm.$emit('submit', 'Renamed list')

    expect(wrapper.emitted('update-list')).toEqual([[baseList.id, 'Renamed list']])
})

it('stops editing the title when the rename form emits cancel', async () => {
    const wrapper = mountListColumn()

    await wrapper.find('[data-test="edit-list-title"]').trigger('click')
    await wrapper.findComponent({ name: 'ListForm' }).vm.$emit('cancel')

    expect(wrapper.findComponent({ name: 'ListForm' }).exists()).toBe(false)
})

it('emits delete-list directly when the list has no tasks', async () => {
    const wrapper = mountListColumn({ tasks: [] })

    await wrapper.find('[data-test="delete-list"]').trigger('click')

    expect(wrapper.emitted('delete-list')).toEqual([[baseList.id]])
    expect(wrapper.find('[data-test="delete-confirmation"]').exists()).toBe(false)
})

it('shows a delete confirmation instead of emitting directly when the list has tasks', async () => {
    const wrapper = mountListColumn()

    await wrapper.find('[data-test="delete-list"]').trigger('click')

    expect(wrapper.emitted('delete-list')).toBeUndefined()
    expect(wrapper.find('[data-test="delete-confirmation"]').exists()).toBe(true)
})

it('emits delete-by-listId when the delete confirmation is accepted', async () => {
    const wrapper = mountListColumn()

    await wrapper.find('[data-test="delete-list"]').trigger('click')
    await wrapper.find('[data-test="confirm-delete-list"]').trigger('click')

    expect(wrapper.emitted('delete-by-listId')).toEqual([[baseList.id]])
})

it('cancels the delete confirmation when declined', async () => {
    const wrapper = mountListColumn()

    await wrapper.find('[data-test="delete-list"]').trigger('click')
    await wrapper.find('[data-test="cancel-delete-list"]').trigger('click')

    expect(wrapper.find('[data-test="delete-confirmation"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="list-count"]').exists()).toBe(true)
})

it('disables the confirmation buttons while the list is actually being deleted', async () => {
    const wrapper = mountListColumn({ isDeletingList: true, deletingListId: baseList.id })

    await wrapper.find('[data-test="delete-list"]').trigger('click')

    expect(wrapper.find('[data-test="confirm-delete-list"]').attributes('disabled')).toBeDefined()
    expect(wrapper.find('[data-test="cancel-delete-list"]').attributes('disabled')).toBeDefined()
    expect(wrapper.find('[data-test="confirm-delete-list"]').text()).toBe('Deleting...')
})

it('shows a skeleton header while this list is being updated and awaiting the update', async () => {
    const wrapper = mountListColumn({ isUpdatingList: true })

    await wrapper.find('[data-test="edit-list-title"]').trigger('click')
    await wrapper.findComponent({ name: 'ListForm' }).vm.$emit('submit', 'Renamed list')

    expect(wrapper.find('.skeleton-title').exists()).toBe(true)
})

it('reorders a moved task using the midpoint of its new neighbors', async () => {
    const tasks: Task[] = [
        { id: 1, listId: 1, title: 'a', priority: 'low', order: 0, tagIds: [] },
        { id: 2, listId: 1, title: 'b', priority: 'low', order: 2, tagIds: [] },
        { id: 3, listId: 1, title: 'c', priority: 'low', order: 4, tagIds: [] },
    ]
    const wrapper = mountListColumn({ tasks })

    wrapper.findComponent(DraggableStub).vm.simulateMove(2, 1)
    await nextTick()

    expect(wrapper.emitted('reorder-task')).toEqual([[3, baseList.id, 1]])
})

it('reorders a task moved to the start of the list', async () => {
    const tasks: Task[] = [
        { id: 1, listId: 1, title: 'a', priority: 'low', order: 2, tagIds: [] },
        { id: 2, listId: 1, title: 'b', priority: 'low', order: 4, tagIds: [] },
    ]
    const wrapper = mountListColumn({ tasks })

    const draggable = wrapper.findComponent(DraggableStub)
    ;(draggable.vm as unknown as { simulateMove: (o: number, n: number) => void }).simulateMove(1, 0)

    await nextTick()

    expect(wrapper.emitted('reorder-task')).toEqual([[2, baseList.id, 1]])
})

it('reorders a task moved to the end of the list', async () => {
    const tasks: Task[] = [
        { id: 1, listId: 1, title: 'a', priority: 'low', order: 2, tagIds: [] },
        { id: 2, listId: 1, title: 'b', priority: 'low', order: 4, tagIds: [] },
    ]
    const wrapper = mountListColumn({ tasks })

    const draggable = wrapper.findComponent(DraggableStub)
    ;(draggable.vm as unknown as { simulateMove: (o: number, n: number) => void }).simulateMove(0, 1)
    
    await nextTick()

    expect(wrapper.emitted('reorder-task')).toEqual([[1, baseList.id, 5]])
})

it('reorders the only task in an empty-to-one-element list to order 1', async () => {
    const tasks: Task[] = [
        { id: 1, listId: 1, title: 'a', priority: 'low', order: 0, tagIds: [] },
    ]
    const wrapper = mountListColumn({ tasks })

    wrapper.findComponent(DraggableStub).vm.simulateMove(0, 0)
    await nextTick()

    expect(wrapper.emitted('reorder-task')).toEqual([[1, baseList.id, 1]])
})

it('does not emit reorder-task when the change event has neither moved nor added', async () => {
    const wrapper = mountListColumn()

    await wrapper.findComponent(DraggableStub).vm.$emit('change', {})

    expect(wrapper.emitted('reorder-task')).toBeUndefined()
})

it('renders a flat task list without draggable when a filter is active', () => {
    const wrapper = mountListColumn({ isFilterActive: true })

    expect(wrapper.findComponent(DraggableStub).exists()).toBe(false)
    expect(wrapper.findAllComponents({ name: 'TaskCard' })).toHaveLength(2)
})

it('sorts tasks by order when no filter is active', () => {
    const tasks: Task[] = [
        { id: 1, listId: 1, title: 'second', priority: 'low', order: 1, tagIds: [] },
        { id: 2, listId: 1, title: 'first', priority: 'low', order: 0, tagIds: [] },
    ]
    const wrapper = mountListColumn({ tasks })

    const cards = wrapper.findAllComponents({ name: 'TaskCard' })
    expect(cards[0].props('title')).toBe('first')
    expect(cards[1].props('title')).toBe('second')
})