import { onMounted, onUnmounted, type Ref } from "vue";

export function useClickOutside(elementRef: Ref<HTMLElement | null>, callback: () => void) {
    function handleClick(event: MouseEvent) {
        const el = elementRef.value
        if (el && !el.contains(event.target as Node)) {
            callback()
        }
    }

    function handleEscape(event: KeyboardEvent) {
        if (event.key === 'Escape') {
            callback()
        }
    }

    onMounted(() => {
        document.addEventListener('mousedown', handleClick)
        document.addEventListener('keydown', handleEscape)
    })

    onUnmounted(() => {
        document.removeEventListener('mousedown', handleClick)
        document.removeEventListener('keydown', handleEscape)
    })
}