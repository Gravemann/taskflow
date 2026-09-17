// src/components/BaseModal.stories.ts
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import BaseModal from './BaseModal.vue'
import BaseButton from './BaseButton.vue'

const meta: Meta<typeof BaseModal> = {
    title: 'Components/BaseModal',
    component: BaseModal,
    tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof BaseModal>

export const Default: Story = {
    render: () => ({
        components: { BaseModal, BaseButton },
        setup() {
            const isOpen = ref(true)
            return { isOpen }
        },
        template: `
      <div>
        <BaseButton variant="outline" @click="isOpen = true">Open modal window</BaseButton>
        <BaseModal :is-open="isOpen" @close="isOpen = false">
          <template #header>
            <h3 data-test="modal-title">Header</h3>
          </template>
          <p>Modal window content</p>
          <template #footer>
            <BaseButton variant="ghost" @click="isOpen = false">Close</BaseButton>
          </template>
        </BaseModal>
      </div>
    `,
    }),
}
