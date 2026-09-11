<script setup lang="ts">
import { provide, readonly } from 'vue'
import { useTasks } from '@/composables/useTasks.ts'
import { TasksKey } from '@/constants/injectionKeys.ts'
import { useAuthStore } from '@/stores/useAuthStore'
import { useRouter } from 'vue-router'

const {
    tasks,
    isLoading,
    taskStats,
    sortedTasks,
    allTasksDone,
    addTask,
    toggleStatus,
    onDelete,
    fetchTasks,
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
    fetchTasks,
})

const router = useRouter()
const authStore = useAuthStore()

function handleLogout() {
    authStore.logout()
    router.push({ name: 'login' })
}
</script>

<template>
    <div class="task-column">
        <header v-if="authStore.isAuthenticated" class="app-header" data-test="app-header">
            <div class="user-info">
                <span class="user-avatar" data-test="user-avatar">👤</span>
                <span class="user-name" data-test="user-name">{{
                    authStore.user?.name || 'User'
                }}</span>
            </div>
            <button class="btn-logout" data-test="logout-button" @click="handleLogout">
                Logout
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
            </button>
        </header>

        <main class="app-content">
            <router-view />
        </main>
    </div>
</template>

<style scoped>
.task-column {
    max-width: 400px;
    margin: 0 auto;
    padding: 20px;
    font-family:
        system-ui,
        -apple-system,
        BlinkMacSystemFont,
        'Segoe UI',
        Roboto,
        sans-serif;
}

.app-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 16px;
    margin-bottom: 20px;
    border-bottom: 1px solid #eee;
}

.user-info {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    color: #666;
}

.user-avatar {
    font-size: 16px;
}

.user-name {
    font-weight: 500;
}

.btn-logout {
    display: flex;
    align-items: center;
    gap: 6px;
    background: transparent;
    border: 1px solid #dde1e5;
    border-radius: 6px;
    padding: 6px 12px;
    font-size: 13px;
    font-weight: 500;
    color: #6c757d;
    cursor: pointer;
    transition: all 0.2s ease;
}

.btn-logout:hover {
    background-color: #fff0f1;
    border-color: #f5c2c7;
    color: #dc3545;
}

.app-content {
    width: 100%;
}
</style>
