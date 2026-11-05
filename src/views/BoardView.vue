<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
import BaseModal from '@/components/BaseModal.vue'
import { useModal } from '@/composables/useModal.ts'
import { useTasksContext } from '@/constants/injectionKeys.ts'
import BaseButton from '@/components/BaseButton.vue'
import { useRouter } from 'vue-router'
import { ErrorBoundary } from '@/shared/ui'
import PerfTestList from '@/components/PerfTestList.vue'
import { ListColumn } from '@/entities/list'

const {
    tasks,
    lists,
    isLoading,
    taskStats,
    moveToDone,
    addTask,
    onDelete,
} = useTasksContext()

const { isModalOpen, open: openModal, close: closeModal } = useModal()

const perfValue = ref<boolean>()

const TaskAnalytics = defineAsyncComponent(() => import('@/components/TaskAnalytics.vue'))

const router = useRouter()

function goToTaskDetail(id: number) {
    router.push({ name: 'task-detail', params: { id } })
}

function perfAssignment(value: boolean) {
    perfValue.value = value
}
</script>

<template>
    <PerfTestList :is-loading="isLoading" @toggle-perf-tasks="perfAssignment" />

    <div v-if="!isLoading && !perfValue" class="board">
        <ErrorBoundary
            v-for="list in lists"
            :key="list.id"
        >
            <ListColumn
                :list="list"
                :tasks="tasks"
                @add-task="addTask"
                @move-to-done="moveToDone"
                @delete="onDelete"
                @select-task="goToTaskDetail"
            />

            <template #fallback>
                <div class="list-column-error" data-test="column-error">
                    ⚠️ List render failed
                </div>
            </template>
        </ErrorBoundary>
    </div>

    <p v-else-if="isLoading" class="loading-text" data-test="loading-text">Tasks are loading</p>

    <p data-test="total-count">{{ $t('tasks.total') }}: {{ taskStats.total }}</p>

    <BaseButton variant="outline" data-test="trigger-modal-button" @click="openModal">
        {{ $t('tasks.openModal') }}
    </BaseButton>

    <BaseModal :is-open="isModalOpen" @close="closeModal">
        <template #header>
            <h3 data-test="modal-title">{{ $t('tasks.headerText') }}</h3>
        </template>
        <Suspense>
            <template #default>
                <TaskAnalytics />
            </template>
            <template #fallback>{{ $t('tasks.fallback') }}</template>
        </Suspense>
        <template #footer>
            <button
                class="task-button"
                data-test="modal-close-footer"
                style="padding: 8px 16px"
                @click="closeModal"
            >
                {{ $t('tasks.closeModal') }}
            </button>
        </template>
    </BaseModal>
</template>

<style scoped>
.board {
    display: flex;
    flex-direction: row;
    gap: 20px;
    align-items: flex-start;
    overflow-x: auto;
    width: 100%;
    padding-bottom: 16px; /* Запас снизу под горизонтальный скроллбар */
}

/* Стили для скроллбара доски (опционально, для красоты) */
.board::-webkit-scrollbar {
    height: 8px;
}

.board::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 4px;
}

.board::-webkit-scrollbar-thumb {
    background: #ccc;
    border-radius: 4px;
}

.board::-webkit-scrollbar-thumb:hover {
    background: #aaa;
}

.loading-text {
    color: #6c757d;
    font-size: 14px;
    padding: 20px 0;
    text-align: center;
    margin: 0;
}

.list-column-error {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    background-color: #fef2f2;
    border: 1px solid #fecaca;
    border-radius: 8px;
    color: #dc2626;
    font-size: 0.95rem;
    font-weight: 500;
    min-width: 280px;
}
</style>