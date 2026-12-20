<script setup lang="ts">
import { computed, nextTick, provide, ref, watch } from 'vue'
import type { List } from '@/entities/list'
import type { Task, TaskPriority } from '@/entities/task'
import { TaskCard } from '@/entities/task'
import { TaskForm } from '@/entities/task'
import { ErrorBoundary } from '@/shared/ui'
import type { UiTask } from '@/types/UiTask'
import BaseButton from '@/components/BaseButton.vue'
import { ListForm } from '@/entities/list'
import draggable from 'vuedraggable'
import type { Tag } from '@/entities/tag'

const props = defineProps<{
    lists: readonly List[]
    list: List
    tasks: readonly Task[]
    tags: readonly Tag[]
    isDeletingList: boolean
    isUpdatingList: boolean
    deletingListId: number | null
    isFilterActive: boolean
}>()

const emit = defineEmits<{
    'add-task': [title: string, priority: TaskPriority, listId: number, tagIds: number[]]
    'update-task': [id: number, title: string, priority: TaskPriority, tagIds: number[]]
    'move-to-done': [taskId: number]
    'delete-task': [taskId: number]
    'select-task': [id: number]
    'reorder-task': [id: number, listId: number, order: number]
    'update-list': [id: number, title: string]
    'delete-list': [id: number]
    'delete-by-listId': [id: number]
}>()

const listTasks = computed(() => {
    const filtered = props.tasks.filter((t) => t.listId === props.list.id)
    return props.isFilterActive ? filtered : [...filtered].sort((a, b) => a.order - b.order)
})

const localTasks = ref<Task[]>([...listTasks.value])

const taskTitles = computed(() => props.tasks.map((t) => t.title))
provide('existingTitles', taskTitles)

const isFormOpen = ref(false)
const taskListRef = ref<HTMLDivElement | null>(null)

const isEditingTitle = ref(false)
const isDeleteList = ref(false)

const isAwaitingUpdate = ref(false)

const isThisListDeleting = computed(() => props.deletingListId === props.list.id)

function handleAddTask(title: string, priority: TaskPriority, tagIds: number[]) {
    emit('add-task', title, priority, props.list.id, tagIds)
    isFormOpen.value = false
    scrollToBottom()
}

async function scrollToBottom() {
    await nextTick()
    const el = taskListRef.value
    if (!el) return

    setTimeout(() => {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    }, 260)
}

function handleUpdateTask(id: number, title: string, priority: TaskPriority, tagIds: number[]) {
    emit('update-task', id, title, priority, tagIds)
}

function startEditTitle() {
    isEditingTitle.value = true
}

function makeTaskFormFullVisible(taskId: number) {
    nextTick(() => {
        const container = taskListRef.value
        if (!container) return

        const taskEl = container.querySelector<HTMLElement>(`[data-task-id="${taskId}"]`)
        if (!taskEl) return

        const containerRect = container.getBoundingClientRect()
        const taskRect = taskEl.getBoundingClientRect()
        const overflowBottom = taskRect.bottom - containerRect.bottom

        if (overflowBottom > 0) {
            container.scrollTo({
                top: container.scrollTop + overflowBottom + 12,
                behavior: 'smooth',
            })
        }
    })
}

function handleUpdateListTitle(title: string) {
    emit('update-list', props.list.id, title)
    isEditingTitle.value = false
    isAwaitingUpdate.value = true
}

function handleDeleteList() {
    if (listTasks.value.length === 0) {
        emit('delete-list', props.list.id)
        return
    }
    isDeleteList.value = true
}

function confirmDeleteList() {
    emit('delete-by-listId', props.list.id)
    isFormOpen.value = false
}

function handleDragChange(event: {
    moved?: { element: Task; oldIndex: number; newIndex: number }
    added?: { element: Task; newIndex: number }
}) {
    const change = event.moved ?? event.added
    if (!change) return

    const { element, newIndex } = change
    const siblings = localTasks.value

    const prevOrder = siblings[newIndex - 1]?.order
    const nextOrder = siblings[newIndex + 1]?.order

    let newOrder: number

    if (prevOrder === undefined && nextOrder === undefined) {
        newOrder = 1
    } else if (prevOrder === undefined && nextOrder !== undefined) {
        newOrder = nextOrder - 1
    } else if (nextOrder === undefined) {
        newOrder = prevOrder + 1
    } else {
        newOrder = (prevOrder + nextOrder) / 2
    }

    emit('reorder-task', element.id, props.list.id, newOrder)
}

watch(
    () => props.isUpdatingList,
    (newVal) => {
        if (!newVal) isAwaitingUpdate.value = false
    }
)

watch(
    () => isThisListDeleting.value,
    (newVal) => {
        if (!newVal) {
            isDeleteList.value = false
        }
    }
)

watch(listTasks, (newTasks) => {
    localTasks.value = [...newTasks]
})
</script>

<template>
    <div class="list-column" :data-test="`list-${list.id}`">
        <Transition name="header-switch" mode="out-in">
            <div
                v-if="!isDeleteList"
                key="header"
                class="list-column__header"
                :class="{ 'is-editing': isEditingTitle }"
            >
                <template v-if="isUpdatingList && isAwaitingUpdate">
                    <div class="skeleton-block skeleton-title"></div>
                    <div class="skeleton-block skeleton-count"></div>
                    <div class="list-column__actions">
                        <div class="skeleton-block skeleton-action"></div>
                        <div class="skeleton-block skeleton-action"></div>
                    </div>
                </template>

                <template v-else-if="!isEditingTitle">
                    <h3
                        class="list-column__title"
                        :class="{ 'list-column__title--truncated': list.title.length > 15 }"
                        :data-title="list.title.length > 15 ? list.title : null"
                    >
                        <span class="list-column__title-text">{{ list.title }}</span>
                    </h3>
                    <p class="list-column__count" data-test="list-count">{{ listTasks.length }}</p>
                    <div class="list-column__actions">
                        <BaseButton
                            type="button"
                            variant="action"
                            size="md"
                            :title="$t('lists.rename')"
                            data-test="edit-list-title"
                            @click="startEditTitle"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            >
                                <path
                                    d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
                                ></path>
                                <path
                                    d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
                                ></path>
                            </svg>
                        </BaseButton>
                        <BaseButton
                            type="button"
                            variant="action"
                            size="md"
                            :title="$t('common.delete')"
                            data-test="delete-list"
                            @click="handleDeleteList"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            >
                                <path d="M3 6h18"></path>
                                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                            </svg>
                        </BaseButton>
                    </div>
                </template>

                <template v-else>
                    <ListForm
                        :initial-title="list.title"
                        :existing-titles="lists.map((l) => l.title)"
                        data-test="list-rename-form"
                        @submit="handleUpdateListTitle"
                        @cancel="isEditingTitle = false"
                    />
                </template>
            </div>

            <div
                v-else
                key="delete-confirm"
                class="delete-confirmation-wrapper"
                data-test="delete-confirmation"
            >
                <div class="delete-confirmation">
                    <p class="delete-confirmation__text">
                        {{
                            $t('lists.deleteConfirm', {
                                title: list.title,
                                count: listTasks.length,
                            })
                        }}
                    </p>
                    <div class="delete-confirmation__buttons">
                        <BaseButton
                            variant="danger"
                            size="sm"
                            :disabled="isThisListDeleting"
                            data-test="confirm-delete-list"
                            @click="confirmDeleteList"
                        >
                            {{ isThisListDeleting ? $t('common.deleting') : $t('common.delete') }}
                        </BaseButton>
                        <BaseButton
                            variant="ghost"
                            size="sm"
                            :disabled="isThisListDeleting"
                            data-test="cancel-delete-list"
                            @click="isDeleteList = false"
                        >
                            {{ $t('common.cancel') }}
                        </BaseButton>
                    </div>
                </div>
            </div>
        </Transition>

        <div class="task-list-container">
            <div ref="taskListRef" class="task-list" data-test="task-list">
                <draggable
                    v-if="!isFilterActive"
                    v-model="localTasks"
                    item-key="id"
                    group="tasks"
                    tag="ul"
                    name="task-list"
                    @change="handleDragChange"
                >
                    <template #item="{ element: task }">
                        <ErrorBoundary :key="(task as UiTask).uiKey ?? task.id">
                            <TaskCard
                                :id="task.id"
                                :title="task.title"
                                :priority="task.priority"
                                :is-done="list.isDoneColumn ?? false"
                                :tags="tags"
                                :tag-ids="task.tagIds ?? []"
                                @toggle-status="emit('move-to-done', $event)"
                                @update="handleUpdateTask"
                                @delete="emit('delete-task', $event)"
                                @select="emit('select-task', $event)"
                                @edit-start="makeTaskFormFullVisible"
                            />

                            <template #fallback>
                                <li class="task-card-error" data-test="card-error">
                                    ⚠️ {{ $t('tasks.renderFailed') }}
                                </li>
                            </template>
                        </ErrorBoundary>
                    </template>
                </draggable>

                <TransitionGroup v-else name="task-list" tag="ul" @after-enter="scrollToBottom">
                    <ErrorBoundary
                        v-for="task in listTasks"
                        :key="(task as UiTask).uiKey ?? task.id"
                    >
                        <TaskCard
                            :id="task.id"
                            :title="task.title"
                            :priority="task.priority"
                            :is-done="list.isDoneColumn ?? false"
                            :tags="tags"
                            :tag-ids="task.tagIds"
                            @toggle-status="emit('move-to-done', $event)"
                            @update="handleUpdateTask"
                            @delete="emit('delete-task', $event)"
                            @select="emit('select-task', $event)"
                            @edit-start="makeTaskFormFullVisible"
                        />

                        <template #fallback>
                            <li class="task-card-error" data-test="card-error">
                                ⚠️ {{ $t('tasks.renderFailed') }}
                            </li>
                        </template>
                    </ErrorBoundary>
                </TransitionGroup>
            </div>

            <BaseButton
                v-if="!isFormOpen && !isThisListDeleting"
                type="button"
                variant="dashed"
                class="list-column__add-btn"
                data-test="add-task-trigger"
                @click="isFormOpen = true"
            >
                + {{ $t('tasks.addTask') }}
            </BaseButton>

            <TaskForm
                v-else-if="isFormOpen && !isThisListDeleting"
                :tags="tags"
                data-test="task-add-form"
                @submit="handleAddTask"
                @cancel="isFormOpen = false"
            />

            <div v-if="isDeleteList && isThisListDeleting" class="task-list-shimmer-overlay"></div>
        </div>
    </div>
</template>

<style scoped>
.list-column {
    position: relative;
    background-color: #f8fafc;
    border-radius: 10px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    height: 650px;
    max-height: 70vh;
    box-sizing: border-box;
    border: 1px solid #e2e8f0;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
}

.list-column__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 36px;
    margin-bottom: 12px;
    padding: 0 4px;
}

.list-column__header.is-editing {
    display: flex;
    align-items: center;
    width: 100%;
    height: 36px;
    padding: 0 4px;
    margin-bottom: 12px;
    box-sizing: border-box;
}

.list-column__add-btn {
    width: calc(100% - 4px);
    box-sizing: border-box;
    margin-top: 0;
}

@keyframes shimmer {
    0% {
        background-position: -200% 0;
    }
    100% {
        background-position: 200% 0;
    }
}

@keyframes title-reveal {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}

.skeleton-block {
    border-radius: 4px;
    background: linear-gradient(90deg, #e2e8f0 0%, #f1f5f9 50%, #e2e8f0 100%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite linear;
    flex-shrink: 0;
}

.skeleton-title {
    width: 160px;
    max-width: 100%;
    height: 20px;
    border-radius: 4px;
}

.skeleton-count {
    min-width: 24px;
    height: 20px;
    padding: 0 8px;
    border-radius: 12px;
    margin-left: 8px;
    margin-right: auto;
    box-sizing: border-box;
}

.skeleton-action {
    width: 36px;
    height: 36px;
    border-radius: 6px;
}

.list-column__title {
    position: relative;
    margin: 0;
    max-width: 160px;
}

.list-column__title-text {
    display: block;
    font-size: 15px;
    font-weight: 700;
    line-height: 20px;
    color: #1e293b;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    animation: title-reveal 0.22s ease;
}

.list-column__title--truncated::after {
    content: attr(data-title);
    position: absolute;
    left: 0;
    top: 0;
    z-index: 30;
    padding: 6px 10px;
    border-radius: 6px;
    background-color: #0f172a;
    color: #f8fafc;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.35;
    letter-spacing: 0.3px;
    text-transform: uppercase;
    white-space: nowrap;
    max-width: 260px;
    overflow: hidden;
    text-overflow: ellipsis;
    box-shadow: 0 6px 16px rgba(15, 23, 42, 0.2);
    opacity: 0;
    transform: translateY(6px);
    pointer-events: none;
    transition:
        opacity 0.2s ease,
        transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.list-column__title--truncated:hover::after {
    opacity: 1;
    transform: translateY(-2px);
}

.list-column__count {
    font-size: 12px;
    font-weight: 600;
    color: #64748b;
    background-color: #e2e8f0;
    padding: 2px 8px;
    border-radius: 12px;
    margin-left: 8px;
    margin-right: auto;
    box-sizing: border-box;
}

.list-column__actions {
    display: flex;
    gap: 6px;
    align-items: center;
    margin-left: auto;
}

.list-column__actions :deep([data-test='edit-list-title']:hover:not(:disabled)) {
    background-color: #e0f2fe !important;
    color: #0284c7 !important;
    border-color: #bae6fd !important;
}

.list-column__actions :deep([data-test='delete-list']:hover:not(:disabled)) {
    background-color: #fee2e2 !important;
    color: #ef4444 !important;
    border-color: #fca5a5 !important;
}

.header-switch-enter-active,
.header-switch-leave-active {
    transition: opacity 0.18s ease;
}

.header-switch-enter-from,
.header-switch-leave-to {
    opacity: 0;
}

.delete-confirmation-wrapper {
    margin-bottom: 12px;
}

.header-switch-enter-from.delete-confirmation-wrapper,
.header-switch-leave-to.delete-confirmation-wrapper {
    grid-template-rows: 0fr;
    margin-bottom: 0;
}

.delete-confirmation {
    min-height: 0;
    overflow: hidden;
    width: 100%;
    padding: 12px;
    background-color: #fff0f1;
    border: 1px solid #f5c2c7;
    border-radius: 8px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 10px;
    text-align: center;
}

.delete-confirmation__text {
    margin: 0;
    font-size: 13px;
    color: #842029;
    font-weight: 500;
    line-height: 1.4;
}

.delete-confirmation__buttons {
    display: flex;
    gap: 12px;
    justify-content: center;
}

.delete-confirmation__buttons :deep(.base-btn) {
    flex: 0 0 auto;
    min-width: 80px;
}

.task-list-container {
    position: relative;
    flex: 1 1 auto;
    min-height: 40px;
    display: flex;
    flex-direction: column;
}

.task-list-shimmer-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
        90deg,
        rgba(254, 226, 226, 0.6) 0%,
        rgba(255, 240, 241, 0.85) 50%,
        rgba(254, 226, 226, 0.6) 100%
    );
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite linear;
    border-radius: 8px;
    pointer-events: none;
}

.task-list {
    overflow-y: auto;
    flex: 0 1 auto;
    min-height: 40px;
    padding-right: 4px;
    margin: 0 0 10px 0;
}

.task-list > ul {
    position: relative;
    overflow-x: clip;
    list-style: none;
    margin: 0;
    padding: 0;
}

.task-list::-webkit-scrollbar {
    width: 6px;
}

.task-list::-webkit-scrollbar-thumb {
    background: #d0d4dc;
    border-radius: 3px;
}

.task-list::-webkit-scrollbar-thumb:hover {
    background: #b0b6c1;
}

.task-list-enter-active,
.task-list-leave-active {
    transition:
        opacity 0.25s ease,
        transform 0.25s ease;
}

.task-list-leave-active {
    position: absolute;
    left: 0;
    right: 0;
}

.task-list-enter-from,
.task-list-leave-to {
    opacity: 0;
    transform: translateY(-20px);
}

.task-list-move {
    transition: transform 0.35s ease;
}

.task-card-error {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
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
