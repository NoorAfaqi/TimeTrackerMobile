<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
    <div class="w-full max-w-md">
      <div class="text-center mb-8 animate-fade-in">
        <div class="flex items-center justify-center mb-6">
          <div class="relative">
            <div class="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse"></div>
            <div class="relative bg-white p-4 rounded-2xl shadow-lg">
              <Clock class="h-12 w-12 text-primary" />
            </div>
          </div>
        </div>
        <h1 class="text-4xl font-bold text-gray-900 mb-2">Time-Manager</h1>
        <p class="text-gray-600 text-lg">Create your account to get started</p>
      </div>

      <Card class="shadow-xl border-0 bg-white/80 backdrop-blur-sm animate-slide-up">
        <CardHeader class="space-y-1">
          <CardTitle class="text-2xl text-center">Create Account</CardTitle>
          <CardDescription class="text-center">
            Fill in your details to create a new account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form @submit.prevent="handleSubmit" class="space-y-6">
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label for="firstName" class="text-sm font-medium">First Name</Label>
                <Input
                  id="firstName"
                  type="text"
                  v-model="firstName"
                  placeholder="Enter first name"
                  required
                  :class="[
                    'h-11 transition-all duration-200',
                    firstNameError ? 'border-red-500 focus:border-red-500' : 'focus:border-primary'
                  ]"
                  @blur="validateFirstName"
                />
                <p v-if="firstNameError" class="text-sm text-red-500">{{ firstNameError }}</p>
              </div>
              
              <div class="space-y-2">
                <Label for="lastName" class="text-sm font-medium">Last Name</Label>
                <Input
                  id="lastName"
                  type="text"
                  v-model="lastName"
                  placeholder="Enter last name"
                  required
                  :class="[
                    'h-11 transition-all duration-200',
                    lastNameError ? 'border-red-500 focus:border-red-500' : 'focus:border-primary'
                  ]"
                  @blur="validateLastName"
                />
                <p v-if="lastNameError" class="text-sm text-red-500">{{ lastNameError }}</p>
              </div>
            </div>
            
            <div class="space-y-2">
              <Label for="email" class="text-sm font-medium">Email</Label>
              <Input
                id="email"
                type="email"
                v-model="email"
                placeholder="Enter your email"
                required
                :class="[
                  'h-11 transition-all duration-200',
                  emailError ? 'border-red-500 focus:border-red-500' : 'focus:border-primary'
                ]"
                @blur="validateEmail"
              />
              <p v-if="emailError" class="text-sm text-red-500">{{ emailError }}</p>
            </div>
            
            <div class="space-y-2">
              <Label for="password" class="text-sm font-medium">Password</Label>
              <div class="relative">
                <Input
                  id="password"
                  :type="showPassword ? 'text' : 'password'"
                  v-model="password"
                  placeholder="Enter your password"
                  required
                  :class="[
                    'h-11 pr-10 transition-all duration-200',
                    passwordError ? 'border-red-500 focus:border-red-500' : 'focus:border-primary',
                    showPassword ? 'text-black' : ''
                  ]"
                  @blur="validatePassword"
                />
                <Button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 p-0 hover:bg-muted"
                  variant="ghost"
                >
                  <Eye v-if="!showPassword" class="h-4 w-4" />
                  <EyeOff v-else class="h-4 w-4" />
                </Button>
              </div>
              <p v-if="passwordError" class="text-sm text-red-500">{{ passwordError }}</p>
            </div>

            <div class="space-y-2">
              <Label for="role" class="text-sm font-medium">Role</Label>
              <select
                id="role"
                v-model="role"
                class="w-full h-11 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200"
              >
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
                <option value="general_manager">General Manager</option>
              </select>
            </div>

            <Alert v-if="error" variant="destructive" class="animate-shake">
              <AlertDescription>{{ error }}</AlertDescription>
            </Alert>

            <Alert v-if="success" class="animate-slide-up">
              <AlertDescription>{{ success }}</AlertDescription>
            </Alert>

            <Button 
              type="submit" 
              class="w-full h-11 text-base font-medium transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]" 
              :disabled="isLoading || !isFormValid"
            >
              <span v-if="isLoading" class="flex items-center justify-center">
                <div class="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                Creating account...
              </span>
              <span v-else class="flex items-center justify-center">
                <span>Create Account</span>
              </span>
            </Button>
          </form>

          <div class="mt-6 text-center">
            <p class="text-sm text-gray-600">
              Already have an account? 
              <router-link to="/login" class="text-primary hover:underline font-medium">
                Sign in here
              </router-link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>

<script>
import { inject, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import Card from '../components/ui/card.vue'
import CardHeader from '../components/ui/card-header.vue'
import CardTitle from '../components/ui/card-title.vue'
import CardDescription from '../components/ui/card-description.vue'
import CardContent from '../components/ui/card-content.vue'
import Input from '../components/ui/input.vue'
import Button from '../components/ui/button.vue'
import Label from '../components/ui/label.vue'
import Alert from '../components/ui/alert.vue'
import AlertDescription from '../components/ui/alert-description.vue'
import { Clock, Eye, EyeOff } from 'lucide-vue-next'
import { authApi } from '../api/auth.js'

export default {
  name: 'RegisterPage',
  components: {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    Input,
    Button,
    Label,
    Alert,
    AlertDescription,
    Clock,
    Eye,
    EyeOff
  },
  setup() {
    const auth = inject('auth')
    const router = useRouter()
    const firstName = ref('')
    const lastName = ref('')
    const email = ref('')
    const password = ref('')
    const role = ref('employee')
    const error = ref('')
    const success = ref('')
    const isLoading = ref(false)
    const showPassword = ref(false)
    const firstNameError = ref('')
    const lastNameError = ref('')
    const emailError = ref('')
    const passwordError = ref('')

    const isFormValid = computed(() => {
      return firstName.value && lastName.value && email.value && password.value && 
             !firstNameError.value && !lastNameError.value && !emailError.value && !passwordError.value
    })

    const validateFirstName = () => {
      if (!firstName.value) {
        firstNameError.value = 'First name is required'
      } else if (firstName.value.length < 2) {
        firstNameError.value = 'First name must be at least 2 characters'
      } else {
        firstNameError.value = ''
      }
    }

    const validateLastName = () => {
      if (!lastName.value) {
        lastNameError.value = 'Last name is required'
      } else if (lastName.value.length < 2) {
        lastNameError.value = 'Last name must be at least 2 characters'
      } else {
        lastNameError.value = ''
      }
    }

    const validateEmail = () => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!email.value) {
        emailError.value = 'Email is required'
      } else if (!emailRegex.test(email.value)) {
        emailError.value = 'Please enter a valid email address'
      } else {
        emailError.value = ''
      }
    }

    const validatePassword = () => {
      if (!password.value) {
        passwordError.value = 'Password is required'
      } else if (password.value.length < 8) {
        passwordError.value = 'Password must be at least 8 characters'
      } else {
        passwordError.value = ''
      }
    }

    const navigateToDashboard = (user) => {
      const userId = user.id
      let dashboardRoute = '/dashboard/' + userId // Default to employee dashboard
      
      // Route based on user role
      if (user.role === 'manager') {
        dashboardRoute = '/manager-dashboard/' + userId
      } else if (user.role === 'general_manager') {
        dashboardRoute = '/general-manager-dashboard/' + userId
      }
      
      router.push(dashboardRoute)
    }

    const handleSubmit = async () => {
      validateFirstName()
      validateLastName()
      validateEmail()
      validatePassword()
      
      if (!isFormValid.value) {
        return
      }

      isLoading.value = true
      error.value = ''
      success.value = ''

      try {
        const userData = {
          first_name: firstName.value,
          last_name: lastName.value,
          email: email.value,
          password: password.value,
          role: role.value
        }

        const response = await authApi.register(userData)
        
        if (response.data) {
          success.value = 'Account created successfully! Redirecting to login...'
          
          // Wait a moment then redirect to login
          setTimeout(() => {
            router.push('/login')
          }, 2000)
        }
      } catch (err) {
        error.value = err.message || 'Registration failed. Please try again.'
      } finally {
        isLoading.value = false
      }
    }

    return {
      firstName,
      lastName,
      email,
      password,
      role,
      error,
      success,
      isLoading,
      showPassword,
      firstNameError,
      lastNameError,
      emailError,
      passwordError,
      isFormValid,
      validateFirstName,
      validateLastName,
      validateEmail,
      validatePassword,
      handleSubmit
    }
  }
}
</script>
