import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const authStorage = localStorage.getItem('auth')

  if (authStorage) {
    try {
      const authData = JSON.parse(authStorage)

      if (authData.token) {
        config.headers.Authorization = `Bearer ${authData.token}`
      }
    } catch {
      console.error('Erro ao recuperar dados de autenticação.')
    }
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const urlLogin = error.config?.url === '/auth/login'

    if (error.response?.status === 401 && !urlLogin) {
      localStorage.removeItem('auth')
      window.location.href = '/login'
    }

    return Promise.reject(error)
  },
)

export function mensagemErro(error: any): string {
  const mensagem = error.response?.data?.message

  if (Array.isArray(mensagem)) {
    return mensagem.join(' ')
  }

  return mensagem || 'Não foi possível concluir a operação.'
}

export default api