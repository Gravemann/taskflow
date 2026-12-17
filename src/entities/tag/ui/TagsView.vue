<script setup lang="ts">
import { ref } from 'vue';
import { type Tag } from '../model/tag';
import type { TagColor } from '../model/types';
import BaseButton from '@/components/BaseButton.vue';
import TagForm from './TagForm.vue';
import TagBadge from './TagBadge.vue';

defineProps<{
    tags: readonly Tag[]
    usageCountByTagId?: Record<number, number>
}>()

const emit = defineEmits<{
    'create-tag': [name: string, color: TagColor]
    'update-tag': [id: number, name: string, color: TagColor]
    'delete-tag': [id: number]
    cancel: []
}>()

type FormState = Tag | 'new' | null

const formState = ref<FormState>(null)
const confirmingDeleteId = ref<number | null>(null)


function openCreateForm() {
    confirmingDeleteId.value = null
    formState.value = 'new'
}

function openEditForm(tag: Tag) {
    confirmingDeleteId.value = null
    formState.value = tag
}

function closeForm() {
    formState.value = null
}

function handleFormSubmit(payload: { name: string, color: TagColor, id?: number }) {
    if (payload.id !== undefined) {
        emit('update-tag', payload.id, payload.name, payload.color)
    } else {
        emit('create-tag', payload.name, payload.color)
    }
    formState.value = null
}

function requestDelete(id: number) {
    formState.value = null
    confirmingDeleteId.value = id
}

function confirmDelete(id: number) {
    emit('delete-tag', id)
    confirmingDeleteId.value = null
}

</script>

<template>
    <div class="tags-view">
        <header class="tags-view__header">
            <h2 class="tags-view__title">{{ $t('tags.manageTitle') }}</h2>
            <BaseButton
                v-if="formState !== 'new'"
                type="button"
                variant="primary"
                size="sm"
                data-test="tags-view-create-button"
                @click="openCreateForm"
            >
                + {{ $t('tags.createTag') }}
            </BaseButton>
        </header>

        <TagForm
            v-if="formState !== null"
            :key="formState === 'new' ? 'new' : formState.id"
            :tag="formState === 'new' ? undefined : formState"
            class="tags-view__form"
            data-test="tags-view-form"
            @submit="handleFormSubmit"
            @cancel="closeForm"
        />

        <ul v-if="tags.length > 0" class="tags-view__list" data-test="tags-view-list">
            <li v-for="tag in tags" :key="tag.id" class="tag-row" :data-test="`tags-view-row-${tag.id}`">
                <div class="tag-row__info">
                    <TagBadge :name="tag.name" :color="tag.color" />
                    <span v-if="usageCountByTagId" class="tag-row__usage" :data-test="`tags-view-usage-${tag.id}`">
                        {{ $t('tags.usageCount', { count: usageCountByTagId[tag.id] ?? 0 }) }}
                    </span>
                </div>

                <div 
                    v-if="confirmingDeleteId === tag.id" 
                    class="tag-row__confirm" 
                    :data-test="`tags-view-confirm-${tag.id}`"
                >
                    <span class="tag-row__confirm-text">{{ $t('tags.deleteConfirm') }}</span>
                    <BaseButton 
                        type="button" 
                        variant="danger" 
                        size="sm" 
                        :data-test="`tags-view-confirm-yes-${tag.id}`" 
                        @click="confirmDelete(tag.id)"
                    >
                        {{ $t('common.yes') }}
                    </BaseButton>
                    <BaseButton 
                        type="button" 
                        variant="ghost" 
                        size="sm" 
                        :data-test="`tags-view-confirm-no-${tag.id}`" 
                        @click="confirmingDeleteId = null"
                    >
                        {{ $t('common.no') }}
                    </BaseButton>
                </div>

                <div v-else class="tag-row__actions">
                    <BaseButton 
                        type="button" 
                        variant="action" 
                        size="sm" 
                        :title="$t('tags.editTag')" 
                        :aria-label="$t('tags.editTag')" 
                        :data-test="`tags-view-edit-${tag.id}`" 
                        @click="openEditForm(tag)"
                    >
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path d="M11.333 2A1.886 1.886 0 0 1 14 4.667l-9 9-3.667 1 1-3.667 9-9Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </BaseButton>
                    <BaseButton 
                        type="button" 
                        variant="action" 
                        size="sm" 
                        class="tag-row__delete-btn" 
                        :title="$t('tags.deleteTag')" 
                        :aria-label="$t('tags.deleteTag')" 
                        :data-test="`tags-view-delete-${tag.id}`" 
                        @click="requestDelete(tag.id)"
                    >
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path d="M2.5 4.5h11M6 4.5V3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5m2 0V13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4.5h8Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </BaseButton>
                </div>
            </li>
        </ul>

        <p v-else-if="formState === null" class="tags-view__empty" data-test="tags-view-empty">
            {{ $t('tags.emptyHint') }}
        </p>
    </div>
</template>

<style scoped>
.tags-view {
    display: flex;
    flex-direction: column;
    gap: 14px;
    width: 100%;
    max-width: 460px;
}

.tags-view__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-right: 36px;
}

.tags-view__title {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #1e293b;
}

.tags-view__list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
    max-height: 320px;
    overflow-y: auto;
}

.tag-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 44px;
    padding: 8px 12px;
    background-color: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    transition: border-color 0.15s ease, background-color 0.15s ease;
}

.tag-row:hover {
    border-color: #cbd5e1;
    background-color: #f8fafc;
}

.tag-row__info {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
}

.tag-row__usage {
    font-size: 13px;
    color: #64748b;
    white-space: nowrap;
}

.tag-row__actions,
.tag-row__confirm {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
}

.tag-row__confirm-text {
    font-size: 13px;
    font-weight: 500;
    color: #dc2626;
    margin-right: 4px;
}

.tag-row__delete-btn:hover:not(:disabled) {
    background-color: #fff0f1;
    border-color: #f5c2c7;
    color: #dc3545;
}

.tags-view__empty {
    margin: 12px 0;
    padding: 24px 20px;
    text-align: center;
    font-size: 14px;
    line-height: 1.5;
    color: #64748b;
    background-color: #f8fafc;
    border: 1px dashed #cbd5e1;
    border-radius: 8px;
}
</style>