import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:3000',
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

export default api