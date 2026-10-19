import type { Ref } from "vue";
import type { Task } from "./task";

export function useTasksActions(tasks: Ref<Task[]>) {
    function addTask(title: string) {
        if (!title) return
        tasks.value.push({
            id: Date.now(),
            title,
            status: 'todo',
            priority: 'medium',
        })
    }

    function toggleStatus(taskId: number) {
        const task = tasks.value.find((t) => t.id === taskId)
        if (task) {
            task.status = task.status === 'done' ? 'todo' : 'done'
        }
    }

    function onDelete(taskId: number) {
        tasks.value = tasks.value.filter((t) => t.id !== taskId)
    }

    return { addTask, toggleStatus, onDelete }
}