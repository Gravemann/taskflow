<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useTasksContext } from '@/constants/injectionKeys'

const route = useRoute()
const { tasks, lists } = useTasksContext()

const task = computed(() => tasks.value.find((t) => t.id === Number(route.params.id)))
const taskList = computed(() => lists.value.find((l) => l.id === task.value?.listId))
</script>

<template>
    <div v-if="task" class="task-detail-card" data-test="task-detail-card">
        <h2 class="task-title" data-test="task-title">
            {{ task.title }}
        </h2>

        <div class="task-meta">
            <span class="meta-label">List:</span>
            <span class="meta-value" :class="{ 'is-done': taskList?.isDoneColumn }" data-test="task-list-title">
                {{ taskList?.title }}
            </span>
        </div>

        <div class="task-meta">
            <span class="meta-label">Priority:</span>
            <span class="meta-value" data-test="task-priority">{{ task.priority }}</span>
        </div>
    </div>

    <p v-else class="not-found-text" data-test="not-found-text">Task not found.</p>

    <router-link :to="{ name: 'board' }" class="back-link"> ← Back to board </router-link>
</template>

<style scoped>
.task-detail-card {
    background-color: #f8f9fa;
    border: 1px solid #e9ecef;
    border-radius: 8px;
    padding: 24px;
    margin-bottom: 20px;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
    text-align: left;
}

/* Заголовок задачи */
.task-title {
    margin-top: 0;
    margin-bottom: 16px;
    font-size: 20px;
    color: #212529;
    border-bottom: 2px solid #e9ecef;
    padding-bottom: 10px;
    word-break: break-all;
}

/* Строки со свойствами (Status, Priority) */
.task-meta {
    font-size: 14px;
    color: #495057;
    margin: 8px 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.meta-label {
    font-weight: 500;
    color: #6c757d;
}

/* Красивые цветные бейджи для значений */
.meta-value {
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 4px;
    background-color: #e9ecef;
    text-transform: capitalize;
}

/* Выделение статуса (под твою палитру) */
.is-done {
    color: #28a745;
    background-color: rgba(40, 167, 69, 0.1);
}

:not(.is-done) {
    color: #fd7e14;
    background-color: rgba(253, 126, 20, 0.1);
}

/* Сообщение, если задача не найдена */
.not-found-text {
    color: #6c757d;
    font-size: 15px;
    background-color: #fff3cd;
    border-left: 4px solid #ffc107;
    padding: 12px;
    border-radius: 4px;
    margin-bottom: 20px;
}

/* Ссылка-кнопка возврата назад */
.back-link {
    display: inline-block;
    padding: 10px 20px;
    background-color: #35495e;
    /* Цвет твоей кнопки фокуса, отлично подойдёт */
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
    /* Vue-зелёный при ховере */
}
</style>
