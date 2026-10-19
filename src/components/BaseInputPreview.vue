<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';
import BaseInput from './BaseInput.vue';
import BaseButton from './BaseButton.vue';

const testText = ref('')

const baseInputRef = useTemplateRef<InstanceType<typeof BaseInput>>('baseInputRef')
</script>

<template>
    <BaseInput
        ref="baseInputRef"
        v-model="testText"
        :placeholder="$t('tasks.baseinputPlaceholder')"
        data-test="preview-input"
    />
    <div class="preview-box">
        <span class="preview-label">{{ $t('tasks.previewLabel') }}</span>
        <p class="preview-text" data-test="preview-text">
            {{ testText || $t('tasks.previewText') }}
        </p>
    </div>

    <BaseButton variant="dark" data-test="focus-button" @click="baseInputRef?.focus()">
        {{ $t('tasks.focusButton') }}
    </BaseButton>
</template>

<style scoped>
.preview-box {
    width: 100%;
    margin: 12px 0 16px 0;
    background-color: #f8f9fa;
    border-left: 4px solid #007bff;
    padding: 10px 14px;
    border-radius: 0 6px 6px 0;
    text-align: left;
    box-sizing: border-box;
}

.preview-label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: #6c757d;
    font-weight: 700;
    display: block;
    margin-bottom: 2px;
}

.preview-text {
    font-size: 14px;
    color: #212529;
    margin: 0;
    word-break: break-all;
}
</style>