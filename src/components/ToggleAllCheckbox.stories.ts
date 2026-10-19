import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import ToggleAllCheckbox from './ToggleAllCheckbox.vue'

const meta: Meta<typeof ToggleAllCheckbox> = {
  title: 'Components/ToggleAllCheckbox',
  component: ToggleAllCheckbox,
}

export default meta
type Story = StoryObj<typeof meta>

export const Unchecked: Story = {
  render: () => ({
    components: { ToggleAllCheckbox },
    setup() {
      const checked = ref(false)
      return { checked }
    },
    template: '<ToggleAllCheckbox v-model="checked" />',
  }),
}

export const Checked: Story = {
  render: () => ({
    components: { ToggleAllCheckbox },
    setup() {
      const checked = ref(true)
      return { checked }
    },
    template: '<ToggleAllCheckbox v-model="checked" />',
  }),
}