import { useModal } from './useModal'
import { withSetup } from '@/test-utils/withSetup'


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
