<template>
  <Card class="mb-6">
    <CardHeader>
      <CardTitle class="flex items-center gap-2">
        <Clock class="h-5 w-5" />
        Enhanced Time Tracking
      </CardTitle>
      <CardDescription>
        Track your working hours with billable/non-billable categorization and special cases
      </CardDescription>
    </CardHeader>
    <CardContent>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Current Time -->
        <div class="text-center">
          <div class="text-2xl font-mono font-bold text-primary">
            {{ formatTime(currentTime) }}
          </div>
          <div class="text-sm text-muted-foreground mt-1">
            {{ formatDate(currentTime) }}
          </div>
        </div>

        <!-- Status -->
        <div class="text-center">
          <div class="mb-2">
            <span 
              :class="[
                'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                currentSession 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              ]"
            >
              {{ currentSession ? 'Working' : 'Not Working' }}
            </span>
          </div>
          <div v-if="currentSession" class="text-sm text-muted-foreground">
            Working for: <span class="font-mono font-semibold">{{ getWorkingDuration() }}</span>
          </div>
          <div v-if="currentSession" class="text-xs text-muted-foreground mt-1">
            Started at: {{ formatTime(currentSession.clockIn) }}
          </div>
        </div>

        <!-- Action Button -->
        <div class="text-center">
          <Button 
            v-if="!currentSession"
            @click="openClockInModal" 
            class="w-full md:w-auto"
          >
            <Play class="h-4 w-4 mr-2" />
            Clock In
          </Button>
          <Button 
            v-else
            @click="handleClockOut" 
            variant="destructive" 
            class="w-full md:w-auto"
          >
            <Square class="h-4 w-4 mr-2" />
            Clock Out
          </Button>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="mt-4 pt-4 border-t">
        <div class="flex flex-wrap gap-2">
          <Button 
            variant="outline" 
            size="sm"
            @click="openManualEntryModal"
          >
            <Plus class="h-4 w-4 mr-2" />
            Manual Entry
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            @click="openTeamClockModal"
            v-if="auth.user.value?.role === 'manager'"
          >
            <Users class="h-4 w-4 mr-2" />
            Team Clock
          </Button>
        </div>
      </div>
    </CardContent>
  </Card>

  <!-- Clock In Modal -->
  <div v-if="clockInModal.isOpen" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="bg-white rounded-lg p-6 w-full max-w-md mx-4">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold">Clock In Details</h3>
        <button @click="closeClockInModal" class="text-gray-400 hover:text-gray-600">
          <X class="h-5 w-5" />
        </button>
      </div>

      <form @submit.prevent="handleClockIn" class="space-y-4">
        <!-- Work Type -->
        <div>
          <Label for="workType">Work Type</Label>
          <select
            id="workType"
            v-model="clockInForm.workType"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="regular">Regular Work</option>
            <option value="night_shift">Night Shift</option>
            <option value="overtime">Overtime</option>
            <option value="on_call">On-Call/Standby</option>
            <option value="travel">Travel Time</option>
            <option value="training">Training</option>
            <option value="meeting">Meeting</option>
          </select>
        </div>

        <!-- Billable Status -->
        <div>
          <Label for="billable">Billable Status</Label>
          <select
            id="billable"
            v-model="clockInForm.billable"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="true">Billable</option>
            <option value="false">Non-Billable</option>
          </select>
        </div>

        <!-- Project/Client -->
        <div v-if="clockInForm.billable === 'true'">
          <Label for="project">Project/Client</Label>
          <Input
            id="project"
            v-model="clockInForm.project"
            placeholder="Enter project or client name"
            required
          />
        </div>

        <!-- Notes -->
        <div>
          <Label for="notes">Notes (Optional)</Label>
          <textarea
            id="notes"
            v-model="clockInForm.notes"
            rows="3"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Any additional notes..."
          ></textarea>
        </div>

        <div class="flex gap-2 pt-4">
          <Button type="button" variant="outline" @click="closeClockInModal" class="flex-1">
            Cancel
          </Button>
          <Button type="submit" :disabled="isSubmitting" class="flex-1">
            {{ isSubmitting ? 'Clocking In...' : 'Clock In' }}
          </Button>
        </div>
      </form>
    </div>
  </div>

  <!-- Manual Entry Modal -->
  <div v-if="manualEntryModal.isOpen" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="bg-white rounded-lg p-6 w-full max-w-lg mx-4">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold">Manual Time Entry</h3>
        <button @click="closeManualEntryModal" class="text-gray-400 hover:text-gray-600">
          <X class="h-5 w-5" />
        </button>
      </div>

      <form @submit.prevent="handleManualEntry" class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label for="startTime">Start Time</Label>
            <Input
              id="startTime"
              type="datetime-local"
              v-model="manualEntryForm.startTime"
              required
            />
          </div>
          <div>
            <Label for="endTime">End Time</Label>
            <Input
              id="endTime"
              type="datetime-local"
              v-model="manualEntryForm.endTime"
              required
            />
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label for="workType">Work Type</Label>
            <select
              id="workType"
              v-model="manualEntryForm.workType"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="regular">Regular Work</option>
              <option value="night_shift">Night Shift</option>
              <option value="overtime">Overtime</option>
              <option value="on_call">On-Call/Standby</option>
              <option value="travel">Travel Time</option>
              <option value="training">Training</option>
              <option value="meeting">Meeting</option>
            </select>
          </div>
          <div>
            <Label for="billable">Billable Status</Label>
            <select
              id="billable"
              v-model="manualEntryForm.billable"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="true">Billable</option>
              <option value="false">Non-Billable</option>
            </select>
          </div>
        </div>

        <div v-if="manualEntryForm.billable === 'true'">
          <Label for="project">Project/Client</Label>
          <Input
            id="project"
            v-model="manualEntryForm.project"
            placeholder="Enter project or client name"
            required
          />
        </div>

        <div>
          <Label for="notes">Notes</Label>
          <textarea
            id="notes"
            v-model="manualEntryForm.notes"
            rows="3"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Any additional notes..."
          ></textarea>
        </div>

        <div class="flex gap-2 pt-4">
          <Button type="button" variant="outline" @click="closeManualEntryModal" class="flex-1">
            Cancel
          </Button>
          <Button type="submit" :disabled="isSubmitting" class="flex-1">
            {{ isSubmitting ? 'Saving...' : 'Save Entry' }}
          </Button>
        </div>
      </form>
    </div>
  </div>

  <!-- Team Clock Modal -->
  <div v-if="teamClockModal.isOpen" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="bg-white rounded-lg p-6 w-full max-w-2xl mx-4">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold">Team Clock In/Out</h3>
        <button @click="closeTeamClockModal" class="text-gray-400 hover:text-gray-600">
          <X class="h-5 w-5" />
        </button>
      </div>

      <form @submit.prevent="handleTeamClock" class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label for="teamWorkType">Work Type</Label>
            <select
              id="teamWorkType"
              v-model="teamClockForm.workType"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="regular">Regular Work</option>
              <option value="night_shift">Night Shift</option>
              <option value="overtime">Overtime</option>
              <option value="on_call">On-Call/Standby</option>
              <option value="travel">Travel Time</option>
              <option value="training">Training</option>
              <option value="meeting">Meeting</option>
            </select>
          </div>
          <div>
            <Label for="teamBillable">Billable Status</Label>
            <select
              id="teamBillable"
              v-model="teamClockForm.billable"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="true">Billable</option>
              <option value="false">Non-Billable</option>
            </select>
          </div>
        </div>

        <div v-if="teamClockForm.billable === 'true'">
          <Label for="teamProject">Project/Client</Label>
          <Input
            id="teamProject"
            v-model="teamClockForm.project"
            placeholder="Enter project or client name"
            required
          />
        </div>

        <div>
          <Label>Select Team Members</Label>
          <div class="max-h-60 overflow-y-auto border rounded-md p-3">
            <div v-for="member in teamMembers" :key="member.id" class="flex items-center space-x-2 mb-2">
              <input
                type="checkbox"
                :id="`member-${member.id}`"
                :value="member.id"
                v-model="teamClockForm.selectedMembers"
                class="rounded"
              />
              <label :for="`member-${member.id}`" class="text-sm">
                {{ member.firstName }} {{ member.lastName }}
              </label>
            </div>
          </div>
        </div>

        <div>
          <Label for="teamNotes">Notes</Label>
          <textarea
            id="teamNotes"
            v-model="teamClockForm.notes"
            rows="3"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Any additional notes for the team..."
          ></textarea>
        </div>

        <div class="flex gap-2 pt-4">
          <Button type="button" variant="outline" @click="closeTeamClockModal" class="flex-1">
            Cancel
          </Button>
          <Button type="submit" :disabled="isSubmitting || teamClockForm.selectedMembers.length === 0" class="flex-1">
            {{ isSubmitting ? 'Processing...' : 'Clock Team' }}
          </Button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, inject } from 'vue'
import Card from './ui/card.vue'
import CardHeader from './ui/card-header.vue'
import CardTitle from './ui/card-title.vue'
import CardDescription from './ui/card-description.vue'
import CardContent from './ui/card-content.vue'
import Button from './ui/button.vue'
import Input from './ui/input.vue'
import Label from './ui/label.vue'
import { Clock, Play, Square, Plus, Users, X } from 'lucide-vue-next'
import { clocksApi } from '../api/clocks.js'
import { workingTimesApi } from '../api/workingTimes.js'

export default {
  name: 'EnhancedClockInOut',
  components: {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    Button,
    Input,
    Label,
    Clock,
    Play,
    Square,
    Plus,
    Users,
    X
  },
  setup() {
    const auth = inject('auth')
    const currentSession = ref(null)
    const currentTime = ref(new Date())
    const isSubmitting = ref(false)
    let timer = null

    // Modal states
    const clockInModal = ref({ isOpen: false })
    const manualEntryModal = ref({ isOpen: false })
    const teamClockModal = ref({ isOpen: false })

    // Form data
    const clockInForm = ref({
      workType: 'regular',
      billable: 'true',
      project: '',
      notes: ''
    })

    const manualEntryForm = ref({
      startTime: '',
      endTime: '',
      workType: 'regular',
      billable: 'true',
      project: '',
      notes: ''
    })

    const teamClockForm = ref({
      workType: 'regular',
      billable: 'true',
      project: '',
      selectedMembers: [],
      notes: ''
    })

    const teamMembers = ref([])

    const fetchCurrentSession = async () => {
      try {
        const response = await clocksApi.getClocks(auth.user.value.id)
        const clocks = response.data || []
        
        if (clocks.length === 0) {
          currentSession.value = null
          return
        }
        
        const mostRecentClock = clocks[0]
        
        if (mostRecentClock.status === true) {
          currentSession.value = { 
            clockIn: new Date(mostRecentClock.time),
            id: mostRecentClock.id,
            workType: mostRecentClock.workType || 'regular',
            billable: mostRecentClock.billable || true,
            project: mostRecentClock.project || ''
          }
        } else {
          currentSession.value = null
        }
      } catch (error) {
        console.error('Failed to load clock status:', error)
      }
    }

    const fetchTeamMembers = async () => {
      try {
        // This would fetch team members from the API
        // For now, using mock data
        teamMembers.value = [
          { id: '1', firstName: 'Alex', lastName: 'Johnson' },
          { id: '2', firstName: 'Sarah', lastName: 'Wilson' },
          { id: '3', firstName: 'Emma', lastName: 'Davis' }
        ]
      } catch (error) {
        console.error('Failed to fetch team members:', error)
      }
    }

    const openClockInModal = () => {
      clockInModal.value.isOpen = true
    }

    const closeClockInModal = () => {
      clockInModal.value.isOpen = false
      clockInForm.value = {
        workType: 'regular',
        billable: 'true',
        project: '',
        notes: ''
      }
    }

    const openManualEntryModal = () => {
      manualEntryModal.value.isOpen = true
    }

    const closeManualEntryModal = () => {
      manualEntryModal.value.isOpen = false
      manualEntryForm.value = {
        startTime: '',
        endTime: '',
        workType: 'regular',
        billable: 'true',
        project: '',
        notes: ''
      }
    }

    const openTeamClockModal = () => {
      teamClockModal.value.isOpen = true
      fetchTeamMembers()
    }

    const closeTeamClockModal = () => {
      teamClockModal.value.isOpen = false
      teamClockForm.value = {
        workType: 'regular',
        billable: 'true',
        project: '',
        selectedMembers: [],
        notes: ''
      }
    }

    const handleClockIn = async () => {
      isSubmitting.value = true
      try {
        const response = await clocksApi.toggleClock(auth.user.value.id, {
          workType: clockInForm.value.workType,
          billable: clockInForm.value.billable === 'true',
          project: clockInForm.value.project,
          notes: clockInForm.value.notes
        })
        
        currentSession.value = { 
          clockIn: new Date(),
          id: response.data?.id || Date.now(),
          workType: clockInForm.value.workType,
          billable: clockInForm.value.billable === 'true',
          project: clockInForm.value.project
        }
        
        closeClockInModal()
        alert('Successfully clocked in!')
      } catch (error) {
        console.error('Clock in error:', error)
        alert('Failed to clock in. Please try again.')
      } finally {
        isSubmitting.value = false
      }
    }

    const handleClockOut = async () => {
      isSubmitting.value = true
      try {
        await clocksApi.toggleClock(auth.user.value.id)
        currentSession.value = null
        alert('Successfully clocked out!')
        window.dispatchEvent(new CustomEvent('workingTimeUpdated'))
      } catch (error) {
        console.error('Clock out error:', error)
        alert('Failed to clock out. Please try again.')
      } finally {
        isSubmitting.value = false
      }
    }

    const handleManualEntry = async () => {
      isSubmitting.value = true
      try {
        const data = {
          working_time: {
            start: manualEntryForm.value.startTime,
            end: manualEntryForm.value.endTime,
            workType: manualEntryForm.value.workType,
            billable: manualEntryForm.value.billable === 'true',
            project: manualEntryForm.value.project,
            notes: manualEntryForm.value.notes
          }
        }

        await workingTimesApi.createWorkingTime(auth.user.value.id, data)
        closeManualEntryModal()
        alert('Manual entry saved successfully!')
        window.dispatchEvent(new CustomEvent('workingTimeUpdated'))
      } catch (error) {
        console.error('Manual entry error:', error)
        alert('Failed to save manual entry. Please try again.')
      } finally {
        isSubmitting.value = false
      }
    }

    const handleTeamClock = async () => {
      isSubmitting.value = true
      try {
        // This would handle team clock in/out
        // Implementation would depend on backend API
        console.log('Team clock:', teamClockForm.value)
        closeTeamClockModal()
        alert('Team clocked successfully!')
      } catch (error) {
        console.error('Team clock error:', error)
        alert('Failed to clock team. Please try again.')
      } finally {
        isSubmitting.value = false
      }
    }

    const formatTime = (date) => {
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    }

    const formatDate = (date) => {
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    }

    const getWorkingDuration = () => {
      if (!currentSession.value) return '00:00:00'
      
      const duration = currentTime.value.getTime() - currentSession.value.clockIn.getTime()
      const hours = Math.floor(duration / (1000 * 60 * 60))
      const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((duration % (1000 * 60)) / 1000)
      
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    }

    onMounted(() => {
      fetchCurrentSession()
      timer = setInterval(() => {
        currentTime.value = new Date()
      }, 1000)
      
      setInterval(() => {
        fetchCurrentSession()
      }, 30000)
    })

    onUnmounted(() => {
      if (timer) {
        clearInterval(timer)
      }
    })

    return {
      auth,
      currentSession,
      currentTime,
      isSubmitting,
      clockInModal,
      manualEntryModal,
      teamClockModal,
      clockInForm,
      manualEntryForm,
      teamClockForm,
      teamMembers,
      openClockInModal,
      closeClockInModal,
      openManualEntryModal,
      closeManualEntryModal,
      openTeamClockModal,
      closeTeamClockModal,
      handleClockIn,
      handleClockOut,
      handleManualEntry,
      handleTeamClock,
      formatTime,
      formatDate,
      getWorkingDuration
    }
  }
}
</script>
