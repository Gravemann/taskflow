<script setup lang="ts">
import { useTemplateRef, type CSSProperties } from 'vue';
import type { Tag } from '../model/tag';
import { useClickOutside } from '@/composables/useClickOutside';
import BaseButton from '@/components/BaseButton.vue';
import TagBadge from './TagBadge.vue';

defineProps<{
    tags: readonly Tag[]
    selectedTagIds: number[]
    position: CSSProperties
}>()

const emit = defineEmits<{
    toggle: [tagId: number]
    close: []
}>()

const popoverRef = useTemplateRef<HTMLDivElement>('popover')

useClickOutside(popoverRef, () => emit('close'))

</script>

<template>
    <Teleport to="body">
        <div ref="popover" class="tag-picker-popover" :style="position" data-test="tag-picker-popover">
            <p v-if="tags.length === 0" class="tag-picker-popover__empty" data-test="tag-picker-popover-empty">
                {{ $t('tags.empty') }}
            </p>
            <ul v-else class="tag-picker-popover__list">
                <li v-for="tag in tags" :key="tag.id">
                    <BaseButton
                        type="button"
                        class="tag-picker-popover__item"
                        :class="{ 'tag-picker-popover__item--selected': selectedTagIds.includes(tag.id) }"
                        :data-test="`tag-picker-popover-item-${tag.id}`"
                        @click="emit('toggle', tag.id)"
                    >
                        <TagBadge :name="tag.name" :color="tag.color" />
                    </BaseButton>
                </li>
            </ul>
        </div>
    </Teleport>
</template>

<style scoped>
.tag-picker-popover {
    position: fixed;
    z-index: 1000;
    min-width: 220px;
    max-width: 280px;
    padding: 8px;
    background-color: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    box-shadow:
        0 10px 15px -3px rgba(15, 23, 42, 0.08),
        0 4px 6px -4px rgba(15, 23, 42, 0.05);
    box-sizing: border-box;
}

.tag-picker-popover__empty {
    margin: 0;
    padding: 12px 10px;
    text-align: center;
    font-size: 13px;
    color: #64748b;
    background-color: #f8fafc;
    border-radius: 6px;
}

.tag-picker-popover__list {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
    max-height: 122px;
    overflow-y: auto;
}

.tag-picker-popover__list::-webkit-scrollbar {
    width: 6px;
}

.tag-picker-popover__list::-webkit-scrollbar-track {
    background: transparent;
}

.tag-picker-popover__list::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 3px;
}

.tag-picker-popover__item {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    padding: 6px 8px;
    background-color: transparent;
    border: 1px solid transparent;
    border-radius: 6px;
    text-align: left;
    cursor: pointer;
    transition:
        background-color 0.15s ease,
        border-color 0.15s ease;
}

.tag-picker-popover__item:hover {
    background-color: #f1f5f9;
}

.tag-picker-popover__item:focus-visible {
    outline: 2px solid #007bff;
    outline-offset: -2px;
}

.tag-picker-popover__item--selected {
    background-color: #eff6ff;
    border-color: #bfdbfe;
}

.tag-picker-popover__item--selected:hover {
    background-color: #dbeafe;
}

.tag-picker-popover__item--selected::after {
    content: '✓';
    flex-shrink: 0;
    font-size: 13px;
    font-weight: 700;
    color: #2563eb;
    line-height: 1;
}
</style>