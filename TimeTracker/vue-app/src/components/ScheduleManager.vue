<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <div>
        <h2 class="text-2xl font-bold">Schedule Management</h2>
        <p class="text-muted-foreground">
          Create and manage work schedules with shift constraints and fairness rules
        </p>
      </div>
      <Button @click="openCreateScheduleModal">
        <Plus class="h-4 w-4 mr-2" />
        Create Schedule
      </Button>
    </div>

    <!-- Schedule Filters -->
    <Card>
      <CardHeader>
        <CardTitle>Schedule Filters</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Label for="teamFilter">Team</Label>
            <select
              id="teamFilter"
              v-model="filters.teamId"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Teams</option>
              <option v-for="team in teams" :key="team.id" :value="team.id">
                {{ team.name }}
              </option>
            </select>
          </div>
          <div>
            <Label for="dateFilter">Date Range</Label>
            <Input
              id="dateFilter"
              type="date"
              v-model="filters.startDate"
            />
          </div>
          <div>
            <Label for="endDateFilter">End Date</Label>
            <Input
              id="endDateFilter"
              type="date"
              v-model="filters.endDate"
            />
          </div>
          <div class="flex items-end">
            <Button @click="applyFilters" class="w-full">
              Apply Filters
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Schedules List -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card v-for="schedule in filteredSchedules" :key="schedule.id">
        <CardHeader>
          <div class="flex justify-between items-start">
            <div>
              <CardTitle>{{ schedule.name }}</CardTitle>
              <CardDescription>
                {{ formatDateRange(schedule.startDate, schedule.endDate) }}
              </CardDescription>
            </div>
            <div class="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                @click="editSchedule(schedule)"
              >
                <Edit class="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                @click="deleteSchedule(schedule.id)"
                class="text-red-600"
              >
                <Trash2 class="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div class="space-y-3">
            <div class="flex justify-between text-sm">
              <span>Team:</span>
              <span>{{ getTeamName(schedule.teamId) }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span>Total Shifts:</span>
              <span>{{ schedule.shifts.length }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span>Status:</span>
              <span :class="getStatusClass(schedule.status)">
                {{ schedule.status }}
              </span>
            </div>
            
            <!-- Shift Conflicts Alert -->
            <div v-if="schedule.conflicts.length > 0" class="p-2 bg-yellow-50 border border-yellow-200 rounded">
              <div class="flex items-center gap-2 text-yellow-800">
                <AlertTriangle class="h-4 w-4" />
                <span class="text-sm font-medium">{{ schedule.conflicts.length }} conflicts detected</span>
              </div>
            </div>

            <!-- Night Shift Alerts -->
            <div v-if="hasNightShiftViolations(schedule)" class="p-2 bg-red-50 border border-red-200 rounded">
              <div class="flex items-center gap-2 text-red-800">
                <AlertTriangle class="h-4 w-4" />
                <span class="text-sm font-medium">Night shift violations detected</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Create/Edit Schedule Modal -->
    <div v-if="scheduleModal.isOpen" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold">
            {{ scheduleModal.isEdit ? 'Edit Schedule' : 'Create Schedule' }}
          </h3>
          <button @click="closeScheduleModal" class="text-gray-400 hover:text-gray-600">
            <X class="h-5 w-5" />
          </button>
        </div>

        <form @submit.prevent="saveSchedule" class="space-y-6">
          <!-- Basic Information -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label for="scheduleName">Schedule Name</Label>
              <Input
                id="scheduleName"
                v-model="scheduleForm.name"
                placeholder="Enter schedule name"
                required
              />
            </div>
            <div>
              <Label for="scheduleTeam">Team</Label>
              <select
                id="scheduleTeam"
                v-model="scheduleForm.teamId"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select Team</option>
                <option v-for="team in teams" :key="team.id" :value="team.id">
                  {{ team.name }}
                </option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label for="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                v-model="scheduleForm.startDate"
                required
              />
            </div>
            <div>
              <Label for="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                v-model="scheduleForm.endDate"
                required
              />
            </div>
          </div>

          <!-- Constraint Settings -->
          <div class="p-4 bg-gray-50 rounded-lg">
            <h4 class="font-medium mb-3">Constraint Settings</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label for="maxNightShifts">Max Night Shifts per Week</Label>
                <Input
                  id="maxNightShifts"
                  type="number"
                  v-model="scheduleForm.constraints.maxNightShifts"
                  min="0"
                />
              </div>
              <div>
                <Label for="maxConsecutiveNights">Max Consecutive Night Shifts</Label>
                <Input
                  id="maxConsecutiveNights"
                  type="number"
                  v-model="scheduleForm.constraints.maxConsecutiveNights"
                  min="0"
                />
              </div>
              <div>
                <Label for="minRestHours">Min Rest Hours Between Shifts</Label>
                <Input
                  id="minRestHours"
                  type="number"
                  v-model="scheduleForm.constraints.minRestHours"
                  min="0"
                />
              </div>
              <div>
                <Label for="maxDailyHours">Max Hours per Day</Label>
                <Input
                  id="maxDailyHours"
                  type="number"
                  v-model="scheduleForm.constraints.maxDailyHours"
                  min="0"
                />
              </div>
            </div>
          </div>

          <!-- Special Events -->
          <div class="p-4 bg-blue-50 rounded-lg">
            <h4 class="font-medium mb-3">Special Events (Bat-signal Triggers)</h4>
            <div class="space-y-2">
              <div v-for="(event, index) in scheduleForm.specialEvents" :key="index" class="flex gap-2">
                <Input
                  v-model="event.name"
                  placeholder="Event name"
                  class="flex-1"
                />
                <Input
                  v-model="event.date"
                  type="datetime-local"
                  class="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  @click="removeSpecialEvent(index)"
                  class="text-red-600"
                >
                  <Trash2 class="h-4 w-4" />
                </Button>
              </div>
              <Button
                type="button"
                variant="outline"
                @click="addSpecialEvent"
                class="w-full"
              >
                <Plus class="h-4 w-4 mr-2" />
                Add Special Event
              </Button>
            </div>
          </div>

          <!-- Auto-Generate Options -->
          <div class="p-4 bg-green-50 rounded-lg">
            <h4 class="font-medium mb-3">Auto-Generate Options</h4>
            <div class="space-y-2">
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="scheduleForm.autoGenerate"
                  class="mr-2"
                />
                Auto-generate schedule based on constraints
              </label>
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="scheduleForm.fairDistribution"
                  class="mr-2"
                />
                Ensure fair distribution of shifts
              </label>
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="scheduleForm.avoidConflicts"
                  class="mr-2"
                />
                Avoid scheduling conflicts
              </label>
            </div>
          </div>

          <div class="flex gap-2 pt-4">
            <Button type="button" variant="outline" @click="closeScheduleModal" class="flex-1">
              Cancel
            </Button>
            <Button type="submit" :disabled="isSubmitting" class="flex-1">
              {{ isSubmitting ? 'Saving...' : 'Save Schedule' }}
            </Button>
          </div>
        </form>
      </div>
    </div>

    <!-- Schedule Details Modal -->
    <div v-if="detailsModal.isOpen" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-6xl mx-4 max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold">Schedule Details</h3>
          <button @click="closeDetailsModal" class="text-gray-400 hover:text-gray-600">
            <X class="h-5 w-5" />
          </button>
        </div>

        <div v-if="selectedSchedule" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="p-4 bg-blue-50 rounded-lg">
              <h4 class="font-medium text-blue-800">Total Shifts</h4>
              <p class="text-2xl font-bold text-blue-900">{{ selectedSchedule.shifts.length }}</p>
            </div>
            <div class="p-4 bg-green-50 rounded-lg">
              <h4 class="font-medium text-green-800">Assigned</h4>
              <p class="text-2xl font-bold text-green-900">{{ getAssignedShifts(selectedSchedule) }}</p>
            </div>
            <div class="p-4 bg-yellow-50 rounded-lg">
              <h4 class="font-medium text-yellow-800">Conflicts</h4>
              <p class="text-2xl font-bold text-yellow-900">{{ selectedSchedule.conflicts.length }}</p>
            </div>
          </div>

          <!-- Schedule Calendar View -->
          <div class="border rounded-lg p-4">
            <h4 class="font-medium mb-3">Schedule Calendar</h4>
            <div class="grid grid-cols-7 gap-2">
              <div v-for="day in getWeekDays(selectedSchedule.startDate)" :key="day" class="text-center font-medium text-sm p-2 bg-gray-100 rounded">
                {{ day }}
              </div>
              <div v-for="shift in selectedSchedule.shifts" :key="shift.id" class="p-2 border rounded text-xs">
                <div class="font-medium">{{ shift.employeeName }}</div>
                <div>{{ shift.startTime }} - {{ shift.endTime }}</div>
                <div :class="getShiftTypeClass(shift.type)">{{ shift.type }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, reactive, onMounted } from 'vue'
import Card from './ui/card.vue'
import CardHeader from './ui/card-header.vue'
import CardTitle from './ui/card-title.vue'
import CardDescription from './ui/card-description.vue'
import CardContent from './ui/card-content.vue'
import Button from './ui/button.vue'
import Input from './ui/input.vue'
import Label from './ui/label.vue'
import { Plus, Edit, Trash2, X, AlertTriangle } from 'lucide-vue-next'

export default {
  name: 'ScheduleManager',
  components: {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    Button,
    Input,
    Label,
    Plus,
    Edit,
    Trash2,
    X,
    AlertTriangle
  },
  setup() {
    const schedules = ref([])
    const teams = ref([
      { id: '1', name: 'Development Team' },
      { id: '2', name: 'Design Team' },
      { id: '3', name: 'Security Team' }
    ])

    const filters = reactive({
      teamId: '',
      startDate: '',
      endDate: ''
    })

    const scheduleModal = ref({
      isOpen: false,
      isEdit: false
    })

    const detailsModal = ref({
      isOpen: false
    })

    const selectedSchedule = ref(null)
    const isSubmitting = ref(false)

    const scheduleForm = reactive({
      name: '',
      teamId: '',
      startDate: '',
      endDate: '',
      constraints: {
        maxNightShifts: 3,
        maxConsecutiveNights: 2,
        minRestHours: 8,
        maxDailyHours: 12
      },
      specialEvents: [],
      autoGenerate: true,
      fairDistribution: true,
      avoidConflicts: true
    })

    const filteredSchedules = computed(() => {
      let filtered = schedules.value

      if (filters.teamId) {
        filtered = filtered.filter(s => s.teamId === filters.teamId)
      }
      if (filters.startDate) {
        filtered = filtered.filter(s => s.startDate >= filters.startDate)
      }
      if (filters.endDate) {
        filtered = filtered.filter(s => s.endDate <= filters.endDate)
      }

      return filtered
    })

    const openCreateScheduleModal = () => {
      scheduleModal.value = { isOpen: true, isEdit: false }
      resetScheduleForm()
    }

    const closeScheduleModal = () => {
      scheduleModal.value = { isOpen: false, isEdit: false }
    }

    const closeDetailsModal = () => {
      detailsModal.value = { isOpen: false }
      selectedSchedule.value = null
    }

    const resetScheduleForm = () => {
      Object.assign(scheduleForm, {
        name: '',
        teamId: '',
        startDate: '',
        endDate: '',
        constraints: {
          maxNightShifts: 3,
          maxConsecutiveNights: 2,
          minRestHours: 8,
          maxDailyHours: 12
        },
        specialEvents: [],
        autoGenerate: true,
        fairDistribution: true,
        avoidConflicts: true
      })
    }

    const addSpecialEvent = () => {
      scheduleForm.specialEvents.push({
        name: '',
        date: ''
      })
    }

    const removeSpecialEvent = (index) => {
      scheduleForm.specialEvents.splice(index, 1)
    }

    const saveSchedule = async () => {
      isSubmitting.value = true
      try {
        const scheduleData = {
          ...scheduleForm,
          id: scheduleModal.value.isEdit ? selectedSchedule.value.id : Date.now().toString(),
          status: 'draft',
          shifts: [],
          conflicts: []
        }

        if (scheduleModal.value.isEdit) {
          const index = schedules.value.findIndex(s => s.id === scheduleData.id)
          if (index !== -1) {
            schedules.value[index] = scheduleData
          }
        } else {
          schedules.value.push(scheduleData)
        }

        closeScheduleModal()
        alert('Schedule saved successfully!')
      } catch (error) {
        console.error('Error saving schedule:', error)
        alert('Failed to save schedule. Please try again.')
      } finally {
        isSubmitting.value = false
      }
    }

    const editSchedule = (schedule) => {
      selectedSchedule.value = schedule
      Object.assign(scheduleForm, schedule)
      scheduleModal.value = { isOpen: true, isEdit: true }
    }

    const deleteSchedule = (scheduleId) => {
      if (confirm('Are you sure you want to delete this schedule?')) {
        schedules.value = schedules.value.filter(s => s.id !== scheduleId)
        alert('Schedule deleted successfully!')
      }
    }

    const applyFilters = () => {
      // Filtering is handled by computed property
    }

    const formatDateRange = (startDate, endDate) => {
      const start = new Date(startDate)
      const end = new Date(endDate)
      return `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`
    }

    const getTeamName = (teamId) => {
      const team = teams.value.find(t => t.id === teamId)
      return team ? team.name : 'Unknown Team'
    }

    const getStatusClass = (status) => {
      switch (status) {
        case 'draft': return 'text-yellow-600 bg-yellow-100 px-2 py-1 rounded text-xs'
        case 'published': return 'text-green-600 bg-green-100 px-2 py-1 rounded text-xs'
        case 'archived': return 'text-gray-600 bg-gray-100 px-2 py-1 rounded text-xs'
        default: return 'text-gray-600 bg-gray-100 px-2 py-1 rounded text-xs'
      }
    }

    const hasNightShiftViolations = (schedule) => {
      // Check for night shift violations based on constraints
      return false // Simplified for now
    }

    const getAssignedShifts = (schedule) => {
      return schedule.shifts.filter(s => s.employeeId).length
    }

    const getWeekDays = (startDate) => {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      return days
    }

    const getShiftTypeClass = (type) => {
      switch (type) {
        case 'night_shift': return 'text-red-600 bg-red-100 px-1 rounded text-xs'
        case 'overtime': return 'text-blue-600 bg-blue-100 px-1 rounded text-xs'
        case 'regular': return 'text-green-600 bg-green-100 px-1 rounded text-xs'
        default: return 'text-gray-600 bg-gray-100 px-1 rounded text-xs'
      }
    }

    onMounted(() => {
      // Load existing schedules
      schedules.value = [
        {
          id: '1',
          name: 'Week 1 Schedule',
          teamId: '1',
          startDate: '2024-01-01',
          endDate: '2024-01-07',
          status: 'published',
          shifts: [],
          conflicts: []
        }
      ]
    })

    return {
      schedules,
      teams,
      filters,
      scheduleModal,
      detailsModal,
      selectedSchedule,
      scheduleForm,
      filteredSchedules,
      isSubmitting,
      openCreateScheduleModal,
      closeScheduleModal,
      closeDetailsModal,
      addSpecialEvent,
      removeSpecialEvent,
      saveSchedule,
      editSchedule,
      deleteSchedule,
      applyFilters,
      formatDateRange,
      getTeamName,
      getStatusClass,
      hasNightShiftViolations,
      getAssignedShifts,
      getWeekDays,
      getShiftTypeClass
    }
  }
}
</script>
