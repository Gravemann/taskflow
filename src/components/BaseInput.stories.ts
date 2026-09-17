import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import BaseInput from './BaseInput.vue'

const meta: Meta<typeof BaseInput> = {
    title: 'Components/BaseInput',
    component: BaseInput,
    tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof BaseInput>

export const Default: Story = {
    render: () => ({
        components: { BaseInput },
        setup() {
            const value = ref('')
            return { value }
        },
        template: '<BaseInput v-model="value" />',
    }),
}

export const CustomPlaceholder: Story = {
    render: () => ({
        components: { BaseInput },
        setup() {
            const value = ref('')
            return { value }
        },
        template: '<BaseInput v-model="value" placeholder="Enter email" />',
    }),
}
