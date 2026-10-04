<script setup lang="ts">
import type { TaskStats } from '@/entities/task/model/task'

defineProps<{
    stats: TaskStats
}>()
</script>

<template>
    <div class="task-stats" data-test="stats">
        <div class="stat-item total">
            {{ $t('tasks.total') }}: <span data-test="stats-total">{{ stats.total }}</span>
        </div>
        <div class="stat-item done">
            {{ $t('tasks.done') }}: <span data-test="stats-done">{{ stats.done }}</span>
        </div>
        <div class="stat-item in-progress">
            {{ $t('tasks.inProgress') }}:
            <span data-test="stats-inProgress">{{ stats.inProgress }}</span>
        </div>
        <div class="stat-item todo">
            {{ $t('tasks.todo') }}: <span data-test="stats-todo">{{ stats.todo }}</span>
        </div>
    </div>
</template>

<style scoped>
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
</style>
