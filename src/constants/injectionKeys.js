import { inject } from "vue"

export const TasksKey = Symbol('tasksKey')

export function useTasksContext() {
    const context = inject(TasksKey)
    if (!context) throw new Error('useTasksContext must be used within App.vue component')
    return context
}