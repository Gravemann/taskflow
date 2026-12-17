<script setup lang="ts">
import { nextTick, onUnmounted, useTemplateRef, watch } from 'vue'

const FOCUSABLE_SELECTOR =
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

defineOptions({
    name: 'BaseModal',
    inheritAttrs: false,
})
const props = defineProps<{
    isOpen: boolean
}>()

const emit = defineEmits<{
    close: []
}>()

defineSlots<{
    header?(): unknown
    default(): unknown
    footer?(): unknown
}>()

const modalBoxRef = useTemplateRef<HTMLDivElement>('modalBox')
let triggerElement: HTMLElement | null = null

function closeModal() {
    emit('close')
}

function trapFocus(event: KeyboardEvent) {
    if (event.key !== 'Tab' || !modalBoxRef.value) return

    const focusableElements = Array.from(
        modalBoxRef.value.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
    )

    if (focusableElements.length === 0) {
        event.preventDefault()
        return
    }

    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]
    const currentIndex = focusableElements.indexOf(document.activeElement as HTMLElement)

    const isGoingForward = !event.shiftKey
    const isGoingBackward = event.shiftKey

    if (isGoingForward && (currentIndex === focusableElements.length - 1 || currentIndex === -1)) {
        event.preventDefault()
        firstElement.focus()
    } else if (isGoingBackward && (currentIndex === 0 || currentIndex === -1)) {
        event.preventDefault()
        lastElement.focus()
    }
}

function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
        closeModal()
    } else if (event.key === 'Tab') {
        trapFocus(event)
    }
}

watch(
    () => props.isOpen,
    async (newValue) => {
        if (newValue) {
            triggerElement = document.activeElement as HTMLElement
            window.addEventListener('keydown', handleKeydown, { capture: true })
            await nextTick()

            const firstFocusable = modalBoxRef.value?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)

            if (firstFocusable) {
                firstFocusable.focus()
            } else {
                modalBoxRef.value?.focus()
            }
        } else {
            window.removeEventListener('keydown', handleKeydown, { capture: true })
            triggerElement?.focus()
        }
    }
)

onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown, { capture: true })
})
</script>

<template>
    <Teleport to="body">
        <Transition name="fade">
            <div
                v-if="isOpen"
                class="modal-overlay"
                data-test="modal-overlay"
                @click.self="closeModal"
            >
                <div
                    ref="modalBox"
                    class="modal-box"
                    data-test="modal-box"
                    role="dialog"
                    aria-modal="true"
                    tabindex="-1"
                >
                    <button
                        class="btn-close-x"
                        data-test="modal-close"
                        aria-label="Close the modal"
                        @click="closeModal"
                    >
                        ✕
                    </button>

                    <header v-if="$slots.header" class="modal-header" data-test="modal-header">
                        <slot name="header" />
                    </header>

                    <main class="modal-body" data-test="modal-body">
                        <slot />
                    </main>

                    <footer v-if="$slots.footer" class="modal-footer" data-test="modal-footer">
                        <slot name="footer" />
                    </footer>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
.modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(33, 37, 41, 0.4);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 999;
}

.modal-box {
    position: relative;
    background: white;
    padding: 24px;
    border-radius: 12px;
    width: 100%;
    max-width: 450px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow:
        0 10px 25px -5px rgba(0, 0, 0, 0.1),
        0 8px 10px -6px rgba(0, 0, 0, 0.1);
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.modal-header {
    display: flex;
    align-items: center;
    font-size: 18px;
    font-weight: 600;
    color: #212529;
    border-bottom: 1px solid #e9ecef;
    padding-bottom: 12px;
    padding-right: 30px;
}

.btn-close-x {
    position: absolute;
    top: 14px;
    right: 16px;
    z-index: 10;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    padding: 0;
    background: transparent;
    border: none;
    border-radius: 8px;
    font-size: 16px;
    line-height: 1;
    color: #64748b;
    cursor: pointer;
    transition:
        color 0.15s ease,
        background-color 0.15s ease;
}

.btn-close-x:hover {
    color: #0f172a;
    background-color: #f1f5f9;
}

.btn-close-x:focus-visible {
    outline: 2px solid #007bff;
    outline-offset: 2px;
}

.modal-body {
    font-size: 15px;
    color: #495057;
    line-height: 1.5;
}

.modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    border-top: 1px solid #e9ecef;
    padding-top: 12px;
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.25s ease;
}

.fade-enter-active .modal-box,
.fade-leave-active .modal-box {
    transition: transform 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

.fade-enter-from .modal-box,
.fade-leave-to .modal-box {
    transform: scale(0.95) translateY(-10px);
}
</style>
