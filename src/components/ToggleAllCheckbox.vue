<script setup lang="ts">
const model = defineModel<boolean>()
defineProps<{ readonly: boolean }>()
</script>

<template>
    <div class="toggle-all-container" data-test="toggle-container">
        <label class="checkbox-label">
            <input
                v-model="model"
                type="checkbox"
                class="checkbox-input"
                :disabled="readonly"
                data-test="mark-all-checkbox"
            />
            <span class="checkbox-text">{{ $t('tasks.markAllDone') }}</span>
        </label>
    </div>
</template>

<style scoped>
.toggle-all-container {
    display: flex;
    align-items: center;
    margin: 15px 0;
    padding: 10px;
    background-color: #f9f9f9;
    border-radius: 6px;
    border: 1px solid #eee;
}

.checkbox-label {
    display: flex;
    align-items: center;
    cursor: pointer;
    user-select: none;
    font-size: 14px;
    color: #2c3e50;
    width: 100%;
}

.checkbox-input {
    width: 18px;
    height: 18px;
    cursor: pointer;
    accent-color: #41b883;
    margin-right: 10px;
}

.checkbox-text {
    font-weight: 500;
    transition: color 0.2s ease;
}

.checkbox-label:hover .checkbox-text {
    color: #41b883;
}
</style>
