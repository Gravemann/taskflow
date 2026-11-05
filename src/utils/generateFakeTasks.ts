import type { Task, TaskPriority } from '@/entities/task/model/task'

const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high']

function randomFrom<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)]
}

export function generateFakeTasks(count: number, listId: number): Task[] {
    return Array.from({ length: count }, (_, i) => ({
        id: i + 1,
        listId,
        title: `Test task #${i + 1}`,
        priority: randomFrom(PRIORITIES),
        order: i
    }))
}
