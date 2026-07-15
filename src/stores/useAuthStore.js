import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(null)
  const user = ref(null)
  const lastLoginAt = ref(null)

  const isAuthenticated = computed(() => Boolean(token.value))

  async function login(credentials) {
    this.$patch({
      token: 'fake-jwt-token',
      user: { name: 'Timur' },
      lastLoginAt: new Date()
    })
  }

  function logout() {
    token.value = null
    user.value = null
  }

  return { token, user, lastLoginAt, isAuthenticated, login, logout }
}, {
  persist: true
})