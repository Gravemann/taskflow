import { computed, ref } from "vue";

export function createMockTasksContext(overrides = {}) {
    const tasks = ref([])
    const defaults = {
        tasks,
        isLoading: ref(false),
        taskStats: computed(() => ({ total: 0, done: 0, inProgress: 0, todo: 0 })),
        sortedTasks: computed(() => tasks.value),
        allTasksDone: ref(false),
        addTask: vi.fn(),
        toggleStatus: vi.fn(),
        onDelete: vi.fn(),
        fetchTasks: vi.fn().mockResolvedValue(undefined)
    }
    return { ...defaults, ...overrides }
}