import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import TaskFilterBar from './TaskFilterBar.vue'

const meta: Meta<typeof TaskFilterBar> = {
    title: 'Entities/Task/TaskFilterBar',
    component: TaskFilterBar,
    tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof TaskFilterBar>

export const Default: Story = {
    render: () => ({
        components: { TaskFilterBar },
        setup() {
            const search = ref('')
            const priorityFilter = ref<('low' | 'medium' | 'high')[]>([])
            const prioritySort = ref<'none' | 'asc' | 'desc'>('none')
            return { search, priorityFilter, prioritySort }
        },
        template: `
            <TaskFilterBar
                v-model:search="search"
                v-model:priorityFilter="priorityFilter"
                v-model:prioritySort="prioritySort"
            />
        `,
    }),
}

export const WithSearchText: Story = {
    render: () => ({
        components: { TaskFilterBar },
        setup() {
            const search = ref('Fix login bug')
            const priorityFilter = ref<('low' | 'medium' | 'high')[]>([])
            const prioritySort = ref<'none' | 'asc' | 'desc'>('none')
            return { search, priorityFilter, prioritySort }
        },
        template: `
            <TaskFilterBar
                v-model:search="search"
                v-model:priorityFilter="priorityFilter"
                v-model:prioritySort="prioritySort"
            />
        `,
    }),
}

export const WithPriorityFilters: Story = {
    render: () => ({
        components: { TaskFilterBar },
        setup() {
            const search = ref('')
            const priorityFilter = ref<('low' | 'medium' | 'high')[]>(['high', 'medium'])
            const prioritySort = ref<'none' | 'asc' | 'desc'>('none')
            return { search, priorityFilter, prioritySort }
        },
        template: `
            <TaskFilterBar
                v-model:search="search"
                v-model:priorityFilter="priorityFilter"
                v-model:prioritySort="prioritySort"
            />
        `,
    }),
}

export const SortedAscending: Story = {
    render: () => ({
        components: { TaskFilterBar },
        setup() {
            const search = ref('')
            const priorityFilter = ref<('low' | 'medium' | 'high')[]>([])
            const prioritySort = ref<'none' | 'asc' | 'desc'>('asc')
            return { search, priorityFilter, prioritySort }
        },
        template: `
            <TaskFilterBar
                v-model:search="search"
                v-model:priorityFilter="priorityFilter"
                v-model:prioritySort="prioritySort"
            />
        `,
    }),
}