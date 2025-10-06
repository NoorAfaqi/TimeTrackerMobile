<template>
  <div class="p-6 space-y-6">
    <!-- Header -->
    <div>
      <h2 class="text-2xl font-bold">Profile Settings</h2>
      <p class="text-muted-foreground">
        Manage your personal information and account settings
      </p>
      <p class="text-sm text-blue-600 mt-2">
        User ID: {{ userId }}
      </p>
    </div>

    <!-- Tabs -->
    <div class="border-b">
      <nav class="-mb-px flex space-x-8">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          :class="[
            'py-2 px-1 border-b-2 font-medium text-sm',
            activeTab === tab.id
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground hover:border-gray-300'
          ]"
        >
          <component :is="tab.icon" class="h-4 w-4 mr-2 inline" />
          {{ tab.name }}
        </button>
      </nav>
    </div>

    <!-- Tab Content -->
    <div class="mt-6">
      <!-- Personal Information Tab -->
      <div v-if="activeTab === 'personal'" class="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>
              Update your personal details and contact information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div class="mb-4 p-3 bg-gray-50 rounded-lg">
              <div class="text-sm text-gray-600">
                <strong>User ID:</strong> {{ auth.user.value?.id || 'N/A' }}
              </div>
            </div>
            <form @submit.prevent="handleSavePersonal" class="space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    v-model="personalForm.firstName"
                    placeholder="First name"
                  />
                </div>
                
                <div class="space-y-2">
                  <Label for="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    v-model="personalForm.lastName"
                    placeholder="Last name"
                  />
                </div>
              </div>
              
              <div class="space-y-2">
                <Label for="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  v-model="personalForm.email"
                  placeholder="Email address"
                />
              </div>
              
              <div class="space-y-2">
                <Label for="address">Address</Label>
                <textarea
                  id="address"
                  v-model="personalForm.address"
                  placeholder="Your address"
                  class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                ></textarea>
              </div>

              <div class="flex justify-end">
                <Button type="submit">
                  Save Personal Information
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <!-- Delete Account -->
        <Card class="border-red-200">
          <CardHeader>
            <CardTitle class="text-red-600">Delete Account</CardTitle>
            <CardDescription>
              Permanently delete your account and all associated data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <p class="text-sm text-gray-600">
                This action cannot be undone. This will permanently delete your account and remove your data from our servers.
              </p>
              <Button 
                variant="destructive" 
                @click="handleDeleteAccount"
                :disabled="isDeleting"
              >
                {{ isDeleting ? 'Deleting...' : 'Delete Account' }}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- Working Times Tab -->
      <div v-if="activeTab === 'working-times'" class="space-y-6">
        <!-- Simple Add Working Time -->
        <Card>
          <CardHeader>
            <CardTitle>Add Working Time Entry</CardTitle>
            <CardDescription>
              Manually add a working time entry (most entries are created automatically when you clock out)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form @submit.prevent="handleAddWorkingTime" class="space-y-4">
              <div class="bg-blue-50 p-4 rounded-lg">
                <p class="text-sm text-blue-800">
                  <strong>Note:</strong> Working times are usually created automatically when you clock out. 
                  Only use this form to add manual entries or correct mistakes.
                </p>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="startTime">Start Time</Label>
                  <Input
                    id="startTime"
                    type="datetime-local"
                    v-model="newWorkingTime.start"
                    required
                    placeholder="Select start time"
                    class="font-mono"
                  />
                  <p class="text-xs text-gray-500">Select the start date and time of your work session</p>
                </div>
                
                <div class="space-y-2">
                  <Label for="endTime">End Time</Label>
                  <Input
                    id="endTime"
                    type="datetime-local"
                    v-model="newWorkingTime.end"
                    required
                    placeholder="Select end time"
                    class="font-mono"
                  />
                  <p class="text-xs text-gray-500">Select the end date and time of your work session</p>
                </div>
              </div>
              
              <!-- Duration Preview -->
              <div v-if="newWorkingTime.start && newWorkingTime.end" class="p-3 bg-blue-50 rounded-lg">
                <div class="flex items-center gap-2">
                  <Clock class="h-4 w-4 text-blue-600" />
                  <span class="text-sm font-medium text-blue-800">Duration Preview:</span>
                  <span class="text-sm font-mono text-blue-900">{{ calculateDuration(newWorkingTime.start, newWorkingTime.end) }}</span>
                </div>
              </div>
              
              <!-- Quick Actions -->
              <div class="flex gap-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  @click="setDefaultTimes"
                  class="text-xs"
                >
                  Set Today's Default (9 AM - 5 PM)
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  @click="newWorkingTime.start = ''; newWorkingTime.end = ''"
                  class="text-xs"
                >
                  Clear Times
                </Button>
              </div>

              <div class="flex justify-end gap-2">
                <Button 
                  v-if="editingId"
                  type="button" 
                  variant="outline"
                  @click="cancelEdit"
                >
                  Cancel
                </Button>
                <Button type="submit" :disabled="isAddingWorkingTime" class="w-full md:w-auto">
                  {{ isAddingWorkingTime ? (editingId ? 'Updating...' : 'Adding...') : (editingId ? 'Update Working Time' : 'Add Working Time') }}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <!-- Working Times List -->
        <Card>
          <CardHeader>
            <CardTitle>Your Working Times</CardTitle>
            <CardDescription>
              All your recorded working times ({{ workingTimes.length }} entries)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <!-- Date Range Filter -->
            <div class="mb-6 space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label class="text-sm font-medium text-muted-foreground mb-2 block">Filter by Date Range</Label>
                  <div class="flex gap-2">
                    <input
                      v-model="workingTimesDateRange.start"
                      type="date"
                      @change="onWorkingTimesDateRangeChange"
                      class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    />
                    <input
                      v-model="workingTimesDateRange.end"
                      type="date"
                      @change="onWorkingTimesDateRangeChange"
                      class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    />
                  </div>
                </div>
                <div class="flex items-end">
                  <Button 
                    variant="outline" 
                    @click="clearWorkingTimesDateFilter"
                    class="w-full"
                  >
                    Clear Filter
                  </Button>
                </div>
              </div>
            </div>
            
            <!-- Pagination Controls -->
            <div class="mb-4 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <Label class="text-sm font-medium">Show per page:</Label>
                <select 
                  v-model="itemsPerPage" 
                  @change="onPageSizeChange"
                  class="px-2 py-1 border rounded text-sm"
                >
                  <option value="5">5</option>
                  <option value="10">10</option>
                  <option value="15">15</option>
                  <option value="25">25</option>
                </select>
              </div>
              <div class="text-sm text-gray-600">
                Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, totalItems) }} of {{ totalItems }} entries
              </div>
            </div>

            <div v-if="workingTimes.length === 0" class="text-center py-8">
              <Clock class="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p class="text-gray-500 mb-2">No working times recorded yet</p>
              <p class="text-sm text-gray-400">Start clocking in and out to see your working times here</p>
            </div>
            <div v-else class="space-y-3">
              <div 
                v-for="wt in paginatedWorkingTimes" 
                :key="wt.id"
                class="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
              >
                <div class="flex-1">
                  <div class="flex items-center gap-4">
                    <div>
                      <p class="font-medium text-sm">
                        {{ formatDate(wt.start) }}
                      </p>
                      <p class="text-xs text-gray-500">
                        {{ formatTime(wt.start) }} - {{ formatTime(wt.end) }}
                      </p>
                    </div>
                    <div class="text-right">
                      <p class="font-semibold text-blue-600">
                        {{ calculateDuration(wt.start, wt.end) }}
                      </p>
                      <p class="text-xs text-gray-500">duration</p>
                    </div>
                  </div>
                </div>
                <div class="flex gap-1">
                  <Button 
                    variant="outline" 
                    size="sm"
                    @click="editWorkingTime(wt)"
                    class="text-xs"
                  >
                    Edit
                  </Button>
                  <Button 
                    variant="destructive" 
                    size="sm"
                    @click="deleteWorkingTime(wt.id)"
                    :disabled="isDeleting"
                    class="text-xs"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </div>

            <!-- Pagination Navigation -->
            <div v-if="totalPages > 1" class="mt-6 flex items-center justify-center gap-2">
              <Button 
                variant="outline" 
                size="sm"
                @click="goToPage(currentPage - 1)"
                :disabled="currentPage === 1"
              >
                Previous
              </Button>
              <div class="flex gap-1">
                <Button 
                  v-for="page in visiblePages" 
                  :key="page"
                  :variant="page === currentPage ? 'default' : 'outline'"
                  size="sm"
                  @click="goToPage(page)"
                  class="w-8 h-8 p-0"
                >
                  {{ page }}
                </Button>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                @click="goToPage(currentPage + 1)"
                :disabled="currentPage === totalPages"
              >
                Next
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- Security Tab -->
      <div v-if="activeTab === 'security'" class="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
            <CardDescription>
              Update your password to keep your account secure
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form @submit.prevent="handleSavePassword" class="space-y-4">
              <div class="space-y-2">
                <Label for="currentPassword">Current Password</Label>
                <div class="relative">
                  <Input
                    id="currentPassword"
                    :type="showCurrentPassword ? 'text' : 'password'"
                    v-model="passwordForm.currentPassword"
                    placeholder="Current password"
                    :class="[
                      'pr-10',
                      showCurrentPassword ? 'text-black' : ''
                    ]"
                  />
                  <Button
                    type="button"
                    @click="showCurrentPassword = !showCurrentPassword"
                    class="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
                    variant="ghost"
                  >
                    <Eye v-if="showCurrentPassword" class="h-4 w-4 text-black hover:text-gray-800" />
                    <EyeOff v-else class="h-4 w-4 text-black hover:text-gray-800" />
                  </Button>
                </div>
              </div>
              
              <div class="space-y-2">
                <Label for="newPassword">New Password</Label>
                <div class="relative">
                  <Input
                    id="newPassword"
                    :type="showNewPassword ? 'text' : 'password'"
                    v-model="passwordForm.newPassword"
                    placeholder="New password"
                    :class="[
                      'pr-10',
                      showNewPassword ? 'text-black' : ''
                    ]"
                  />
                  <Button
                    type="button"
                    @click="showNewPassword = !showNewPassword"
                    class="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
                    variant="ghost"
                  >
                    <Eye v-if="showNewPassword" class="h-4 w-4 text-black hover:text-gray-800" />
                    <EyeOff v-else class="h-4 w-4 text-black hover:text-gray-800" />
                  </Button>
                </div>
              </div>
              
              <div class="space-y-2">
                <Label for="confirmPassword">Confirm New Password</Label>
                <div class="relative">
                  <Input
                    id="confirmPassword"
                    :type="showConfirmPassword ? 'text' : 'password'"
                    v-model="passwordForm.confirmPassword"
                    placeholder="Confirm new password"
                    :class="[
                      'pr-10',
                      showConfirmPassword ? 'text-black' : ''
                    ]"
                  />
                  <Button
                    type="button"
                    @click="showConfirmPassword = !showConfirmPassword"
                    class="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
                    variant="ghost"
                  >
                    <Eye v-if="showConfirmPassword" class="h-4 w-4 text-black hover:text-gray-800" />
                    <EyeOff v-else class="h-4 w-4 text-black hover:text-gray-800" />
                  </Button>
                </div>
              </div>

              <div class="flex justify-end">
                <Button type="submit">
                  Update Password
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <!-- Account Tab -->
      <div v-if="activeTab === 'account'" class="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>
              View your account details and role information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label class="text-sm font-medium text-muted-foreground">User ID</Label>
                  <p class="text-sm">{{ auth.user.value?.id || 'N/A' }}</p>
                </div>
                <div>
                  <Label class="text-sm font-medium text-muted-foreground">Role</Label>
                  <p class="text-sm">{{ getRoleDisplayName(auth.user.value?.role) }}</p>
                </div>
                <div>
                  <Label class="text-sm font-medium text-muted-foreground">Email</Label>
                  <p class="text-sm">{{ auth.user.value?.email || 'N/A' }}</p>
                </div>
                <div>
                  <Label class="text-sm font-medium text-muted-foreground">Team</Label>
                  <p class="text-sm">{{ auth.user.value?.teamId ? `Team ${auth.user.value.teamId}` : 'No team assigned' }}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

    <!-- Delete Confirmation Dialog -->
    <div 
      v-if="showDeleteConfirm"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]"
      @click="showDeleteConfirm = false"
    >
      <div class="bg-background rounded-lg p-6 w-full max-w-md" @click.stop>
        <h3 class="font-semibold mb-2 text-red-600">Delete Account</h3>
        <p class="text-sm text-muted-foreground mb-4">
          This action cannot be undone. This will permanently delete your account and remove all your data from our servers.
        </p>
        <div class="space-y-4">
          <div class="space-y-2">
            <Label for="confirmEmail">Please type your email to confirm deletion:</Label>
            <Input
              id="confirmEmail"
              v-model="deleteConfirmEmail"
              placeholder="Enter your email address"
              :class="{ 'border-red-500': deleteConfirmEmail && deleteConfirmEmail !== (auth.user.value?.email || '') }"
            />
            <p v-if="deleteConfirmEmail && deleteConfirmEmail !== (auth.user.value?.email || '')" class="text-xs text-red-500">
              Email does not match your account email
            </p>
          </div>
          <div class="flex gap-2 justify-end">
            <Button variant="outline" @click="cancelDelete">
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              @click="confirmDeleteAccount"
              :disabled="deleteConfirmEmail !== (auth.user.value?.email || '') || isDeleting"
            >
              {{ isDeleting ? 'Deleting...' : 'Delete Account' }}
            </Button>
          </div>
        </div>
      </div>
    </div>

    <!-- Update Confirmation Dialog -->
    <div 
      v-if="showUpdateConfirm"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]"
      @click="showUpdateConfirm = false"
    >
      <div class="bg-background rounded-lg p-6 w-full max-w-sm" @click.stop>
        <h3 class="font-semibold mb-2">Confirm Update</h3>
        <p class="text-sm text-muted-foreground mb-4">
          Are you sure you want to update your personal information?
        </p>
        <div class="flex gap-2 justify-end">
          <Button variant="outline" @click="cancelUpdate">
            Cancel
          </Button>
          <Button @click="confirmUpdatePersonal">
            Update Information
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { inject, ref, reactive, computed, onMounted, onUnmounted, watch } from 'vue'
import Card from '../components/ui/card.vue'
import CardHeader from '../components/ui/card-header.vue'
import CardTitle from '../components/ui/card-title.vue'
import CardDescription from '../components/ui/card-description.vue'
import CardContent from '../components/ui/card-content.vue'
import Button from '../components/ui/button.vue'
import Input from '../components/ui/input.vue'
import Label from '../components/ui/label.vue'
import { User, Shield, Settings, Eye, EyeOff, Clock } from 'lucide-vue-next'
import { workingTimesApi } from '../api/workingTimes.js'

export default {
  name: 'ProfileSettings',
  props: {
    userId: {
      type: String,
      required: true
    }
  },
  emits: ['tab-change'],
  components: {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    Button,
    Input,
    Label,
    User,
    Shield,
    Settings,
    Eye,
    EyeOff,
    Clock
  },
  setup(props, { emit }) {
    const auth = inject('auth')
    const activeTab = ref('personal')
    const showDeleteConfirm = ref(false)
    const isDeleting = ref(false)
    const isAddingWorkingTime = ref(false)
    const editingId = ref(null)
    const showCurrentPassword = ref(false)
    const showNewPassword = ref(false)
    const showConfirmPassword = ref(false)
    const deleteConfirmEmail = ref('')
    const showUpdateConfirm = ref(false)

    const tabs = [
      { id: 'personal', name: 'Personal', icon: User },
      { id: 'working-times', name: 'Working Times', icon: Clock },
      { id: 'security', name: 'Security', icon: Shield },
      { id: 'account', name: 'Account', icon: Settings }
    ]

    const personalForm = reactive({
      firstName: '',
      lastName: '',
      email: '',
      address: ''
    })

    // Initialize form data when user is available
    const initializeFormData = () => {
      if (auth.user.value) {
        personalForm.firstName = auth.user.value.firstName || ''
        personalForm.lastName = auth.user.value.lastName || ''
        personalForm.email = auth.user.value.email || ''
        personalForm.address = auth.user.value.address || ''
      }
    }

    const passwordForm = reactive({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    })

    const workingTimesForm = reactive({
      workStart: '',
      workEnd: '',
      breakDuration: ''
    })

    const newWorkingTime = reactive({
      start: '',
      end: ''
    })

    const workingTimesDateRange = reactive({
      start: '',
      end: ''
    })

    // Helper function to set default times for today
    const setDefaultTimes = () => {
      const now = new Date()
      const today = now.toISOString().split('T')[0]
      
      // Set default start time to 9:00 AM today
      const startTime = new Date(now)
      startTime.setHours(9, 0, 0, 0)
      
      // Set default end time to 5:00 PM today
      const endTime = new Date(now)
      endTime.setHours(17, 0, 0, 0)
      
      newWorkingTime.start = startTime.toISOString().slice(0, 16)
      newWorkingTime.end = endTime.toISOString().slice(0, 16)
    }

    const workingTimes = ref([])
    const currentPage = ref(1)
    const itemsPerPage = ref(10)
    const totalItems = ref(0)

    const handleSavePersonal = () => {
      showUpdateConfirm.value = true
    }

    const confirmUpdatePersonal = async () => {
      try {
        await auth.updateUser({
          firstName: personalForm.firstName,
          lastName: personalForm.lastName,
          email: personalForm.email
        })
        
        showUpdateConfirm.value = false
        alert('Personal information updated successfully!')
      } catch (error) {
        
        // Handle validation errors from backend
        if (error.message && error.message.includes('errors')) {
          try {
            const errorData = JSON.parse(error.message)
            if (errorData.errors) {
              const errorMessages = Object.values(errorData.errors).flat()
              alert(`Validation errors: ${errorMessages.join(', ')}`)
            } else {
              alert(`Error: ${error.message}`)
            }
          } catch {
            alert(`Error: ${error.message}`)
          }
        } else {
          alert(`Failed to update personal information: ${error.message || 'Unknown error'}`)
        }
      }
    }

    const cancelUpdate = () => {
      showUpdateConfirm.value = false
    }

    const handleSavePassword = async () => {
      if (passwordForm.newPassword && passwordForm.newPassword !== passwordForm.confirmPassword) {
        alert('New passwords do not match')
        return
      }
      
      if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
        alert('Please fill in all password fields')
        return
      }
      
      try {
        // For now, just show a success message since we don't have password change backend yet
        alert('Password update functionality is not yet implemented in the backend')
        
        // Reset form
        passwordForm.currentPassword = ''
        passwordForm.newPassword = ''
        passwordForm.confirmPassword = ''
      } catch (error) {
        alert('Failed to update password. Please try again.')
      }
    }

    const handleAddWorkingTime = async () => {
      if (!newWorkingTime.start || !newWorkingTime.end) {
        alert('Please fill in both start and end times')
        return
      }
      
      const startTime = new Date(newWorkingTime.start)
      const endTime = new Date(newWorkingTime.end)
      
      // Validate that end time is after start time
      if (endTime <= startTime) {
        alert('End time must be after start time')
        return
      }
      
      // Validate that the duration is reasonable (not more than 24 hours)
      const duration = endTime - startTime
      const maxDuration = 24 * 60 * 60 * 1000 // 24 hours in milliseconds
      if (duration > maxDuration) {
        alert('Working time cannot exceed 24 hours. Please check your times.')
        return
      }
      
      // Validate that the duration is at least 1 minute
      const minDuration = 60 * 1000 // 1 minute in milliseconds
      if (duration < minDuration) {
        alert('Working time must be at least 1 minute long.')
        return
      }
      
      isAddingWorkingTime.value = true
      try {
        if (editingId.value) {
          // Update
          const response = await workingTimesApi.updateWorkingTime(editingId.value, {
            working_time: {
              start: newWorkingTime.start,
              end: newWorkingTime.end
            }
          })
          const index = workingTimes.value.findIndex(wt => wt.id === editingId.value)
          if (index !== -1) {
            workingTimes.value[index] = response.data
          }
          alert('Working time updated successfully!')
        } else {
          // Create
          if (!auth.user.value?.id) {
            alert('User ID not available. Please log in again.')
            return
          }
          
          const response = await workingTimesApi.createWorkingTime(auth.user.value.id, {
            working_time: {
              start: newWorkingTime.start,
              end: newWorkingTime.end
            }
          })
          workingTimes.value.push(response.data)
          alert('Working time added successfully!')
        }
        newWorkingTime.start = ''
        newWorkingTime.end = ''
        editingId.value = null
      } catch (error) {
        alert('Failed to save working time. Please try again.')
      } finally {
        isAddingWorkingTime.value = false
      }
    }

    const editWorkingTime = (workingTime) => {
      editingId.value = workingTime.id
      newWorkingTime.start = workingTime.start
      newWorkingTime.end = workingTime.end
    }

    const cancelEdit = () => {
      editingId.value = null
      newWorkingTime.start = ''
      newWorkingTime.end = ''
    }

    const deleteWorkingTime = async (id) => {
      if (confirm('Are you sure you want to delete this working time entry?')) {
        try {
          await workingTimesApi.deleteWorkingTime(id)
          workingTimes.value = workingTimes.value.filter(wt => wt.id !== id)
          alert('Working time deleted successfully!')
        } catch (error) {
          alert('Failed to delete working time. Please try again.')
        }
      }
    }

    const calculateDuration = (start, end) => {
      const startTime = new Date(start)
      const endTime = new Date(end)
      const duration = endTime - startTime
      const hours = Math.floor(duration / 3600000)
      const minutes = Math.floor((duration % 3600000) / 60000)
      return `${hours}h ${minutes}m`
    }

    const formatDate = (dateString) => {
      const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
      return new Date(dateString).toLocaleString(undefined, options)
    }

    const formatTime = (dateString) => {
      const options = { hour: '2-digit', minute: '2-digit' }
      return new Date(dateString).toLocaleString(undefined, options)
    }

    const handleDeleteAccount = () => {
      showDeleteConfirm.value = true
      deleteConfirmEmail.value = ''
    }

    const cancelDelete = () => {
      showDeleteConfirm.value = false
      deleteConfirmEmail.value = ''
    }

    const confirmDeleteAccount = async () => {
      if (deleteConfirmEmail.value !== (auth.user.value?.email || '')) {
        alert('Email does not match your account email')
        return
      }
      
      isDeleting.value = true
      try {
        await auth.deleteAccount()
        showDeleteConfirm.value = false
        alert('Account deleted successfully. You will be signed out.')
      } catch (error) {
        alert('Failed to delete account. Please try again.')
      } finally {
        isDeleting.value = false
      }
    }

    const getRoleDisplayName = (role) => {
      switch (role) {
        case 'employee':
          return 'Employee'
        case 'manager':
          return 'Manager'
        case 'general_manager':
          return 'General Manager'
        default:
          return role
      }
    }

    const fetchWorkingTimes = async () => {
      if (!auth.user.value?.id) {
        return
      }
      
      try {
        let response
        if (workingTimesDateRange.start && workingTimesDateRange.end) {
          response = await workingTimesApi.getWorkingTimesWithDateRange(
            auth.user.value.id, 
            workingTimesDateRange.start, 
            workingTimesDateRange.end
          )
        } else {
          response = await workingTimesApi.getWorkingTimes(auth.user.value.id)
        }
        workingTimes.value = response.data || []
        totalItems.value = workingTimes.value.length
      } catch (error) {
        workingTimes.value = []
      }
    }

    const onWorkingTimesDateRangeChange = () => {
      fetchWorkingTimes()
    }

    const clearWorkingTimesDateFilter = () => {
      workingTimesDateRange.start = ''
      workingTimesDateRange.end = ''
      fetchWorkingTimes()
    }

    // Pagination logic
    const totalPages = computed(() => Math.ceil(totalItems.value / itemsPerPage.value))
    
    const paginatedWorkingTimes = computed(() => {
      if (!workingTimes.value || workingTimes.value.length === 0) {
        return []
      }
      const start = (currentPage.value - 1) * itemsPerPage.value
      const end = start + itemsPerPage.value
      return workingTimes.value.slice(start, end)
    })

    const visiblePages = computed(() => {
      const pages = []
      const start = Math.max(1, currentPage.value - 2)
      const end = Math.min(totalPages.value, currentPage.value + 2)
      
      for (let i = start; i <= end; i++) {
        pages.push(i)
      }
      return pages
    })

    const goToPage = (page) => {
      if (page >= 1 && page <= totalPages.value) {
        currentPage.value = page
      }
    }

    const onPageSizeChange = () => {
      currentPage.value = 1
      // No need to refetch, just recalculate pagination
    }

    // Watch for tab changes and emit to parent
    watch(activeTab, (newTab) => {
      emit('tab-change', newTab)
    })

    onMounted(async () => {
      initializeFormData()
      await fetchWorkingTimes()
      
      // Listen for working time updates from ClockInOut component
      window.addEventListener('workingTimeUpdated', fetchWorkingTimes)
      
      // Emit initial tab
      emit('tab-change', activeTab.value)
    })
    
    onUnmounted(() => {
      window.removeEventListener('workingTimeUpdated', fetchWorkingTimes)
    })

    return {
      auth,
      activeTab,
      showDeleteConfirm,
      isDeleting,
      isAddingWorkingTime,
      tabs,
      personalForm,
      passwordForm,
      workingTimesForm,
      newWorkingTime,
      workingTimes,
      handleSavePersonal,
      handleSavePassword,
      handleAddWorkingTime,
      cancelEdit,
      editWorkingTime,
      deleteWorkingTime,
      handleDeleteAccount,
      cancelDelete,
      confirmDeleteAccount,
      confirmUpdatePersonal,
      cancelUpdate,
      getRoleDisplayName,
      calculateDuration,
      formatDate,
      formatTime,
      editingId,
      showCurrentPassword,
      showNewPassword,
      showConfirmPassword,
      deleteConfirmEmail,
      showUpdateConfirm,
      setDefaultTimes,
      workingTimesDateRange,
      onWorkingTimesDateRangeChange,
      clearWorkingTimesDateFilter,
      currentPage,
      itemsPerPage,
      totalItems,
      totalPages,
      paginatedWorkingTimes,
      visiblePages,
      goToPage,
      onPageSizeChange
    }
  }
}
</script>
