import { createI18n } from 'vue-i18n'
import en from '@/i18n/locales/en'
import ru from '@/i18n/locales/ru'

export const i18n = createI18n<[typeof en], 'en' | 'ru'>({
  legacy: false,
  locale: 'ru',
  fallbackLocale: 'en',
  messages: { en, ru }
})