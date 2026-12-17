<script setup lang="ts">
import type { Tag } from '../model/tag';
import { getTagColorHex, TAG_COLORS, type TagColor } from '../model/types';
import BaseButton from '@/components/BaseButton.vue';
import BaseInput from '@/components/BaseInput.vue';
import TagBadge from './TagBadge.vue';
import { ref } from 'vue';

const props = defineProps<{
    tag?: Tag

}>()

const emit = defineEmits<{
    submit: [payload: { name: string, color: TagColor, id?: number }]
    cancel: []
}>()

const name = ref(props.tag?.name ?? '')
const color = ref<TagColor>(props.tag?.color ?? TAG_COLORS[0].key)


function handleSubmit() {
    if (!name.value.trim()) return

    emit('submit', {
        name: name.value.trim(),
        color: color.value,
        ...(props.tag ? { id: props.tag.id } : {})
    })
}

</script>

<template>
    <form class="tag-form" data-test="tag-form" @submit.prevent="handleSubmit">
        <div class="tag-form__field">
            <label class="tag-form__label" for="tag-name-input">{{ $t('tags.nameLabel') }}</label>
            <BaseInput
                id="tag-name-input"
                v-model="name"
                :placeholder="$t('tags.namePlaceholder')"
                class="tag-form__input"
                data-test="tag-form-name-input"
            />
        </div>

        <div class="tag-form__field">
            <span class="tag-form__label">{{ $t('tags.colorLabel') }}</span>
            <div class="tag-form__colors" role="radiogroup" :aria-label="$t('tags.colorGroupAriaLabel')">
                <button
                    v-for="c in TAG_COLORS"
                    :key="c.key"
                    type="button"
                    role="radio"
                    :aria-checked="color === c.key"
                    :aria-label="$t('tags.colorOptionAriaLabel', { color: c.key })"
                    class="color-swatch"
                    :class="{ 'is-selected': color === c.key }"
                    :style="{ backgroundColor: getTagColorHex(c.key) }"
                    :data-test="`tag-form-color-${c.key}`"
                    @click="color = c.key"
                >
                    <svg
                        v-if="color === c.key"
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M3 7.2L5.8 10L11 4.2"
                            stroke="#ffffff"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        />
                    </svg>
                </button>
            </div>
        </div>

        <div class="tag-form__preview">
            <span class="tag-form__preview-label">{{ $t('tags.previewLabel') }}</span>
            <TagBadge :name="name.trim() || $t('tags.previewPlaceholder')" :color="color" data-test="tag-form-preview" />
        </div>

        <div class="tag-form__actions">
            <BaseButton type="submit" variant="primary" size="sm" :disabled="!name.trim()" data-test="tag-form-submit">
                {{ tag ? $t('common.save') : $t('common.create') }}
            </BaseButton>
            <BaseButton type="button" variant="ghost" size="sm" data-test="tag-form-cancel" @click="emit('cancel')">
                {{ $t('common.cancel') }}
            </BaseButton>
        </div>
    </form>
</template>

<style scoped>
.tag-form {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 14px;
    background-color: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
}

.tag-form__field {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.tag-form__label {
    font-size: 14px;
    font-weight: 500;
    color: #334155;
}

.tag-form__input {
    margin-top: 0;
    width: 100%;
    min-height: 40px;
    font-size: 14px;
}

.tag-form__colors {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.color-swatch {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border: 2px solid transparent;
    border-radius: 50%;
    cursor: pointer;
    transition:
        transform 0.15s ease,
        box-shadow 0.15s ease;
}

.color-swatch:hover {
    transform: scale(1.08);
}

.color-swatch.is-selected {
    box-shadow:
        0 0 0 2px #ffffff,
        0 0 0 4px #007bff;
}

.tag-form__preview {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    background-color: #ffffff;
    border: 1px dashed #cbd5e1;
    border-radius: 6px;
}

.tag-form__preview-label {
    font-size: 13px;
    font-weight: 500;
    color: #64748b;
}

.tag-form__actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
}

.tag-form__cancel-btn {
    width: auto;
    white-space: nowrap;
}

.tag-form__preview :deep(.tag-badge) {
    font-size: 13px;
    padding: 4px 10px;
}
</style>