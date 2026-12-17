<script setup lang="ts">
import BaseButton from '@/components/BaseButton.vue'
import { useFieldValidation } from '@/composables/useFieldValidation'
import { onMounted, ref, toRef } from 'vue'

const props = defineProps<{ initialTitle?: string; existingTitles: readonly string[] }>()

const emit = defineEmits<{
    submit: [title: string]
    cancel: []
}>()

const title = ref(props.initialTitle ?? '')

const { error: titleError, validate: validateTitle } = useFieldValidation(title, {
    requiredMessage: 'lists.titleRequired',
    existingValues: toRef(props, 'existingTitles'),
    duplicateMessage: 'lists.titleDuplicate',
    excludeValue: props.initialTitle,
})

const textareaRef = ref<HTMLTextAreaElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)

const isSubmitting = ref(false)

function commit() {
    if (isSubmitting.value) return
    if (!validateTitle()) return
    isSubmitting.value = true
    emit('submit', title.value.trim())
}

function handleCancel() {
    if (isSubmitting.value) return
    isSubmitting.value = true
    title.value = ''
    emit('cancel')
}

onMounted(() => {
    textareaRef.value?.focus()
    inputRef.value?.focus()
})
</script>

<template>
    <form
        class="list-form"
        :class="initialTitle ? 'list-form--edit' : 'list-form--create'"
        data-test="list-form"
        @submit.prevent="commit"
    >
        <template v-if="!initialTitle">
            <textarea
                ref="textareaRef"
                v-model="title"
                :placeholder="$t('lists.textarea')"
                class="list-textarea"
                :class="{ 'has-error': titleError }"
                data-test="list-textarea"
                @keydown.ctrl.enter="commit"
                @keydown.esc="handleCancel"
            />
            <p v-if="titleError" class="title-error" data-test="title-error">
                {{ $t(titleError) }}
            </p>

            <div class="list-form-row">
                <BaseButton type="submit" variant="primary" data-test="submit-list">
                    {{ $t('lists.addList') }}
                </BaseButton>

                <BaseButton
                    type="button"
                    variant="ghost"
                    :title="$t('common.cancel')"
                    data-test="cancel-list"
                    @mousedown.prevent
                    @click="handleCancel"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    >
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </BaseButton>
            </div>
        </template>
        <template v-else>
            <input
                ref="inputRef"
                v-model="title"
                type="text"
                :placeholder="$t('lists.titleInput')"
                :class="{ 'has-error': titleError }"
                data-test="list-title-input"
                class="list-title-input"
                @keydown.ctrl.enter="commit"
                @keydown.esc="handleCancel"
            />

            <div class="list-form-row">
                <BaseButton
                    type="submit"
                    variant="action"
                    size="md"
                    :title="$t('common.save')"
                    data-test="confirm-edit-list-title"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    >
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </BaseButton>
                <BaseButton
                    type="button"
                    variant="action"
                    size="md"
                    :title="$t('common.cancel')"
                    data-test="cancel-edit-list-title"
                    @mousedown.prevent
                    @click="handleCancel"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    >
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </BaseButton>
            </div>

            <p v-if="titleError" class="title-error" data-test="title-error">
                {{ $t(titleError) }}
            </p>
        </template>
    </form>
</template>

<style scoped>
.list-form {
    margin-top: 20px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    box-sizing: border-box;
    width: 100%;
}

.list-textarea {
    width: 100%;
    min-height: 60px;
    padding: 10px;
    border: 1px solid #cbd5e1;
    border-radius: 4px;
    font-family: inherit;
    font-size: 14px;
    resize: vertical;
    box-sizing: border-box;
}

.list-form.list-form--edit {
    width: 100%;
    margin-top: 0;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    box-sizing: border-box;
}

.list-title-input {
    flex: 1 1 auto;
    height: 36px;
    padding: 5px 8px;
    font-size: 15px;
    font-weight: 600;
    border: 1px solid #41b883;
    border-radius: 6px;
    outline: none;
    background-color: #fff;
    color: #1e293b;
    box-shadow: 0 0 0 2px rgba(65, 184, 131, 0.15);
    box-sizing: border-box;
    min-width: 0;
}

.list-textarea:focus,
.list-title-input:focus {
    border-color: #41b883;
    outline: none;
}

.list-textarea.has-error,
.list-title-input.has-error {
    border-color: #ef4444;
}

.list-textarea.has-error:focus,
.list-title-input.has-error:focus {
    box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.15);
}

.title-error {
    margin: 0;
    font-size: 12px;
    color: #ef4444;
    font-weight: 500;
}

.list-form-row {
    display: flex;
    gap: 8px;
    align-items: center;
}

.list-form.list-form--create .list-form-row :deep(button),
.list-form.list-form--create .list-form-row button {
    flex: 1;
    height: 38px;
}

.list-form.list-form--edit .list-form-row {
    gap: 6px;
    flex-shrink: 0;
}

.list-form.list-form--edit .list-form-row :deep(button),
.list-form.list-form--edit .list-form-row button {
    flex: 0 0 36px;
    width: 36px;
    height: 36px;
    min-width: 36px;
    padding: 0;
    box-sizing: border-box;
}

.list-form--edit :deep([data-test='confirm-edit-list-title']:hover:not(:disabled)) {
    background-color: #22c55e !important;
    color: #ffffff !important;
    border-color: #16a34a !important;
}

.list-form--edit :deep([data-test='cancel-edit-list-title']:hover:not(:disabled)) {
    background-color: #ef4444 !important;
    color: #ffffff !important;
    border-color: #dc2626 !important;
}
</style>
