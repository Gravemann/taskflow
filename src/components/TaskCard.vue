<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

defineOptions({
    name: 'TaskCard',
    inheritAttrs: false
})
const props = defineProps({
    id: {
        type: Number,
        required: true
    },
    title: {
        type: String,
        required: true
    },
    status: {
        type: String,
        required: true,
        validator: (value) => ['todo', 'in-progress', 'done'].includes(value)
    },
    priority: {
        type: String,
        required: true,
        validator: (value) => ['low', 'high', 'medium'].includes(value)
    }
})

const emit = defineEmits(['toggle-status', 'delete'])

function handleDelete() {
    emit('delete', props.id)
}

function toggleStatus() {
    emit('toggle-status', props.id)
}

function goToDetail() {
    router.push({ name: 'task-detail', params: { id: props.id } })
}
</script>

<template>
    <li class="task-card" data-test="task-card" :class="`priority-${priority}`" @click="goToDetail">
        <span class="task-title" data-test="task-title" :class="{ 'is-done': status === 'done' }">
            {{ title }} - {{ priority }}
        </span>
        <div class="task-actions">
            <button class="btn-status" data-test="btn-status" :class="{ 'btn-status-done': status === 'done' }" @click.stop="toggleStatus">
                ✓
            </button>

            <button class="btn-delete" data-test="btn-delete" @click.stop="handleDelete">
                Delete
            </button>
        </div>
    </li>
</template>

<style scoped>
/* Общие стили для всех карточек */
.task-card {
    list-style: none;
    /* Убираем стандартную точку списка <li> */
    background-color: #fff;
    /* Белый фон карточки */
    padding: 15px;
    /* Внутренние отступы */
    margin-bottom: 10px;
    /* Расстояние между карточками */
    border-radius: 4px;
    /* Скругление углов карточки */

    /* Задаем дефолтную прозрачную полоску слева, чтобы карточки не прыгали при изменении цвета */
    border-left: 5px solid transparent;

    /* Дополнительные стили для красоты (границы и тень) */
    border: 1px solid #e0e0e0;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);

    /* Включаем флекс, чтобы раскидать текст и кнопки по краям */
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.priority-high {
    border-left-color: #ff4d4f;
    /* Красный цвет для высокого приоритета */
}

.priority-medium {
    border-left-color: #ffc107;
    /* Желтый цвет для среднего приоритета */
}

.priority-low {
    border-left-color: #52c41a;
    /* Зеленый цвет для низкого приоритета */
}

.is-done {
    text-decoration: line-through;
    opacity: 0.5;
    /* Завершенная задача слегка тускнеет */
}

.task-title {
    font-size: 14px;
    color: #333;
}

/* Контейнер для кнопок (выстраивает их в ряд с небольшим зазором) */
.task-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    /* Расстояние между кнопкой «Удалить» и «Чекбоксом» */
}

/* Базовый сброс для наших кнопок внутри карточки */
.task-actions button {
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 13px;
    transition: all 0.2s ease;
}

/* Стиль для кнопки-чекбокса (сделаем её круглой) */
.btn-status {
    width: 28px;
    height: 28px;
    border-radius: 50% !important;
    /* Делаем круглой */
    background-color: #f0f0f0;
    color: #666;
    display: flex;
    align-items: center;
    justify-content: center;
}

.btn-status:hover {
    background-color: #e0e0e0;
}

/* Если статус задачи "done" — красим кнопку галочки в зеленый */
.btn-status-done {
    background-color: #52c41a !important;
    color: white !important;
}

/* Стиль для кнопки Delete */
.btn-delete {
    padding: 6px 12px;
    background-color: #fff;
    color: #ff4d4f;
    border: 1px solid #ff4d4f !important;
    /* Красная рамка */
}

.btn-delete:hover {
    background-color: #ff4d4f;
    color: white;
    /* Инверсия цвета при наведении */
}
</style>