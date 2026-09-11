import { ref, readonly } from 'vue'

export function useModal() {
    const isModalOpen = ref(false)

    function open() {
        isModalOpen.value = true
    }

    function close() {
        isModalOpen.value = false
    }

    function toggle() {
        isModalOpen.value = !isModalOpen.value
    }

    return {
        isModalOpen: readonly(isModalOpen),
        open,
        close,
        toggle,
    }
}
