import { beforeEach } from 'node:test'
import TaskCard from './TaskCard.vue'
import { mount } from '@vue/test-utils'

const mockPush = vi.fn()

vi.mock('vue-router', () => ({
    useRouter: () => ({
        push: mockPush,
    }),
}))

beforeEach(() => {
    mockPush.mockClear()
})

describe('TaskCard', () => {
    it('checks that card correctly appears in DOM with valid title and priority', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                status: 'in-progress',
                priority: 'medium',
            },
        })

        expect(wrapper.find('[data-test="task-title"]').text()).toContain('test title')
        expect(wrapper.find('[data-test="task-title"]').text()).toContain('medium')
    })

    it('checks that is-done class is applied when status is done', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                status: 'done',
                priority: 'medium',
            },
        })

        expect(wrapper.find('[data-test="task-title"]').classes()).toContain('is-done')
    })

    it('checks that is-done class is not applied when status is not done', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                status: 'todo',
                priority: 'medium',
            },
        })

        expect(wrapper.find('[data-test="task-title"]').classes()).not.toContain('is-done')
    })

    it('checks that btn-status-done is applied when status is done', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                status: 'done',
                priority: 'medium',
            },
        })

        expect(wrapper.find('[data-test="btn-status"]').classes()).toContain('btn-status-done')
    })

    it('checks that btn-status-done is not applied when status is not done', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                status: 'todo',
                priority: 'medium',
            },
        })

        expect(wrapper.find('[data-test="btn-status"]').classes()).not.toContain('btn-status-done')
    })

    it('tests that toggleStatus emits with valid id', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                status: 'todo',
                priority: 'medium',
            },
        })

        wrapper.find('[data-test="btn-status"]').trigger('click')

        expect(wrapper.emitted('toggle-status')![0]).toEqual([1])
    })

    it('tests that delete emits with valid id', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                status: 'todo',
                priority: 'medium',
            },
        })

        wrapper.find('[data-test="btn-delete"]').trigger('click')

        expect(wrapper.emitted('delete')![0]).toEqual([1])
    })

    it('checks that clicking the card navigates to task detail', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                status: 'todo',
                priority: 'medium',
            },
        })

        wrapper.find('.task-card').trigger('click')

        expect(mockPush).toHaveBeenCalledWith({ name: 'task-detail', params: { id: 1 } })
    })

    it('checks that clicking .btn-status or .btn-delete does not trigger goToDetail', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                status: 'todo',
                priority: 'medium',
            },
        })

        wrapper.find('[data-test="btn-delete"]').trigger('click')
        wrapper.find('[data-test="btn-status"]').trigger('click')

        expect(mockPush).not.toHaveBeenCalled()
    })
})
