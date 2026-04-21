import { apiClient } from './apiClient'

export const authService = {
  login: async (payload) => {
    const { data } = await apiClient.post('/auth/login', payload)
    return data
  },
  register: async (payload) => {
    const { data } = await apiClient.post('/users/add', payload)
    return data
  },
  forgotPassword: async (usernameOrEmail) => {
    const { data } = await apiClient.post('/auth/forgot-password', { usernameOrEmail })
    return data
  },
  resetPassword: async (payload) => {
    const { data } = await apiClient.post('/auth/reset-password', payload)
    return data
  },
}
