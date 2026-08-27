import { mount } from "@vue/test-utils";
import BaseModal from "./BaseModal.vue";

describe('BaseModal', () => {
    it('checks if modal is hidden when isOpen is false', () => {
        const wrapper = mount(BaseModal, {
            props: {
                isOpen: false
            }
        })

        expect(document.querySelector('[data-test="modal-overlay"]')).toBeNull()
    })

    it('checks that clicking on the overlay emits close event', () => {
        const wrapper = mount(BaseModal, {
            props: {
                isOpen: true
            }
        })

        document.querySelector<HTMLElement>('[data-test="modal-overlay"]')?.click()

        expect(wrapper.emitted('close')).toBeTruthy()
    })

    it('checks that clicking on the modal itself does not close it', () => {
        const wrapper = mount(BaseModal, {
            props: {
                isOpen: true
            }
        })

        document.querySelector<HTMLElement>('[data-test="modal-box"]')?.click()

        expect(wrapper.emitted('close')).toBeFalsy()
    })

    it('checks that click on X emits close event', () => {
        const wrapper = mount(BaseModal, {
            props: {
                isOpen: true
            }
        })

        document.querySelector<HTMLElement>('[data-test="modal-close"]')?.click()

        expect(wrapper.emitted('close')).toBeTruthy()
    })

    it('checks that header slot is rendered when provided', () => {
        const wrapper = mount(BaseModal, {
            props: {
                isOpen: true
            },
            slots: {
                header: '<h3>Test</h3>'
            }
        })

        expect(document.querySelector('[data-test="modal-header"]')?.textContent).toContain('Test')
    })

    it('checks that footer slot is rendered when provided', () => {
        const wrapper = mount(BaseModal, {
            props: {
                isOpen: true
            },
            slots: {
                footer: '<button @click="closeModal" class="task-button" data-test="footer-slot-content" style="padding: 8px 16px;">Close the modal</button>'
            }
        })

        expect(document.querySelector('[data-test="footer-slot-content"]')?.textContent).toContain('Close the modal')
    })

    it('checks that default slot correctly receives passed data', () => {
        const wrapper = mount(BaseModal, {
            props: {
                isOpen: true
            },
            slots: {
                default: 'some text'
            }
        })

        expect(document.querySelector('[data-test="modal-body"]')?.textContent).toContain('some text')
    })
})