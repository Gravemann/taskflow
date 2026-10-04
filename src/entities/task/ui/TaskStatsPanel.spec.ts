import { mount } from '@vue/test-utils'
import TaskStatsPanel from './TaskStatsPanel.vue'
import type { TaskStats as TaskStatsType } from '@/entities/task/model/task.ts'

const mockTaskStats: TaskStatsType = {
    total: 10,
    todo: 5,
    inProgress: 3,
    done: 2,
}

describe('TaskStats', () => {
    it('checks correct rendering of the component', () => {
        const wrapper = mount(TaskStatsPanel, {
            props: {
                stats: {
                    total: 5,
                    todo: 0,
                    inProgress: 3,
                    done: 2,
                },
            },
        })
        expect(wrapper.find('[data-test="stats"]').exists()).toBe(true)
    })

    it('checks that all stats are being rendered correctly', () => {
        const wrapper = mount(TaskStatsPanel, {
            props: {
                stats: mockTaskStats,
            },
        })

        expect(wrapper.find('[data-test="stats-total"]').text()).toBe('10')
        expect(wrapper.find('[data-test="stats-todo"]').text()).toBe('5')
        expect(wrapper.find('[data-test="stats-inProgress"]').text()).toBe('3')
        expect(wrapper.find('[data-test="stats-done"]').text()).toBe('2')
    })
})
