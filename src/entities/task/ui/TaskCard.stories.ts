// src/components/TaskCard.stories.ts
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TaskCard from './TaskCard.vue'

const meta: Meta<typeof TaskCard> = {
    title: 'Components/TaskCard',
    component: TaskCard,
    tags: ['autodocs'],
    argTypes: {
        status: {
            control: 'select',
            options: ['todo', 'in-progress', 'done'],
        },
        priority: {
            control: 'select',
            options: ['low', 'medium', 'high'],
        },
    },
}

export default meta
type Story = StoryObj<typeof TaskCard>

export const Todo: Story = {
    args: {
        id: 1,
        title: 'Написать stories для компонентов',
        status: 'todo',
        priority: 'high',
    },
}

export const InProgress: Story = {
    args: {
        id: 2,
        title: 'Настроить Storybook',
        status: 'in-progress',
        priority: 'medium',
    },
}

export const Done: Story = {
    args: {
        id: 3,
        title: 'Настроить проект',
        status: 'done',
        priority: 'low',
    },
}
