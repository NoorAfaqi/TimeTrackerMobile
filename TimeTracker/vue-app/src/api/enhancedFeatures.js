import { buildApiUrl, API_ENDPOINTS, apiRequest } from '../config/api.js'

export const enhancedFeaturesApi = {
  // Payroll and Compensation
  async getPayrollData(userId, startDate, endDate) {
    const url = buildApiUrl(`/payroll/${userId}?start=${startDate}&end=${endDate}`)
    return apiRequest(url)
  },

  async calculatePayroll(data) {
    const url = buildApiUrl('/payroll/calculate')
    return apiRequest(url, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  async exportPayrollData(data) {
    const url = buildApiUrl('/payroll/export')
    return apiRequest(url, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  // Schedule Management
  async getSchedules(teamId) {
    const url = buildApiUrl(`/schedules?teamId=${teamId}`)
    return apiRequest(url)
  },

  async createSchedule(data) {
    const url = buildApiUrl('/schedules')
    return apiRequest(url, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  async updateSchedule(scheduleId, data) {
    const url = buildApiUrl(`/schedules/${scheduleId}`)
    return apiRequest(url, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  },

  async deleteSchedule(scheduleId) {
    const url = buildApiUrl(`/schedules/${scheduleId}`)
    return apiRequest(url, {
      method: 'DELETE',
    })
  },

  async generateSchedule(data) {
    const url = buildApiUrl('/schedules/generate')
    return apiRequest(url, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  // Accessibility Settings
  async getAccessibilitySettings(userId) {
    const url = buildApiUrl(`/accessibility/${userId}`)
    return apiRequest(url)
  },

  async updateAccessibilitySettings(userId, data) {
    const url = buildApiUrl(`/accessibility/${userId}`)
    return apiRequest(url, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  },

  // Compliance Monitoring
  async getComplianceData(teamId, startDate, endDate) {
    const url = buildApiUrl(`/compliance/${teamId}?start=${startDate}&end=${endDate}`)
    return apiRequest(url)
  },

  async getAuditTrail(userId, startDate, endDate) {
    const url = buildApiUrl(`/audit/${userId}?start=${startDate}&end=${endDate}`)
    return apiRequest(url)
  },

  // Integration Management
  async getIntegrationSettings() {
    const url = buildApiUrl('/integrations')
    return apiRequest(url)
  },

  async updateIntegrationSettings(data) {
    const url = buildApiUrl('/integrations')
    return apiRequest(url, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  },

  async testIntegration(integrationType, data) {
    const url = buildApiUrl(`/integrations/${integrationType}/test`)
    return apiRequest(url, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  // Bat-signal Integration
  async triggerBatSignal(data) {
    const url = buildApiUrl('/integrations/bat-signal/trigger')
    return apiRequest(url, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  async getBatSignalSettings() {
    const url = buildApiUrl('/integrations/bat-signal')
    return apiRequest(url)
  },

  async updateBatSignalSettings(data) {
    const url = buildApiUrl('/integrations/bat-signal')
    return apiRequest(url, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  },

  // Notification System
  async getNotificationSettings(userId) {
    const url = buildApiUrl(`/notifications/${userId}`)
    return apiRequest(url)
  },

  async updateNotificationSettings(userId, data) {
    const url = buildApiUrl(`/notifications/${userId}`)
    return apiRequest(url, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  },

  async sendNotification(data) {
    const url = buildApiUrl('/notifications/send')
    return apiRequest(url, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  // System Health
  async getSystemHealth() {
    const url = buildApiUrl('/system/health')
    return apiRequest(url)
  },

  async getSystemMetrics() {
    const url = buildApiUrl('/system/metrics')
    return apiRequest(url)
  },

  // Training Modules
  async getTrainingModules() {
    const url = buildApiUrl('/training/modules')
    return apiRequest(url)
  },

  async startTraining(moduleId, userId) {
    const url = buildApiUrl(`/training/modules/${moduleId}/start`)
    return apiRequest(url, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    })
  },

  async completeTraining(moduleId, userId) {
    const url = buildApiUrl(`/training/modules/${moduleId}/complete`)
    return apiRequest(url, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    })
  },

  // Mobile App Support
  async getMobileSettings(userId) {
    const url = buildApiUrl(`/mobile/${userId}`)
    return apiRequest(url)
  },

  async updateMobileSettings(userId, data) {
    const url = buildApiUrl(`/mobile/${userId}`)
    return apiRequest(url, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  },

  // Kiosk Mode
  async getKioskSettings() {
    const url = buildApiUrl('/kiosk')
    return apiRequest(url)
  },

  async updateKioskSettings(data) {
    const url = buildApiUrl('/kiosk')
    return apiRequest(url, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }
}
