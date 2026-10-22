<script setup lang="ts">
import { defineAsyncComponent, ref, watch } from 'vue'
import { TaskCard, TaskStatsPanel } from '@/entities/task'
import BaseModal from '@/components/BaseModal.vue'
import { useModal } from '@/composables/useModal.ts'
import { useTasksContext } from '@/constants/injectionKeys.ts'
import BaseButton from '@/components/BaseButton.vue'
import ToggleAllCheckbox from '@/components/ToggleAllCheckbox.vue'
import TaskForm from '@/components/TaskForm.vue'
import { useRouter } from 'vue-router'
import { ErrorBoundary } from '@/shared/ui'
import PerfTestList from '@/components/PerfTestList.vue'
import BaseInputPreview from '@/components/BaseInputPreview.vue'

const {
    isLoading,
    taskStats,
    sortedTasks,
    allTasksDone,
    addTask: addTaskToList,
    toggleStatus,
    onDelete,
} = useTasksContext()

const { isModalOpen, open: openModal, close: closeModal } = useModal()

const newTaskTitle = ref('')

const perfValue = ref<boolean>()

const TaskAnalytics = defineAsyncComponent(() => import('@/components/TaskAnalytics.vue'))

const router = useRouter()

function addTask() {
    addTaskToList(newTaskTitle.value)
    newTaskTitle.value = ''
}

function goToTaskDetail (id: number) {
    router.push({ name: 'task-detail', params: { id } })
}

function perfAssignment(value: boolean) {
    perfValue.value = value
}

watch(sortedTasks, (newVal) => {
    console.log('sortedTasks length changed:', newVal.length)
})

</script>

<template>
    <PerfTestList :is-loading="isLoading" @toggle-perf-tasks="perfAssignment" />

    <TransitionGroup v-if="!isLoading && !perfValue" name="task-list" tag="ul" class="task-list">
        <ErrorBoundary
            v-for="task in sortedTasks"
            :key="task.id"
        >
            <TaskCard
                :id="task.id"
                :title="task.title"
                :status="task.status"
                :priority="task.priority"
                @toggle-status="toggleStatus"
                @delete="onDelete"
                @select="goToTaskDetail"
            />

            <template #fallback>
                <li class="task-card-error" data-test="card-error">
                    ⚠️ Task render failed
                </li>
            </template>
        </ErrorBoundary>
    </TransitionGroup>

    <p v-else-if="isLoading" class="loading-text" data-test="loading-text">Tasks are loading</p>

    <TaskStatsPanel :stats="taskStats" />

    <ToggleAllCheckbox v-if="sortedTasks.length > 0" v-model="allTasksDone"/>

    <TaskForm v-model.trim="newTaskTitle" @add-task="addTask"/>

    <BaseInputPreview />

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
.task-list {
    padding: 0;
    margin: 0;
    position: relative;
    list-style: none;
}

.task-list-enter-active,
.task-list-leave-active {
    transition: all 0.35s ease;
}

.task-list-enter-from,
.task-list-leave-to {
    opacity: 0;
    transform: translateX(-30px);
}

.task-list-move {
    transition: transform 0.35s ease;
}

.task-list-leave-active {
    position: absolute;
    width: 100%;
}

.loading-text {
    color: #6c757d;
    font-size: 14px;
    padding: 20px 0;
    text-align: center;
    margin: 0;
}

.task-card-error {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem 1.25rem;
    margin-bottom: 0.75rem;
    background-color: #fef2f2;
    border: 1px solid #fecaca;
    border-left: 4px solid #ef4444;
    border-radius: 8px;
    color: #dc2626;
    font-size: 0.95rem;
    font-weight: 500;
    box-sizing: border-box;
}
</style>
