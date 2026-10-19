import { useApi } from "@/composables/useApi";
import type { Task } from "./task";
import { ref, watch } from "vue";

export function useTasksCore() {
    const { data, error, isLoading, execute  } = useApi<Task[]>('/tasks')

    const tasks = ref<Task[]>([])

    async function fetchTasks() {
        await execute()
    }

    watch(
        data,
        () => {
            if (Array.isArray(data.value)) {
                tasks.value = data.value
            }
        },
        {
            deep: true,
        }
    )

    return { tasks, error, isLoading, fetchTasks }
}