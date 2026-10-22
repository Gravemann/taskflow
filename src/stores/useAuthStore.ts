import api from '@/api/client'
import type { ClientError, NetworkError, ServerError, ValidationError } from '@/types/api'
import { useMutation } from '@tanstack/vue-query'
import axios from 'axios'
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

        const loginMutation = useMutation({
            mutationFn: async (credentials: LoginCredentials) => {
                try {
                    return await api.post<LoginResponse>('/login', credentials)
                } catch (e) {
                    if (axios.isAxiosError(e)) {
                        if (!e.response) {
                            const networkError: NetworkError = {
                                type: 'network',
                                message: 'Check your internet connection',
                            }
                            throw networkError
                        } else if (e.response.status >= 500) {
                            const serverError: ServerError = {
                                type: 'server',
                                message: 'Server is currently unavailable, please try later',
                            }
                            throw serverError
                        } else if (e.response.status === 422) {
                            const validationError: ValidationError = {
                                type: 'validation',
                                message: e.response.data.message,
                                fields: e.response.data.errors,
                            }
                            throw validationError
                        } else {
                            const clientError: ClientError = {
                                type: 'client',
                                message: e.response.data.message || 'Unexpected error occured',
                            }
                            throw clientError
                        }
                    }
                    throw e
                }
            },
            onSuccess: (response) => {
                if (response.data) {
                    token.value = response.data.token
                    user.value = response.data.user
                    lastLoginAt.value = new Date()
                }
            },
        })

        const isLoading = computed(() => loginMutation.isPending.value)

        async function login(credentials: LoginCredentials) {
            await loginMutation.mutateAsync(credentials)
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
