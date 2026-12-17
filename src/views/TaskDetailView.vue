<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useTasksContext } from '@/constants/injectionKeys'
import { resolveTags, TagBadge } from '@/entities/tag'
const route = useRoute()
const { tasks, lists, tags } = useTasksContext()

const task = computed(() => tasks.value.find((t) => t.id === Number(route.params.id)))
const taskList = computed(() => lists.value.find((l) => l.id === task.value?.listId))
const taskTags = computed(() => resolveTags(tags.value, task.value?.tagIds ?? []))
</script>

<template>
    <div class="task-detail-container">
        <div v-if="task" class="task-detail-card" data-test="task-detail-card">
            <h2 class="task-title" data-test="task-title">
                {{ task.title }}
            </h2>

            <div class="task-meta">
                <span class="meta-label">{{ $t('tasks.listLabel') }}</span>
                <span class="meta-value" data-test="task-list-title">
                    {{ taskList?.title }}
                </span>
            </div>

            <div class="task-meta">
                <span class="meta-label">{{ $t('tasks.priorityPlaceholder') }}</span>
                <span class="meta-value" :class="`priority-${task.priority}`" data-test="task-priority">
                    {{ $t(`tasks.priority.${task.priority}`) }}
                </span>
            </div>

            <div class="task-meta task-meta--tags">
                <span class="meta-label">{{ $t('tags.pickerLabel') }}</span>
                <div v-if="taskTags.length > 0" class="task-tags-list" data-test="task-tags">
                    <TagBadge
                        v-for="tag in taskTags"
                        :key="tag.id"
                        :name="tag.name"
                        :color="tag.color"
                    />
                </div>
                <span v-else class="meta-empty" data-test="task-tags-empty">-</span>
            </div>
        </div>

        <p v-else class="not-found-text" data-test="not-found-text">{{ $t('tasks.notFound') }}</p>

        <router-link :to="{ name: 'board' }" class="back-link">← {{ $t('tasks.backToBoard') }}</router-link>
    </div>
</template>

<style scoped>
.task-detail-container {
    max-width: 600px;
    margin: 40px auto;
    padding: 0 20px;
}

.task-detail-card {
    background-color: #ffffff;
    border: 1px solid #e9ecef;
    border-radius: 8px;
    padding: 24px;
    margin-bottom: 20px;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
    text-align: left;
}

.task-title {
    margin-top: 0;
    margin-bottom: 16px;
    font-size: 20px;
    color: #212529;
    border-bottom: 2px solid #e9ecef;
    padding-bottom: 10px;
    word-break: break-all;
}

.task-meta {
    font-size: 14px;
    color: #495057;
    margin: 8px 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
}

.task-meta--tags {
    align-items: flex-start;
}

.task-meta--tags .meta-label {
    padding-top: 2px;
}

.meta-label {
    font-weight: 500;
    color: #6c757d;
    flex-shrink: 0;
}

.meta-value {
    font-weight: 600;
    color: #212529;
    text-transform: capitalize;
}

.meta-empty {
    color: #adb5bd;
    font-size: 14px;
}

.task-tags-list {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 6px;
    flex: 1 1 auto;
    min-width: 0;
}

.priority-badge {
    padding: 4px 10px;
    border-radius: 4px;
    font-weight: 700;
    font-size: 13px;
    color: #ffffff;
}

.priority-high {
    color: #dc3545;
    background-color: rgba(220, 53, 69, 0.1);
}

.priority-medium {
    color: #fd7e14;
    background-color: rgba(253, 126, 20, 0.1);
}

.priority-low {
    color: #28a745;
    background-color: rgba(40, 167, 69, 0.1);
}

.not-found-text {
    color: #6c757d;
    font-size: 15px;
    background-color: #fff3cd;
    border-left: 4px solid #ffc107;
    padding: 12px;
    border-radius: 4px;
    margin-bottom: 20px;
}

.back-link {
    display: inline-block;
    padding: 10px 20px;
    background-color: #35495e;
    color: white;
    text-decoration: none;
    border-radius: 4px;
    font-size: 14px;
    font-weight: 500;
    transition: background-color 0.2s ease;
    width: 100%;
    box-sizing: border-box;
    text-align: center;
}

.back-link:hover {
    background-color: #41b883;
}
</style>
