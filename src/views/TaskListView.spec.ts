import { flushPromises, mount, shallowMount } from '@vue/test-utils'
import TaskListView from './TaskListView.vue'
import { TasksKey } from '@/constants/injectionKeys'
import { createMockTasksContext } from '@/test-utils/mockTasksContext'
import { computed, defineComponent, nextTick, ref } from 'vue'
import BaseModal from '@/components/BaseModal.vue'
import { TaskCard} from '@/entities/task'

vi.mock('@/components/TaskAnalytics.vue', () => ({
    default: defineComponent({
        template: '<p>Analytics is loading</p>',
    }),
}))

describe('TaskListView', () => {
    it('renders without crushing when tasks context is provided', () => {
        const wrapper = shallowMount(TaskListView, {
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext(),
                },
            },
        })

        expect(wrapper.exists()).toBe(true)
    })

    it('checks if /*tasks are loading*/ when isLoading = true', () => {
        const wrapper = shallowMount(TaskListView, {
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext({ isLoading: ref(true) }),
                },
            },
        })

        expect(wrapper.find('[data-test="loading-text"]').exists()).toBe(true)
    })

    it('hides loading indicator when isLoading is false', () => {
        const wrapper = shallowMount(TaskListView, {
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext(),
                },
            },
        })

        expect(wrapper.find('[data-test="loading-text"]').exists()).toBe(false)
    })

    it('checks if sortedTasks is not empty, equal quantity of task cards is rendered', () => {
        const wrapper = shallowMount(TaskListView, {
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext({
                        sortedTasks: computed(() => [
                            {
                                id: 4,
                                title: 'some text',
                                status: 'todo',
                                priority: 'medium',
                            },
                            {
                                id: 5,
                                title: 'some new text',
                                status: 'done',
                                priority: 'high',
                            },
                            {
                                id: 6,
                                title: 'another text',
                                status: 'in-progress',
                                priority: 'low',
                            },
                        ]),
                    }),
                },
                stubs: {
                    ErrorBoundary: false
                }
            },
        })

        expect(wrapper.findAll('task-card-stub')).toHaveLength(3)
    })

    it('checks mark all as done checkbox', async () => {
        const allTasksDone = ref<boolean>(false)
        const wrapper = mount(TaskListView, {
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext({
                        allTasksDone,
                        sortedTasks: computed(() => [
                            {
                                id: 4,
                                title: 'some text',
                                status: 'todo',
                                priority: 'medium',
                            },
                            {
                                id: 5,
                                title: 'some new text',
                                status: 'done',
                                priority: 'high',
                            },
                            {
                                id: 6,
                                title: 'another text',
                                status: 'in-progress',
                                priority: 'low',
                            },
                        ]),
                    }),
                },
            },
        })

        await wrapper.find('[data-test="mark-all-checkbox"]').setValue(true)

        expect(allTasksDone.value).toBe(true)
    })

    it('updates parent state via v-model when typing into BaseInput', async () => {
        const wrapper = mount(TaskListView, {
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext(),
                },
            },
        })

        const input = wrapper.find('[data-test="preview-input"]')

        await input.setValue('new text')

        expect(wrapper.find('[data-test="preview-text"]')?.text()).toBe('new text')
    })

    it('focuses the BaseInput when the focus button is clicked', async () => {
        const wrapper = mount(TaskListView, {
            attachTo: document.body,
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext(),
                },
            },
        })

        await wrapper.find('[data-test="focus-button"]').trigger('click')

        const input = wrapper.find('[data-test="preview-input"]')

        expect(document.activeElement).toBe(input.element)
    })

    it('checks if addTask functions adds new task and clears textarea after', async () => {
        const addTask = vi.fn()
        const wrapper = mount(TaskListView, {
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext({ addTask }),
                },
            },
        })

        await wrapper.find('[data-test="task-textarea"]').setValue('some text')
        await wrapper.find('[data-test="task-form"]').trigger('submit')

        expect(addTask).toHaveBeenCalledWith('some text')
        expect(wrapper.find<HTMLTextAreaElement>('[data-test="task-textarea"]').element.value).toBe(
            ''
        )
    })

    it('checks if toggle status changes through TaskListView component', async () => {
        const toggleStatus = vi.fn()
        const wrapper = shallowMount(TaskListView, {
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext({
                        toggleStatus,
                        sortedTasks: computed(() => [
                            {
                                id: 4,
                                title: 'some text',
                                status: 'todo',
                                priority: 'medium',
                            },
                            {
                                id: 5,
                                title: 'some new text',
                                status: 'done',
                                priority: 'high',
                            },
                            {
                                id: 6,
                                title: 'another text',
                                status: 'in-progress',
                                priority: 'low',
                            },
                        ]),
                    }),
                },
                stubs: {
                    ErrorBoundary: false
                }
            },
        })

        wrapper.findComponent(TaskCard).vm.$emit('toggle-status', 4)

        expect(toggleStatus).toHaveBeenCalledWith(4)
    })

    it('checks if delete operation is being passed through TaskListView component', async () => {
        const onDelete = vi.fn()
        const wrapper = shallowMount(TaskListView, {
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext({
                        onDelete,
                        sortedTasks: computed(() => [
                            {
                                id: 4,
                                title: 'some text',
                                status: 'todo',
                                priority: 'medium',
                            },
                            {
                                id: 5,
                                title: 'some new text',
                                status: 'done',
                                priority: 'high',
                            },
                            {
                                id: 6,
                                title: 'another text',
                                status: 'in-progress',
                                priority: 'low',
                            },
                        ]),
                    }),
                },
                stubs: {
                    ErrorBoundary: false
                }
            },
        })

        wrapper.findComponent(TaskCard).vm.$emit('delete', 5)

        expect(onDelete).toHaveBeenCalledWith(5)
    })

    it('tests if fetchTasks() is beeing called on onMounted()', () => {
        const fetchTasks = vi.fn()
        shallowMount(TaskListView, {
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext({ fetchTasks }),
                },
            },
        })

        expect(fetchTasks).toHaveBeenCalled()
    })

    it('checks if BaseModal is rendered in DOM after clicking on Open Modal Window button', async () => {
        const wrapper = mount(TaskListView, {
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext(),
                },
                stubs: {
                    TaskAnalytics: {
                        template: '<p>Analytics is loading</p>',
                    },
                },
            },
        })

        await wrapper.find('[data-test="trigger-modal-button"]').trigger('click')

        await flushPromises()

        expect(wrapper.findComponent(BaseModal).exists()).toBe(true)
        expect(document.querySelector('[data-test="modal-title"]')?.textContent?.trim()).toBe(
            'Test'
        )
        expect(
            document.querySelector('[data-test="modal-close-footer"]')?.textContent?.trim()
        ).toBe('Close the modal')
        expect(document.querySelector('.modal-body p')?.textContent).toBe('Analytics is loading')
    })

    it('closes modal when close button is clicked', async () => {
        const wrapper = mount(TaskListView, {
            global: {
                provide: {
                    [TasksKey]: createMockTasksContext(),
                },
                stubs: {
                    TaskAnalytics: {
                        template: '<p>Analytics is loading</p>',
                    },
                },
            },
        })

        await wrapper.find('[data-test="trigger-modal-button"]').trigger('click')

        await nextTick()

        document.querySelector<HTMLElement>('[data-test="modal-close-footer"]')?.click()

        await nextTick()

        expect(document.querySelector('[data-test="modal-close-footer"]')).toBeNull()
    })
})
