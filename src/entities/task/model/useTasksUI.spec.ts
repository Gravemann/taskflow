import { withSetup } from "@/test-utils/withSetup"
import { useTasksUI } from "./useTasksUI"
import type { Task } from "./task"
import { ref } from "vue"

it('tests the count of tasks for each status', () => {
    const tasks = ref<Task[]>([
        { id: 1, title: 'test_1', status: 'todo', priority: 'high' },
        { id: 2, title: 'test_2', status: 'in-progress', priority: 'low' },
        { id: 3, title: 'test_3', status: 'done', priority: 'medium' },
        { id: 4, title: 'test_4', status: 'in-progress', priority: 'low' },
        { id: 5, title: 'test_5', status: 'done', priority: 'medium' },
        { id: 6, title: 'test_6', status: 'todo', priority: 'high' },
    ])

    const [ui] = withSetup(() => useTasksUI(tasks))

    expect(ui.taskStats.value.total).toBe(6)
    expect(ui.taskStats.value.done).toBe(2)
    expect(ui.taskStats.value.inProgress).toBe(2)
    expect(ui.taskStats.value.todo).toBe(2)
})

it('sorts tasks with done status to the end', () => {
    const tasks = ref<Task[]>([
        { id: 1, title: 'test_1', status: 'todo', priority: 'high' },
        { id: 2, title: 'test_2', status: 'in-progress', priority: 'low' },
        { id: 3, title: 'test_3', status: 'done', priority: 'medium' },
        { id: 4, title: 'test_4', status: 'in-progress', priority: 'low' },
        { id: 5, title: 'test_5', status: 'done', priority: 'medium' },
        { id: 6, title: 'test_6', status: 'todo', priority: 'high' },
    ])

    const [ui] = withSetup(() => useTasksUI(tasks))

    const lastTwo = ui.sortedTasks.value.slice(-2)
    expect(lastTwo.every((t) => t.status === 'done')).toBe(true)

    const firstTwo = ui.sortedTasks.value.slice(0, 2)
    expect(firstTwo.every((t) => t.status !== 'done')).toBe(true)
})

it('tests the getter of allTasksDone if all tasks status is done', () => {
    const tasks = ref<Task[]>([
        { id: 1, title: 'test_1', status: 'done', priority: 'high' },
        { id: 2, title: 'test_2', status: 'done', priority: 'low' },
        { id: 3, title: 'test_3', status: 'done', priority: 'medium' },
        { id: 4, title: 'test_4', status: 'done', priority: 'low' },
        { id: 5, title: 'test_5', status: 'done', priority: 'medium' },
        { id: 6, title: 'test_6', status: 'done', priority: 'high' },
    ])

    const [ui] = withSetup(() => useTasksUI(tasks))

    expect(ui.allTasksDone.value).toBe(true)
})

it('tests the getter of allTasksDone if not all tasks status is done', () => {
    const tasks = ref<Task[]>([
        { id: 1, title: 'test_1', status: 'todo', priority: 'high' },
        { id: 2, title: 'test_2', status: 'in-progress', priority: 'low' },
        { id: 3, title: 'test_3', status: 'done', priority: 'medium' },
        { id: 4, title: 'test_4', status: 'in-progress', priority: 'low' },
        { id: 5, title: 'test_5', status: 'done', priority: 'medium' },
        { id: 6, title: 'test_6', status: 'todo', priority: 'high' },
    ])

    const [ui] = withSetup(() => useTasksUI(tasks))

    expect(ui.allTasksDone.value).toBe(false)
})

it('sets all tasks to done when allTasksDone is set to true', () => {
    const tasks = ref<Task[]>([
        { id: 1, title: 'test_1', status: 'todo', priority: 'high' },
        { id: 2, title: 'test_2', status: 'in-progress', priority: 'low' },
        { id: 3, title: 'test_3', status: 'done', priority: 'medium' },
        { id: 4, title: 'test_4', status: 'in-progress', priority: 'low' },
        { id: 5, title: 'test_5', status: 'done', priority: 'medium' },
        { id: 6, title: 'test_6', status: 'todo', priority: 'high' },
    ])

    const [ui] = withSetup(() => useTasksUI(tasks))

    ui.allTasksDone.value = true

    expect(tasks.value.every((t) => t.status === 'done')).toBe(true)
})

it('sets all tasks to todo when allTasksDone is set to false', () => {
    const tasks = ref<Task[]>([
        { id: 1, title: 'test_1', status: 'todo', priority: 'high' },
        { id: 2, title: 'test_2', status: 'in-progress', priority: 'low' },
        { id: 3, title: 'test_3', status: 'done', priority: 'medium' },
        { id: 4, title: 'test_4', status: 'in-progress', priority: 'low' },
        { id: 5, title: 'test_5', status: 'done', priority: 'medium' },
        { id: 6, title: 'test_6', status: 'todo', priority: 'high' },
    ])

    const [ui] = withSetup(() => useTasksUI(tasks))

    ui.allTasksDone.value = false

    expect(tasks.value.every((t) => t.status === 'todo')).toBe(true)
})