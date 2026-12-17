import TaskCard from './TaskCard.vue'
import { mount } from '@vue/test-utils'
import type { Tag } from '@/entities/tag'

describe('TaskCard', () => {
    it('checks that card correctly appears in DOM with valid title and priority', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                isDone: false,
                priority: 'medium',
                tags: [],
            },
        })

        expect(wrapper.find('[data-test="task-title"]').text()).toContain('test title')
        expect(wrapper.find('[data-test="task-title"]').text()).toContain('medium')
    })

    it('applies the is-done class when isDone is true', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                isDone: true,
                priority: 'medium',
                tags: [],
            },
        })

        expect(wrapper.find('[data-test="task-title"]').classes()).toContain('is-done')
    })

    it('does not apply the is-done class when isDone is false', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                isDone: false,
                priority: 'medium',
                tags: [],
            },
        })

        expect(wrapper.find('[data-test="task-title"]').classes()).not.toContain('is-done')
    })

    it('shows the status button when the task is not done', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                isDone: false,
                priority: 'medium',
                tags: [],
            },
        })

        expect(wrapper.find('[data-test="btn-status"]').exists()).toBe(true)
    })

    it('hides the status button when the task is already done', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                isDone: true,
                priority: 'medium',
                tags: [],
            },
        })

        expect(wrapper.find('[data-test="btn-status"]').exists()).toBe(false)
    })

    it('tests that toggle-status emits with valid id', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                isDone: false,
                priority: 'medium',
                tags: [],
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
                isDone: false,
                priority: 'medium',
                tags: [],
            },
        })

        wrapper.find('[data-test="btn-delete"]').trigger('click')

        expect(wrapper.emitted('delete')![0]).toEqual([1])
    })

    it('checks that clicking the card emits select event', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                isDone: false,
                priority: 'medium',
                tags: [],
            },
        })

        wrapper.find('[data-test="task-card"]').trigger('click')

        expect(wrapper.emitted('select')).toHaveLength(1)
        expect(wrapper.emitted('select')![0]).toEqual([1])
    })

    it('checks that clicking btn-delete or btn-status does not trigger select', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                isDone: false,
                priority: 'medium',
                tags: [],
            },
        })

        wrapper.find('[data-test="btn-delete"]').trigger('click')
        wrapper.find('[data-test="btn-status"]').trigger('click')

        expect(wrapper.emitted('select')).toBeUndefined()
    })

    it('emits edit-start and shows the form when btn-edit is clicked', async () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                isDone: false,
                priority: 'medium',
                tags: [],
            },
        })

        await wrapper.find('[data-test="btn-edit"]').trigger('click')

        expect(wrapper.emitted('edit-start')![0]).toEqual([1])
        expect(wrapper.find('[data-test="task-title"]').exists()).toBe(false)
    })

    it('does not show the tags column when the task has no tags', () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                isDone: false,
                priority: 'medium',
                tags: [],
                tagIds: [],
            },
        })

        expect(wrapper.find('[data-test="tags-column"]').exists()).toBe(false)
    })

    it('shows up to 3 tags and a +N counter for the rest', () => {
        const tags: Tag[] = [
            { id: 1, name: 'urgent', color: 'red', boardId: 1 },
            { id: 2, name: 'backend', color: 'blue', boardId: 1 },
            { id: 3, name: 'bug', color: 'orange', boardId: 1 },
            { id: 4, name: 'frontend', color: 'green', boardId: 1 },
        ]

        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                isDone: false,
                priority: 'medium',
                tags,
                tagIds: [1, 2, 3, 4],
            },
        })

        expect(wrapper.find('[data-test="tags-column"]').exists()).toBe(true)
        expect(wrapper.findAllComponents({ name: 'TagBadge' })).toHaveLength(3)
        expect(wrapper.find('[data-test="tags-more"]').text()).toBe('+1')
    })


    it('does not emit select when interacting with the form in edit mode', async () => {
        const wrapper = mount(TaskCard, {
            props: {
                id: 1,
                title: 'test title',
                isDone: false,
                priority: 'medium',
                tags: [],
            },
        })

        await wrapper.find('[data-test="btn-edit"]').trigger('click')
        await wrapper.find('[data-test="task-form"]').trigger('click')

        expect(wrapper.emitted('select')).toBeUndefined()
    })
})