<template>
  <div class="p-4 lg:p-6 space-y-6 animate-fade-in">
    <div class="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
      <div class="flex items-center gap-3">
        <div class="p-2 bg-green-100 rounded-lg">
          <UserPlus class="h-6 w-6 text-green-600" />
        </div>
        <div>
          <h2 class="text-2xl lg:text-3xl font-bold text-gray-900">Create New User</h2>
          <p class="text-muted-foreground text-lg">
            Add a new user to the system
          </p>
        </div>
      </div>
    </div>

    <Card class="shadow-lg border-0">
      <CardHeader class="space-y-1">
        <CardTitle class="text-xl flex items-center gap-2">
          <User class="h-5 w-5 text-primary" />
          User Information
        </CardTitle>
        <CardDescription>
          Enter the details for the new user
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form @submit.prevent="handleCreateUser" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-2">
              <Label for="email" class="text-sm font-medium">Email Address *</Label>
              <Input
                id="email"
                type="email"
                v-model="userForm.email"
                placeholder="user@company.com"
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
              <Label for="role" class="text-sm font-medium">Role *</Label>
              <select
                id="role"
                v-model="userForm.role"
                class="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200"
                required
              >
                <option value="">Select a role</option>
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
                <option value="general_manager">General Manager</option>
              </select>
            </div>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-2">
              <Label for="firstName" class="text-sm font-medium">First Name</Label>
              <Input
                id="firstName"
                v-model="userForm.firstName"
                placeholder="John"
                class="h-11 transition-all duration-200 focus:border-primary"
              />
            </div>
            
            <div class="space-y-2">
              <Label for="lastName" class="text-sm font-medium">Last Name</Label>
              <Input
                id="lastName"
                v-model="userForm.lastName"
                placeholder="Doe"
                class="h-11 transition-all duration-200 focus:border-primary"
              />
            </div>
          </div>

          <div class="space-y-2">
            <Label for="password" class="text-sm font-medium">Password *</Label>
            <div class="relative">
              <Input
                id="password"
                :type="showPassword ? 'text' : 'password'"
                v-model="userForm.password"
                placeholder="Enter a secure password"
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

          <!-- Success/Error Messages -->
          <div v-if="successMessage" class="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div class="flex items-center gap-2">
              <CheckCircle class="h-5 w-5 text-green-600" />
              <p class="text-sm text-green-800">{{ successMessage }}</p>
            </div>
          </div>

          <div v-if="errorMessage" class="p-4 bg-red-50 border border-red-200 rounded-lg animate-shake">
            <div class="flex items-center gap-2">
              <AlertCircle class="h-5 w-5 text-red-600" />
              <p class="text-sm text-red-800">{{ errorMessage }}</p>
            </div>
          </div>

          <div class="flex justify-end gap-3">
            <Button 
              type="button" 
              variant="outline" 
              @click="resetForm"
              :disabled="isCreating"
              class="h-11 px-6"
            >
              Reset
            </Button>
            <Button 
              type="submit" 
              :disabled="isCreating || !isFormValid"
              class="h-11 px-6 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
            >
              <span v-if="isCreating" class="flex items-center gap-2">
                <LoadingSpinner size="sm" color="white" />
                Creating User...
              </span>
              <span v-else class="flex items-center gap-2">
                <UserPlus class="h-4 w-4" />
                Create User
              </span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>

<script>
import { ref, reactive, inject, computed } from 'vue'
import Card from '../components/ui/card.vue'
import CardHeader from '../components/ui/card-header.vue'
import CardTitle from '../components/ui/card-title.vue'
import CardDescription from '../components/ui/card-description.vue'
import CardContent from '../components/ui/card-content.vue'
import Button from '../components/ui/button.vue'
import Input from '../components/ui/input.vue'
import Label from '../components/ui/label.vue'
import LoadingSpinner from '../components/ui/loading-spinner.vue'
import { UserPlus, User, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-vue-next'
import { usersApi } from '../api/users.js'

export default {
  name: 'CreateUser',
  components: {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    Input,
    Button,
    Label,
    LoadingSpinner,
    UserPlus,
    User,
    CheckCircle,
    AlertCircle,
    Eye,
    EyeOff
  },
  setup() {
    const auth = inject('auth')
    const isCreating = ref(false)
    const userForm = reactive({
      email: '',
      firstName: '',
      lastName: '',
      password: '',
      role: ''
    })
    const emailError = ref('')
    const passwordError = ref('')
    const errorMessage = ref('')
    const successMessage = ref('')
    const showPassword = ref(false)

    const isFormValid = computed(() => {
      return userForm.email && userForm.password && userForm.role && !emailError.value && !passwordError.value
    })

    const validateEmail = () => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!userForm.email) {
        emailError.value = 'Email is required'
      } else if (!emailRegex.test(userForm.email)) {
        emailError.value = 'Please enter a valid email address'
      } else {
        emailError.value = ''
      }
    }

    const validatePassword = () => {
      if (!userForm.password) {
        passwordError.value = 'Password is required'
      } else if (userForm.password.length < 8) {
        passwordError.value = 'Password must be at least 8 characters long'
      } else {
        passwordError.value = ''
      }
    }

    const resetForm = () => {
      Object.assign(userForm, {
        email: '',
        firstName: '',
        lastName: '',
        password: '',
        role: ''
      })
      emailError.value = ''
      passwordError.value = ''
      errorMessage.value = ''
      successMessage.value = ''
    }

    const handleCreateUser = async () => {
      validateEmail()
      validatePassword()
      
      if (!isFormValid.value) {
        return
      }

      isCreating.value = true
      errorMessage.value = ''
      successMessage.value = ''

      try {
        await usersApi.createUser({
          email: userForm.email,
          first_name: userForm.firstName,
          last_name: userForm.lastName,
          password: userForm.password,
          role: userForm.role
        })
        
        // Refresh users list
        await auth.fetchUsers()
        
        successMessage.value = 'User created successfully!'
        resetForm()
        
        // Clear success message after 3 seconds
        setTimeout(() => {
          successMessage.value = ''
        }, 3000)
      } catch (error) {
        console.error('Error creating user:', error)
        
        // Handle validation errors from backend
        if (error.message && error.message.includes('Validation errors:')) {
          errorMessage.value = error.message
        } else {
          errorMessage.value = `Error creating user: ${error.message || 'Unknown error'}`
        }
      } finally {
        isCreating.value = false
      }
    }

    return {
      isCreating,
      userForm,
      emailError,
      passwordError,
      errorMessage,
      successMessage,
      showPassword,
      isFormValid,
      validateEmail,
      validatePassword,
      resetForm,
      handleCreateUser
    }
  }
}
</script>
