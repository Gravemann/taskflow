import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(null)
  const user = ref<{ name: string } | null>(null)
  const lastLoginAt = ref<Date | null>(null)

  const isAuthenticated = computed(() => Boolean(token.value))

  async function login(credentials: { email: string, password: string }) {
    token: 'fake-jwt-token'
    user: { name: 'Timur' }
    lastLoginAt: new Date()
  }

  function logout() {
    token.value = null
    user.value = null
  }

  return { token, user, lastLoginAt, isAuthenticated, login, logout }
}, {
  persist: true
})