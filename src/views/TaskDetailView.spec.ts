import { useRoute } from 'vue-router'
import { mount, RouterLinkStub } from '@vue/test-utils'
import { TasksKey } from '@/constants/injectionKeys'
import { createMockTasksContext } from '@/test-utils/mockTasksContext'
import { ref } from 'vue'
import type { Task } from '@/entities/task/model/task.ts'
import TaskDetailView from './TaskDetailView.vue'

vi.mock('vue-router', () => ({
    useRoute: vi.fn(),
}))

const mockUseRoute = vi.mocked(useRoute)

describe('TaskDetailview', () => {
    const mockTasks: Task[] = [
        { id: 1, title: 'First task', status: 'todo', priority: 'low' },
        { id: 2, title: 'Second task', status: 'in-progress', priority: 'medium' },
    ]

    it('renders title, status and priority for the given id', () => {
        mockUseRoute.mockReturnValue({
            params: { id: '1' },
        } as unknown as ReturnType<typeof useRoute>)

        const wrapper = mount(TaskDetailView, {
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext({
                        tasks: ref(mockTasks),
                    }),
                },
                stubs: {
                    RouterLink: RouterLinkStub,
                },
            },
        })

        expect(wrapper.find('[data-test="task-title"]').text()).toBe('First task')
        expect(wrapper.find('[data-test="task-status"]').text()).toContain('todo')
        expect(wrapper.find('[data-test="task-priority"]').text()).toBe('low')
        expect(wrapper.findComponent(RouterLinkStub).props().to).toEqual({ name: 'task-list' })
    })

    it('renders the correct task when id points to a different task', () => {
        mockUseRoute.mockReturnValue({
            params: { id: '2' },
        } as unknown as ReturnType<typeof useRoute>)

        const wrapper = mount(TaskDetailView, {
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext({
                        tasks: ref(mockTasks),
                    }),
                },
                stubs: {
                    RouterLink: RouterLinkStub,
                },
            },
        })

        expect(wrapper.find('[data-test="task-title"]').text()).toBe('Second task')
        expect(wrapper.find('[data-test="task-status"]').text()).toContain('in-progress')
        expect(wrapper.find('[data-test="task-priority"]').text()).toBe('medium')
        expect(wrapper.findComponent(RouterLinkStub).props().to).toEqual({ name: 'task-list' })
    })

    it('shows not found message when no task matches the id', () => {
        mockUseRoute.mockReturnValue({
            params: { id: '3' },
        } as unknown as ReturnType<typeof useRoute>)

        const wrapper = mount(TaskDetailView, {
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext({
                        tasks: ref(mockTasks),
                    }),
                },
                stubs: {
                    RouterLink: RouterLinkStub,
                },
            },
        })

        expect(wrapper.find('[data-test="task-detail-card"]').exists()).toBe(false)
        expect(wrapper.find('[data-test="not-found-text"]').text()).toBe('Task not found.')
        expect(wrapper.findComponent(RouterLinkStub).props().to).toEqual({ name: 'task-list' })
    })
})
