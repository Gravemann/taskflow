import { ref, nextTick } from 'vue'
import { withSetup } from '@/test-utils/withSetup'
import { useClickOutside } from './useClickOutside'

function createTarget() {
    const el = document.createElement('div')
    document.body.appendChild(el)
    return el
}

it('does not call the callback when clicking inside the element', () => {
    const el = createTarget()
    const elementRef = ref<HTMLElement | null>(el)
    const callback = vi.fn()

    withSetup(() => useClickOutside(elementRef, callback))

    el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))

    expect(callback).not.toHaveBeenCalled()

    document.body.removeChild(el)
})

it('calls the callback when clicking outside the element', () => {
    const el = createTarget()
    const elementRef = ref<HTMLElement | null>(el)
    const callback = vi.fn()

    withSetup(() => useClickOutside(elementRef, callback))

    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))

    expect(callback).toHaveBeenCalledTimes(1)

    document.body.removeChild(el)
})

it('calls the callback when the Escape key is pressed', () => {
    const el = createTarget()
    const elementRef = ref<HTMLElement | null>(el)
    const callback = vi.fn()

    withSetup(() => useClickOutside(elementRef, callback))

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))

    expect(callback).toHaveBeenCalledTimes(1)

    document.body.removeChild(el)
})

it('does not call the callback for other keys', () => {
    const el = createTarget()
    const elementRef = ref<HTMLElement | null>(el)
    const callback = vi.fn()

    withSetup(() => useClickOutside(elementRef, callback))

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))

    expect(callback).not.toHaveBeenCalled()

    document.body.removeChild(el)
})

it('does not call the callback when the ref is null', () => {
    const elementRef = ref<HTMLElement | null>(null)
    const callback = vi.fn()

    withSetup(() => useClickOutside(elementRef, callback))

    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))

    expect(callback).not.toHaveBeenCalled()
})

it('stops listening after the component is unmounted', async () => {
    const el = createTarget()
    const elementRef = ref<HTMLElement | null>(el)
    const callback = vi.fn()

    const [, app] = withSetup(() => useClickOutside(elementRef, callback))

    app.unmount()
    await nextTick()

    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))

    expect(callback).not.toHaveBeenCalled()

    document.body.removeChild(el)
})