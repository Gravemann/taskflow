<script setup lang="ts">
import { provide, readonly, watch } from 'vue'
import { useTasks } from '@/entities/task'
import { TasksKey } from '@/constants/injectionKeys.ts'
import { useAuthStore } from '@/stores/useAuthStore'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useLocalStorage } from '@vueuse/core'
import BaseButton from './components/BaseButton.vue'

const {
    tasks,
    lists,
    tags,
    addList,
    updateList,
    deleteList,
    isCreatingList,
    isDeletingList,
    isUpdatingList,
    deletingListId,
    isLoading,
    isConnected,
    taskStats,
    addTask,
    updateTask,
    moveToDone,
    onDelete,
    deleteTasksByListId,
    reorderTask,
    addTag,
    updateTag,
    deleteTag
} = useTasks()

provide(TasksKey, {
    tasks: readonly(tasks),
    lists: readonly(lists),
    tags: readonly(tags),
    isLoading: readonly(isLoading),
    isConnected: readonly(isConnected),
    taskStats,
    addList,
    updateList,
    deleteList,
    isCreatingList,
    isDeletingList,
    isUpdatingList,
    deletingListId,
    addTask,
    updateTask,
    moveToDone,
    onDelete,
    deleteTasksByListId,
    reorderTask,
    addTag,
    updateTag,
    deleteTag
})

const router = useRouter()
const authStore = useAuthStore()

const { t, locale } = useI18n()
const savedLocale = useLocalStorage('taskflow-locale', 'en')

locale.value = savedLocale.value

function handleLogout() {
    authStore.logout()
    router.push({ name: 'login' })
}

watch(locale, (newLocale) => {
    savedLocale.value = newLocale
})
</script>

<template>
    <div class="task-column">
        <header v-if="authStore.isAuthenticated" class="app-header" data-test="app-header">
            <div class="user-info">
                <span class="user-avatar" data-test="user-avatar">👤</span>
                <span class="user-name" data-test="user-name">{{
                    authStore.user?.name || t('app.user')
                }}</span>
            </div>

            <select v-model="locale" class="locale-select">
                <option value="en">EN</option>
                <option value="ru">RU</option>
            </select>

            <BaseButton type="button" variant="ghost" size="sm" data-test="logout-button" @click="handleLogout">
                {{ t('app.logout') }}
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
            </BaseButton>
        </header>

        <main class="app-content">
            <router-view />
        </main>
    </div>
</template>

<style scoped>
.task-column {
    width: 100%;
    max-width: 1400px;
    margin: 0 auto;
    padding: 20px;
    box-sizing: border-box;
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

.locale-select {
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  
  padding: 6px 28px 6px 12px;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  background-color: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
  outline: none;
  transition: all 0.2s ease;

  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
}

.locale-select:hover {
  border-color: #9ca3af;
  background-color: #f9fafb;
}

.locale-select:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
}

.app-content {
    width: 100%;
}
</style>
