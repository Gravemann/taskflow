<script setup lang="ts">
import BaseButton from '@/components/BaseButton.vue';
import BaseInput from '@/components/BaseInput.vue'
import type { TaskPriority } from '@/entities/task'

const search = defineModel<string>('search', { required: true })
const priorityFilter = defineModel<TaskPriority[]>('priorityFilter', { required: true })
const prioritySort = defineModel<'none' | 'asc' | 'desc'>('prioritySort', { required: true })

const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high']

function toggleSort(direction: 'asc' | 'desc') {
    prioritySort.value = prioritySort.value === direction ? 'none' : direction
}
</script>

<template>
    <div class="board-filters">
        <BaseInput v-model="search" :placeholder="$t('filters.searchPlaceholder')" class="board-filters__search" data-test="task-filter-search"/>

        <div class="board-filters__priority">
            <label v-for="p in PRIORITIES" :key="p" class="priority-checkbox">
                <input
                    type="checkbox"
                    :value="p"
                    :checked="priorityFilter.includes(p)"
                    :data-test="`task-filter-priority-${p}`"
                    @change="
                        priorityFilter.includes(p)
                            ? (priorityFilter = priorityFilter.filter((x) => x !== p))
                            : (priorityFilter = [...priorityFilter, p])
                    "
                />
                {{ $t(`tasks.priority.${p}`) }}
            </label>
        </div>

        <div class="board-filters__sort">
            <BaseButton
                type="button"
                variant="action"
                size="sm"
                :class="{ 'is-active': prioritySort === 'asc' }"
                :title="$t('filters.sortAsc')"
                data-test="task-filter-sort-asc"
                @click="toggleSort('asc')"
            >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path
                        d="M6 2.5V9.5M6 2.5L2.75 5.75M6 2.5L9.25 5.75"
                        stroke="currentColor"
                        stroke-width="1.6"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />
                </svg>
            </BaseButton>
            <BaseButton
                type="button"
                variant="action"
                size="sm"
                :class="{ 'is-active': prioritySort === 'desc' }"
                :title="$t('filters.sortDesc')"
                data-test="task-filter-sort-desc"
                @click="toggleSort('desc')"
            >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path
                        d="M6 9.5V2.5M6 9.5L2.75 6.25M6 9.5L9.25 6.25"
                        stroke="currentColor"
                        stroke-width="1.6"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />
                </svg>
            </BaseButton>
        </div>
    </div>
</template>

<style scoped>
.board-filters {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 16px;
}

.board-filters__search {
    flex: 0 1 280px;
    min-width: 200px;
    margin-top: 0;
}

.board-filters__priority {
    display: flex;
    align-items: center;
    gap: 6px;
}

.priority-checkbox {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 28px;
    box-sizing: border-box;
    padding: 0 10px;
    font-size: 13px;
    font-weight: 500;
    line-height: 1;
    color: #495057;
    text-transform: capitalize;
    background-color: #ffffff;
    border: 1px solid #ced4da;
    border-radius: 6px;
    cursor: pointer;
    user-select: none;
    transition:
        border-color 0.15s ease,
        background-color 0.15s ease,
        color 0.15s ease;
}

.priority-checkbox:hover {
    border-color: #adb5bd;
    background-color: #f8f9fa;
}

.priority-checkbox:has(input:checked) {
    background-color: #e7f1ff;
    border-color: #007bff;
    color: #0056b3;
}

.priority-checkbox input[type='checkbox'] {
    margin: 0;
    accent-color: #007bff;
    cursor: pointer;
}

.board-filters__sort {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
}

.board-filters__sort :deep(.base-btn--action.is-active),
.board-filters__sort :deep(.base-btn--action.is-active:hover:not(:disabled)),
.is-active {
    background-color: #007bff;
    color: #ffffff;
    border-color: #007bff;
}
</style>