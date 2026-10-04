<script setup lang="ts">
import BaseButton from './BaseButton.vue';

const model = defineModel<string>({ required: true })
const emit = defineEmits<{
    'add-task': []
}>()

function handleSubmit() {
    if (!model.value) return
    emit('add-task')
}
</script>

<template>
    <form class="task-form" data-test="task-form" @submit.prevent="handleSubmit">
        <textarea
            v-model="model"
            :placeholder="$t('tasks.textarea')"
            class="task-textarea"
            data-test="task-textarea"
            @keydown.ctrl.enter="handleSubmit"
        />
        <BaseButton type="submit" variant="primary">{{ $t('tasks.addTask') }}</BaseButton>
    </form>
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
</style>