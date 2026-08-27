import { createApp } from "vue";
import { useModal } from "./useModal";

export function withSetup<T>(composable: () => T): [T, ReturnType<typeof createApp>] {
    let result!: T

    const app = createApp({
        setup() {
            result = composable()
            return () => {}
        }
    })

    app.mount(document.createElement('div'))

    return [result, app]
}

it('checks that the original state of modal is false', () => {
    const [modal] = withSetup(() => useModal())

    expect(modal.isModalOpen.value).toBe(false)
})

it('checks if modal.open opens the modal', () => {
    const [modal] = withSetup(() => useModal())

    modal.open()

    expect(modal.isModalOpen.value).toBe(true)
})

it('checks if modal.close closes the modal', () => {
    const [modal] = withSetup(() => useModal())

    modal.open()

    modal.close()

    expect(modal.isModalOpen.value).toBe(false)
})

it('should toggle modal state', () => {
    const [modal] = withSetup(() => useModal())

    expect(modal.isModalOpen.value).toBe(false)

    modal.toggle()

    expect(modal.isModalOpen.value).toBe(true)
})

