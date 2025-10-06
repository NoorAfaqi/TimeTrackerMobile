import { buildApiUrl, API_ENDPOINTS, apiRequest } from '../config/api.js'

export const leaveRequestsApi = {
  async getLeaveRequests(userId) {
    const url = buildApiUrl(`/leave-requests/${userId}`)
    return apiRequest(url)
  },

  async createLeaveRequest(userId, data) {
    const url = buildApiUrl(`/leave-requests/${userId}`)
    return apiRequest(url, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  async updateLeaveRequest(id, data) {
    const url = buildApiUrl(`/leave-requests/${id}`)
    return apiRequest(url, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  },

  async deleteLeaveRequest(id) {
    const url = buildApiUrl(`/leave-requests/${id}`)
    return apiRequest(url, {
      method: 'DELETE',
    })
  },

  async approveLeaveRequest(id, data) {
    const url = buildApiUrl(`/leave-requests/${id}/approve`)
    return apiRequest(url, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  async rejectLeaveRequest(id, data) {
    const url = buildApiUrl(`/leave-requests/${id}/reject`)
    return apiRequest(url, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  async getPendingApprovals(managerId) {
    const url = buildApiUrl(`/leave-requests/pending/${managerId}`)
    return apiRequest(url)
  }
}
