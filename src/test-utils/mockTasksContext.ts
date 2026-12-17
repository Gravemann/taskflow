import type { TasksContext } from '@/constants/injectionKeys'
import type { Task } from '@/entities/task/model/task'
import type { List } from '@/entities/list'
import type { Tag } from '@/entities/tag'
import { computed, ref } from 'vue'

export function createMockTasksContext(overrides?: Partial<TasksContext>): TasksContext {
    const tasks = ref<Task[]>([])
    const lists = ref<List[]>([])
    const tags = ref<Tag[]>([])

    const defaults: TasksContext = {
        tasks,
        lists,
        tags,
        isLoading: ref(false),
        isConnected: ref(true),
        taskStats: computed(() => ({ total: tasks.value.length })),
        addList: vi.fn(),
        updateList: vi.fn(),
        deleteList: vi.fn(),
        isCreatingList: ref(false),
        isDeletingList: ref(false),
        isUpdatingList: ref(false),
        deletingListId: ref(null),
        addTask: vi.fn(),
        updateTask: vi.fn(),
        deleteTasksByListId: vi.fn(),
        reorderTask: vi.fn(),
        moveToDone: vi.fn(),
        onDelete: vi.fn(),
        addTag: vi.fn(),
        updateTag: vi.fn(),
        deleteTag: vi.fn(),
    }

    return { ...defaults, ...overrides }
}