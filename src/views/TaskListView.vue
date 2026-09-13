<script setup lang="ts">
import { RecycleScroller } from 'vue-virtual-scroller'
import { defineAsyncComponent, onMounted, ref, useTemplateRef } from 'vue'
import TaskCard from '@/components/TaskCard.vue'
import BaseModal from '@/components/BaseModal.vue'
import BaseInput from '@/components/BaseInput.vue'
import { useModal } from '@/composables/useModal.ts'
import { useTasksContext } from '@/constants/injectionKeys.ts'
import type { Task } from '@/types/task'
import { generateFakeTasks } from '@/utils/generateFakeTasks'
import { useLocalStorage } from '@vueuse/core'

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

const { isModalOpen, open: openModal, close: closeModal } = useModal()

const newTaskTitle = ref('')
const testText = ref('')
const baseInputRef = useTemplateRef<InstanceType<typeof BaseInput>>('baseInputRef')

const TaskAnalytics = defineAsyncComponent(() => import('@/components/TaskAnalytics.vue'))

function addTask() {
    addTaskToList(newTaskTitle.value)
    newTaskTitle.value = ''
}

const isPerfTestActive = useLocalStorage('taskflow-perf-test-active', false)
const perfTestTasks = ref<Task[] | null>(isPerfTestActive.value ? generateFakeTasks(10000) : null)

function runPerfTest() {
    perfTestTasks.value = perfTestTasks.value ? null : generateFakeTasks(10000)
    isPerfTestActive.value = !isPerfTestActive.value
}

onMounted(() => {
    fetchTasks()
})
</script>

<template>
    <button
        class="btn-benchmark"
        :disabled="isLoading"
        data-test="perf-test-btn"
        @click="runPerfTest"
    >
        <span class="icon">⚡</span>
        <span>{{ perfTestTasks ? 'Abort the test(10K)' : 'Load 10K tasks' }}</span>
    </button>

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
        <TaskCard
            v-for="task in sortedTasks"
            :id="task.id"
            :key="task.id"
            :title="task.title"
            :status="task.status"
            :priority="task.priority"
            @toggle-status="toggleStatus"
            @delete="onDelete"
        />
    </TransitionGroup>

    <p v-else class="loading-text" data-test="loading-text">Tasks are loading</p>

    <div class="task-stats">
        <div class="stat-item total">
            Total: <span>{{ taskStats.total }}</span>
        </div>
        <div class="stat-item done">
            Done: <span>{{ taskStats.done }}</span>
        </div>
        <div class="stat-item in-progress">
            inProgress: <span>{{ taskStats.inProgress }}</span>
        </div>
        <div class="stat-item todo">
            Todo: <span>{{ taskStats.todo }}</span>
        </div>
    </div>

    <div v-if="sortedTasks.length > 0" class="toggle-all-container">
        <label class="checkbox-label">
            <input
                v-model="allTasksDone"
                type="checkbox"
                class="checkbox-input"
                data-test="mark-all-checkbox"
            />
            <span class="checkbox-text">Mark all tasks as 'done'</span>
        </label>
    </div>

    <form class="task-form" data-test="task-form" @submit.prevent="addTask">
        <textarea
            v-model.trim="newTaskTitle"
            type="text"
            placeholder="Enter the task (Ctrl + Enter)"
            class="task-textarea"
            data-test="task-textarea"
            @keydown.ctrl.enter="addTask"
        />
        <button type="submit" class="task-button">Add task</button>
    </form>

    <BaseInput
        ref="baseInputRef"
        v-model="testText"
        placeholder="V-model test"
        data-test="preview-input"
    />
    <div class="preview-box">
        <span class="preview-label">Live Preview:</span>
        <p class="preview-text" data-test="preview-text">
            {{ testText || 'Enter your text here' }}
        </p>
    </div>

    <button class="btn-focus" data-test="focus-button" @click="baseInputRef?.focus()">
        🎯 Focus Input Field
    </button>

    <button class="btn-trigger-modal" data-test="trigger-modal-button" @click="openModal">
        Open modal window
    </button>

    <BaseModal :is-open="isModalOpen" @close="closeModal">
        <template #header>
            <h3 data-test="modal-title">Test</h3>
        </template>
        <Suspense>
            <template #default>
                <TaskAnalytics />
            </template>
            <template #fallback> Loading... </template>
        </Suspense>
        <template #footer>
            <button
                class="task-button"
                data-test="modal-close-footer"
                style="padding: 8px 16px"
                @click="closeModal"
            >
                Close the modal
            </button>
        </template>
    </BaseModal>
</template>

<style scoped>
.task-form {
    margin-top: 20px;
    display: flex;
    gap: 10px;
}

.task-textarea {
    width: 100%;
    min-height: 60px;
    padding: 10px;
    border: 1px solid #ccc;
    border-radius: 4px;
    font-family: inherit;
    font-size: 14px;
    resize: vertical;
    margin-bottom: 10px;
    box-sizing: border-box;
}

.task-textarea:focus {
    border-color: #41b883;
    outline: none;
}

.task-stats {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: #f8f9fa;
    padding: 12px;
    border-radius: 6px;
    margin-top: 15px;
    margin-bottom: 20px;
    border: 1px solid #e9ecef;
    font-size: 13px;
    font-weight: 500;
    color: #6c757d;
}

.stat-item span {
    font-weight: 700;
    color: #212529;
}

.stat-item.total span {
    color: #007bff;
}

.stat-item.done span {
    color: #28a745;
}

.stat-item.in-progress span {
    color: #fd7e14;
}

.stat-item.todo span {
    color: #6c757d;
}

.task-button {
    padding: 10px 20px;
    background-color: #007bff;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
}

.task-button:hover {
    background-color: #0056b3;
}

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

.btn-trigger-modal {
    display: block;
    width: 100%;
    margin-top: 12px;
    padding: 10px 20px;
    background-color: transparent;
    color: #007bff;
    border: 1px solid #007bff;
    border-radius: 4px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
}

.btn-trigger-modal:hover {
    background-color: #007bff;
    color: white;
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

.btn-focus {
    display: block;
    width: 100%;
    padding: 10px;
    background-color: #35495e;
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 14px;
    font-weight: bold;
    cursor: pointer;
    margin: 10px 0 20px 0;
    transition: background-color 0.2s ease;
}

.btn-focus:hover {
    background-color: #41b883;
}

.toggle-all-container {
    display: flex;
    align-items: center;
    margin: 15px 0;
    padding: 10px;
    background-color: #f9f9f9;
    border-radius: 6px;
    border: 1px solid #eee;
}

.checkbox-label {
    display: flex;
    align-items: center;
    cursor: pointer;
    user-select: none;
    font-size: 14px;
    color: #2c3e50;
    width: 100%;
}

.checkbox-input {
    width: 18px;
    height: 18px;
    cursor: pointer;
    accent-color: #41b883;
    margin-right: 10px;
}

.checkbox-text {
    font-weight: 500;
    transition: color 0.2s ease;
}

.checkbox-label:hover .checkbox-text {
    color: #41b883;
}

.btn-benchmark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 8px 16px;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.4;
    color: #d97706;
    /* Янтарный / Warning акцент */
    background-color: #fffbe2;
    border: 1px solid #fde68a;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease-in-out;
    user-select: none;
}

.btn-benchmark:hover {
    background-color: #fef3c7;
    color: #b45309;
    border-color: #fcd34d;
    transform: translateY(-1px);
}

.btn-benchmark:active {
    transform: translateY(0);
    background-color: #fde68a;
}

.btn-benchmark:focus-visible {
    outline: 2px solid #f59e0b;
    outline-offset: 2px;
}

.btn-benchmark:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
}
</style>
