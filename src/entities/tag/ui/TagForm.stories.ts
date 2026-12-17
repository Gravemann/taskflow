import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { fn } from 'storybook/test'
import TagForm from './TagForm.vue'

const meta: Meta<typeof TagForm> = {
    title: 'Entities/Tag/TagForm',
    component: TagForm,
    tags: ['autodocs'],
    args: {
        onSubmit: fn(),
        onCancel: fn(),
    },
}

export default meta
type Story = StoryObj<typeof TagForm>

export const Create: Story = {
    args: {},
}

export const Edit: Story = {
    args: {
        tag: {
            id: 1,
            name: 'Urgent',
            color: 'red',
            boardId: 1,
        },
    },
}

export const LongNamePreview: Story = {
    args: {
        tag: {
            id: 2,
            name: 'This is a very long tag name for preview testing',
            color: 'purple',
            boardId: 1,
        },
    },
}