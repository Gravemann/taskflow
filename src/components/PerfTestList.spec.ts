import { mount } from "@vue/test-utils"
import PerfTestList from "./PerfTestList.vue"

beforeEach(() => {
    localStorage.clear()
})
 
describe('PerfTestPanel', () => {
    it('renders the perf-test button', () => {
        const wrapper = mount(PerfTestList, {
            props: { isLoading: false },
        })
 
        expect(wrapper.find('[data-test="perf-test-btn"]').exists()).toBe(true)
    })
 
    it('does not render the virtual list before the test is started', () => {
        const wrapper = mount(PerfTestList, {
            props: { isLoading: false },
        })
 
        expect(wrapper.findComponent({ name: 'RecycleScroller' }).exists()).toBe(false)
    })
 
    it('renders the virtual list with 10k items after clicking the button', async () => {
        const wrapper = mount(PerfTestList, {
            props: { isLoading: false },
        })
 
        await wrapper.find('[data-test="perf-test-btn"]').trigger('click')
 
        const scroller = wrapper.findComponent({ name: 'RecycleScroller' })
        expect(scroller.exists()).toBe(true)
        expect(scroller.props('items')).toHaveLength(10000)
    })
 
    it('does not render the virtual list while isLoading is true, even if the test is active', async () => {
        localStorage.setItem('taskflow-perf-test-active', 'true')
        const wrapper = mount(PerfTestList, {
            props: { isLoading: true },
        })
 
        expect(wrapper.findComponent({ name: 'RecycleScroller' }).exists()).toBe(false)
    })
 
    it('disables the button while isLoading is true', () => {
        const wrapper = mount(PerfTestList, {
            props: { isLoading: true },
        })
 
        expect(wrapper.find('[data-test="perf-test-btn"]').attributes('disabled')).toBeDefined()
    })
 
    it('emits toggle-perf-tasks(false) on mount when no test is active', () => {
        const wrapper = mount(PerfTestList, {
            props: { isLoading: false },
        })
 
        expect(wrapper.emitted('toggle-perf-tasks')?.[0]).toEqual([false])
    })
 
    it('emits toggle-perf-tasks(true) on mount when a test is already active (restored from localStorage)', () => {
        localStorage.setItem('taskflow-perf-test-active', 'true')
        const wrapper = mount(PerfTestList, {
            props: { isLoading: false },
        })
 
        expect(wrapper.emitted('toggle-perf-tasks')?.[0]).toEqual([true])
    })
 
    it('emits toggle-perf-tasks(true) then (false) across start/stop clicks', async () => {
        const wrapper = mount(PerfTestList, {
            props: { isLoading: false },
        })
 
        await wrapper.find('[data-test="perf-test-btn"]').trigger('click')
        await wrapper.find('[data-test="perf-test-btn"]').trigger('click')
 
        const emitted = wrapper.emitted('toggle-perf-tasks')
        expect(emitted?.[0]).toEqual([false]) 
        expect(emitted?.[1]).toEqual([true]) 
        expect(emitted?.[2]).toEqual([false])
    })
})