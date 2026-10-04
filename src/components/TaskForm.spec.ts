import { mount } from "@vue/test-utils"
import TaskForm from "./TaskForm.vue"

describe('TaskForm', () => {
    it('checks render of the component', () => {
        const wrapper = mount(TaskForm, {
            props: {
                modelValue: ''
            }
        })

        expect(wrapper.find('[data-test="task-form"]').exists()).toBe(true)
    })

    it('checks that emit is not triggered when modelValue is an empty string', async () => {
        const wrapper = mount(TaskForm, {
            props: {
                modelValue: ''
            }
        })

        await wrapper.find('[data-test="task-form"]').trigger('submit')

        expect(wrapper.emitted('add-task')).toBeUndefined()
    })

    it('checks that emit is triggered when modelValue is a valid string', async () => {
        const wrapper = mount(TaskForm, {
            props: {
                modelValue: 'new task'
            }
        })

        await wrapper.find('[data-test="task-form"]').trigger('submit')

        expect(wrapper.emitted('add-task')).toHaveLength(1)
        expect(wrapper.emitted('add-task')![0]).toEqual([])
    })

    it('checks that emit is triggered by ctrl + Enter when modelValue is a valid string', async () => {
        const wrapper = mount(TaskForm, {
            props: {
                modelValue: 'new task'
            }
        })

        await wrapper.find('[data-test="task-textarea"]').trigger('keydown', { ctrlKey: true, key: 'Enter' })

        expect(wrapper.emitted('add-task')).toHaveLength(1)
        expect(wrapper.emitted('add-task')![0]).toEqual([])
    })
})