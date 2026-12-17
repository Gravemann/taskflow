import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BaseButton from './BaseButton.vue'

const meta: Meta<typeof BaseButton> = {
    title: 'Components/BaseButton',
    component: BaseButton,
    tags: ['autodocs'],
    argTypes: {
        variant: {
            control: 'select',
            options: ['primary', 'danger', 'warning', 'ghost', 'outline', 'dark', 'dashed', 'icon', 'action'],
        },
        size: {
            control: 'select',
            options: ['md', 'sm'],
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

export const Outline: Story = {
    args: { variant: 'outline' },
    render: (args) => ({
        components: { BaseButton },
        setup() {
            return { args }
        },
        template: '<div style="width: 240px"><BaseButton v-bind="args">Cancel</BaseButton></div>',
    }),
}

export const Dark: Story = {
    args: { variant: 'dark' },
    render: (args) => ({
        components: { BaseButton },
        setup() {
            return { args }
        },
        template: '<div style="width: 240px"><BaseButton v-bind="args">Add task</BaseButton></div>',
    }),
}

export const Dashed: Story = {
    args: { variant: 'dashed' },
    render: (args) => ({
        components: { BaseButton },
        setup() {
            return { args }
        },
        template: '<div style="width: 240px"><BaseButton v-bind="args">+ Add tag</BaseButton></div>',
    }),
}

export const Icon: Story = {
    args: { variant: 'icon' },
    render: (args) => ({
        components: { BaseButton },
        setup() {
            return { args }
        },
        template: '<BaseButton v-bind="args">✓</BaseButton>',
    }),
}

export const Action: Story = {
    args: { variant: 'action', size: 'md' },
    render: (args) => ({
        components: { BaseButton },
        setup() {
            return { args }
        },
        template: `
            <BaseButton v-bind="args">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 6h18"></path>
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                </svg>
            </BaseButton>
        `,
    }),
}

export const ActionSmall: Story = {
    args: { variant: 'action', size: 'sm' },
    render: (args) => ({
        components: { BaseButton },
        setup() {
            return { args }
        },
        template: `
            <BaseButton v-bind="args">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
            </BaseButton>
        `,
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