import { mount } from '@vue/test-utils'
import TaskForm from './TaskForm.vue'
import type { Tag } from '@/entities/tag'

const tags: Tag[] = [
    { id: 1, name: 'urgent', color: 'red', boardId: 1 },
    { id: 2, name: 'bug', color: 'orange', boardId: 1 },
]

describe('TaskForm', () => {
    it('renders the form', () => {
        const wrapper = mount(TaskForm, {
            props: { tags },
        })

        expect(wrapper.find('[data-test="task-form"]').exists()).toBe(true)
    })

    it('does not emit submit when title is empty', async () => {
        const wrapper = mount(TaskForm, {
            props: { tags },
        })

        await wrapper.find('[data-test="task-form"]').trigger('submit')

        expect(wrapper.emitted('submit')).toBeUndefined()
        expect(wrapper.find('[data-test="title-error"]').text()).toBe('Title is required')
    })

    it('emits submit with trimmed title, default priority and selected tags', async () => {
        const wrapper = mount(TaskForm, {
            props: { tags },
        })

        await wrapper.find('[data-test="task-textarea"]').setValue('  new task  ')
        await wrapper.find('[data-test="task-form"]').trigger('submit')

        expect(wrapper.emitted('submit')).toHaveLength(1)
        expect(wrapper.emitted('submit')![0]).toEqual(['new task', 'medium', []])
    })

    it('emits submit with the selected priority when one is chosen', async () => {
        const wrapper = mount(TaskForm, {
            props: { tags },
        })

        await wrapper.find('[data-test="task-textarea"]').setValue('new task')
        await wrapper.find('[data-test="task-priority-select"]').setValue('high')
        await wrapper.find('[data-test="task-form"]').trigger('submit')

        expect(wrapper.emitted('submit')![0]).toEqual(['new task', 'high', []])
    })

    it('clears the title and priority after a successful submit', async () => {
        const wrapper = mount(TaskForm, {
            props: { tags },
        })

        await wrapper.find('[data-test="task-textarea"]').setValue('new task')
        await wrapper.find('[data-test="task-form"]').trigger('submit')

        expect(wrapper.find<HTMLTextAreaElement>('[data-test="task-textarea"]').element.value).toBe(
            ''
        )
    })

    it('submits on ctrl+enter inside the textarea', async () => {
        const wrapper = mount(TaskForm, {
            props: { tags },
        })

        await wrapper.find('[data-test="task-textarea"]').setValue('new task')
        await wrapper
            .find('[data-test="task-textarea"]')
            .trigger('keydown', { ctrlKey: true, key: 'Enter' })

        expect(wrapper.emitted('submit')).toHaveLength(1)
        expect(wrapper.emitted('submit')![0]).toEqual(['new task', 'medium', []])
    })

    it('emits cancel and clears fields on esc inside the textarea', async () => {
        const wrapper = mount(TaskForm, {
            props: { tags },
        })

        await wrapper.find('[data-test="task-textarea"]').setValue('new task')
        await wrapper.find('[data-test="task-textarea"]').trigger('keydown', { key: 'Escape' })

        expect(wrapper.emitted('cancel')).toHaveLength(1)
        expect(wrapper.find<HTMLTextAreaElement>('[data-test="task-textarea"]').element.value).toBe(
            ''
        )
    })

    it('emits cancel when the cancel button is clicked', async () => {
        const wrapper = mount(TaskForm, {
            props: { tags },
        })

        await wrapper.find('[data-test="cancel-edit-task"]').trigger('click')

        expect(wrapper.emitted('cancel')).toHaveLength(1)
    })

    it('pre-fills title, priority and tags in edit mode', () => {
        const wrapper = mount(TaskForm, {
            props: {
                tags,
                mode: 'edit',
                initialTitle: 'existing task',
                initialPriority: 'low',
                initialTagIds: [1],
            },
        })

        expect(wrapper.find<HTMLTextAreaElement>('[data-test="task-textarea"]').element.value).toBe(
            'existing task'
        )
        expect(
            wrapper.find<HTMLSelectElement>('[data-test="task-priority-select"]').element.value
        ).toBe('low')
        expect(wrapper.find('[data-test="confirm-edit-task"]').exists()).toBe(true)
    })

    it('emits submit with the pre-selected tags unchanged in edit mode', async () => {
        const wrapper = mount(TaskForm, {
            props: {
                tags,
                mode: 'edit',
                initialTitle: 'existing task',
                initialPriority: 'low',
                initialTagIds: [1],
            },
        })

        await wrapper.find('[data-test="task-form"]').trigger('submit')

        expect(wrapper.emitted('submit')![0]).toEqual(['existing task', 'low', [1]])
    })

    it('toggles tag selection when a tag is picked from the popover', async () => {
        const wrapper = mount(TaskForm, {
            props: { tags },
        })

        await wrapper.find('.tag-picker-trigger').trigger('click')
        await wrapper.findComponent({ name: 'TagPickerPopover' }).vm.$emit('toggle', 2)

        await wrapper.find('[data-test="task-textarea"]').setValue('new task')
        await wrapper.find('[data-test="task-form"]').trigger('submit')

        expect(wrapper.emitted('submit')![0]).toEqual(['new task', 'medium', [2]])
    })

    it('infers edit mode from initialTitle when mode prop is omitted', () => {
        const wrapper = mount(TaskForm, {
            props: {
                tags,
                initialTitle: 'existing task',
            },
        })

        expect(wrapper.find('[data-test="confirm-edit-task"]').exists()).toBe(true)
    })

    it('does not clear the title after a successful submit in edit mode', async () => {
        const wrapper = mount(TaskForm, {
            props: {
                tags,
                mode: 'edit',
                initialTitle: 'existing task',
            },
        })

        await wrapper.find('[data-test="task-form"]').trigger('submit')

        expect(wrapper.find<HTMLTextAreaElement>('[data-test="task-textarea"]').element.value).toBe(
            'existing task'
        )
    })

    it('allows submitting again after cancel (isSubmitting not left stuck)', async () => {
        const wrapper = mount(TaskForm, {
            props: { tags },
        })

        await wrapper.find('[data-test="task-textarea"]').setValue('new task')
        await wrapper.find('[data-test="cancel-edit-task"]').trigger('click')

        await wrapper.find('[data-test="task-textarea"]').setValue('second task')
        await wrapper.find('[data-test="task-form"]').trigger('submit')

        expect(wrapper.emitted('submit')).toHaveLength(1)
        expect(wrapper.emitted('submit')![0]).toEqual(['second task', 'medium', []])
    })
})
