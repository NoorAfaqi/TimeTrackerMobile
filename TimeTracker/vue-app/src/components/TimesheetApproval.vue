<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h2 class="text-2xl font-bold">Timesheet Approvals</h2>
      <p class="text-muted-foreground">
        Review and approve employee time entries and leave requests
      </p>
    </div>

    <!-- Filters -->
    <Card>
      <CardHeader>
        <CardTitle>Filters</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label for="statusFilter">Status</Label>
            <select
              id="statusFilter"
              v-model="filters.status"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div>
            <Label for="typeFilter">Type</Label>
            <select
              id="typeFilter"
              v-model="filters.type"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Types</option>
              <option value="time_justification">Time Justifications</option>
              <option value="leave_request">Leave Requests</option>
            </select>
          </div>
          <div>
            <Label for="employeeFilter">Employee</Label>
            <select
              id="employeeFilter"
              v-model="filters.employeeId"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Employees</option>
              <option v-for="employee in teamMembers" :key="employee.id" :value="employee.id">
                {{ employee.firstName }} {{ employee.lastName }}
              </option>
            </select>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Time Justifications -->
    <Card v-if="filteredTimeJustifications.length > 0">
      <CardHeader>
        <CardTitle>Time Justifications</CardTitle>
        <CardDescription>
          Employee requests to edit or justify their time entries
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="space-y-4">
          <div 
            v-for="justification in filteredTimeJustifications" 
            :key="justification.id"
            class="border rounded-lg p-4"
          >
            <div class="flex justify-between items-start mb-3">
              <div>
                <h4 class="font-medium">{{ justification.employeeName }}</h4>
                <p class="text-sm text-gray-600">{{ formatDate(justification.date) }}</p>
              </div>
              <span 
                :class="[
                  'px-2 py-1 rounded text-xs font-medium',
                  getStatusClass(justification.status)
                ]"
              >
                {{ getStatusText(justification.status) }}
              </span>
            </div>

            <div class="grid grid-cols-2 gap-4 mb-3">
              <div>
                <p class="text-sm font-medium">Original Time</p>
                <p class="text-sm text-gray-600">
                  {{ formatTime(justification.originalClockIn) }} - 
                  {{ formatTime(justification.originalClockOut) }}
                </p>
              </div>
              <div>
                <p class="text-sm font-medium">Requested Time</p>
                <p class="text-sm text-gray-600">
                  {{ formatTime(justification.clockIn) }} - 
                  {{ formatTime(justification.clockOut) }}
                </p>
              </div>
            </div>

            <div v-if="justification.specialCase" class="mb-3">
              <p class="text-sm font-medium">Special Case</p>
              <p class="text-sm text-gray-600">{{ getSpecialCaseText(justification.specialCase) }}</p>
            </div>

            <div class="mb-3">
              <p class="text-sm font-medium">Justification</p>
              <p class="text-sm text-gray-600">{{ justification.justification }}</p>
            </div>

            <div v-if="justification.status === 'pending'" class="flex gap-2">
              <Button 
                size="sm" 
                @click="approveTimeJustification(justification.id)"
                :disabled="isProcessing"
              >
                Approve
              </Button>
              <Button 
                size="sm" 
                variant="destructive" 
                @click="rejectTimeJustification(justification.id)"
                :disabled="isProcessing"
              >
                Reject
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                @click="openReviewModal(justification)"
              >
                Add Note
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Leave Requests -->
    <Card v-if="filteredLeaveRequests.length > 0">
      <CardHeader>
        <CardTitle>Leave Requests</CardTitle>
        <CardDescription>
          Employee requests for time off
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="space-y-4">
          <div 
            v-for="request in filteredLeaveRequests" 
            :key="request.id"
            class="border rounded-lg p-4"
          >
            <div class="flex justify-between items-start mb-3">
              <div>
                <h4 class="font-medium">{{ request.employeeName }}</h4>
                <p class="text-sm text-gray-600">
                  {{ formatDate(request.startDate) }} - {{ formatDate(request.endDate) }}
                </p>
              </div>
              <span 
                :class="[
                  'px-2 py-1 rounded text-xs font-medium',
                  getStatusClass(request.status)
                ]"
              >
                {{ getStatusText(request.status) }}
              </span>
            </div>

            <div class="grid grid-cols-2 gap-4 mb-3">
              <div>
                <p class="text-sm font-medium">Leave Type</p>
                <p class="text-sm text-gray-600">{{ getLeaveTypeText(request.leaveType) }}</p>
              </div>
              <div>
                <p class="text-sm font-medium">Duration</p>
                <p class="text-sm text-gray-600">{{ getDurationText(request.duration) }}</p>
              </div>
            </div>

            <div class="mb-3">
              <p class="text-sm font-medium">Reason</p>
              <p class="text-sm text-gray-600">{{ request.reason }}</p>
            </div>

            <div v-if="request.emergencyContact" class="mb-3">
              <p class="text-sm font-medium">Emergency Contact</p>
              <p class="text-sm text-gray-600">{{ request.emergencyContact }}</p>
            </div>

            <div v-if="request.status === 'pending'" class="flex gap-2">
              <Button 
                size="sm" 
                @click="approveLeaveRequest(request.id)"
                :disabled="isProcessing"
              >
                Approve
              </Button>
              <Button 
                size="sm" 
                variant="destructive" 
                @click="rejectLeaveRequest(request.id)"
                :disabled="isProcessing"
              >
                Reject
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                @click="openReviewModal(request)"
              >
                Add Note
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Empty State -->
    <Card v-if="filteredTimeJustifications.length === 0 && filteredLeaveRequests.length === 0">
      <CardContent class="text-center py-8">
        <Clock class="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p class="text-muted-foreground">No pending approvals found</p>
      </CardContent>
    </Card>

    <!-- Review Modal -->
    <ReviewModal
      :is-open="reviewModal.isOpen"
      :item="reviewModal.item"
      :type="reviewModal.type"
      @close="closeReviewModal"
      @saved="handleReviewSaved"
    />
  </div>
</template>

<script>
import { ref, computed, onMounted, inject } from 'vue'
import Card from './ui/card.vue'
import CardHeader from './ui/card-header.vue'
import CardTitle from './ui/card-title.vue'
import CardDescription from './ui/card-description.vue'
import CardContent from './ui/card-content.vue'
import Button from './ui/button.vue'
import Label from './ui/label.vue'
import { Clock } from 'lucide-vue-next'
import { timeJustificationsApi } from '../api/timeJustifications.js'
import { leaveRequestsApi } from '../api/leaveRequests.js'
import ReviewModal from './ReviewModal.vue'

export default {
  name: 'TimesheetApproval',
  components: {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    Button,
    Label,
    Clock,
    ReviewModal
  },
  setup() {
    const auth = inject('auth')
    const timeJustifications = ref([])
    const leaveRequests = ref([])
    const teamMembers = ref([])
    const isProcessing = ref(false)
    const filters = ref({
      status: '',
      type: '',
      employeeId: ''
    })

    const reviewModal = ref({
      isOpen: false,
      item: null,
      type: ''
    })

    const fetchData = async () => {
      try {
        // Fetch time justifications
        const timeJustificationsResponse = await timeJustificationsApi.getPendingTimeJustifications(auth.user.value.id)
        timeJustifications.value = timeJustificationsResponse.data || []

        // Fetch leave requests
        const leaveRequestsResponse = await leaveRequestsApi.getPendingApprovals(auth.user.value.id)
        leaveRequests.value = leaveRequestsResponse.data || []

        // Fetch team members
        const usersResponse = await auth.fetchUsers()
        teamMembers.value = usersResponse || []
      } catch (error) {
        console.error('Error fetching approval data:', error)
      }
    }

    const filteredTimeJustifications = computed(() => {
      let filtered = timeJustifications.value

      if (filters.value.status) {
        filtered = filtered.filter(item => item.status === filters.value.status)
      }
      if (filters.value.employeeId) {
        filtered = filtered.filter(item => item.employeeId === filters.value.employeeId)
      }

      return filtered
    })

    const filteredLeaveRequests = computed(() => {
      let filtered = leaveRequests.value

      if (filters.value.status) {
        filtered = filtered.filter(item => item.status === filters.value.status)
      }
      if (filters.value.employeeId) {
        filtered = filtered.filter(item => item.employeeId === filters.value.employeeId)
      }

      return filtered
    })

    const approveTimeJustification = async (id) => {
      isProcessing.value = true
      try {
        await timeJustificationsApi.approveTimeJustification(id, {})
        await fetchData()
      } catch (error) {
        console.error('Error approving time justification:', error)
        alert('Failed to approve time justification')
      } finally {
        isProcessing.value = false
      }
    }

    const rejectTimeJustification = async (id) => {
      isProcessing.value = true
      try {
        await timeJustificationsApi.rejectTimeJustification(id, {})
        await fetchData()
      } catch (error) {
        console.error('Error rejecting time justification:', error)
        alert('Failed to reject time justification')
      } finally {
        isProcessing.value = false
      }
    }

    const approveLeaveRequest = async (id) => {
      isProcessing.value = true
      try {
        await leaveRequestsApi.approveLeaveRequest(id, {})
        await fetchData()
      } catch (error) {
        console.error('Error approving leave request:', error)
        alert('Failed to approve leave request')
      } finally {
        isProcessing.value = false
      }
    }

    const rejectLeaveRequest = async (id) => {
      isProcessing.value = true
      try {
        await leaveRequestsApi.rejectLeaveRequest(id, {})
        await fetchData()
      } catch (error) {
        console.error('Error rejecting leave request:', error)
        alert('Failed to reject leave request')
      } finally {
        isProcessing.value = false
      }
    }

    const openReviewModal = (item) => {
      reviewModal.value = {
        isOpen: true,
        item,
        type: item.justification ? 'time_justification' : 'leave_request'
      }
    }

    const closeReviewModal = () => {
      reviewModal.value = {
        isOpen: false,
        item: null,
        type: ''
      }
    }

    const handleReviewSaved = () => {
      fetchData()
      closeReviewModal()
    }

    const getStatusText = (status) => {
      switch (status) {
        case 'pending': return 'Pending'
        case 'approved': return 'Approved'
        case 'rejected': return 'Rejected'
        default: return 'Unknown'
      }
    }

    const getStatusClass = (status) => {
      switch (status) {
        case 'pending': return 'bg-yellow-100 text-yellow-800'
        case 'approved': return 'bg-green-100 text-green-800'
        case 'rejected': return 'bg-red-100 text-red-800'
        default: return 'bg-gray-100 text-gray-800'
      }
    }

    const getSpecialCaseText = (specialCase) => {
      switch (specialCase) {
        case 'night_shift': return 'Night Shift'
        case 'overtime': return 'Overtime'
        case 'break': return 'Break Time'
        case 'off_site': return 'Off-Site Work'
        case 'travel': return 'Travel Time'
        default: return specialCase
      }
    }

    const getLeaveTypeText = (leaveType) => {
      switch (leaveType) {
        case 'vacation': return 'Vacation'
        case 'sick_leave': return 'Sick Leave'
        case 'personal_day': return 'Personal Day'
        case 'emergency': return 'Emergency'
        case 'other': return 'Other'
        default: return leaveType
      }
    }

    const getDurationText = (duration) => {
      switch (duration) {
        case 'full_day': return 'Full Day'
        case 'half_day_morning': return 'Half Day (Morning)'
        case 'half_day_afternoon': return 'Half Day (Afternoon)'
        default: return duration
      }
    }

    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    }

    const formatTime = (timeString) => {
      if (!timeString) return 'N/A'
      return new Date(timeString).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    onMounted(() => {
      fetchData()
    })

    return {
      timeJustifications,
      leaveRequests,
      teamMembers,
      isProcessing,
      filters,
      reviewModal,
      filteredTimeJustifications,
      filteredLeaveRequests,
      approveTimeJustification,
      rejectTimeJustification,
      approveLeaveRequest,
      rejectLeaveRequest,
      openReviewModal,
      closeReviewModal,
      handleReviewSaved,
      getStatusText,
      getStatusClass,
      getSpecialCaseText,
      getLeaveTypeText,
      getDurationText,
      formatDate,
      formatTime
    }
  }
}
</script>
