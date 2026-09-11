import { useApi } from '@/composables/useApi'
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

interface LoginResponse {
    token: string
    user: { name: string }
}

interface LoginCredentials {
    email: string
    password: string
}

export const useAuthStore = defineStore(
    'auth',
    () => {
        const token = ref<string | null>(null)
        const user = ref<{ name: string } | null>(null)
        const lastLoginAt = ref<Date | null>(null)

        const isAuthenticated = computed(() => Boolean(token.value))

        const {
            data: loginData,
            error: loginError,
            isLoading,
            execute: executeLogin,
        } = useApi<LoginResponse>('/login', 'post')

        async function login(credentials: LoginCredentials) {
            await executeLogin(credentials)

            if (loginError.value) throw loginError.value

            if (loginData.value) {
                token.value = loginData.value.token
                user.value = loginData.value.user
                lastLoginAt.value = new Date()
            }
        }

        function logout() {
            token.value = null
            user.value = null
        }

        return { token, user, lastLoginAt, isAuthenticated, isLoading, login, logout }
    },
    {
        persist: true,
    }
)
