import type { TasksContext } from '@/constants/injectionKeys'
import type { Task } from '@/entities/task/model/task'
import { computed, ref } from 'vue'

export function createMockTasksContext(overrides?: Partial<TasksContext>): TasksContext {
    const tasks = ref<Task[]>([])

    const defaults: TasksContext = {
        tasks,
        isLoading: ref(false),
        taskStats: computed(() => ({ total: 0, done: 0, inProgress: 0, todo: 0 })),
        sortedTasks: computed(() => tasks.value),
        allTasksDone: ref(false),
        addTask: vi.fn(),
        toggleStatus: vi.fn(),
        onDelete: vi.fn(),
        fetchTasks: vi.fn().mockResolvedValue(undefined),
    }

    return { ...defaults, ...overrides }
}
