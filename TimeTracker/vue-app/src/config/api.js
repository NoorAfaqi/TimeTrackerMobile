// Global API configuration
// This file centralizes all API-related configuration

// Backend API base URL - this can be changed
export const API_BASE_URL = 'http://localhost:4000/api'

// API endpoints
//All API endpoints are defined here in a JSON file
export const API_ENDPOINTS = {
  // User management
  USERS: '/users',
  USER_BY_ID: (id) => `/users/${id}`,
  
  // Working times
  WORKING_TIMES: {
    BY_USER: (userId) => `/workingtime/${userId}`,
    BY_USER_WITH_DATES: (userId, startDate, endDate) => {
      const params = new URLSearchParams()
      if (startDate) params.append('start', startDate)
      if (endDate) params.append('end', endDate)
      return `/workingtime/${userId}?${params.toString()}`
    },
    BY_USER_AND_ID: (userId, id) => `/workingtime/${userId}/${id}`,
    BY_ID: (id) => `/workingtime/${id}`
  },
  
  // Clock in/out
  CLOCKS: {
    BY_USER: (userId) => `/clocks/${userId}`,
    TOGGLE: (userId) => `/clocks/${userId}`
  }
}

// Helper function to build full API URLs
export const buildApiUrl = (endpoint) => {
  return `${API_BASE_URL}${endpoint}`
}

// Common headers for API requests
export const getApiHeaders = () => {
  const token = localStorage.getItem('auth_token')
  const csrfToken = localStorage.getItem('csrf_token')
  
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
  
  // Add authentication headers if tokens exist
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  if (csrfToken) {
    headers['X-CSRF-Token'] = csrfToken
  }
  
  return headers
}

// API request helper function
export const apiRequest = async (url, options = {}) => {
  const response = await fetch(url, {
    headers: getApiHeaders(),
    ...options
  })
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    
    // Handle validation errors from backend (422 status)
    if (response.status === 422 && errorData.errors) {
      const errorMessages = Object.values(errorData.errors).flat()
      throw new Error(`Validation errors: ${errorMessages.join(', ')}`)
    }
    
    throw new Error(errorData.error || `Request failed with status ${response.status}`)
  }
  
  // Handle 204 No Content responses (like DELETE operations)
  if (response.status === 204) {
    return { success: true }
  }
  
  // Check if response has content to parse
  const contentType = response.headers.get('content-type')
  if (contentType && contentType.includes('application/json')) {
    return response.json()
  }
  
  // For non-JSON responses, return the response text
  const text = await response.text()
  return text ? { data: text } : { success: true }
}
