import { mount, flushPromises } from '@vue/test-utils'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import BoardView from './BoardView.vue'
import { TasksKey } from '@/constants/injectionKeys'
import { createMockTasksContext } from '@/test-utils/mockTasksContext'
import type { Task } from '@/entities/task'
import type { List } from '@/entities/list'
import type { Tag } from '@/entities/tag'
import { computed, ref } from 'vue'

const mockPush = vi.fn()
vi.mock('vue-router', () => ({
    useRouter: () => ({
        push: mockPush,
    }),
}))

function mountBoardView(contextOverrides?: Parameters<typeof createMockTasksContext>[0]) {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
        },
    })

    const context = createMockTasksContext(contextOverrides)

    const wrapper = mount(BoardView, {
        global: {
            plugins: [[VueQueryPlugin, { queryClient }]],
            provide: {
                [TasksKey as symbol]: context,
            },
            stubs: {
                TaskAnalytics: true,
                Suspense: false,
            },
        },
    })

    return { wrapper, context }
}

it('shows the loading text while isLoading is true', () => {
    const { wrapper } = mountBoardView({ isLoading: true } as any)

    expect(wrapper.find('[data-test="loading-text"]').exists()).toBe(true)
    expect(wrapper.find('.board').exists()).toBe(false)
})

it('shows the total task count from taskStats', () => {
    const tasks = ref<Task[]>([
        { id: 1, listId: 1, title: 'a', priority: 'low', order: 0, tagIds: [] },
        { id: 2, listId: 1, title: 'b', priority: 'low', order: 1, tagIds: [] },
    ])
    const { wrapper } = mountBoardView({
        tasks,
        taskStats: computed(() => ({ total: tasks.value.length })),
    } as any)

    expect(wrapper.find('[data-test="total-count"]').text()).toContain('2')
})

it('opens the task analytics modal when the trigger button is clicked', async () => {
    const { wrapper } = mountBoardView()

    await wrapper.find('[data-test="trigger-modal-button"]').trigger('click')

    expect(document.querySelector('[data-test="modal-title"]')).not.toBeNull()

    wrapper.unmount()
})

it('closes the task analytics modal when the footer close button is clicked', async () => {
    const { wrapper } = mountBoardView()

    await wrapper.find('[data-test="trigger-modal-button"]').trigger('click')

    const closeBtn = document.querySelector('[data-test="modal-close-footer"]') as HTMLElement
    closeBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await wrapper.vm.$nextTick()

    expect(document.querySelector('[data-test="modal-title"]')).toBeNull()

    wrapper.unmount()
})

it('opens the tags modal when the manage tags button is clicked', async () => {
    const { wrapper } = mountBoardView()

    await wrapper.find('[data-test="trigger-modal-tags"]').trigger('click')

    expect(wrapper.findComponent({ name: 'TagsView' }).exists()).toBe(true)
})

it('renders a list column for each list', () => {
    const lists = ref<List[]>([
        { id: 1, boardId: 1, title: 'To do', order: 0 },
        { id: 2, boardId: 1, title: 'In progress', order: 1 },
    ])
    const { wrapper } = mountBoardView({ lists } as any)

    expect(wrapper.findAllComponents({ name: 'ListColumn' })).toHaveLength(2)
})

it('sorts done columns to the end', () => {
    const lists = ref<List[]>([
        { id: 1, boardId: 1, title: 'Done', order: 0, isDoneColumn: true },
        { id: 2, boardId: 1, title: 'To do', order: 1 },
    ])
    const { wrapper } = mountBoardView({ lists } as any)

    const columns = wrapper.findAllComponents({ name: 'ListColumn' })
    expect(columns[0].props('list').title).toBe('To do')
    expect(columns[1].props('list').title).toBe('Done')
})

it('shows the add-list button and opens the list form when clicked', async () => {
    const { wrapper } = mountBoardView()

    expect(wrapper.find('[data-test="add-list-trigger"]').exists()).toBe(true)

    await wrapper.find('[data-test="add-list-trigger"]').trigger('click')

    expect(wrapper.findComponent({ name: 'ListForm' }).exists()).toBe(true)
    expect(wrapper.find('[data-test="add-list-trigger"]').exists()).toBe(false)
})

it('calls addList and closes the form when the list form is submitted', async () => {
    const { wrapper, context } = mountBoardView()

    await wrapper.find('[data-test="add-list-trigger"]').trigger('click')
    await wrapper.findComponent({ name: 'ListForm' }).vm.$emit('submit', 'New list')

    expect(context.addList).toHaveBeenCalledWith('New list')
    expect(wrapper.findComponent({ name: 'ListForm' }).exists()).toBe(false)
})

it('closes the list form when it emits cancel', async () => {
    const { wrapper } = mountBoardView()

    await wrapper.find('[data-test="add-list-trigger"]').trigger('click')
    await wrapper.findComponent({ name: 'ListForm' }).vm.$emit('cancel')

    expect(wrapper.findComponent({ name: 'ListForm' }).exists()).toBe(false)
})

it('shows the column skeleton while a list is being created or updated', () => {
    const { wrapper } = mountBoardView({ isCreatingList: true } as any)

    expect(wrapper.find('[data-test="column-skeleton"]').exists()).toBe(true)
})

it('hides the task filter bar and board while perf test mode is active', async () => {
    const { wrapper } = mountBoardView()

    await wrapper.findComponent({ name: 'PerfTestList' }).vm.$emit('toggle-perf-tasks', true)

    expect(wrapper.findComponent({ name: 'TaskFilterBar' }).exists()).toBe(false)
    expect(wrapper.find('.board').exists()).toBe(false)
})

it('calls addTask when a list column emits add-task', async () => {
    const lists = ref<List[]>([{ id: 1, boardId: 1, title: 'To do', order: 0 }])
    const { wrapper, context } = mountBoardView({ lists } as any)

    await wrapper.findComponent({ name: 'ListColumn' }).vm.$emit('add-task', 'Buy milk', 'medium', 1)

    expect(context.addTask).toHaveBeenCalledWith('Buy milk', 'medium', 1)
})

it('calls deleteTasksByListId then deleteList when a list column emits delete-by-list-id', async () => {
    const lists = ref<List[]>([{ id: 1, boardId: 1, title: 'To do', order: 0 }])
    const context = createMockTasksContext({ lists } as any)
    vi.mocked(context.deleteTasksByListId).mockResolvedValue(undefined)

    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    })

    const wrapper = mount(BoardView, {
        global: {
            plugins: [[VueQueryPlugin, { queryClient }]],
            provide: { [TasksKey as symbol]: context },
            stubs: { TaskAnalytics: true },
        },
    })

    await wrapper.findComponent({ name: 'ListColumn' }).vm.$emit('delete-by-list-id', 1)
    await flushPromises()

    expect(context.deleteTasksByListId).toHaveBeenCalledWith(1)
    expect(context.deleteList).toHaveBeenCalledWith(1)
})

it('navigates to task detail when a list column emits select-task', async () => {
    const lists = ref<List[]>([{ id: 1, boardId: 1, title: 'To do', order: 0 }])
    const { wrapper } = mountBoardView({ lists } as any)

    await wrapper.findComponent({ name: 'ListColumn' }).vm.$emit('select-task', 5)

    expect(mockPush).toHaveBeenCalledWith({ name: 'task-detail', params: { id: 5 } })
})

it('filters tasks by search query', async () => {
    const tasks = ref<Task[]>([
        { id: 1, listId: 1, title: 'Buy milk', priority: 'low', order: 0, tagIds: [] },
        { id: 2, listId: 1, title: 'Walk dog', priority: 'low', order: 1, tagIds: [] },
    ])
    const lists = ref<List[]>([{ id: 1, boardId: 1, title: 'To do', order: 0 }])
    const { wrapper } = mountBoardView({ tasks, lists } as any)

    await wrapper.findComponent({ name: 'TaskFilterBar' }).vm.$emit('update:search', 'milk')

    const listColumn = wrapper.findComponent({ name: 'ListColumn' })
    expect(listColumn.props('tasks')).toEqual([tasks.value[0]])
})

it('filters tasks by selected priorities', async () => {
    const tasks = ref<Task[]>([
        { id: 1, listId: 1, title: 'a', priority: 'low', order: 0, tagIds: [] },
        { id: 2, listId: 1, title: 'b', priority: 'high', order: 1, tagIds: [] },
    ])
    const lists = ref<List[]>([{ id: 1, boardId: 1, title: 'To do', order: 0 }])
    const { wrapper } = mountBoardView({ tasks, lists } as any)

    await wrapper.findComponent({ name: 'TaskFilterBar' }).vm.$emit('update:priorityFilter', ['high'])

    const listColumn = wrapper.findComponent({ name: 'ListColumn' })
    expect(listColumn.props('tasks')).toEqual([tasks.value[1]])
})

it('sorts tasks by priority ascending', async () => {
    const tasks = ref<Task[]>([
        { id: 1, listId: 1, title: 'a', priority: 'high', order: 0, tagIds: [] },
        { id: 2, listId: 1, title: 'b', priority: 'low', order: 1, tagIds: [] },
    ])
    const lists = ref<List[]>([{ id: 1, boardId: 1, title: 'To do', order: 0 }])
    const { wrapper } = mountBoardView({ tasks, lists } as any)

    await wrapper.findComponent({ name: 'TaskFilterBar' }).vm.$emit('update:prioritySort', 'asc')

    const listColumn = wrapper.findComponent({ name: 'ListColumn' })
    expect(listColumn.props('tasks').map((t: Task) => t.id)).toEqual([2, 1])
})

it('removes a deleted tag from affected tasks before deleting the tag', async () => {
    const tasks = ref<Task[]>([
        { id: 1, listId: 1, title: 'a', priority: 'low', order: 0, tagIds: [1, 2] },
    ])
    const { wrapper, context } = mountBoardView({ tasks } as any)

    await wrapper.find('[data-test="trigger-modal-tags"]').trigger('click')
    await wrapper.findComponent({ name: 'TagsView' }).vm.$emit('delete-tag', 1)

    expect(context.updateTask).toHaveBeenCalledWith(1, 'a', 'low', [2])
    expect(context.deleteTag).toHaveBeenCalledWith(1)
})

it('computes usage count per tag for the tags modal', async () => {
    const tasks = ref<Task[]>([
        { id: 1, listId: 1, title: 'a', priority: 'low', order: 0, tagIds: [1] },
        { id: 2, listId: 1, title: 'b', priority: 'low', order: 1, tagIds: [1] },
    ])
    const tags = ref<Tag[]>([{ id: 1, boardId: 1, name: 'urgent', color: 'red' }])
    const { wrapper } = mountBoardView({ tasks, tags } as any)

    await wrapper.find('[data-test="trigger-modal-tags"]').trigger('click')

    const tagsView = wrapper.findComponent({ name: 'TagsView' })
    expect(tagsView.props('usageCountByTagId')).toEqual({ 1: 2 })
})