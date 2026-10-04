import type { Task } from "@/entities/task/model/task"
import { generateFakeTasks } from "@/utils/generateFakeTasks"
import { useLocalStorage } from "@vueuse/core"
import { ref } from "vue"

export function usePerfTestTasks() {
    const isPerfTestActive = useLocalStorage('taskflow-perf-test-active', false)
    const perfTestTasks = ref<Task[] | null>(isPerfTestActive.value ? generateFakeTasks(10000) : null)

    function runPerfTest() {
        perfTestTasks.value = perfTestTasks.value ? null : generateFakeTasks(10000)
        isPerfTestActive.value = !isPerfTestActive.value
    }

    return { perfTestTasks, runPerfTest }
}

