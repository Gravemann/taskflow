<script setup lang="ts">
import { computed, ref } from 'vue';
import type { TaskPriority } from '../model/task'
import BaseButton from '@/components/BaseButton.vue'
import TaskForm from './TaskForm.vue';
import type { Tag } from '@/entities/tag';
import { resolveTags, TagBadge } from '@/entities/tag';

defineOptions({
    name: 'TaskCard',
    inheritAttrs: false
})
const props = withDefaults(defineProps<{
    id: number
    title: string
    isDone: boolean
    priority: TaskPriority
    tags: readonly Tag[]
    tagIds?: readonly number[]
}>(), {
    tagIds: () => []
})

const emit = defineEmits<{
    'toggle-status': [id: number]
    'update': [id: number, title: string, priority: TaskPriority, tagIds: number[]]
    'delete': [id: number]
    'select': [id: number]
    'edit-start': [id: number]
}>()

const MAX_VISIBLE_TAGS = 3

const visibleTags = computed(() => taskTags.value.slice(0, MAX_VISIBLE_TAGS))
const hiddenTagsCount = computed(() => Math.max(0, taskTags.value.length - MAX_VISIBLE_TAGS))

const isEditing = ref(false)

const taskTags = computed<Tag[]>(() => resolveTags(props.tags, props.tagIds))


function handleDelete() {
    emit('delete', props.id)
}

function startEdit() {
    isEditing.value = true
    emit('edit-start', props.id)
}

function handleSubmit(title: string, priority: TaskPriority, tagIds: number[]) {
    emit('update', props.id, title, priority, tagIds)
    isEditing.value = false
}

function handleCancel() {
    isEditing.value = false
}

function toggleStatus() {
    emit('toggle-status', props.id)
}

function goToDetail() {
    emit('select', props.id)
}
</script>

<template>
    <li 
        class="task-card" 
        :class="[
            `priority-${priority}`, 
            { 
                'task-card--editing': isEditing,
                'task-card--has-tags': taskTags.length > 0
            }
        ]" 
        :data-task-id="id"
        data-test="task-card" 
        @click="goToDetail">
        <template v-if="!isEditing">
            <span class="task-title" data-test="task-title" :class="{ 'is-done': isDone }">
            {{ title }} - {{ $t(`tasks.priority.${priority}`) }}
            </span>

            <div class="task-right-zone">
                <div v-if="taskTags.length > 0" class="tags-column" data-test="tags-column">
                    <TagBadge
                        v-for="tag in visibleTags"
                        :key="tag.id"
                        :name="tag.name"
                        :color="tag.color"
                    />
                    <span v-if="hiddenTagsCount > 0" class="tags-column__more" data-test="tags-more">
                        +{{ hiddenTagsCount }}
                    </span>
                </div>
                
                <div class="task-actions">
                    <BaseButton
                        type="button"
                        variant="action"
                        size="sm"
                        data-test="btn-edit"
                        :title="$t('tasks.editTask')"
                        @click.stop="startEdit"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                    </BaseButton>
                    <BaseButton variant="action" size="sm" data-test="btn-delete" :title="$t('tasks.deleteTask')" @click.stop="handleDelete">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M3 6h18"></path>
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                        </svg>
                    </BaseButton>
                    <BaseButton
                        v-if="!isDone"
                        type="button"
                        variant="action"
                        size="sm"
                        data-test="btn-status"
                        :title="$t('tasks.markDone')"
                        @click.stop="toggleStatus"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                    </BaseButton>
                </div>
            </div>
        </template>

        <template v-else>
            <TaskForm
                :initial-title="title"
                :initial-priority="priority"
                :tags="tags"
                :initial-tag-ids="tagIds"
                @click.stop
                @submit="handleSubmit"
                @cancel="handleCancel"
            />
        </template>
    </li>
</template>

<style scoped>
.task-card {
    position: relative;
    list-style: none;
    background-color: #fff;
    padding: 15px 8px 15px 15px;
    margin-bottom: 10px;
    border-radius: 4px;
    border: 1px solid #e0e0e0;
    border-left: 5px solid transparent;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    width: 100%;
    min-height: 68px;
    box-sizing: border-box;
    display: flex;
    justify-content: space-between;
    align-items: center;
    overflow: hidden;
}

.task-card:hover .task-title {
    margin-right: 12px;
    padding-right: 0;
}

.task-card--has-tags:not(:hover) .task-title {
    padding-right: 84px;
}

.task-card:hover .tags-column {
    opacity: 0;
    pointer-events: none;
}

.task-card:hover .task-actions {
    max-width: 120px;
    opacity: 1;
    pointer-events: auto;
}

.task-card.task-card--editing {
    display: block;
    padding-top: 12px;
    padding-bottom: 12px;
}

.priority-high {
    border-left-color: #ef4444;
}

.priority-medium {
    border-left-color: #f59e0b;
}

.priority-low {
    border-left-color: #10b981;
}

.is-done {
    text-decoration: line-through;
    opacity: 0.5;
}

.task-title {
    font-size: 14px;
    color: #333;
    flex: 1 1 auto;
    min-width: 0;
    margin-right: 8px;
    padding-right: 0;
    overflow-wrap: break-word;
    transition: margin-right 0.25s cubic-bezier(0.4, 0, 0.2, 1),
                padding-right 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.task-right-zone {
    position: relative;
    flex-shrink: 0;
    min-height: 44px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
}

.tags-column {
    position: absolute;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
    opacity: 1;
    pointer-events: auto;
    transition: opacity 0.2s ease;
}

.tags-column :deep(.tag-badge) {
    padding: 1px 6px;
    font-size: 11px;
    line-height: 1.2;
    max-width: 76px;
    overflow: hidden;
    text-overflow: ellipsis;
    display: inline-block;
}

.tags-column__more {
    font-size: 11px;
    font-weight: 600;
    line-height: 1.2;
    color: #64748b;
    padding-right: 2px;
}

.task-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 6px;
    max-width: 0;
    overflow: hidden;
    white-space: nowrap;
    opacity: 0;
    pointer-events: none;
    transition: max-width 0.25s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease;
}

.task-actions :deep([data-test="btn-edit"]:hover:not(:disabled)) {
    background-color: #e0f2fe !important;
    color: #0284c7 !important;
    border-color: #bae6fd !important;
}

.task-actions :deep([data-test="btn-delete"]:hover:not(:disabled)) {
    background-color: #ef4444 !important;
    color: #ffffff !important;
    border-color: #dc2626 !important;
}

.task-actions :deep([data-test="btn-status"]) {
    border-radius: 50% !important;
}

.task-actions :deep([data-test="btn-status"]:hover:not(:disabled)) {
    background-color: #22c55e !important;
    color: #ffffff !important;
    border-color: #16a34a !important;
}
</style>
