import axios from 'axios'

const API_BASE_URL = 'http://localhost:8081'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('medibridge_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      sessionStorage.removeItem('medibridge_token')
      sessionStorage.removeItem('medibridge_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export { API_BASE_URL }
