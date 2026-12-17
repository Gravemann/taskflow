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

export const WithValue: Story = {
    render: () => ({
        components: { BaseInput },
        setup() {
            const value = ref('Buy groceries')
            return { value }
        },
        template: '<BaseInput v-model="value" />',
    }),
}

export const NumberModel: Story = {
    render: () => ({
        components: { BaseInput },
        setup() {
            const value = ref(42)
            return { value }
        },
        template: '<BaseInput v-model="value" type="number" />',
    }),
}

export const PassthroughAttrs: Story = {
    render: () => ({
        components: { BaseInput },
        setup() {
            const value = ref('')
            return { value }
        },
        template: '<BaseInput v-model="value" type="email" placeholder="you@example.com" maxlength="40" data-test="email-input" />',
    }),
}

export const Disabled: Story = {
    render: () => ({
        components: { BaseInput },
        setup() {
            const value = ref('Readonly value')
            return { value }
        },
        template: '<BaseInput v-model="value" disabled />',
    }),
}

export const Invalid: Story = {
    render: () => ({
        components: { BaseInput },
        setup() {
            const value = ref('')
            return { value }
        },
        template: '<BaseInput v-model="value" type="email" placeholder="Email" :class="{ \'is-invalid\': true }" />',
    }),
}