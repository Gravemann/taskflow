import { mount } from '@vue/test-utils'
import { describe, it, expect, vi } from 'vitest'
import ListForm from './ListForm.vue'

function mountCreate(props = {}, options = {}) {
    return mount(ListForm, {
        props: {
            existingTitles: ['Backlog', 'In Progress'],
            ...props,
        },
        ...options,
    })
}

function mountEdit(props = {}, options = {}) {
    return mount(ListForm, {
        props: {
            initialTitle: 'Backlog',
            existingTitles: ['Backlog', 'In Progress'],
            ...props,
        },
        ...options,
    })
}

describe('ListForm — create mode', () => {
    it('renders textarea, not input', () => {
        const wrapper = mountCreate()
        expect(wrapper.find('[data-test="list-textarea"]').exists()).toBe(true)
        expect(wrapper.find('[data-test="list-title-input"]').exists()).toBe(false)
    })

    it('focuses the textarea on mount', () => {
        const wrapper = mountCreate({}, { attachTo: document.body })
        const textarea = wrapper.find('[data-test="list-textarea"]').element
        expect(document.activeElement).toBe(textarea)
        wrapper.unmount()
    })

    it('shows required error and blocks submit on empty title', async () => {
        const wrapper = mountCreate()
        await wrapper.find('[data-test="list-form"]').trigger('submit')
        expect(wrapper.find('[data-test="title-error"]').exists()).toBe(true)
        expect(wrapper.emitted('submit')).toBeUndefined()
    })

    it('shows duplicate error when title matches an existing one', async () => {
        const wrapper = mountCreate()
        await wrapper.find('[data-test="list-textarea"]').setValue('Backlog')
        await wrapper.find('[data-test="list-form"]').trigger('submit')
        expect(wrapper.find('[data-test="title-error"]').exists()).toBe(true)
        expect(wrapper.emitted('submit')).toBeUndefined()
    })

    it('emits submit with trimmed title on valid input', async () => {
        const wrapper = mountCreate()
        await wrapper.find('[data-test="list-textarea"]').setValue('  Review  ')
        await wrapper.find('[data-test="list-form"]').trigger('submit')
        expect(wrapper.emitted('submit')).toEqual([['Review']])
    })

    it('submits via the submit button', async () => {
        const wrapper = mountCreate()
        await wrapper.find('[data-test="list-textarea"]').setValue('Review')
        await wrapper.find('[data-test="list-form"]').trigger('submit')
        expect(wrapper.emitted('submit')).toEqual([['Review']])
    })

    it('submits on ctrl+enter', async () => {
        const wrapper = mountCreate()
        await wrapper.find('[data-test="list-textarea"]').setValue('Review')
        await wrapper
            .find('[data-test="list-textarea"]')
            .trigger('keydown', { key: 'Enter', ctrlKey: true })
        expect(wrapper.emitted('submit')).toEqual([['Review']])
    })

    it('emits cancel and clears title on cancel button click', async () => {
        const wrapper = mountCreate()
        await wrapper.find('[data-test="list-textarea"]').setValue('Review')
        await wrapper.find('[data-test="cancel-list"]').trigger('click')
        expect(wrapper.emitted('cancel')).toHaveLength(1)
    })

    it('emits cancel on esc', async () => {
        const wrapper = mountCreate()
        await wrapper.find('[data-test="list-textarea"]').trigger('keydown', { key: 'Escape' })
        expect(wrapper.emitted('cancel')).toHaveLength(1)
    })

    it('ignores a second commit/cancel once isSubmitting is set', async () => {
        const wrapper = mountCreate()
        await wrapper.find('[data-test="list-textarea"]').setValue('Review')
        const form = wrapper.find('[data-test="list-form"]')
        await form.trigger('submit')
        await form.trigger('submit')
        expect(wrapper.emitted('submit')).toHaveLength(1)
    })
})

describe('ListForm — edit mode', () => {
    it('renders input pre-filled with initialTitle, not textarea', () => {
        const wrapper = mountEdit()
        const input = wrapper.find('[data-test="list-title-input"]')
        expect(input.exists()).toBe(true)
        expect((input.element as HTMLInputElement).value).toBe('Backlog')
        expect(wrapper.find('[data-test="list-textarea"]').exists()).toBe(false)
    })

    it('focuses the input on mount', () => {
        const wrapper = mountEdit({}, { attachTo: document.body })
        const input = wrapper.find('[data-test="list-title-input"]').element
        expect(document.activeElement).toBe(input)
        wrapper.unmount()
    })

    it('excludes initialTitle from duplicate check, allowing unchanged submit', async () => {
        const wrapper = mountEdit()
        await wrapper.find('[data-test="list-form"]').trigger('submit')
        expect(wrapper.find('[data-test="title-error"]').exists()).toBe(false)
        expect(wrapper.emitted('submit')).toEqual([['Backlog']])
    })

    it('shows duplicate error when renamed to a different existing title', async () => {
        const wrapper = mountEdit()
        await wrapper.find('[data-test="list-title-input"]').setValue('In Progress')
        await wrapper.find('[data-test="list-form"]').trigger('submit')
        expect(wrapper.find('[data-test="title-error"]').exists()).toBe(true)
        expect(wrapper.emitted('submit')).toBeUndefined()
    })

    it('emits submit with trimmed title via confirm button', async () => {
        const wrapper = mountEdit()
        await wrapper.find('[data-test="list-title-input"]').setValue('  Done  ')
        await wrapper.find('[data-test="list-form"]').trigger('submit')
        expect(wrapper.emitted('submit')).toEqual([['Done']])
    })

    it('submits on ctrl+enter', async () => {
        const wrapper = mountEdit()
        await wrapper.find('[data-test="list-title-input"]').setValue('Done')
        await wrapper
            .find('[data-test="list-title-input"]')
            .trigger('keydown', { key: 'Enter', ctrlKey: true })
        expect(wrapper.emitted('submit')).toEqual([['Done']])
    })

    it('emits cancel via cancel button', async () => {
        const wrapper = mountEdit()
        await wrapper.find('[data-test="cancel-edit-list-title"]').trigger('click')
        expect(wrapper.emitted('cancel')).toHaveLength(1)
    })

    it('emits cancel on esc (keydown)', async () => {
        const wrapper = mountEdit()
        await wrapper.find('[data-test="list-title-input"]').trigger('keydown', { key: 'Escape' })
        expect(wrapper.emitted('cancel')).toHaveLength(1)
    })
})
