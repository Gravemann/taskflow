<script setup lang="ts">
import { RecycleScroller } from 'vue-virtual-scroller'
import BaseButton from './BaseButton.vue';
import { usePerfTestTasks } from '@/composables/usePerfTestTasks.ts';
import { watch } from 'vue';
import { TaskCard } from '@/entities/task';

defineProps<{
    isLoading: boolean
}>()

const emit = defineEmits<{
    'toggle-perf-tasks': [perfTestActive: boolean]
}>()

const { perfTestTasks, runPerfTest  } = usePerfTestTasks()

watch(perfTestTasks, (newValue) => {
    emit('toggle-perf-tasks', !!newValue)    
}, { immediate: true })

</script>

<template>
    <BaseButton
        variant="warning"
        :disabled="isLoading"
        data-test="perf-test-btn"
        @click="runPerfTest"
    >
        <span class="icon">⚡</span>
        <span>{{ perfTestTasks ? $t('tasks.abortTest') : $t('tasks.loadTest') }}</span>
    </BaseButton>

    <RecycleScroller
        v-if="!isLoading && perfTestTasks"
        v-slot="{ item }"
        class="virtual-list"
        :class="{ 'is-benchmark': perfTestTasks }"
        :items="perfTestTasks"
        :item-size="71"
        key-field="id"
    >
        <TaskCard
            :id="item.id"
            :title="item.title"
            :status="item.status"
            :priority="item.priority"
        />
    </RecycleScroller>
</template>

<style scoped>
.virtual-list {
    height: 45vh;
    overflow-y: auto;
}

.virtual-list.is-benchmark {
    overflow-y: auto;
}

.virtual-list.is-benchmark :deep(.task-card) {
    pointer-events: none;
}
</style>
