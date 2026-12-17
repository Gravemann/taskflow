<script setup lang="ts">
withDefaults(
    defineProps<{
        variant?:
            | 'primary'
            | 'danger'
            | 'warning'
            | 'ghost'
            | 'outline'
            | 'dark'
            | 'dashed'
            | 'icon'
            | 'action'
        size?: 'md' | 'sm'
        type?: 'button' | 'submit' | 'reset'
        disabled?: boolean
    }>(),
    {
        variant: 'primary',
        size: 'md',
        type: 'button',
        disabled: false,
    }
)

defineOptions({ inheritAttrs: true })
</script>

<template>
    <button
        :type="type"
        :disabled="disabled"
        :class="['base-btn', `base-btn--${variant}`, `base-btn--${size}`]"
    >
        <slot />
    </button>
</template>

<style scoped>
.base-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 10px 20px;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.4;
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
}

.base-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
}

.base-btn--sm {
    padding: 6px 12px;
    font-size: 13px;
}

.base-btn--md {
    padding: 8px 16px;
    font-size: 14px;
}

.base-btn--primary {
    background-color: #007bff;
    color: white;
    border: 1px solid transparent;
}

.base-btn--primary:hover:not(:disabled) {
    background-color: #0056b3;
}

.base-btn--danger {
    padding: 6px 12px;
    border-radius: 4px;
    font-size: 13px;
    background-color: #fff;
    color: #ff4d4f;
    border: 1px solid #ff4d4f;
}

.base-btn--danger:hover:not(:disabled) {
    background-color: #ff4d4f;
    color: white;
}

.base-btn--ghost {
    background: transparent;
    border: 1px solid #dde1e5;
    color: #6c757d;
}

.base-btn--ghost:hover:not(:disabled) {
    background-color: #fff0f1;
    border-color: #f5c2c7;
    color: #dc3545;
}

.base-btn--warning {
    color: #d97706;
    background-color: #fffbe2;
    border: 1px solid #fde68a;
}

.base-btn--warning:hover:not(:disabled) {
    background-color: #fef3c7;
    color: #b45309;
    border-color: #fcd34d;
    transform: translateY(-1px);
}

.base-btn--warning:active:not(:disabled) {
    background-color: #fde68a;
}

.base-btn--warning:focus-visible {
    outline: 2px solid #f59e0b;
    outline-offset: 2px;
}

.base-btn--outline {
    display: block;
    width: 100%;
    margin-top: 12px;
    background-color: transparent;
    color: #007bff;
    border: 1px solid #007bff;
}

.base-btn--outline:hover:not(:disabled) {
    background-color: #007bff;
    color: white;
}

.base-btn--dark {
    display: block;
    width: 100%;
    margin: 10px 0 20px 0;
    background-color: #35495e;
    color: white;
    font-weight: bold;
    border: 1px solid transparent;
}

.base-btn--dark:hover:not(:disabled) {
    background-color: #41b883;
}

.base-btn--dashed {
    display: flex;
    width: 100%;
    box-sizing: border-box;
    background-color: transparent;
    color: #64748b;
    border: 1px dashed #cbd5e1;
    border-radius: 6px;
    justify-content: center;
    align-items: center;
    padding: 10px 12px;
    font-size: 14px;
    font-weight: 500;
}

.base-btn--dashed:hover:not(:disabled) {
    background-color: #f1f5f9;
    color: #0f172a;
    border-color: #94a3b8;
}

.base-btn--icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border-radius: 50%;
    background-color: #f0f0f0;
    color: #666;
    border: none;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.2s ease;
}

.base-btn--icon:hover:not(:disabled) {
    background-color: #e0e0e0;
    color: #333;
}

.base-btn--action {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    min-width: 36px;
    padding: 0;
    background-color: transparent;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    color: #64748b;
    font-size: 16px;
}

.base-btn--action.base-btn--sm {
    width: 28px !important;
    height: 28px !important;
    min-width: 28px !important;
}

.base-btn--action.base-btn--md {
    width: 36px !important;
    height: 36px !important;
    min-width: 36px !important;
}

.base-btn--action:hover:not(:disabled) {
    background-color: #f1f5f9;
    color: #0f172a;
    border-color: #94a3b8;
}
</style>
