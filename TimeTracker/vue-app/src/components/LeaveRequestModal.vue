<template>
  <div v-if="isOpen" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="bg-white rounded-lg p-6 w-full max-w-md mx-4">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold">Submit Leave Request</h3>
        <button @click="closeModal" class="text-gray-400 hover:text-gray-600">
          <X class="h-5 w-5" />
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <!-- Leave Type -->
        <div>
          <Label for="leaveType">Leave Type</Label>
          <select
            id="leaveType"
            v-model="formData.leaveType"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select leave type</option>
            <option value="vacation">Vacation</option>
            <option value="sick_leave">Sick Leave</option>
            <option value="personal_day">Personal Day</option>
            <option value="emergency">Emergency</option>
            <option value="other">Other</option>
          </select>
        </div>

        <!-- Start Date -->
        <div>
          <Label for="startDate">Start Date</Label>
          <Input
            id="startDate"
            type="date"
            v-model="formData.startDate"
            required
            :min="minDate"
          />
        </div>

        <!-- End Date -->
        <div>
          <Label for="endDate">End Date</Label>
          <Input
            id="endDate"
            type="date"
            v-model="formData.endDate"
            required
            :min="formData.startDate || minDate"
          />
        </div>

        <!-- Half Day Options -->
        <div v-if="formData.leaveType" class="space-y-2">
          <Label>Duration</Label>
          <div class="flex gap-4">
            <label class="flex items-center">
              <input
                type="radio"
                v-model="formData.duration"
                value="full_day"
                class="mr-2"
              />
              Full Day
            </label>
            <label class="flex items-center">
              <input
                type="radio"
                v-model="formData.duration"
                value="half_day_morning"
                class="mr-2"
              />
              Half Day (Morning)
            </label>
            <label class="flex items-center">
              <input
                type="radio"
                v-model="formData.duration"
                value="half_day_afternoon"
                class="mr-2"
              />
              Half Day (Afternoon)
            </label>
          </div>
        </div>

        <!-- Reason -->
        <div>
          <Label for="reason">Reason</Label>
          <textarea
            id="reason"
            v-model="formData.reason"
            rows="3"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Please provide a reason for your leave request..."
            required
          ></textarea>
        </div>

        <!-- Emergency Contact -->
        <div v-if="formData.leaveType === 'sick_leave' || formData.leaveType === 'emergency'">
          <Label for="emergencyContact">Emergency Contact</Label>
          <Input
            id="emergencyContact"
            v-model="formData.emergencyContact"
            placeholder="Emergency contact information"
          />
        </div>

        <!-- Attachments -->
        <div>
          <Label for="attachments">Attachments (Optional)</Label>
          <Input
            id="attachments"
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.jpg,.png"
            @change="handleFileUpload"
            class="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          <p class="text-xs text-gray-500 mt-1">
            Supported formats: PDF, DOC, DOCX, JPG, PNG (Max 5MB each)
          </p>
        </div>

        <!-- Status Display for existing requests -->
        <div v-if="!isNewRequest && formData.status" class="p-3 bg-gray-100 rounded-md">
          <div class="flex items-center gap-2">
            <Clock class="h-4 w-4" />
            <span class="text-sm font-medium">Status: {{ getStatusText(formData.status) }}</span>
          </div>
          <p v-if="formData.reviewerNote" class="text-sm text-gray-600 mt-1">
            Reviewer Note: {{ formData.reviewerNote }}
          </p>
        </div>

        <!-- Action Buttons -->
        <div class="flex gap-2 pt-4">
          <Button type="button" variant="outline" @click="closeModal" class="flex-1">
            Cancel
          </Button>
          <Button 
            type="submit" 
            :disabled="isSubmitting || !isFormValid"
            class="flex-1"
          >
            {{ isSubmitting ? 'Submitting...' : (isNewRequest ? 'Submit Request' : 'Update Request') }}
          </Button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch } from 'vue'
import Button from './ui/button.vue'
import Input from './ui/input.vue'
import Label from './ui/label.vue'
import { X, Clock } from 'lucide-vue-next'
import { leaveRequestsApi } from '../api/leaveRequests.js'

export default {
  name: 'LeaveRequestModal',
  components: {
    Button,
    Input,
    Label,
    X,
    Clock
  },
  props: {
    isOpen: {
      type: Boolean,
      default: false
    },
    leaveRequest: {
      type: Object,
      default: null
    },
    userId: {
      type: String,
      required: true
    }
  },
  emits: ['close', 'saved'],
  setup(props, { emit }) {
    const isSubmitting = ref(false)
    const formData = ref({
      leaveType: '',
      startDate: '',
      endDate: '',
      duration: 'full_day',
      reason: '',
      emergencyContact: '',
      attachments: [],
      status: 'pending',
      reviewerNote: ''
    })

    const isNewRequest = computed(() => !props.leaveRequest?.id)
    const minDate = computed(() => new Date().toISOString().split('T')[0])

    const isFormValid = computed(() => {
      return formData.value.leaveType && 
             formData.value.startDate && 
             formData.value.endDate && 
             formData.value.reason
    })

    const closeModal = () => {
      emit('close')
    }

    const handleFileUpload = (event) => {
      const files = Array.from(event.target.files)
      formData.value.attachments = files
    }

    const handleSubmit = async () => {
      isSubmitting.value = true
      try {
        const data = {
          ...formData.value,
          userId: props.userId
        }

        if (isNewRequest.value) {
          await leaveRequestsApi.createLeaveRequest(props.userId, data)
        } else {
          await leaveRequestsApi.updateLeaveRequest(props.leaveRequest.id, data)
        }

        emit('saved')
        closeModal()
      } catch (error) {
        console.error('Error saving leave request:', error)
        alert('Failed to save leave request. Please try again.')
      } finally {
        isSubmitting.value = false
      }
    }

    const getStatusText = (status) => {
      switch (status) {
        case 'pending': return 'Pending Approval'
        case 'approved': return 'Approved'
        case 'rejected': return 'Rejected'
        case 'cancelled': return 'Cancelled'
        default: return 'Unknown'
      }
    }

    // Watch for leaveRequest changes to populate form
    watch(() => props.leaveRequest, (newRequest) => {
      if (newRequest) {
        formData.value = {
          leaveType: newRequest.leaveType || '',
          startDate: newRequest.startDate || '',
          endDate: newRequest.endDate || '',
          duration: newRequest.duration || 'full_day',
          reason: newRequest.reason || '',
          emergencyContact: newRequest.emergencyContact || '',
          attachments: newRequest.attachments || [],
          status: newRequest.status || 'pending',
          reviewerNote: newRequest.reviewerNote || ''
        }
      } else {
        // Reset form for new request
        formData.value = {
          leaveType: '',
          startDate: '',
          endDate: '',
          duration: 'full_day',
          reason: '',
          emergencyContact: '',
          attachments: [],
          status: 'pending',
          reviewerNote: ''
        }
      }
    }, { immediate: true })

    return {
      formData,
      isSubmitting,
      isNewRequest,
      isFormValid,
      minDate,
      closeModal,
      handleFileUpload,
      handleSubmit,
      getStatusText
    }
  }
}
</script>
