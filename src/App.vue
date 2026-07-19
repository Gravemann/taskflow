<script setup lang="ts">
import { provide, readonly, onMounted } from 'vue'
import { useTasks } from '@/composables/useTasks.ts'
import { TasksKey } from '@/constants/injectionKeys.ts'
import { useAuthStore } from '@/stores/useAuthStore'

const {
  tasks,
  isLoading,
  taskStats,
  sortedTasks,
  allTasksDone,
  addTask,
  toggleStatus,
  onDelete,
  fetchTasks
} = useTasks()

provide(TasksKey, {
  tasks: readonly(tasks),
  isLoading: readonly(isLoading),
  taskStats,
  sortedTasks,
  allTasksDone,
  addTask,
  toggleStatus,
  onDelete,
  fetchTasks
})

const authStore = useAuthStore()
authStore.login({ email: 'test@test.com', password: 'iamthewheel91' })

onMounted(() => {
  fetchTasks()
})
</script>

<template>
  <div class="task-column">
    <router-view />
  </div>
</template>

<style scoped>
.task-column {
  max-width: 400px;
  margin: 0 auto;
  padding: 20px;
}
</style>