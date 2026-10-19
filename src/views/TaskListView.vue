<script setup lang="ts">
import { RecycleScroller } from 'vue-virtual-scroller'
import { defineAsyncComponent, onMounted, ref, useTemplateRef } from 'vue'
import { TaskCard, TaskStatsPanel } from '@/entities/task'
import BaseModal from '@/components/BaseModal.vue'
import BaseInput from '@/components/BaseInput.vue'
import { useModal } from '@/composables/useModal.ts'
import { useTasksContext } from '@/constants/injectionKeys.ts'
import BaseButton from '@/components/BaseButton.vue'
import ToggleAllCheckbox from '@/components/ToggleAllCheckbox.vue'
import TaskForm from '@/components/TaskForm.vue'
import { usePerfTestTasks } from '@/composables/usePerfTestTasks'
import { useRouter } from 'vue-router'
import { ErrorBoundary } from '@/shared/ui'

const {
    isLoading,
    taskStats,
    sortedTasks,
    allTasksDone,
    addTask: addTaskToList,
    toggleStatus,
    onDelete,
    fetchTasks,
} = useTasksContext()

const { perfTestTasks, runPerfTest } = usePerfTestTasks()

const { isModalOpen, open: openModal, close: closeModal } = useModal()

const newTaskTitle = ref('')
const testText = ref('')
const baseInputRef = useTemplateRef<InstanceType<typeof BaseInput>>('baseInputRef')

const TaskAnalytics = defineAsyncComponent(() => import('@/components/TaskAnalytics.vue'))

const router = useRouter()

function addTask() {
    addTaskToList(newTaskTitle.value)
    newTaskTitle.value = ''
}

function goToTaskDetail (id: number) {
    router.push({ name: 'task-detail', params: { id } })
}

onMounted(() => {
    fetchTasks()
})
</script>

<template>
    <BaseButton
        variant="warning"
        :disabled="isLoading"
        data-test="perf-test-btn"
        @click="runPerfTest"
    >
        <span class="icon">⚡</span>
        <span>{{ perfTestTasks ? $t('tasks.abortTest') : $t('tasks.loadTest') }}</span>
    </BaseButton>

    <RecycleScroller
        v-if="!isLoading && perfTestTasks"
        v-slot="{ item }"
        class="virtual-list"
        :class="{ 'is-benchmark': perfTestTasks }"
        :items="perfTestTasks"
        :item-size="71"
        key-field="id"
    >
        <TaskCard
            :id="item.id"
            :title="item.title"
            :status="item.status"
            :priority="item.priority"
            @toggle-status="toggleStatus"
            @delete="onDelete"
        />
    </RecycleScroller>

    <TransitionGroup v-else-if="!isLoading" name="task-list" tag="ul" class="task-list">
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

    <p v-else class="loading-text" data-test="loading-text">Tasks are loading</p>

    <TaskStatsPanel :stats="taskStats" />

    <ToggleAllCheckbox v-if="sortedTasks.length > 0" v-model="allTasksDone"/>

    <TaskForm v-model.trim="newTaskTitle" @add-task="addTask"/>

    <BaseInput
        ref="baseInputRef"
        v-model="testText"
        :placeholder="$t('tasks.baseinputPlaceholder')"
        data-test="preview-input"
    />
    <div class="preview-box">
        <span class="preview-label">{{ $t('tasks.previewLabel') }}</span>
        <p class="preview-text" data-test="preview-text">
            {{ testText || $t('tasks.previewText') }}
        </p>
    </div>

    <BaseButton variant="dark" data-test="focus-button" @click="baseInputRef?.focus()">
        {{ $t('tasks.focusButton') }}
    </BaseButton>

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

.virtual-list {
    height: 45vh;
    overflow-y: auto;
}

.virtual-list.is-benchmark {
    overflow-y: auto;
}

.virtual-list.is-benchmark :deep(.task-card) {
    pointer-events: none;
}

.preview-box {
    width: 100%;
    margin: 12px 0 16px 0;
    background-color: #f8f9fa;
    border-left: 4px solid #007bff;
    padding: 10px 14px;
    border-radius: 0 6px 6px 0;
    text-align: left;
    box-sizing: border-box;
}

.preview-label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: #6c757d;
    font-weight: 700;
    display: block;
    margin-bottom: 2px;
}

.preview-text {
    font-size: 14px;
    color: #212529;
    margin: 0;
    word-break: break-all;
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