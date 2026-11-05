<script setup lang="ts">
import { computed, ref } from 'vue'
import type { List } from '@/entities/list'
import type { Task } from '@/entities/task'
import { TaskCard } from '@/entities/task'
import TaskForm from '@/components/TaskForm.vue'
import { ErrorBoundary } from '@/shared/ui'

const props = defineProps<{ list: List; tasks: readonly Task[] }>()

const emit = defineEmits<{
    'add-task': [title: string, listId: number]
    'move-to-done': [taskId: number]
    'delete': [taskId: number]
    'select-task': [id: number]
}>()

const listTasks = computed(() =>
    props.tasks
        .filter((t) => t.listId === props.list.id)
        .sort((a, b) => a.order - b.order)
)

const newTaskTitle = ref('')

function handleAddTask() {
    if (!newTaskTitle.value) return
    emit('add-task', newTaskTitle.value, props.list.id)
    newTaskTitle.value = ''
}
</script>

<template>
    <div class="list-column" :data-test="`list-${list.id}`">
        <h3 class="list-column__title">{{ list.title }}</h3>

        <TransitionGroup name="task-list" tag="ul" class="task-list">
            <ErrorBoundary
                v-for="task in listTasks"
                :key="task.id"
            >
                <TaskCard
                    :id="task.id"
                    :title="task.title"
                    :priority="task.priority"
                    :is-done="list.isDoneColumn ?? false"
                    @toggle-status="emit('move-to-done', $event)"
                    @delete="emit('delete', $event)"
                    @select="emit('select-task', $event)"
                />

                <template #fallback>
                    <li class="task-card-error" data-test="card-error">
                        ⚠️ Task render failed
                    </li>
                </template>
            </ErrorBoundary>
        </TransitionGroup>

        <p class="list-column__count" data-test="list-count">{{ listTasks.length }}</p>

        <TaskForm v-model.trim="newTaskTitle" @add-task="handleAddTask" />
    </div>
</template>

<style scoped>
.list-column {
    background-color: #f4f5f7; /* Классический легкий серый фон канбан-колонки */
    border-radius: 8px;
    padding: 12px;
    min-width: 280px;
    max-width: 320px;
    flex: 0 0 280px; /* Фиксированная ширина колонки, не сжимается */
    display: flex;
    flex-direction: column;
    max-height: calc(100vh - 150px); /* Ограничение высоты доски, чтобы работал внутренний скролл */
    box-sizing: border-box;
    border: 1px solid #e1e4e8;
}

.list-column__title {
    font-size: 16px;
    font-weight: 600;
    color: #172b4d;
    margin: 0 0 12px 0;
    padding: 0 4px;
    word-break: break-word;
}

/* Список задач с возможностью прокрутки внутри колонки */
.task-list {
    padding: 0;
    margin: 0;
    list-style: none;
    overflow-y: auto;
    flex-grow: 1;
    min-height: 20px; /* Чтобы можно было кидать в пустую колонку (на будущее) */
    padding-right: 4px; /* Небольшой отступ под скроллбар */
}

/* Стили скроллбара внутри колонки */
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

.list-column__count {
    font-size: 12px;
    color: #5e6c84;
    margin: 8px 4px;
    font-weight: 500;
}

/* Анимации TransitionGroup (переехали из старого TaskListView) */
.task-list-enter-active,
.task-list-leave-active {
    transition: all 0.35s ease;
}

.task-list-enter-from,
.task-list-leave-to {
    opacity: 0;
    transform: translateY(-20px);
}

.task-list-move {
    transition: transform 0.35s ease;
}

.task-list-leave-active {
    position: absolute;
    width: calc(100% - 24px); /* Учитываем паддинги колонки */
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