import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { fn } from 'storybook/test'
import ListForm from './ListForm.vue'

const meta: Meta<typeof ListForm> = {
    title: 'Entities/List/ListForm',
    component: ListForm,
    tags: ['autodocs'],
    args: {
        existingTitles: ['Backlog', 'In Progress', 'Done'],
        onSubmit: fn(),
        onCancel: fn(),
    },
}

export default meta
type Story = StoryObj<typeof ListForm>

export const CreateMode: Story = {
    args: {},
}

export const EditMode: Story = {
    args: {
        initialTitle: 'Backlog',
    },
}

export const CreateModeWithError: Story = {
    args: {},
    play: async ({ canvasElement }) => {
        const form = canvasElement.querySelector('[data-test="list-form"]') as HTMLFormElement
        form?.requestSubmit()
    },
}

export const EditModeWithError: Story = {
    args: {
        initialTitle: 'Backlog',
    },
    play: async ({ canvasElement }) => {
        const input = canvasElement.querySelector('[data-test="list-title-input"]') as HTMLInputElement
        input.value = 'In Progress'
        input.dispatchEvent(new Event('input'))

        const form = canvasElement.querySelector('[data-test="list-form"]') as HTMLFormElement
        form?.requestSubmit()
    },
}