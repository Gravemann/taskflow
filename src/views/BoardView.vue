<script setup lang="ts">
import { computed, defineAsyncComponent, ref } from 'vue'
import BaseModal from '@/components/BaseModal.vue'
import { useModal } from '@/composables/useModal.ts'
import { useTasksContext } from '@/constants/injectionKeys.ts'
import BaseButton from '@/components/BaseButton.vue'
import { useRouter } from 'vue-router'
import { ErrorBoundary } from '@/shared/ui'
import PerfTestList from '@/components/PerfTestList.vue'
import { ListColumn } from '@/entities/list'
import { ListForm } from '@/entities/list'
import type { TaskPriority } from '@/entities/task'
import { TaskFilterBar } from '@/entities/task'
import { TagsView } from '@/entities/tag'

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
    isLoading,
    taskStats,
    moveToDone,
    addTask,
    updateTask,
    onDelete,
    deleteTasksByListId,
    deletingListId,
    reorderTask,
    addTag,
    updateTag,
    deleteTag,
} = useTasksContext()

const { isModalOpen, open: openModal, close: closeModal } = useModal()

const sortedLists = computed(() =>
    [...lists.value].sort((a, b) => {
        if (a.isDoneColumn && !b.isDoneColumn) return 1
        if (!a.isDoneColumn && b.isDoneColumn) return -1
        return 0
    })
)

const perfValue = ref<boolean>()

const TaskAnalytics = defineAsyncComponent(() => import('@/components/TaskAnalytics.vue'))

const router = useRouter()

const PRIORITY_ORDER: Record<TaskPriority, number> = {
    low: 0,
    medium: 1,
    high: 2,
}

const priorityFilter = ref<TaskPriority[]>([])
const prioritySort = ref<'none' | 'asc' | 'desc'>('none')
const searchQuery = ref('')

const filteredAndSortedTasks = computed(() => {
    let result = tasks.value

    if (searchQuery.value.trim() !== '') {
        const query = searchQuery.value.trim().toLowerCase()
        result = result.filter((t) => t.title.toLowerCase().includes(query))
    }

    if (priorityFilter.value.length > 0) {
        result = result.filter((t) => priorityFilter.value.includes(t.priority))
    }

    if (prioritySort.value !== 'none') {
        result = [...result].sort((a, b) => {
            const diff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
            return prioritySort.value === 'asc' ? diff : -diff
        })
    }

    return result
})

const isFilterActive = computed(
    () =>
        searchQuery.value.trim() !== '' ||
        priorityFilter.value.length > 0 ||
        prioritySort.value !== 'none'
)
const isTagsModalOpen = ref(false)

const usageCountByTagId = computed<Record<number, number>>(() => {
    const counts: Record<number, number> = {}
    for (const tag of tags.value) {
        counts[tag.id] = tasks.value.filter((t) => t.tagIds?.includes(tag.id)).length
    }
    return counts
})

function goToTaskDetail(id: number) {
    router.push({ name: 'task-detail', params: { id } })
}

function perfAssignment(value: boolean) {
    perfValue.value = value
}

const isListFormOpen = ref(false)

function handleAddList(title: string) {
    addList(title)
    isListFormOpen.value = false
}

function handleUpdateList(id: number, title: string) {
    updateList(id, title)
}

function handleDeleteList(id: number) {
    deleteList(id)
}

async function deleteListWithTasks(id: number) {
    await deleteTasksByListId(id)
    deleteList(id)
}

function handleDeleteTag(tagId: number) {
    const affectedTasks = tasks.value.filter((t) => t.tagIds?.includes(tagId))

    for (const task of affectedTasks) {
        const newTagIds = task.tagIds.filter((id) => id !== tagId)
        updateTask(task.id, task.title, task.priority, newTagIds)
    }

    deleteTag(tagId)
}
</script>

<template>
    <PerfTestList :is-loading="isLoading" @toggle-perf-tasks="perfAssignment" />

    <div class="board-header">
        <span v-if="!perfValue" class="board-total" data-test="total-count">
            {{ $t('tasks.total') }}: {{ taskStats.total }}
        </span>

        <div v-if="!perfValue" class="board-header__actions">
            <BaseButton
                variant="outline"
                data-test="trigger-modal-tags"
                @click="isTagsModalOpen = true"
            >
                {{ $t('tags.manageTitle') }}
            </BaseButton>
            <BaseButton variant="outline" data-test="trigger-modal-button" @click="openModal">
                {{ $t('tasks.openModal') }}
            </BaseButton>
        </div>
    </div>

    <TaskFilterBar
        v-if="!isLoading && !perfValue"
        v-model:search="searchQuery"
        v-model:priority-filter="priorityFilter"
        v-model:priority-sort="prioritySort"
    />

    <div v-if="!isLoading && !perfValue" class="board">
        <TransitionGroup tag="div" name="board-list" class="board-list">
            <ErrorBoundary v-for="list in sortedLists" :key="list.id">
                <ListColumn
                    :lists="lists"
                    :list="list"
                    :tasks="filteredAndSortedTasks"
                    :tags="tags"
                    :is-updating-list="isUpdatingList"
                    :is-deleting-list="isDeletingList"
                    :deleting-list-id="deletingListId"
                    :is-filter-active="isFilterActive"
                    @add-task="addTask"
                    @update-task="updateTask"
                    @move-to-done="moveToDone"
                    @delete-task="onDelete"
                    @reorder-task="reorderTask"
                    @delete-by-list-id="deleteListWithTasks"
                    @select-task="goToTaskDetail"
                    @update-list="handleUpdateList"
                    @delete-list="handleDeleteList"
                />

                <template #fallback>
                    <div class="list-column-error" data-test="column-error">
                        ⚠️{{ $t('lists.columnRenderFailed') }}
                    </div>
                </template>
            </ErrorBoundary>
        </TransitionGroup>

        <div
            v-if="isCreatingList || isUpdatingList"
            class="column-skeleton"
            data-test="column-skeleton"
        ></div>

        <div class="add-list-column">
            <BaseButton
                v-if="!isListFormOpen"
                type="button"
                variant="dashed"
                class="add-list-trigger"
                data-test="add-list-trigger"
                @click="isListFormOpen = true"
            >
                + {{ $t('lists.addList') }}
            </BaseButton>

            <ListForm
                v-else
                :existing-titles="lists.map((l) => l.title)"
                @submit="handleAddList"
                @cancel="isListFormOpen = false"
            />
        </div>
    </div>

    <p v-else-if="isLoading" class="loading-text" data-test="loading-text">
        {{ $t('tasks.loading') }}
    </p>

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

    <BaseModal :is-open="isTagsModalOpen" @close="isTagsModalOpen = false">
        <TagsView
            :tags="tags"
            :usage-count-by-tag-id="usageCountByTagId"
            @create-tag="addTag"
            @update-tag="updateTag"
            @delete-tag="handleDeleteTag"
            @close="isTagsModalOpen = false"
        />
    </BaseModal>
</template>

<style scoped>
.board-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 20px;
    padding: 0 4px;
    width: 100%;
    box-sizing: border-box;
}

.board-header :deep(.base-btn--outline) {
    display: inline-flex;
    width: auto;
    margin-top: 0;
    white-space: nowrap;
}

.board-header__actions {
    display: flex;
    gap: 8px;
    align-items: center;
}

.board {
    display: flex;
    flex-wrap: nowrap;
    gap: 20px;
    align-items: stretch;
    overflow-x: auto;
    width: 100%;
    margin: 0 auto;
    padding-bottom: 16px;
    box-sizing: border-box;
}

.board-list {
    display: flex;
    position: relative;
    flex-wrap: nowrap;
    gap: 20px;
    align-items: stretch;
    flex: 0 0 auto;
}

.board-list > *,
.list-column {
    flex: 0 0 320px;
    min-width: 320px;
    box-sizing: border-box;
}

.add-list-column {
    flex: 0 0 320px;
    min-width: 320px;
    background-color: #f8fafc;
    border: 2px dashed #cbd5e1;
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: center;
    height: 650px;
    max-height: 70vh;
    box-sizing: border-box;
    transition:
        border-color 0.2s ease,
        background-color 0.2s ease;
}

.add-list-column:hover {
    border-color: #94a3b8;
    background-color: #f1f5f9;
}

.board-list-move {
    transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.board-list-leave-active {
    transition:
        opacity 0.18s ease,
        transform 0.18s ease;
}

.board-list-leave-to {
    opacity: 0;
    transform: translateY(-8px);
}

.board-total {
    font-size: 15px;
    font-weight: 600;
    color: #334155;
    white-space: nowrap;
}

.base-button,
[data-test='trigger-modal-button'] {
    display: inline-block;
    width: auto !important;
}

.board::-webkit-scrollbar {
    height: 8px;
}

.board::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 4px;
}

.board::-webkit-scrollbar-thumb {
    background: #cbd5e1;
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

.add-list-trigger.base-btn {
    width: 100%;
    border: none;
    background-color: transparent;
    color: #475569;
    font-weight: 600;
}

.add-list-trigger.base-btn:hover {
    border: none;
    color: #0f172a;
}

@keyframes shimmer {
    0% {
        background-position: -200% 0;
    }
    100% {
        background-position: 200% 0;
    }
}

.column-skeleton {
    flex: 0 0 320px;
    min-width: 320px;
    height: 650px;
    max-height: 70vh;
    border-radius: 10px;
    background: linear-gradient(90deg, #f1f5f9 0%, #e2e8f0 50%, #f1f5f9 100%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite linear;
    box-sizing: border-box;
    border: 1px solid #e2e8f0;
}
</style>
