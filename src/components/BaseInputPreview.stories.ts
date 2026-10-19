import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BaseInputPreview from './BaseInputPreview.vue'

const meta: Meta<typeof BaseInputPreview> = {
  title: 'Components/BaseInputPreview',
  component: BaseInputPreview,
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}