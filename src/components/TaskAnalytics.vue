<script setup lang="ts">
import { useI18n } from 'vue-i18n';

const { locale } = useI18n()
</script>

<template>
    <p>{{ locale === 'en' ? 'Analytics is loading' : 'Аналитика загружается' }}</p>
</template>

<style scoped></style>
