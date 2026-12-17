import { useRoute } from 'vue-router'
import { mount, RouterLinkStub } from '@vue/test-utils'
import { TasksKey } from '@/constants/injectionKeys'
import { createMockTasksContext } from '@/test-utils/mockTasksContext'
import { ref } from 'vue'
import type { Task } from '@/entities/task/model/task.ts'
import type { List } from '@/entities/list'
import type { Tag } from '@/entities/tag'
import TaskDetailView from './TaskDetailView.vue'

vi.mock('vue-router', () => ({
    useRoute: vi.fn(),
}))

const mockUseRoute = vi.mocked(useRoute)

describe('TaskDetailview', () => {
    const mockTasks: Task[] = [
        { id: 1, listId: 1, title: 'First task', priority: 'low', order: 0, tagIds: [1] },
        { id: 2, listId: 2, title: 'Second task', priority: 'medium', order: 0, tagIds: [] },
    ]

    const mockLists: List[] = [
        { id: 1, boardId: 1, title: 'To do', order: 0 },
        { id: 2, boardId: 1, title: 'Done', order: 1, isDoneColumn: true },
    ]

    const mockTags: Tag[] = [
        { id: 1, name: 'urgent', color: 'red', boardId: 1 },
    ]

    function mountDetail(idParam: string) {
        mockUseRoute.mockReturnValue({
            params: { id: idParam },
        } as unknown as ReturnType<typeof useRoute>)

        return mount(TaskDetailView, {
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext({
                        tasks: ref(mockTasks),
                        lists: ref(mockLists),
                        tags: ref(mockTags),
                    }),
                },
                stubs: {
                    RouterLink: RouterLinkStub,
                },
            },
        })
    }

    it('renders title, list title, priority and tags for the given id', () => {
        const wrapper = mountDetail('1')

        expect(wrapper.find('[data-test="task-title"]').text()).toBe('First task')
        expect(wrapper.find('[data-test="task-list-title"]').text()).toBe('To do')
        expect(wrapper.find('[data-test="task-priority"]').text()).toBe('low')
        expect(wrapper.find('[data-test="task-tags"]').exists()).toBe(true)
        expect(wrapper.findComponent(RouterLinkStub).props().to).toEqual({ name: 'board' })
    })

    it('renders the correct task when id points to a different task', () => {
        const wrapper = mountDetail('2')

        expect(wrapper.find('[data-test="task-title"]').text()).toBe('Second task')
        expect(wrapper.find('[data-test="task-list-title"]').text()).toBe('Done')
        expect(wrapper.find('[data-test="task-priority"]').text()).toBe('medium')
        expect(wrapper.find('[data-test="task-tags-empty"]').exists()).toBe(true)
        expect(wrapper.findComponent(RouterLinkStub).props().to).toEqual({ name: 'board' })
    })

    it('shows not found message when no task matches the id', () => {
        const wrapper = mountDetail('3')

        expect(wrapper.find('[data-test="task-detail-card"]').exists()).toBe(false)
        expect(wrapper.find('[data-test="not-found-text"]').text()).toBe('Task not found.')
        expect(wrapper.findComponent(RouterLinkStub).props().to).toEqual({ name: 'board' })
    })
})
