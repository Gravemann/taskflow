import api from '@/api/client'
import type { ApiError } from '@/types/api'
import axios from 'axios'
import { ref, toValue, type Ref } from 'vue'

type HttpMethod = 'get' | 'post' | 'patch' | 'delete'

export function useApi<T>(url: string | Ref<string>, method: HttpMethod = 'get') {
    const data = ref<T | null>(null)
    const error = ref<ApiError | null>(null)
    const isLoading = ref(false)

    let controller: AbortController | null = null

    async function execute(payload?: unknown) {
        if (controller) {
            controller.abort()
        }

        const currentController = new AbortController()
        controller = currentController

        isLoading.value = true
        error.value = null

        try {
            const response = await api.request({
                url: toValue(url),
                method,
                data: payload,
                signal: currentController.signal,
            })

            if (!currentController.signal.aborted && controller === currentController) {
                data.value = response.data
            }
        } catch (e) {
            if (axios.isCancel(e)) {
                console.log('Previous request was successfully cancelled by the user')
                return
            }

            if (axios.isAxiosError(e)) {
                if (!e.response) {
                    error.value = { type: 'network', message: 'Check your internet connection' }
                } else if (e.response.status >= 500) {
                    error.value = {
                        type: 'server',
                        message: 'Server is currently unavailable, please try later',
                    }
                } else if (e.response.status === 422) {
                    error.value = {
                        type: 'validation',
                        message: e.response.data.message,
                        fields: e.response.data.errors,
                    }
                } else {
                    error.value = {
                        type: 'client',
                        message: e.response.data.message || 'Unexpected error occured',
                    }
                }
            }
        } finally {
            if (!currentController.signal.aborted) {
                isLoading.value = false
            }
        }
    }

    return { data, error, isLoading, execute }
}
