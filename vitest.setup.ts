import { afterEach } from 'vitest'
import { server } from '@/mocks/server'
import { config } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import en from '@/i18n/locales/en'
import ru from '@/i18n/locales/ru'

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))

const i18n = createI18n<[typeof en], 'en' | 'ru'>({
  legacy: false,
  locale: 'en',
  fallbackLocale: 'en',
  messages: { en, ru }
})

config.global.plugins.push(i18n)

afterEach(() => {
    document.body.innerHTML = ''
    server.resetHandlers()
})

afterAll(() => server.close())
