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

export const WithoutFooter: Story = {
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
            <h3>Notice</h3>
          </template>
          <p>This modal has no footer actions.</p>
        </BaseModal>
      </div>
    `,
    }),
}

export const WithoutHeader: Story = {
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
          <p>This modal has no header, just a body and a close button.</p>
          <template #footer>
            <BaseButton variant="ghost" @click="isOpen = false">Close</BaseButton>
          </template>
        </BaseModal>
      </div>
    `,
    }),
}

export const LongContent: Story = {
    render: () => ({
        components: { BaseModal, BaseButton },
        setup() {
            const isOpen = ref(true)
            const paragraphs = Array.from({ length: 20 }, (_, i) => `Paragraph ${i + 1}: Lorem ipsum dolor sit amet, consectetur adipiscing elit.`)
            return { isOpen, paragraphs }
        },
        template: `
      <div>
        <BaseButton variant="outline" @click="isOpen = true">Open modal window</BaseButton>
        <BaseModal :is-open="isOpen" @close="isOpen = false">
          <template #header>
            <h3>Terms and Conditions</h3>
          </template>
          <p v-for="(p, i) in paragraphs" :key="i">{{ p }}</p>
          <template #footer>
            <BaseButton variant="primary" @click="isOpen = false">Accept</BaseButton>
          </template>
        </BaseModal>
      </div>
    `,
    }),
}

export const KeyboardInteraction: Story = {
    render: () => ({
        components: { BaseModal, BaseButton },
        setup() {
            const isOpen = ref(false)
            return { isOpen }
        },
        template: `
      <div>
        <BaseButton variant="outline" data-test="open-trigger" @click="isOpen = true">Open modal window</BaseButton>
        <BaseModal :is-open="isOpen" @close="isOpen = false">
          <template #header>
            <h3>Focus trap demo</h3>
          </template>
          <p>Press Tab to cycle focus, Shift+Tab to go backward, Escape to close.</p>
          <template #footer>
            <BaseButton variant="ghost" @click="isOpen = false">Cancel</BaseButton>
            <BaseButton variant="primary" @click="isOpen = false">Confirm</BaseButton>
          </template>
        </BaseModal>
      </div>
    `,
    }),
    play: async ({ canvasElement }) => {
        const trigger = canvasElement.querySelector<HTMLButtonElement>('[data-test="open-trigger"]')
        trigger?.click()
    },
}