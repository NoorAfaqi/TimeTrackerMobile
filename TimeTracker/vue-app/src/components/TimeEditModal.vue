<template>
  <div v-if="isOpen" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="bg-white rounded-lg p-6 w-full max-w-md mx-4">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold">Edit Time Entry</h3>
        <button @click="closeModal" class="text-gray-400 hover:text-gray-600">
          <X class="h-5 w-5" />
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <!-- Date -->
        <div>
          <Label for="date">Date</Label>
          <Input
            id="date"
            type="date"
            v-model="formData.date"
            required
            :disabled="!isEditable"
          />
        </div>

        <!-- Clock In Time -->
        <div>
          <Label for="clockIn">Clock In Time</Label>
          <Input
            id="clockIn"
            type="time"
            v-model="formData.clockIn"
            required
            :disabled="!isEditable"
          />
        </div>

        <!-- Clock Out Time -->
        <div>
          <Label for="clockOut">Clock Out Time</Label>
          <Input
            id="clockOut"
            type="time"
            v-model="formData.clockOut"
            :disabled="!isEditable"
          />
        </div>

        <!-- Special Case Type -->
        <div>
          <Label for="specialCase">Special Case</Label>
          <select
            id="specialCase"
            v-model="formData.specialCase"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            :disabled="!isEditable"
          >
            <option value="">Regular Work</option>
            <option value="night_shift">Night Shift</option>
            <option value="overtime">Overtime</option>
            <option value="break">Break Time</option>
            <option value="off_site">Off-Site Work</option>
            <option value="travel">Travel Time</option>
          </select>
        </div>

        <!-- Justification -->
        <div>
          <Label for="justification">Justification/Notes</Label>
          <textarea
            id="justification"
            v-model="formData.justification"
            rows="3"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Explain any adjustments or special circumstances..."
            :disabled="!isEditable"
          ></textarea>
        </div>

        <!-- Status Display -->
        <div v-if="!isEditable" class="p-3 bg-gray-100 rounded-md">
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
            v-if="isEditable" 
            type="submit" 
            :disabled="isSubmitting"
            class="flex-1"
          >
            {{ isSubmitting ? 'Saving...' : 'Save Changes' }}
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
import { timeJustificationsApi } from '../api/timeJustifications.js'

export default {
  name: 'TimeEditModal',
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
    timeEntry: {
      type: Object,
      default: null
    },
    isEditable: {
      type: Boolean,
      default: true
    }
  },
  emits: ['close', 'saved'],
  setup(props, { emit }) {
    const isSubmitting = ref(false)
    const formData = ref({
      date: '',
      clockIn: '',
      clockOut: '',
      specialCase: '',
      justification: '',
      status: 'pending',
      reviewerNote: ''
    })

    const closeModal = () => {
      emit('close')
    }

    const handleSubmit = async () => {
      if (!props.isEditable) return
      
      isSubmitting.value = true
      try {
        const data = {
          ...formData.value,
          originalClockIn: props.timeEntry?.clockIn,
          originalClockOut: props.timeEntry?.clockOut,
          workingTimeId: props.timeEntry?.id
        }

        if (props.timeEntry?.justificationId) {
          await timeJustificationsApi.updateTimeJustification(props.timeEntry.justificationId, data)
        } else {
          await timeJustificationsApi.createTimeJustification(props.timeEntry?.userId, data)
        }

        emit('saved')
        closeModal()
      } catch (error) {
        console.error('Error saving time justification:', error)
        alert('Failed to save time justification. Please try again.')
      } finally {
        isSubmitting.value = false
      }
    }

    const getStatusText = (status) => {
      switch (status) {
        case 'pending': return 'Pending Approval'
        case 'approved': return 'Approved'
        case 'rejected': return 'Rejected'
        default: return 'Unknown'
      }
    }

    // Watch for timeEntry changes to populate form
    watch(() => props.timeEntry, (newEntry) => {
      if (newEntry) {
        formData.value = {
          date: newEntry.date || '',
          clockIn: newEntry.clockIn ? newEntry.clockIn.split('T')[1].substring(0, 5) : '',
          clockOut: newEntry.clockOut ? newEntry.clockOut.split('T')[1].substring(0, 5) : '',
          specialCase: newEntry.specialCase || '',
          justification: newEntry.justification || '',
          status: newEntry.status || 'pending',
          reviewerNote: newEntry.reviewerNote || ''
        }
      }
    }, { immediate: true })

    return {
      formData,
      isSubmitting,
      closeModal,
      handleSubmit,
      getStatusText
    }
  }
}
</script>
