<script setup lang="ts">
import { getTagColorHex, type TagColor } from '../model/types';

defineProps<{
    name: string,
    color: TagColor
}>()

</script>

<template>
    <span class="tag-badge" :style="{ backgroundColor: getTagColorHex(color) }" data-test="tag-badge">
        {{ name }}
    </span>
</template>

<style scoped>
.tag-badge {
    display: inline-flex;
    align-items: center;
    padding: 3px 9px;
    border-radius: 9999px;
    background-color: #64748b;
    color: #ffffff;
    font-size: 12px;
    font-weight: 500;
    line-height: 1.35;
    white-space: nowrap;
    user-select: none;
}
</style>
