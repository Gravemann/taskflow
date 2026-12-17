import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { fn } from 'storybook/test'
import TagsView from './TagsView.vue'
import type { Tag } from '../model/tag'

const sampleTags: readonly Tag[] = [
    { id: 1, name: 'Urgent', color: 'red', boardId: 1 },
    { id: 2, name: 'Bug', color: 'orange', boardId: 1 },
    { id: 3, name: 'Feature', color: 'green', boardId: 1 },
]

const meta: Meta<typeof TagsView> = {
    title: 'Entities/Tag/TagsView',
    component: TagsView,
    tags: ['autodocs'],
    args: {
        'onCreate-tag': fn(),
        'onUpdate-tag': fn(),
        'onDelete-tag': fn(),
        'onCancel': fn(),
    },
}

export default meta
type Story = StoryObj<typeof TagsView>

export const Default: Story = {
    args: {
        tags: sampleTags,
    },
}

export const WithUsageCounts: Story = {
    args: {
        tags: sampleTags,
        usageCountByTagId: { 1: 5, 2: 2, 3: 0 },
    },
}

export const Empty: Story = {
    args: {
        tags: [],
    },
}

export const CreatingTag: Story = {
    render: (args) => ({
        components: { TagsView },
        setup() {
            return { args }
        },
        template: '<TagsView v-bind="args" />',
    }),
    args: {
        tags: sampleTags,
    },
    play: async ({ canvasElement }) => {
        const button = canvasElement.querySelector('[data-test="tags-view-create-button"]') as HTMLElement
        button?.click()
    },
}

export const ConfirmingDelete: Story = {
    args: {
        tags: sampleTags,
    },
    play: async ({ canvasElement }) => {
        const button = canvasElement.querySelector(
            '[data-test="tags-view-delete-1"]',
        ) as HTMLElement
        button?.click()
    },
}