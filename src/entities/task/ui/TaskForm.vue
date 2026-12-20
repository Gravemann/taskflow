<script setup lang="ts">
import { TASK_PRIORITIES, type TaskPriority } from '@/entities/task'
import BaseButton from '@/components/BaseButton.vue'
import { computed, inject, onMounted, type Ref, ref, useTemplateRef, type CSSProperties } from 'vue'
import { useFieldValidation } from '@/composables/useFieldValidation.ts'
import type { Tag } from '@/entities/tag'
import { TagPickerPopover } from '@/entities/tag'

const props = defineProps<{
    initialTitle?: string
    initialPriority?: TaskPriority
    tags: readonly Tag[]
    initialTagIds?: readonly number[]
    mode?: 'create' | 'edit'
}>()

const emit = defineEmits<{
    submit: [title: string, priority: TaskPriority, tagIds: number[]]
    cancel: []
}>()

const existingTitles = inject<Readonly<Ref<readonly string[]>>>('existingTitles')

const formMode = computed(
    () => props.mode ?? (props.initialTitle || props.initialPriority ? 'edit' : 'create')
)

const isPopoverOpen = ref(false)

const triggerRef = useTemplateRef<InstanceType<typeof BaseButton>>('trigger')
const popoverPosition = ref<CSSProperties>({})

function openPopover() {
    const el = (triggerRef.value?.$el ?? triggerRef.value) as HTMLElement
    const rect = el.getBoundingClientRect()
    popoverPosition.value = {
        position: 'fixed',
        top: `${rect.bottom + 6}px`,
        left: `${rect.left}px`,
    }
    isPopoverOpen.value = true
}

const title = ref(props.initialTitle ?? '')
const priority = ref<TaskPriority | ''>(props.initialPriority ?? '')
const selectedTagIds = ref<number[]>([...(props.initialTagIds ?? [])])

const { error: titleError, validate: validateTitle } = useFieldValidation(title, {
    requiredMessage: 'tasks.titleRequired',
    existingValues: existingTitles ?? ref([]),
    duplicateMessage: 'tasks.titleDuplicate',
    excludeValue: props.initialTitle,
})

const textareaRef = ref<HTMLTextAreaElement | null>(null)

const isSubmitting = ref(false)

function toggleTag(tagId: number) {
    const index = selectedTagIds.value.indexOf(tagId)

    if (index === -1) {
        selectedTagIds.value.push(tagId)
    } else {
        selectedTagIds.value.splice(index, 1)
    }
}

function handleSubmit() {
    if (isSubmitting.value) return
    if (!validateTitle()) return
    isSubmitting.value = true

    const selectedPriority = priority.value || 'medium'
    emit('submit', title.value.trim(), selectedPriority, selectedTagIds.value)

    if (formMode.value === 'create') {
        title.value = ''
        priority.value = ''
        selectedTagIds.value = []
    }
    isSubmitting.value = false
}

function handleCancel() {
    if (isSubmitting.value) return

    title.value = ''
    priority.value = ''
    selectedTagIds.value = []
    isPopoverOpen.value = false
    emit('cancel')
}

onMounted(() => {
    textareaRef.value?.focus()
})
</script>

<template>
    <form
        class="task-form"
        :class="{ 'task-form--edit': formMode === 'edit' }"
        data-test="task-form"
        @submit.prevent="handleSubmit"
    >
        <textarea
            ref="textareaRef"
            v-model="title"
            :placeholder="$t('tasks.textarea')"
            class="task-textarea"
            :class="{ 'has-error': titleError }"
            data-test="task-textarea"
            @keydown.ctrl.enter="handleSubmit"
            @keydown.esc="handleCancel"
        />
        <p v-if="titleError" class="title-error" data-test="title-error">{{ $t(titleError) }}</p>

        <div class="task-form-row">
            <select
                v-model="priority"
                name="priority"
                class="priority-select"
                data-test="task-priority-select"
            >
                <option value="" disabled selected hidden>
                    {{ $t('tasks.priorityPlaceholder') }}
                </option>
                <option v-for="p in TASK_PRIORITIES" :key="p" :value="p">
                    {{ $t(`tasks.priority.${p}`) }}
                </option>
            </select>

            <template v-if="formMode === 'create'">
                <BaseButton type="submit" variant="primary" class="submit-btn">
                    {{ $t('tasks.addTask') }}
                </BaseButton>
            </template>

            <template v-else>
                <BaseButton
                    type="submit"
                    variant="action"
                    size="md"
                    :title="$t('common.save')"
                    data-test="confirm-edit-task"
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
            </template>

            <!-- .prevent keeps textarea focused until click fires, avoiding premature blur/esc handling -->
            <BaseButton
                type="button"
                variant="action"
                size="md"
                :title="$t('common.cancel')"
                data-test="cancel-edit-task"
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

        <div class="tag-picker-wrapper">
            <!-- .stop prevents mousedown from bubbling to document before toggle fires -->
            <BaseButton
                ref="trigger"
                type="button"
                size="sm"
                class="tag-picker-trigger"
                :class="{
                    'tag-picker-trigger--active': isPopoverOpen,
                    'tag-picker-trigger--has-tags': selectedTagIds.length > 0,
                }"
                @mousedown.stop
                @click.stop="isPopoverOpen ? (isPopoverOpen = false) : openPopover()"
            >
                <span class="tag-picker-trigger__icon">#</span>
                <span>{{ $t('tags.pickerLabel') }}</span>
                <span v-if="selectedTagIds.length > 0" class="tag-picker-trigger__count">
                    {{ selectedTagIds.length }}
                </span>
            </BaseButton>

            <TagPickerPopover
                v-if="isPopoverOpen"
                :tags="tags"
                :selected-tag-ids="selectedTagIds"
                :position="popoverPosition"
                @toggle="toggleTag"
                @close="isPopoverOpen = false"
            />
        </div>
    </form>
</template>

<style scoped>
.task-form {
    margin-top: 20px;
    display: flex;
    flex-direction: column;
    gap: 8px;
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
    box-sizing: border-box;
}

.task-textarea:focus {
    border-color: #41b883;
    outline: none;
}

.task-textarea.has-error {
    border-color: #ef4444;
}

.task-textarea.has-error:focus {
    box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.15);
}

.title-error {
    margin: 0;
    font-size: 12px;
    color: #ef4444;
    font-weight: 500;
}

.task-form-row {
    display: flex;
    gap: 8px;
    align-items: center;
}

.priority-select {
    width: 130px;
    height: 38px;
    padding: 0 28px 0 12px;
    font-size: 14px;
    font-family: inherit;
    color: #334155;
    background-color: #ffffff;
    border: 1px solid #ccc;
    border-radius: 4px;
    outline: none;
    cursor: pointer;
    appearance: none;
    -webkit-appearance: none;
    -moz-appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 10px center;
    box-sizing: border-box;
}

.priority-select:hover {
    border-color: #b5b5b5;
}

.priority-select:focus {
    border-color: #41b883;
    box-shadow: 0 0 0 2px rgba(65, 184, 131, 0.15);
}

.priority-select option[value=''][disabled] {
    color: #94a3b8;
}

.task-form-row :deep(.base-btn:not(.base-btn--action)) {
    height: 38px;
    padding: 0 16px;
    box-sizing: border-box;
}

.task-form-row :deep(.base-btn) svg {
    flex-shrink: 0;
    width: 16px;
    height: 16px;
}

.task-form-row :deep([data-test='confirm-edit-task']:hover:not(:disabled)) {
    background-color: #22c55e !important;
    color: #ffffff !important;
    border-color: #16a34a !important;
}

.task-form-row :deep([data-test='cancel-edit-task']:hover:not(:disabled)) {
    background-color: #ef4444 !important;
    color: #ffffff !important;
    border-color: #dc2626 !important;
}

.task-form.task-form--edit {
    margin-top: 0;
}

.task-form.task-form--edit .priority-select {
    flex: 1;
    width: auto;
    min-width: 0;
}

.task-form.task-form--edit .task-form-row > *:last-child {
    margin-left: auto;
}

.task-form-row .submit-btn {
    flex: 1;
}

.tag-picker-wrapper {
    position: relative;
    display: inline-flex;
}

.tag-picker-trigger {
    display: inline-flex;
    align-items: center;
    gap: 6px;
}

.tag-picker-trigger--active {
    border-color: #007bff;
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.15);
}

.tag-picker-trigger--has-tags {
    background-color: #eff6ff;
    border-color: #bfdbfe;
    color: #1d4ed8;
}

.tag-picker-trigger--has-tags:hover:not(:disabled) {
    color: #ffffff;
}

.tag-picker-trigger__icon {
    font-weight: 700;
    opacity: 0.7;
}

.tag-picker-trigger__count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    font-size: 11px;
    font-weight: 600;
    color: #ffffff;
    background-color: #2563eb;
    border-radius: 9999px;
    line-height: 1;
}
</style>
