import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import TaskForm from './TaskForm.vue'

const meta: Meta<typeof TaskForm> = {
  title: 'Components/TaskForm',
  component: TaskForm,
}

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {
  render: () => ({
    components: { TaskForm },
    setup() {
      const text = ref('')
      return { text }
    },
    template: '<TaskForm v-model="text" @add-task="() => {}" />',
  }),
}

export const WithText: Story = {
  render: () => ({
    components: { TaskForm },
    setup() {
      const text = ref('Buy groceries for the week')
      return { text }
    },
    template: '<TaskForm v-model="text" @add-task="() => {}" />',
  }),
}