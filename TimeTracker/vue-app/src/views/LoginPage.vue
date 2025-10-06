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
        <p class="text-gray-600 text-lg">Manage your time, manage your success</p>
      </div>

      <Card class="shadow-xl border-0 bg-white/80 backdrop-blur-sm animate-slide-up">
        <CardHeader class="space-y-1">
          <CardTitle class="text-2xl text-center">Sign In</CardTitle>
          <CardDescription class="text-center">
            Enter your credentials to access your dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form @submit.prevent="handleSubmit" class="space-y-6">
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

            <Alert v-if="error" variant="destructive" class="animate-shake">
              <AlertDescription>{{ error }}</AlertDescription>
            </Alert>

            <Button 
              type="submit" 
              class="w-full h-11 text-base font-medium transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]" 
              :disabled="isLoading || !isFormValid"
            >
              <span v-if="isLoading" class="flex items-center justify-center">
                <div class="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                Signing in...
              </span>
              <span v-else class="flex items-center justify-center">
                <span>Sign In</span>
              </span>
            </Button>
          </form>

          <div class="mt-6 text-center">
            <p class="text-sm text-gray-600">
              Don't have an account? 
              <router-link to="/register" class="text-primary hover:underline font-medium">
                Create one here
              </router-link>
            </p>
          </div>
        </CardContent>
      </Card>

      <!-- Demo Users Quick Access -->
      <div class="mt-8">
        <div class="text-center mb-4">
          <h3 class="text-lg font-semibold text-gray-900">Demo Users</h3>
          <p class="text-sm text-gray-600">Click any user to login with demo credentials</p>
        </div>
        
        <div class="grid grid-cols-1 gap-3">
          <!-- General Manager Demo -->
          <button 
            @click="demoLogin('general_manager')"
            class="flex items-center gap-3 p-4 border rounded-lg transition-all hover:shadow-md border-gray-200 hover:border-purple-500 bg-white"
          >
            <div class="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
              <Crown class="h-5 w-5 text-purple-600" />
            </div>
            <div class="text-left flex-1">
              <div class="font-medium text-gray-900">Bruce Wayne</div>
              <div class="text-xs text-gray-500">General Manager • Full system access</div>
              <div class="text-xs text-purple-600 font-medium">bruce.wayne@gotham.com</div>
            </div>
            <div class="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">GM</div>
          </button>

          <!-- Manager Demo -->
          <button 
            @click="demoLogin('manager')"
            class="flex items-center gap-3 p-4 border rounded-lg transition-all hover:shadow-md border-gray-200 hover:border-blue-500 bg-white"
          >
            <div class="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <Shield class="h-5 w-5 text-blue-600" />
            </div>
            <div class="text-left flex-1">
              <div class="font-medium text-gray-900">Alfred Pennyworth</div>
              <div class="text-xs text-gray-500">Manager • Team management & scheduling</div>
              <div class="text-xs text-blue-600 font-medium">alfred.pennyworth@gotham.com</div>
            </div>
            <div class="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">MGR</div>
          </button>

          <!-- Employee Demo -->
          <button 
            @click="demoLogin('employee')"
            class="flex items-center gap-3 p-4 border rounded-lg transition-all hover:shadow-md border-gray-200 hover:border-green-500 bg-white"
          >
            <div class="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <UserCheck class="h-5 w-5 text-green-600" />
            </div>
            <div class="text-left flex-1">
              <div class="font-medium text-gray-900">Dick Grayson</div>
              <div class="text-xs text-gray-500">Employee • Time tracking & personal features</div>
              <div class="text-xs text-green-600 font-medium">dick.grayson@gotham.com</div>
            </div>
            <div class="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">EMP</div>
          </button>

          <!-- Additional Employee Demo -->
          <button 
            @click="demoLogin('employee2')"
            class="flex items-center gap-3 p-4 border rounded-lg transition-all hover:shadow-md border-gray-200 hover:border-emerald-500 bg-white"
          >
            <div class="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
              <Users class="h-5 w-5 text-emerald-600" />
            </div>
            <div class="text-left flex-1">
              <div class="font-medium text-gray-900">Barbara Gordon</div>
              <div class="text-xs text-gray-500">Employee • Time tracking & personal features</div>
              <div class="text-xs text-emerald-600 font-medium">barbara.gordon@gotham.com</div>
            </div>
            <div class="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded">EMP</div>
          </button>
        </div>
      </div>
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
import { Clock, Eye, EyeOff, User, Crown, Shield, UserCheck, Users } from 'lucide-vue-next'
import { sanitizeText, isValidEmail, containsMaliciousContent } from '../utils/security.js'

export default {
  name: 'LoginPage',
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
    EyeOff,
    User,
    Crown,
    Shield,
    UserCheck,
    Users
  },
  setup() {
    const auth = inject('auth')
    const router = useRouter()
    const email = ref('')
    const password = ref('')
    const error = ref('')
    const isLoading = ref(false)
    const showPassword = ref(false)
    const emailError = ref('')
    const passwordError = ref('')

    const isFormValid = computed(() => {
      return email.value && password.value && !emailError.value && !passwordError.value
    })

    const validateEmail = () => {
      if (!email.value) {
        emailError.value = 'Email is required'
      } else if (containsMaliciousContent(email.value)) {
        emailError.value = 'Invalid email format'
      } else if (!isValidEmail(email.value)) {
        emailError.value = 'Please enter a valid email address'
      } else {
        emailError.value = ''
      }
    }

    const validatePassword = () => {
      if (!password.value) {
        passwordError.value = 'Password is required'
      } else if (password.value.length < 6) {
        passwordError.value = 'Password must be at least 6 characters'
      } else {
        passwordError.value = ''
      }
    }

    const navigateToDashboard = (user) => {
      console.log('Navigating to dashboard for user:', user)
      const userId = user.id
      let dashboardRoute = '/dashboard/' + userId // Default to employee dashboard
      
      // Route based on user role
      if (user.role === 'manager') {
        dashboardRoute = '/manager-dashboard/' + userId
      } else if (user.role === 'general_manager') {
        dashboardRoute = '/general-manager-dashboard/' + userId
      }
      
      console.log('Navigating to route:', dashboardRoute)
      router.push(dashboardRoute)
    }

    const handleSubmit = async () => {
      // Sanitize inputs before validation
      email.value = sanitizeText(email.value)
      password.value = sanitizeText(password.value)
      
      validateEmail()
      validatePassword()
      
      if (!isFormValid.value) {
        return
      }

      isLoading.value = true
      error.value = ''

      try {
        const success = await auth.login(email.value, password.value)
        
        if (success) {
          // Wait a moment for the user data to be set, then navigate
          await new Promise(resolve => setTimeout(resolve, 100))
          // Navigate to appropriate dashboard after successful login
          navigateToDashboard(auth.user.value)
        } else {
          error.value = 'Invalid credentials. Please try again.'
        }
      } catch (err) {
        error.value = err.message || 'Login failed. Please try again.'
      } finally {
        isLoading.value = false
      }
    }

    const demoLogin = (role) => {
      auth.demoLogin(role)
      // Navigate to appropriate dashboard after demo login
      navigateToDashboard(auth.user.value)
    }

    return {
      email,
      password,
      error,
      isLoading,
      showPassword,
      emailError,
      passwordError,
      isFormValid,
      validateEmail,
      validatePassword,
      handleSubmit,
      demoLogin
    }
  }
}
</script>