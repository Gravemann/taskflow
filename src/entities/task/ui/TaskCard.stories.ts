import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { fn } from 'storybook/test'
import TaskCard from './TaskCard.vue'
import type { Tag } from '@/entities/tag'

const mockTags: Tag[] = [
    { id: 1, name: 'urgent', color: 'red', boardId: 1 },
    { id: 2, name: 'frontend', color: 'blue', boardId: 1 },
    { id: 3, name: 'backend', color: 'green', boardId: 1 },
    { id: 4, name: 'bug', color: 'orange', boardId: 1 },
]

const meta: Meta<typeof TaskCard> = {
    title: 'Entities/Task/TaskCard',
    component: TaskCard,
    tags: ['autodocs'],
    argTypes: {
        priority: {
            control: 'select',
            options: ['low', 'medium', 'high'],
        },
    },
    args: {
        tags: mockTags,
        'onToggle-status': fn(),
        onUpdate: fn(),
        onDelete: fn(),
        onSelect: fn(),
        'onEdit-start': fn(),
    },
}

export default meta
type Story = StoryObj<typeof TaskCard>

export const Default: Story = {
    args: {
        id: 1,
        title: 'Написать stories для компонентов',
        isDone: false,
        priority: 'high',
        tagIds: [],
    },
}

export const Done: Story = {
    args: {
        id: 2,
        title: 'Настроить Storybook',
        isDone: true,
        priority: 'low',
        tagIds: [],
    },
}

export const WithTags: Story = {
    args: {
        id: 3,
        title: 'Fix login bug on mobile',
        isDone: false,
        priority: 'high',
        tagIds: [1, 4],
    },
}

export const WithManyTags: Story = {
    args: {
        id: 4,
        title: 'Refactor task module',
        isDone: false,
        priority: 'medium',
        tagIds: [1, 2, 3, 4],
    },
}

export const EditingState: Story = {
    args: {
        id: 5,
        title: 'Update dependencies',
        isDone: false,
        priority: 'medium',
        tagIds: [2],
    },
    play: async ({ canvasElement }) => {
        const editButton = canvasElement.querySelector<HTMLButtonElement>('[data-test="btn-edit"]')
        editButton?.click()
    },
}
