import { apiClient } from './apiClient'

export const healthcareService = {
  // ── Current User ──
  getCurrentUser: async () => {
    const { data } = await apiClient.get('/users/me')
    return data
  },
  getAllUsers: async () => {
    const { data } = await apiClient.get('/users/all')
    return data
  },
  deleteUser: async (payload) => {
    const { data } = await apiClient.delete('/users/delete', { data: payload })
    return data
  },

  // ── Diagnostic Centers ──
  getAllCenters: async () => {
    const { data } = await apiClient.get('/centers/all')
    return data
  },
  getCenterById: async (id) => {
    const { data } = await apiClient.get(`/centers/${id}`)
    return data
  },
  addCenter: async (payload) => {
    const { data } = await apiClient.post('/centers/add', payload)
    return data
  },
  updateCenter: async (payload) => {
    const { data } = await apiClient.put('/centers/update', payload)
    return data
  },
  deleteCenter: async (id) => {
    const { data } = await apiClient.delete(`/centers/delete/${id}`)
    return data
  },
  addTestToCenter: async (centerId, testId) => {
    const { data } = await apiClient.put(`/centers/${centerId}/add-test/${testId}`)
    return data
  },

  // ── Diagnostic Tests ──
  getAllTests: async () => {
    const { data } = await apiClient.get('/tests/all')
    return data
  },
  getTestById: async (id) => {
    const { data } = await apiClient.get(`/tests/${id}`)
    return data
  },
  addTest: async (payload) => {
    const { data } = await apiClient.post('/tests/add', payload)
    return data
  },
  updateTest: async (payload) => {
    const { data } = await apiClient.put('/tests/update', payload)
    return data
  },
  deleteTest: async (id) => {
    const { data } = await apiClient.delete(`/tests/delete/${id}`)
    return data
  },
  getTestsByCenter: async (centerId) => {
    const { data } = await apiClient.get(`/tests/center/${centerId}`)
    return data
  },

  // ── Health Plans ──
  getAllHealthPlans: async () => {
    const { data } = await apiClient.get('/health-plans/all')
    return data
  },
  getHealthPlanById: async (id) => {
    const { data } = await apiClient.get(`/health-plans/${id}`)
    return data
  },
  addHealthPlan: async (payload) => {
    const { data } = await apiClient.post('/health-plans/add', payload)
    return data
  },
  updateHealthPlan: async (payload) => {
    const { data } = await apiClient.put('/health-plans/update', payload)
    return data
  },
  deleteHealthPlan: async (id) => {
    const { data } = await apiClient.delete(`/health-plans/delete/${id}`)
    return data
  },
  filterHealthPlans: async ({ name, minPrice, maxPrice, minValidity, maxValidity } = {}) => {
    const params = new URLSearchParams()
    if (name) params.append('name', name)
    if (minPrice !== undefined && minPrice !== '') params.append('minPrice', minPrice)
    if (maxPrice !== undefined && maxPrice !== '') params.append('maxPrice', maxPrice)
    if (minValidity !== undefined && minValidity !== '') params.append('minValidity', minValidity)
    if (maxValidity !== undefined && maxValidity !== '') params.append('maxValidity', maxValidity)
    const { data } = await apiClient.get(`/health-plans/filter?${params.toString()}`)
    return data
  },

  // ── Patients ──
  getAllPatients: async () => {
    const { data } = await apiClient.get('/patients/all')
    return data
  },
  getPatientByUsername: async (username) => {
    const { data } = await apiClient.get(`/patients/${encodeURIComponent(username)}`)
    return data
  },
  registerPatient: async (payload) => {
    const { data } = await apiClient.post('/patients/register', payload)
    return data
  },
  updatePatient: async (payload) => {
    const { data } = await apiClient.put('/patients/update', payload)
    return data
  },
  uploadProfileImage: async (username, file) => {
    const formData = new FormData()
    formData.append('file', file)
    const { data } = await apiClient.post(`/patients/${encodeURIComponent(username)}/profile-image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
  getProfileImage: async (username) => {
    const response = await apiClient.get(`/patients/${encodeURIComponent(username)}/profile-image`, {
      responseType: 'blob',
    })
    return URL.createObjectURL(response.data)
  },

  // ── Appointments ──
  getAppointmentsByUsername: async (username) => {
    const { data } = await apiClient.get(`/appointments/patient/${encodeURIComponent(username)}`)
    return data
  },
  getAppointmentsByStatus: async (status) => {
    const { data } = await apiClient.get(`/appointments/status/${encodeURIComponent(status)}`)
    return data
  },
  bookAppointment: async (payload) => {
    const { data } = await apiClient.post('/appointments/book', payload)
    return data
  },
  updateAppointment: async (payload) => {
    const { data } = await apiClient.put('/appointments/update', payload)
    return data
  },
  deleteAppointment: async (id) => {
    const { data } = await apiClient.delete(`/appointments/delete/${id}`)
    return data
  },
  approveAppointment: async (id) => {
    const { data } = await apiClient.put(`/appointments/approve/${id}`)
    return data
  },
  payForAppointment: async (id, payload) => {
    const { data } = await apiClient.put(`/appointments/pay/${id}`, payload)
    return data
  },
  rescheduleAppointment: async (id, newDate) => {
    const { data } = await apiClient.put(`/appointments/reschedule/${id}`, null, { params: { newDate } })
    return data
  },

  // ── Test Results ──
  getTestResults: async (criteria = '') => {
    const { data } = await apiClient.get('/test-results/search', {
      params: criteria ? { criteria } : undefined,
    })
    return data
  },
  getTestResultsByPatientId: async (patientId) => {
    const { data } = await apiClient.get(`/test-results/patient/${patientId}`)
    return data
  },
  addTestResult: async (payload) => {
    const { data } = await apiClient.post('/test-results/add', payload)
    return data
  },
  updateTestResult: async (payload) => {
    const { data } = await apiClient.put('/test-results/update', payload)
    return data
  },
  deleteTestResult: async (id) => {
    const { data } = await apiClient.delete(`/test-results/delete/${id}`)
    return data
  },

  // ── Prescriptions ──
  getPrescriptionsByPatientId: async (patientId) => {
    const { data } = await apiClient.get(`/prescriptions/patient/${patientId}`)
    return data
  },
  createPrescription: async (payload) => {
    const { data } = await apiClient.post('/prescriptions/add', payload)
    return data
  },
  updatePrescription: async (payload) => {
    const { data } = await apiClient.put('/prescriptions/update', payload)
    return data
  },

  // ── Purchased Health Plans (Subscriptions) ──
  purchasePlan: async (patientId, planId, paymentMode = 'CARD') => {
    const { data } = await apiClient.post(
      `/subscriptions/purchase/${patientId}/${planId}`,
      null,
      { params: { paymentMode } },
    )
    return data
  },
  getPurchasedPlansByUsername: async (username) => {
    const { data } = await apiClient.get(`/subscriptions/user/${encodeURIComponent(username)}`)
    return data
  },
  cancelPurchasedPlan: async (id) => {
    const { data } = await apiClient.put(`/subscriptions/cancel/${id}`)
    return data
  },

  // ── Notifications ──
  getNotificationsByPatientId: async (patientId) => {
    const { data } = await apiClient.get(`/notifications/patient/${patientId}`)
    return data
  },
  sendAppointmentReminder: async (patientId, appointmentId) => {
    const { data } = await apiClient.post(`/notifications/appointment-reminder/${patientId}/${appointmentId}`)
    return data
  },
  sendTestResultNotification: async (patientId) => {
    const { data } = await apiClient.post(`/notifications/test-result/${patientId}`)
    return data
  },

  // ── Admin ──
  getAdminAppointments: async () => {
    const { data } = await apiClient.get('/appointments/all')
    return data
  },
  adminApproveAppointment: async (id) => {
    const { data } = await apiClient.put(`/admin/approve/${id}`)
    return data
  },
  adminRejectAppointment: async (id) => {
    const { data } = await apiClient.put(`/admin/reject/${id}`)
    return data
  },
  rejectAppointment: async (id) => {
    const { data } = await apiClient.put(`/appointments/reject/${id}`)
    return data
  },

  // ── Admin extras ──
  getPurchasedPlansByPatientId: async (patientId) => {
    const { data } = await apiClient.get(`/subscriptions/patient/${patientId}`)
    return data
  },
  sendEmailNotification: async (email, message) => {
    const { data } = await apiClient.post('/notifications/email', null, { params: { email, message } })
    return data
  },
  sendSmsNotification: async (phone, message) => {
    const { data } = await apiClient.post('/notifications/sms', null, { params: { phone, message } })
    return data
  },
  getNotificationsByAppointmentId: async (appointmentId) => {
    const { data } = await apiClient.get(`/notifications/appointment/${appointmentId}`)
    return data
  },
  getTestResultsByUsername: async (username) => {
    const { data } = await apiClient.get(`/patients/results/${encodeURIComponent(username)}`)
    return data
  },

  // ── Admin: load all ──
  getAllPrescriptions: async () => {
    const { data } = await apiClient.get('/prescriptions/all')
    return data
  },
  getAllPurchasedPlans: async () => {
    const { data } = await apiClient.get('/subscriptions/all')
    return data
  },
  getAllNotificationLogs: async () => {
    const { data } = await apiClient.get('/notifications/all')
    return data
  },

  // ── Single-item lookups ──
  getAppointmentById: async (id) => {
    const { data } = await apiClient.get(`/appointments/${id}`)
    return data
  },
  getPrescriptionById: async (id) => {
    const { data } = await apiClient.get(`/prescriptions/${id}`)
    return data
  },
  downloadPrescription: async (id) => {
    const { data } = await apiClient.get(`/prescriptions/download/${id}`)
    return data
  },
  getTestResultById: async (id) => {
    const { data } = await apiClient.get(`/patients/result/${id}`)
    return data
  },

  // ── Products ──
  getAllProducts: async () => {
    const { data } = await apiClient.get('/products/all')
    return data
  },
  getProductById: async (id) => {
    const { data } = await apiClient.get(`/products/${id}`)
    return data
  },
  addProduct: async (payload) => {
    const { data } = await apiClient.post('/products/add', payload)
    return data
  },
  updateProduct: async (payload) => {
    const { data } = await apiClient.put('/products/update', payload)
    return data
  },
  deleteProduct: async (id) => {
    const { data } = await apiClient.delete(`/products/delete/${id}`)
    return data
  },

  // ── Product Orders ──
  getAllProductOrders: async () => {
    const { data } = await apiClient.get('/product-orders/all')
    return data
  },
  getProductOrdersByPatientId: async (patientId) => {
    const { data } = await apiClient.get(`/product-orders/patient/${patientId}`)
    return data
  },
  placeProductOrder: async (payload) => {
    const { data } = await apiClient.post('/product-orders/place', payload)
    return data
  },
  updateProductOrderStatus: async (orderId, status) => {
    const { data } = await apiClient.put('/product-orders/update-status', null, { params: { orderId, status } })
    return data
  },

  // ── Audit Logs ──
  getAuditLogs: async () => {
    const { data } = await apiClient.get('/admin/audit-logs')
    return data
  },
  exportAuditLogsCsv: async () => {
    const response = await apiClient.get('/admin/audit-logs/export', { responseType: 'blob' })
    return response.data
  },

  // ── Reports ──
  downloadMonthlyReport: async (year, month) => {
    const response = await apiClient.get('/admin/reports/monthly', {
      params: { year, month },
      responseType: 'blob',
    })
    return response.data
  },

  // ── Reviews ──
  getAllReviews: async () => {
    const { data } = await apiClient.get('/reviews/all')
    return data
  },
  submitReview: async (payload) => {
    const { data } = await apiClient.post('/reviews/add', payload)
    return data
  },

}
