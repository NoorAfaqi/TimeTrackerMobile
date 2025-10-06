<template>
  <slot />
</template>

<script>
import { provide, ref, onMounted } from 'vue'
import { usersApi } from '../api/users.js'
import { authApi, tokenManager } from '../api/auth.js'

export default {
  name: 'AuthProvider',
  setup() {
    const user = ref(null)
    const users = ref([])
    const isLoading = ref(false)

    const fetchUsers = async () => {
      try {
        const response = await usersApi.getUsers()
        users.value = response.data || []
      } catch (err) {
        console.error('Failed to fetch users:', err)
        users.value = []
      }
    }

    // Initialize authentication state on app start
    onMounted(async () => {
      if (tokenManager.isAuthenticated()) {
        await initializeAuth()
        // Only fetch users if we're authenticated
        await fetchUsers()
      }
    })

    const initializeAuth = async () => {
      try {
        // Only try to refresh if we have tokens
        if (tokenManager.isAuthenticated()) {
          const response = await authApi.refresh()
          if (response.data) {
            user.value = {
              id: response.data.user.id,
              firstName: response.data.user.first_name,
              lastName: response.data.user.last_name,
              email: response.data.user.email,
              role: response.data.user.role
            }
            // Update tokens
            tokenManager.setTokens(response.data.token, response.data.csrf_token)
          }
        }
      } catch (err) {
        console.error('Failed to initialize auth:', err)
        // Clear invalid tokens
        tokenManager.clearTokens()
        user.value = null
      }
    }

    const login = async (email, password) => {
      isLoading.value = true
      try {
        const response = await authApi.login(email, password)
        
        if (response.data) {
          // Store tokens
          tokenManager.setTokens(response.data.token, response.data.csrf_token)
          
          // Set user data
          user.value = {
            id: response.data.user.id,
            firstName: response.data.user.first_name,
            lastName: response.data.user.last_name,
            email: response.data.user.email,
            role: response.data.user.role
          }
          
          // Refresh users list
          await fetchUsers()
          return true
        }
        return false
      } catch (err) {
        console.error('Login failed:', err)
        throw new Error(err.message || 'Login failed. Please check your credentials.')
      } finally {
        isLoading.value = false
      }
    }

    const demoLogin = (role) => {
      const demoUsers = {
        general_manager: {
          id: 1,
          firstName: 'Bruce',
          lastName: 'Wayne',
          email: 'bruce.wayne@gotham.com',
          role: 'general_manager'
        },
        manager: {
          id: 2,
          firstName: 'Alfred',
          lastName: 'Pennyworth',
          email: 'alfred.pennyworth@gotham.com',
          role: 'manager'
        },
        employee: {
          id: 3,
          firstName: 'Dick',
          lastName: 'Grayson',
          email: 'dick.grayson@gotham.com',
          role: 'employee'
        },
        employee2: {
          id: 4,
          firstName: 'Barbara',
          lastName: 'Gordon',
          email: 'barbara.gordon@gotham.com',
          role: 'employee'
        }
      }

      user.value = demoUsers[role] || {
        id: 999,
        firstName: 'Demo',
        lastName: role.charAt(0).toUpperCase() + role.slice(1),
        email: `demo@${role}.com`,
        role: role
      }
    }

    const logout = async () => {
      try {
        // Call backend logout endpoint
        await authApi.logout()
      } catch (err) {
        console.error('Logout API call failed:', err)
        // Continue with local logout even if API call fails
      } finally {
        // Clear local state and tokens
        user.value = null
        tokenManager.clearTokens()
        // Refetch users list after logout
        await fetchUsers()
      }
    }

    const updateUser = async (updates) => {
      if (user.value) {
        try {
          // Map frontend field names to backend field names
          const backendUpdates = {
            first_name: updates.firstName,
            last_name: updates.lastName,
            email: updates.email
          }
          
          const response = await usersApi.updateUser(user.value.id, backendUpdates)
          if (response.data) {
            // Update local user state with the response data
            user.value = {
              ...user.value,
              firstName: response.data.first_name,
              lastName: response.data.last_name,
              email: response.data.email
            }
            
            // Refresh the users list to include the updated email
            await fetchUsers()
            
            return { success: true }
          }
        } catch (err) {
          // Parse error message for better user feedback
          let errorMessage = 'Failed to update user'
          try {
            // Try to parse the error message as JSON first
            if (err.message && err.message.startsWith('{')) {
              const errorData = JSON.parse(err.message)
              if (typeof errorData === 'object' && errorData.errors) {
                errorMessage = Object.values(errorData.errors).flat().join(', ')
              } else if (typeof errorData === 'object') {
                errorMessage = Object.values(errorData).flat().join(', ')
              } else {
                errorMessage = errorData
              }
            } else {
              errorMessage = err.message
            }
          } catch {
            errorMessage = err.message || 'An unknown error occurred'
          }
          throw new Error(errorMessage)
        }
      }
    }

    const deleteAccount = async () => {
      if (user.value) {
        try {
          await usersApi.deleteUser(user.value.id)
          user.value = null
          // Refetch users list after deletion
          await fetchUsers()
          return { success: true }
        } catch (err) {
          // Parse error message for better user feedback
          let errorMessage = 'Failed to delete user'
          try {
            // Try to parse the error message as JSON first
            if (err.message && err.message.startsWith('{')) {
              const errorData = JSON.parse(err.message)
              if (typeof errorData === 'object' && errorData.errors) {
                errorMessage = Object.values(errorData.errors).flat().join(', ')
              } else if (typeof errorData === 'object') {
                errorMessage = Object.values(errorData).flat().join(', ')
              } else {
                errorMessage = errorData
              }
            } else {
              errorMessage = err.message
            }
          } catch {
            errorMessage = err.message || 'An unknown error occurred'
          }
          throw new Error(errorMessage)
        }
      }
    }

    const authState = {
      user,
      users,
      isLoading,
      login,
      demoLogin,
      logout,
      updateUser,
      deleteAccount,
      fetchUsers,
      isAuthenticated: () => tokenManager.isAuthenticated()
    }

    provide('auth', authState)

    return {}
  }
}
</script>