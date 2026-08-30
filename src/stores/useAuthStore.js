import { useApi } from '@/composables/useApi'
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(null)
  const user = ref(null)
  const lastLoginAt = ref(null)

  const isAuthenticated = computed(() => Boolean(token.value))

  const { data: loginData, error: loginError, isLoading, execute } = useApi('/login', 'post')

  async function login(credentials) {
      await execute(credentials)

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
}, {
  persist: true
})