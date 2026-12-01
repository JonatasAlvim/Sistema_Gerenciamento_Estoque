import { defineStore } from 'pinia'
import api from '@/services/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null as string | null,
  }),

  actions: {
    async login(email: string, senha: string) {
      const response = await api.post('/auth/login', { email, senha })

      this.token = response.data.access_token
    },

    logout() {
      this.token = null
    },
  },

  persist: true,
})