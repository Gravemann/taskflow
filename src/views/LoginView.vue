<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import z from 'zod'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/useAuthStore.ts'
import BaseInput from '@/components/BaseInput.vue'
import { isApiError } from '@/utils/isApiError'
import { ref, watch } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import { useI18n } from 'vue-i18n'

const router = useRouter()
const authStore = useAuthStore()
const { locale } = useI18n()

const showPassword = ref(false)

function setLocale(nextLocale: 'en' | 'ru') {
    locale.value = nextLocale
    localStorage.setItem('locale', nextLocale)
}

function togglePasswordVisibility() {
    showPassword.value = !showPassword.value
}

const schema = z.object({
    email: z.string().min(1, 'auth.emailRequired').email('auth.emailInvalid'),
    password: z.string().min(1, 'auth.passwordRequired'),
})

const validationSchema = toTypedSchema(schema)

const { defineField, errors, handleSubmit, isSubmitting, setFieldError } = useForm({
    validationSchema,
    initialValues: {
        email: '',
        password: '',
    },
})

const [email, emailAttrs] = defineField('email', {
    validateOnModelUpdate: false,
    validateOnBlur: true,
    validateOnInput: false,
})

const [password, passwordAttrs] = defineField('password', {
    validateOnModelUpdate: false,
    validateOnBlur: true,
    validateOnInput: false,
})

const formFields = ['email', 'password'] as const

watch(email, () => {
    if (errors.value.email) {
        setFieldError('email', undefined)
    }
})

watch(password, () => {
    if (errors.value.password) {
        setFieldError('password', undefined)
    }
})

const onSubmit = handleSubmit(async (values) => {
    try {
        await authStore.login(values)
        router.push({ name: 'board' })
    } catch (e) {
        if (isApiError(e) && e.type === 'validation') {
            Object.entries(e.fields).forEach(([field, messages]) => {
                if (formFields.includes(field as (typeof formFields)[number])) {
                    setFieldError(field as 'email' | 'password', messages[0])
                }
            })
        }
    }
})
</script>

<template>
    <div class="login-container">
        <div class="login-card">
            <div class="login-header">
                <h3 class="login-title">{{ $t('auth.title') }}</h3>

                <div class="locale-switcher" role="group" aria-label="Language selector" data-test="locale-switcher">
                    <BaseButton
                        variant="ghost"
                        type="button"
                        size="sm"
                        class="locale-btn"
                        :class="{ 'is-active': locale === 'en' }"
                        data-test="locale-en"
                        @click="setLocale('en')"
                    >
                        <svg width="16" height="12" viewBox="0 0 60 30" aria-hidden="true">
                            <rect width="60" height="30" fill="#012169" />
                            <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6" />
                            <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" stroke-width="3" />
                            <path d="M30,0 V30 M0,15 H60" stroke="#fff" stroke-width="10" />
                            <path d="M30,0 V30 M0,15 H60" stroke="#C8102E" stroke-width="6" />
                        </svg>
                        <span>EN</span>
                    </BaseButton>
                    <BaseButton
                        variant="ghost"
                        type="button"
                        size="sm"
                        class="locale-btn"
                        :class="{ 'is-active': locale === 'ru' }"
                        data-test="locale-ru"
                        @click="setLocale('ru')"
                    >
                        <svg width="16" height="12" viewBox="0 0 9 6" aria-hidden="true">
                            <rect width="9" height="2" y="0" fill="#fff" />
                            <rect width="9" height="2" y="2" fill="#0039A6" />
                            <rect width="9" height="2" y="4" fill="#D52B1E" />
                        </svg>
                        <span>RU</span>
                    </BaseButton>
                </div>
            </div>

                <form class="login-form" data-test="login-form" @submit.prevent="onSubmit">
                    <div class="form-group">
                        <BaseInput
                            v-model.trim="email"
                            type="email"
                            data-test="email"
                            :placeholder="$t('auth.emailPlaceholder')"
                            :class="{ 'is-invalid': errors.email }"
                            @blur="emailAttrs.onBlur"
                        />
                        <transition name="fade">
                            <span v-if="errors.email" style="color: red" data-test="email-error">
                                {{ $t(errors.email) }}
                            </span>
                        </transition>
                    </div>

                    <div class="form-group">
                        <div class="password-wrapper">
                            <BaseInput
                                v-model="password"
                                :type="showPassword ? 'text' : 'password'"
                                data-test="password"
                                :placeholder="$t('auth.passwordPlaceholder')"
                                :class="{ 'is-invalid': errors.password }"
                                @blur="passwordAttrs.onBlur"
                            />

                            <button
                                type="button"
                                class="btn-toggle-password"
                                data-test="toggle-password"
                                :title="showPassword ? $t('auth.hidePassword') : $t('auth.showPassword')"
                                tabindex="-1"
                                @click="togglePasswordVisibility"
                            >
                                <!-- Иконка: Глаз открыт (когда пароль виден) -->
                                <svg
                                    v-if="showPassword"
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                >
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                    <circle cx="12" cy="12" r="3" />
                                </svg>

                                <!-- Иконка: Глаз зачеркнут (когда пароль скрыт) -->
                                <svg
                                    v-else
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                >
                                    <path
                                        d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"
                                    />
                                    <line x1="1" y1="1" x2="23" y2="23" />
                                </svg>
                            </button>
                        </div>

                        <transition name="fade">
                            <span v-if="errors.password" style="color: red" data-test="password-error">
                                {{ $t(errors.password) }}
                            </span>
                        </transition>
                    </div>

                    <button
                        type="submit"
                        :disabled="isSubmitting"
                        class="btn-submit"
                        data-test="submit-button"
                    >
                        <span v-if="isSubmitting" class="spinner" />
                        {{ isSubmitting ? $t('auth.submitting') : $t('auth.submit') }}
                    </button>
                </form>
            </div>
        </div>
</template>

<style scoped>
.login-container {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px 0;
}

.login-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 24px;
}

.locale-switcher {
    display: inline-flex;
    align-items: center;
    gap: 6px;
}

.locale-btn.base-btn {
    gap: 6px;
}

.locale-btn.base-btn--ghost:hover:not(:disabled),
.locale-btn.base-btn--ghost.is-active {
    background-color: #f1f5f9;
    border-color: #94a3b8;
    color: #0f172a;
}

.locale-btn.base-btn--ghost.is-active {
    font-weight: 600;
}

.locale-btn svg {
    display: block;
    flex-shrink: 0;
    border-radius: 2px;
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.12);
}

.login-card {
    width: 100%;
    max-width: 360px;
    background: #f8f9fa;
    border: 1px solid #e9ecef;
    border-radius: 8px;
    padding: 30px 24px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02);
}

.login-title {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #333;
}

.login-form {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.is-invalid {
    border-color: #dc3545 !important;
}

.error-message {
    color: #dc3545;
    font-size: 13px;
    margin-left: 4px;
}

.btn-submit {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 8px;
    background-color: #007bff;
    color: white;
    border: none;
    border-radius: 6px;
    padding: 12px;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
    transition:
        background-color 0.2s ease,
        opacity 0.2s ease;
}

.btn-submit:hover:not(:disabled) {
    background-color: #0056b3;
}

.btn-submit:disabled {
    background-color: #a0cfff;
    cursor: not-allowed;
}

.password-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
}

.password-wrapper :deep(input) {
    padding-right: 40px !important;
    width: 100%;
    margin: 0 !important;
}

.btn-toggle-password {
    position: absolute;
    right: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: none;
    padding: 4px;
    color: #888;
    cursor: pointer;
    border-radius: 4px;
    line-height: 1;
    transition:
        color 0.2s ease,
        background-color 0.2s ease;
    z-index: 2;
}

.btn-toggle-password:hover {
    color: #333;
    background-color: rgba(0, 0, 0, 0.05);
}

.btn-toggle-password:focus {
    outline: none;
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

.spinner {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    border-top-color: white;
    animation: spin 0.8s linear infinite;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
