import { createApp, nextTick } from "vue";
import { useTasks } from "./useTasks";
import api from "@/api/client";
import { expect } from "vitest";

vi.mock('@/api/client', () => ({
    default: {
        request: vi.fn()
    }
}))

export function withSetup(composable) {
    let result

    const app = createApp({
        setup() {
            result = composable()
            return () => {}
        }
    })

    app.mount(document.createElement('div'))

    return [result, app]
}

it('checks if addTask is working properly with complete data', () => {
    const [task] = withSetup(() => useTasks())

    task.addTask('Buy milk')

    expect(task.tasks.value[0]).toEqual({
        id: expect.any(Number),
        title: 'Buy milk',
        status: 'todo',
        priority: 'medium'
    })
})

it('checks if task is not added without title', () => {
    const [task] = withSetup(() => useTasks())

    task.addTask('')

    expect(task.tasks.value).toEqual([])
})

it('tests that tasks stays unchanged when fetched data is not an array', async () => {
    const [task] = withSetup(() => useTasks())

    vi.mocked(api.request).mockResolvedValueOnce({ data: [{ id: 1, title: 'test', status: 'todo', priority: 'medium' }] })
    await task.fetchTasks()
    await nextTick()
    
    const taskBeforeFetch = [...task.tasks.value]

    vi.mocked(api.request).mockResolvedValueOnce({ data: null })
    await task.fetchTasks()
    await nextTick()

    expect(task.tasks.value).toEqual(taskBeforeFetch)
})

it('tests the toggleStatus', () => {
    const [task] = withSetup(() => useTasks())

    task.addTask('test')

    task.toggleStatus(task.tasks.value[0].id)

    expect(task.tasks.value[0].status).toBe('done')

    task.toggleStatus(task.tasks.value[0].id)

    expect(task.tasks.value[0].status).toBe('todo')
})

it('tests that toggleStatus does nothing when the task id does not exist', () => {
    const [task] = withSetup(() => useTasks())

    task.addTask('test')

    task.toggleStatus(154319)

    expect(task.tasks.value[0].status).toBe('todo')
})

it('tests the delete operation', () => {
    const [task] = withSetup(() => useTasks())

    task.addTask('test')

    task.onDelete(task.tasks.value[0].id)

    expect(task.tasks.value).toEqual([])
})

it('tests the count of tasks for each status', () => {
    const [task] = withSetup(() => useTasks())

    task.tasks.value = [
        { id: 1, title: 'test_1', status: 'todo', priority: 'high' },
        { id: 2, title: 'test_2', status: 'in-progress', priority: 'low' },
        { id: 3, title: 'test_3', status: 'done', priority: 'medium' },
        { id: 4, title: 'test_4', status: 'in-progress', priority: 'low' },
        { id: 5, title: 'test_5', status: 'done', priority: 'medium' },
        { id: 6, title: 'test_6', status: 'todo', priority: 'high' }
    ]

    expect(task.taskStats.value.total).toBe(6)
    expect(task.taskStats.value.done).toBe(2)
    expect(task.taskStats.value.inProgress).toBe(2)
    expect(task.taskStats.value.todo).toBe(2)
})

it('sorts tasks with done status to the end', () => {
    const [task] = withSetup(() => useTasks())

    task.tasks.value = [
        { id: 1, title: 'test_1', status: 'todo', priority: 'high' },
        { id: 2, title: 'test_2', status: 'in-progress', priority: 'low' },
        { id: 3, title: 'test_3', status: 'done', priority: 'medium' },
        { id: 4, title: 'test_4', status: 'in-progress', priority: 'low' },
        { id: 5, title: 'test_5', status: 'done', priority: 'medium' },
        { id: 6, title: 'test_6', status: 'todo', priority: 'high' }
    ]

    const lastTwo = task.sortedTasks.value.slice(-2)
    expect(lastTwo.every(t => t.status === 'done')).toBe(true)
    
    const firstTwo = task.sortedTasks.value.slice(0, 2)
    expect(firstTwo.every(t => t.status !== 'done')).toBe(true)
})

it('tests the getter of allTasksDone if all tasks status is done', () => {
    const [task] = withSetup(() => useTasks())

    task.tasks.value = [
        { id: 1, title: 'test_1', status: 'done', priority: 'high' },
        { id: 2, title: 'test_2', status: 'done', priority: 'low' },
        { id: 3, title: 'test_3', status: 'done', priority: 'medium' },
        { id: 4, title: 'test_4', status: 'done', priority: 'low' },
        { id: 5, title: 'test_5', status: 'done', priority: 'medium' },
        { id: 6, title: 'test_6', status: 'done', priority: 'high' }
    ]

    expect(task.allTasksDone.value).toBe(true)
})

it('tests the getter of allTasksDone if not all tasks status is done', () => {
    const [task] = withSetup(() => useTasks())

    task.tasks.value = [
        { id: 1, title: 'test_1', status: 'todo', priority: 'high' },
        { id: 2, title: 'test_2', status: 'in-progress', priority: 'low' },
        { id: 3, title: 'test_3', status: 'done', priority: 'medium' },
        { id: 4, title: 'test_4', status: 'in-progress', priority: 'low' },
        { id: 5, title: 'test_5', status: 'done', priority: 'medium' },
        { id: 6, title: 'test_6', status: 'todo', priority: 'high' }
    ]

    expect(task.allTasksDone.value).toBe(false)
})

it('sets all tasks to done when allTasksDone is set to true', () => {
    const [task] = withSetup(() => useTasks())

    task.tasks.value = [
        { id: 1, title: 'test_1', status: 'todo', priority: 'high' },
        { id: 2, title: 'test_2', status: 'in-progress', priority: 'low' },
        { id: 3, title: 'test_3', status: 'done', priority: 'medium' },
        { id: 4, title: 'test_4', status: 'in-progress', priority: 'low' },
        { id: 5, title: 'test_5', status: 'done', priority: 'medium' },
        { id: 6, title: 'test_6', status: 'todo', priority: 'high' }
    ]

    task.allTasksDone.value = true

    expect(task.tasks.value.every(t => t.status === 'done')).toBe(true)
})

it('sets all tasks to todo when allTasksDone is set to false', () => {
    const [task] = withSetup(() => useTasks())

    task.tasks.value = [
        { id: 1, title: 'test_1', status: 'todo', priority: 'high' },
        { id: 2, title: 'test_2', status: 'in-progress', priority: 'low' },
        { id: 3, title: 'test_3', status: 'done', priority: 'medium' },
        { id: 4, title: 'test_4', status: 'in-progress', priority: 'low' },
        { id: 5, title: 'test_5', status: 'done', priority: 'medium' },
        { id: 6, title: 'test_6', status: 'todo', priority: 'high' }
    ]

    task.allTasksDone.value = false

    expect(task.tasks.value.every(t => t.status === 'todo')).toBe(true)
})

it('test fetching of the tasks', async () =>{
    const taskData = [
        { id: 1, title: 'test_1', status: 'todo', priority: 'high' },
        { id: 2, title: 'test_2', status: 'in-progress', priority: 'low' },
        { id: 3, title: 'test_3', status: 'done', priority: 'medium' },
        { id: 4, title: 'test_4', status: 'in-progress', priority: 'low' },
        { id: 5, title: 'test_5', status: 'done', priority: 'medium' },
        { id: 6, title: 'test_6', status: 'todo', priority: 'high' }
    ]

    vi.mocked(api.request).mockResolvedValueOnce({ data: taskData })

    const [task] = withSetup(() => useTasks())

    await task.fetchTasks()

    await nextTick()

    expect(task.tasks.value).toEqual(taskData)
})

it('does not increment done/inProgress/todo counters for unknown status', () => {
    const [task] = withSetup(() => useTasks())

    task.tasks.value = [
        { id: 1, title: 'test_1', status: 'archived', priority: 'medium' }
    ]

    expect(task.taskStats.value.total).toBe(1)
    expect(task.taskStats.value.todo).toBe(0)
    expect(task.taskStats.value.inProgress).toBe(0)
    expect(task.taskStats.value.done).toBe(0)
})