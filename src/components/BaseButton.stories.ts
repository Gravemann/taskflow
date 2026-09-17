import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BaseButton from './BaseButton.vue'

const meta: Meta<typeof BaseButton> = {
    title: 'Components/BaseButton',
    component: BaseButton,
    tags: ['autodocs'],
    argTypes: {
        variant: {
            control: 'select',
            options: ['primary', 'danger', 'warning', 'ghost', 'outline', 'dark'],
        },
        type: {
            control: 'select',
            options: ['button', 'submit', 'reset'],
        },
        disabled: { control: 'boolean' },
    },
}

export default meta
type Story = StoryObj<typeof BaseButton>

export const Primary: Story = {
    args: { variant: 'primary' },
    render: (args) => ({
        components: { BaseButton },
        setup() {
            return { args }
        },
        template: '<BaseButton v-bind="args">Add task</BaseButton>',
    }),
}

export const Danger: Story = {
    args: { variant: 'danger' },
    render: (args) => ({
        components: { BaseButton },
        setup() {
            return { args }
        },
        template: '<BaseButton v-bind="args">Delete</BaseButton>',
    }),
}

export const Warning: Story = {
    args: { variant: 'warning' },
    render: (args) => ({
        components: { BaseButton },
        setup() {
            return { args }
        },
        template: '<BaseButton v-bind="args">⚡ Load 10000 tasks</BaseButton>',
    }),
}

export const Ghost: Story = {
    args: { variant: 'ghost' },
    render: (args) => ({
        components: { BaseButton },
        setup() {
            return { args }
        },
        template: '<BaseButton v-bind="args">Close</BaseButton>',
    }),
}

export const Disabled: Story = {
    args: { variant: 'primary', disabled: true },
    render: (args) => ({
        components: { BaseButton },
        setup() {
            return { args }
        },
        template: '<BaseButton v-bind="args">Add task</BaseButton>',
    }),
}
