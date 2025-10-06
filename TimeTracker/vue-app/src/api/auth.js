import { buildApiUrl, apiRequest } from '../config/api.js'

// Authentication API endpoints
const AUTH_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  REFRESH: '/auth/refresh',
  LOGOUT: '/auth/logout'
}

export const authApi = {
  /**
   * Login with email and password
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} - User data and tokens
   */
  async login(email, password) {
    const url = buildApiUrl(AUTH_ENDPOINTS.LOGIN)
    return apiRequest(url, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  },

  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} - User data and tokens
   */
  async register(userData) {
    const url = buildApiUrl(AUTH_ENDPOINTS.REGISTER)
    return apiRequest(url, {
      method: 'POST',
      body: JSON.stringify(userData),
    })
  },

  /**
   * Refresh JWT token
   * @returns {Promise<Object>} - New tokens
   */
  async refresh() {
    const url = buildApiUrl(AUTH_ENDPOINTS.REFRESH)
    return apiRequest(url, {
      method: 'POST',
    })
  },

  /**
   * Logout user
   * @returns {Promise<Object>} - Success response
   */
  async logout() {
    const url = buildApiUrl(AUTH_ENDPOINTS.LOGOUT)
    return apiRequest(url, {
      method: 'POST',
    })
  }
}

// Token management utilities
export const tokenManager = {
  /**
   * Store authentication tokens
   * @param {string} token - JWT token
   * @param {string} csrfToken - CSRF token
   */
  setTokens(token, csrfToken) {
    localStorage.setItem('auth_token', token)
    localStorage.setItem('csrf_token', csrfToken)
  },

  /**
   * Get stored JWT token
   * @returns {string|null} - JWT token or null
   */
  getToken() {
    return localStorage.getItem('auth_token')
  },

  /**
   * Get stored CSRF token
   * @returns {string|null} - CSRF token or null
   */
  getCsrfToken() {
    return localStorage.getItem('csrf_token')
  },

  /**
   * Clear all stored tokens
   */
  clearTokens() {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('csrf_token')
  },

  /**
   * Check if user is authenticated
   * @returns {boolean} - True if authenticated
   */
  isAuthenticated() {
    return !!this.getToken()
  }
}
