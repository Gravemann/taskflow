<script setup lang="ts">
import { ref, useAttrs } from 'vue'

// eslint-disable-next-line vue/require-default-prop
const model = defineModel<string | number>()

withDefaults(
    defineProps<{
        placeholder?: string
    }>(),
    {
        placeholder: 'Enter text...',
    }
)

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()

const inputRef = ref<HTMLInputElement | null>(null)

function focus() {
    inputRef.value?.focus()
}

defineExpose({ focus })
</script>

<template>
    <input
        ref="inputRef"
        v-model="model"
        :placeholder="placeholder"
        :class="['custom-input', attrs.class]"
        v-bind="attrs"
    />
</template>

<style scoped>
.custom-input {
    width: 100%;
    box-sizing: border-box;
    /* Чтобы паддинги не разрывали инпут наружу */
    margin: 12px 0 0 0;
    /* Просто отступ сверху, без auto */
    padding: 10px 14px;
    font-size: 14px;
    color: #495057;
    background-color: #fff;
    border: 1px solid #ced4da;
    border-radius: 6px;
    outline: none;
    transition:
        border-color 0.15s ease-in-out,
        box-shadow 0.15s ease-in-out;
    display: block;
}

/* Эффект при клике внутрь инпута */
.custom-input:focus {
    border-color: #007bff;
    box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.15);
    /* Мягкое синее свечение */
}

/* Стиль для плейсхолдера */
.custom-input::placeholder {
    color: #adb5bd;
    opacity: 1;
}
</style>
