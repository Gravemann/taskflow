import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { fn } from 'storybook/test'
import TagPickerPopover from './TagPickerPopover.vue'
import type { Tag } from '../model/tag'

const sampleTags: readonly Tag[] = [
    { id: 1, name: 'Urgent', color: 'red', boardId: 1 },
    { id: 2, name: 'Bug', color: 'orange', boardId: 1 },
    { id: 3, name: 'Feature', color: 'green', boardId: 1 },
    { id: 4, name: 'Review', color: 'blue', boardId: 1 },
    { id: 5, name: 'Low priority', color: 'teal', boardId: 1 },
]

const meta: Meta<typeof TagPickerPopover> = {
    title: 'Entities/Tag/TagPickerPopover',
    component: TagPickerPopover,
    tags: ['autodocs'],
    args: {
        position: { top: '80px', left: '80px' },
        onToggle: fn(),
        onClose: fn(),
    },
}

export default meta
type Story = StoryObj<typeof TagPickerPopover>

export const Default: Story = {
    args: {
        tags: sampleTags,
        selectedTagIds: [],
    },
}

export const WithSelectedTags: Story = {
    args: {
        tags: sampleTags,
        selectedTagIds: [1, 3],
    },
}

export const Empty: Story = {
    args: {
        tags: [],
        selectedTagIds: [],
    },
}

export const ManyTags: Story = {
    args: {
        tags: [
            ...sampleTags,
            { id: 6, name: 'Backend', color: 'purple', boardId: 1 },
            { id: 7, name: 'Frontend', color: 'yellow', boardId: 1 },
            { id: 8, name: 'Design', color: 'red', boardId: 1 },
        ],
        selectedTagIds: [2],
    },
}