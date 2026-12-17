import { withSetup } from "@/test-utils/withSetup"
import { useTasksUI } from "./useTasksUI"
import type { Task } from "./task"
import { ref } from "vue"

it('tests the count of total tasks', () => {
    const tasks = ref<Task[]>([
        { id: 1, listId: 1, title: 'test_1', priority: 'high', order: 0, tagIds: [] },
        { id: 2, listId: 1, title: 'test_2', priority: 'low', order: 1, tagIds: [] },
        { id: 3, listId: 2, title: 'test_3', priority: 'medium', order: 0, tagIds: [] },
    ])

    const [ui] = withSetup(() => useTasksUI(tasks))

    expect(ui.taskStats.value.total).toBe(3)
})

it('sorts tasks by order', () => {
    const tasks = ref<Task[]>([
        { id: 1, listId: 1, title: 'test_1', priority: 'high', order: 2, tagIds: [] },
        { id: 2, listId: 1, title: 'test_2', priority: 'low', order: 0, tagIds: [] },
        { id: 3, listId: 1, title: 'test_3', priority: 'medium', order: 1, tagIds: [] },
    ])

    const [ui] = withSetup(() => useTasksUI(tasks))

    expect(ui.sortedTasks.value.map((t) => t.id)).toEqual([2, 3, 1])
})