import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TagBadge from './TagBadge.vue'
import { TAG_COLORS } from '../model/types'

const meta: Meta<typeof TagBadge> = {
    title: 'Entities/Tag/TagBadge',
    component: TagBadge,
    tags: ['autodocs'],
    argTypes: {
        color: {
            control: 'select',
            options: TAG_COLORS.map((c) => c.key),
        },
    },
}

export default meta
type Story = StoryObj<typeof TagBadge>

export const Default: Story = {
    args: {
        name: 'Urgent',
        color: 'red',
    },
}

export const AllColors: Story = {
    render: () => ({
        components: { TagBadge },
        setup() {
            return { colors: TAG_COLORS }
        },
        template: `
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                <TagBadge
                    v-for="c in colors"
                    :key="c.key"
                    :name="c.key"
                    :color="c.key"
                />
            </div>
        `,
    }),
}

export const LongName: Story = {
    args: {
        name: 'This is a very long tag name that might overflow',
        color: 'purple',
    },
}