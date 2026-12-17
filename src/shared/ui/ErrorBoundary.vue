<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue'

const hasError = ref(false)

onErrorCaptured((err) => {
    hasError.value = true
    console.error('Component crashed:', err)
    return false
})
</script>

<template>
    <div class="error-boundary">
        <slot v-if="hasError" name="fallback">
            <div class="boundary-fallback" data-test="default-error-boundary">
                ⚠️{{ $t('common.renderFailed') }}
            </div>
        </slot>
        
        <slot v-else />
    </div>
</template>

<style scoped>

.boundary-fallback {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem 1.25rem;
    margin-bottom: 0.75rem;
    background-color: #fef2f2;
    border: 1px solid #fecaca;
    border-left: 4px solid #ef4444;
    border-radius: 8px;
    color: #dc2626;
    font-size: 0.95rem;
    font-weight: 500;
}
</style>