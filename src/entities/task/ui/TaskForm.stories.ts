import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { fn } from 'storybook/test'
import TaskForm from './TaskForm.vue'
import type { Tag } from '@/entities/tag'

const mockTags: Tag[] = [
    { id: 1, name: 'urgent', color: 'red', boardId: 1 },
    { id: 2, name: 'frontend', color: 'blue', boardId: 1 },
    { id: 3, name: 'backend', color: 'green', boardId: 1 },
]

const meta: Meta<typeof TaskForm> = {
    title: 'Entities/Task/TaskForm',
    component: TaskForm,
    tags: ['autodocs'],
    args: {
        tags: mockTags,
        onSubmit: fn(),
        onCancel: fn(),
    },
}

export default meta
type Story = StoryObj<typeof TaskForm>

export const CreateMode: Story = {
    args: {
        mode: 'create',
    },
}

export const CreateModeNoTags: Story = {
    args: {
        mode: 'create',
        tags: [],
    },
}

export const EditMode: Story = {
    args: {
        mode: 'edit',
        initialTitle: 'Buy groceries for the week',
        initialPriority: 'medium',
        initialTagIds: [2],
    },
}

export const EditModeWithMultipleTags: Story = {
    args: {
        mode: 'edit',
        initialTitle: 'Fix login bug',
        initialPriority: 'high',
        initialTagIds: [1, 2, 3],
    },
}
