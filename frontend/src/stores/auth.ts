import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'

export const useAuthStore = defineStore(
  'auth',
  () => {
    const token = ref<string | null>(null)
    const usuario = ref<string | null>(null)

    async function login(email: string, senha: string) {
      const response = await api.post('/auth/login', {
        email,
        senha,
      })

      token.value = response.data.access_token
    }

    function logout() {
      token.value = null
      usuario.value = null
    }

    return {
      token,
      usuario,
      login,
      logout,
    }
  },
  {
    persist: true,
  },
)
