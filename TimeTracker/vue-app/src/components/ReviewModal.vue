<template>
  <div v-if="isOpen" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="bg-white rounded-lg p-6 w-full max-w-md mx-4">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold">Add Review Note</h3>
        <button @click="closeModal" class="text-gray-400 hover:text-gray-600">
          <X class="h-5 w-5" />
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <!-- Action Selection -->
        <div>
          <Label for="action">Action</Label>
          <select
            id="action"
            v-model="formData.action"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select action</option>
            <option value="approve">Approve</option>
            <option value="reject">Reject</option>
            <option value="request_info">Request More Information</option>
          </select>
        </div>

        <!-- Review Note -->
        <div>
          <Label for="reviewNote">Review Note</Label>
          <textarea
            id="reviewNote"
            v-model="formData.reviewNote"
            rows="4"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Add your review comments..."
            required
          ></textarea>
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
            {{ isSubmitting ? 'Processing...' : 'Submit Review' }}
          </Button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch } from 'vue'
import Button from './ui/button.vue'
import Label from './ui/label.vue'
import { X } from 'lucide-vue-next'
import { timeJustificationsApi } from '../api/timeJustifications.js'
import { leaveRequestsApi } from '../api/leaveRequests.js'

export default {
  name: 'ReviewModal',
  components: {
    Button,
    Label,
    X
  },
  props: {
    isOpen: {
      type: Boolean,
      default: false
    },
    item: {
      type: Object,
      default: null
    },
    type: {
      type: String,
      default: ''
    }
  },
  emits: ['close', 'saved'],
  setup(props, { emit }) {
    const isSubmitting = ref(false)
    const formData = ref({
      action: '',
      reviewNote: ''
    })

    const isFormValid = computed(() => {
      return formData.value.action && formData.value.reviewNote
    })

    const closeModal = () => {
      emit('close')
    }

    const handleSubmit = async () => {
      isSubmitting.value = true
      try {
        const data = {
          reviewerNote: formData.value.reviewNote
        }

        if (props.type === 'time_justification') {
          if (formData.value.action === 'approve') {
            await timeJustificationsApi.approveTimeJustification(props.item.id, data)
          } else if (formData.value.action === 'reject') {
            await timeJustificationsApi.rejectTimeJustification(props.item.id, data)
          }
        } else if (props.type === 'leave_request') {
          if (formData.value.action === 'approve') {
            await leaveRequestsApi.approveLeaveRequest(props.item.id, data)
          } else if (formData.value.action === 'reject') {
            await leaveRequestsApi.rejectLeaveRequest(props.item.id, data)
          }
        }

        emit('saved')
        closeModal()
      } catch (error) {
        console.error('Error submitting review:', error)
        alert('Failed to submit review. Please try again.')
      } finally {
        isSubmitting.value = false
      }
    }

    // Reset form when modal opens
    watch(() => props.isOpen, (isOpen) => {
      if (isOpen) {
        formData.value = {
          action: '',
          reviewNote: ''
        }
      }
    })

    return {
      formData,
      isSubmitting,
      isFormValid,
      closeModal,
      handleSubmit
    }
  }
}
</script>
