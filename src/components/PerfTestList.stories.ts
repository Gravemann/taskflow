import type { Meta, StoryObj } from '@storybook/vue3-vite'
import PerfTestList from './PerfTestList.vue'

const meta: Meta<typeof PerfTestList> = {
    title: 'Components/PerfTestList',
    component: PerfTestList,
    argTypes: {
        isLoading: { control: 'boolean' },
    },
}

export default meta
type Story = StoryObj<typeof PerfTestList>

export const Default: Story = {
    args: {
        isLoading: false,
    },
}

export const Loading: Story = {
    args: {
        isLoading: true,
    },
    parameters: {
        docs: {
            description: {
                story: 'Button is disabled while the real task list is loading, regardless of perf-test state.',
            },
        },
    },
}