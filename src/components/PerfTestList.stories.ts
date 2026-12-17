import type { Meta, StoryObj } from '@storybook/vue3-vite'
import PerfTestList from './PerfTestList.vue'

const meta: Meta<typeof PerfTestList> = {
    title: 'Components/PerfTestList',
    component: PerfTestList,
    argTypes: {
        isLoading: { control: 'boolean' },
    },
    beforeEach: () => {
        localStorage.removeItem('taskflow-perf-test-active')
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

export const RunningTest: Story = {
    args: {
        isLoading: false,
    },
    parameters: {
        docs: {
            description: {
                story: 'Clicking the button generates 10,000 fake tasks rendered through RecycleScroller.',
            },
        },
    },
    play: async ({ canvasElement }) => {
        const button = canvasElement.querySelector<HTMLButtonElement>('[data-test="perf-test-btn"]')
        button?.click()
    },
}