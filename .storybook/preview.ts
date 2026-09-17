import type { Preview } from '@storybook/vue3-vite'
import { setup } from '@storybook/vue3-vite'
import { createRouter, createWebHistory } from 'vue-router'
import { createI18n } from 'vue-i18n'
import en from '../src/i18n/locales/en'
import ru from '../src/i18n/locales/ru'

const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/', name: 'home', component: { template: '<div />' } },
        { path: '/tasks/:id', name: 'task-detail', component: { template: '<div />' } },
        { path: '/:pathMatch(.*)*', name: 'not-found', component: { template: '<div />' } },
    ],
})

const i18n = createI18n<[typeof en], 'en' | 'ru'>({
    legacy: false,
    locale: 'ru',
    fallbackLocale: 'en',
    messages: { en, ru },
})

setup((app) => {
    app.use(router)
    app.use(i18n)
})

const preview: Preview = {
    parameters: {
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/i,
            },
        },

        a11y: {
            test: 'todo',
        },
    },
}

export default preview
