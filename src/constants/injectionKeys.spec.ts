import { useTasksContext } from './injectionKeys'

it('tests behavior of useTasksContext without taskkey', () => {
    expect(() => useTasksContext()).toThrow('useTasksContext must be used within BoardView.vue component')
})
