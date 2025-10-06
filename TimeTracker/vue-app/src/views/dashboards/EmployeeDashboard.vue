<template>
  <div class="p-4 lg:p-6 space-y-6 animate-fade-in">
    <!-- Welcome Section -->
    <div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {{ auth.user.value.firstName }}! 👋
          </h2>
          <p class="text-muted-foreground text-lg">
            Track your time and view your working hours below.
          </p>
        </div>
        <div class="hidden lg:block">
          <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
            <Clock class="h-8 w-8 text-primary" />
          </div>
        </div>
      </div>
    </div>

    <!-- Enhanced Clock In/Out Component -->
    <EnhancedClockInOut />

    <!-- Quick Actions -->
    <Card class="hover-lift transition-all duration-200">
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Lightning class="h-5 w-5 text-yellow-500" />
          Quick Actions
        </CardTitle>
        <CardDescription>
          Manage your time entries and leave requests
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Button 
            @click="openLeaveRequestModal" 
            variant="outline" 
            class="h-12 justify-start hover:bg-blue-50 hover:border-blue-300 transition-all duration-200"
          >
            <Calendar class="h-4 w-4 mr-3 text-blue-600" />
            <div class="text-left">
              <div class="font-medium">Request Leave</div>
              <div class="text-xs text-muted-foreground">Submit time off request</div>
            </div>
          </Button>
          <Button 
            @click="openTimeEditModal" 
            variant="outline"
            class="h-12 justify-start hover:bg-green-50 hover:border-green-300 transition-all duration-200"
          >
            <Edit class="h-4 w-4 mr-3 text-green-600" />
            <div class="text-left">
              <div class="font-medium">Edit Time Entry</div>
              <div class="text-xs text-muted-foreground">Modify your hours</div>
            </div>
          </Button>
        </div>
      </CardContent>
    </Card>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card class="hover-lift transition-all duration-200 border-l-4 border-l-blue-500">
        <div class="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
          <h3 class="text-sm font-medium text-gray-600">Hours This Week</h3>
          <div class="p-2 bg-blue-100 rounded-lg">
            <Clock class="h-4 w-4 text-blue-600" />
          </div>
        </div>
        <CardContent>
          <div class="text-3xl font-bold text-gray-900 mb-1">{{ totalHoursThisWeek }}h</div>
          <p class="text-sm text-muted-foreground">
            {{ totalHoursThisWeek >= 40 ? '✅ Full time achieved' : `⏳ ${40 - totalHoursThisWeek}h remaining` }}
          </p>
          <div class="mt-3">
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div 
                class="bg-blue-500 h-2 rounded-full transition-all duration-500" 
                :style="{ width: `${Math.min((totalHoursThisWeek / 40) * 100, 100)}%` }"
              ></div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <div class="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
          <h3 class="text-sm font-medium">Average Per Day</h3>
          <TrendingUp class="h-4 w-4 text-muted-foreground" />
        </div>
        <CardContent>
          <div class="text-2xl font-bold">{{ averageHoursPerDay.toFixed(1) }}h</div>
          <p class="text-xs text-muted-foreground">
            Daily average this week
          </p>
        </CardContent>
      </Card>

      <Card>
        <div class="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
          <h3 class="text-sm font-medium">Days Worked</h3>
          <Calendar class="h-4 w-4 text-muted-foreground" />
        </div>
        <CardContent>
          <div class="text-2xl font-bold">{{ daysWorked }}</div>
          <p class="text-xs text-muted-foreground">
            This week
          </p>
        </CardContent>
      </Card>
    </div>

    <!-- Time Entries Table -->
    <Card>
      <CardHeader>
        <CardTitle>Recent Time Entries</CardTitle>
        <CardDescription>
          Your working hours and time tracking history
        </CardDescription>
      </CardHeader>
      <CardContent>
        <!-- Pagination Controls -->
        <div v-if="userClocks.length > 0" class="mb-4 flex items-center justify-between">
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

        <div v-if="userClocks.length > 0" class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b">
                <th class="text-left py-2">Date</th>
                <th class="text-left py-2">Clock In</th>
                <th class="text-left py-2">Clock Out</th>
                <th class="text-left py-2">Total Hours</th>
                <th class="text-left py-2">Status</th>
                <th class="text-left py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="entry in paginatedUserClocks" :key="entry.id" class="border-b">
                <td class="py-2 font-medium">
                  {{ formatDate(entry.date) }}
                </td>
                <td class="py-2">{{ formatTime(new Date(entry.clockIn)) }}</td>
                <td class="py-2">
                  {{ entry.clockOut ? formatTime(new Date(entry.clockOut)) : '-' }}
                </td>
                <td class="py-2">{{ entry.clockOut ? ((new Date(entry.clockOut) - new Date(entry.clockIn)) / (1000 * 60 * 60)).toFixed(2) + 'h' : '-' }}</td>
                <td class="py-2">
                  <span 
                    :class="[
                      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                      entry.clockOut 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    ]"
                  >
                    {{ entry.clockOut ? 'Completed' : 'In Progress' }}
                  </span>
                </td>
                <td class="py-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    @click="editTimeEntry(entry)"
                    class="h-8 w-8 p-0"
                  >
                    <Edit class="h-3 w-3" />
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="text-center py-8">
          <Clock class="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p class="text-muted-foreground">
            No time entries yet. Clock in to start tracking your time!
          </p>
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

    <!-- Charts -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Hours Worked This Week</CardTitle>
          <CardDescription>Daily breakdown of your working hours</CardDescription>
        </CardHeader>
        <CardContent>
          <Bar :data="barChartData" :options="barChartOptions" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Clock Times Scatter</CardTitle>
          <CardDescription>Clock in time vs working duration</CardDescription>
        </CardHeader>
        <CardContent>
          <Scatter :data="scatterChartData" :options="scatterChartOptions" />
        </CardContent>
      </Card>
    </div>

    <!-- Modals -->
    <TimeEditModal
      :is-open="timeEditModal.isOpen"
      :time-entry="timeEditModal.entry"
      :is-editable="timeEditModal.isEditable"
      @close="closeTimeEditModal"
      @saved="handleTimeEditSaved"
    />

    <LeaveRequestModal
      :is-open="leaveRequestModal.isOpen"
      :leave-request="leaveRequestModal.request"
      :user-id="String(auth.user.value.id)"
      @close="closeLeaveRequestModal"
      @saved="handleLeaveRequestSaved"
    />
  </div>
</template>

<script>
import { inject, computed, onMounted, onUnmounted, ref, watch } from 'vue'
import EnhancedClockInOut from '../../components/EnhancedClockInOut.vue'
import Card from '../../components/ui/card.vue'
import CardHeader from '../../components/ui/card-header.vue'
import CardTitle from '../../components/ui/card-title.vue'
import CardDescription from '../../components/ui/card-description.vue'
import CardContent from '../../components/ui/card-content.vue'
import Label from '../../components/ui/label.vue'
import Button from '../../components/ui/button.vue'
import { Calendar, Clock, TrendingUp, Edit, Zap as Lightning } from 'lucide-vue-next'
import TimeEditModal from '../../components/TimeEditModal.vue'
import LeaveRequestModal from '../../components/LeaveRequestModal.vue'
import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, PointElement, LineElement } from 'chart.js'
import { Bar, Scatter } from 'vue-chartjs'
import { clocksApi } from '../../api/clocks.js'
import { workingTimesApi } from '../../api/workingTimes.js'

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, PointElement, LineElement)

export default {
  name: 'EmployeeDashboard',
  props: {
    userId: {
      type: String,
      required: true
    }
  },
  components: {
    EnhancedClockInOut,
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    Label,
    Button,
    Calendar,
    Clock,
    TrendingUp,
    Edit,
    Bar,
    Scatter,
    TimeEditModal,
    LeaveRequestModal
  },
  setup() {
    const auth = inject('auth')
    const clocks = ref([])
    const workingTimes = ref([])
    const currentPage = ref(1)
    const itemsPerPage = ref(10)
    const totalItems = ref(0)

    // Modal states
    const timeEditModal = ref({
      isOpen: false,
      entry: null,
      isEditable: true
    })

    const leaveRequestModal = ref({
      isOpen: false,
      request: null
    })

    const fetchData = async () => {
      try {
        const clocksResponse = await clocksApi.getClocks(auth.user.value.id)
        clocks.value = clocksResponse.data || []
        const workingTimesResponse = await workingTimesApi.getWorkingTimes(auth.user.value.id)
        workingTimes.value = workingTimesResponse.data || []
      } catch (error) {
        // Handle error silently or show user-friendly message
        // Data will be empty arrays, which is handled by the template
      }
    }

    onMounted(() => {
      fetchData()
      
      // Listen for working time updates from ClockInOut component
      window.addEventListener('workingTimeUpdated', fetchData)
    })
    
    onUnmounted(() => {
      window.removeEventListener('workingTimeUpdated', fetchData)
    })

    const userClocks = computed(() => {
      // Transform raw clocks into entries
      if (!clocks.value || clocks.value.length === 0) {
        return []
      }
      
      const sortedClocks = [...clocks.value].sort((a, b) => new Date(a.time) - new Date(b.time))
      const entries = []
      let currentEntry = null
      for (const clock of sortedClocks) {
        if (clock.status === true) { // clock in
          currentEntry = {
            id: clock.id,
            date: new Date(clock.time).toISOString().split('T')[0],
            clockIn: clock.time,
            clockOut: null
          }
        } else if (clock.status === false) { // clock out
          if (currentEntry) {
            currentEntry.clockOut = clock.time
            entries.push(currentEntry)
            currentEntry = null
          }
        }
      }
      // If there's an open entry, add it
      if (currentEntry) {
        entries.push(currentEntry)
      }
      return entries
    })

    // Watch for changes in userClocks to update totalItems
    watch(userClocks, (newClocks) => {
      totalItems.value = newClocks.length
    }, { immediate: true })

    // Pagination logic
    const totalPages = computed(() => Math.ceil(totalItems.value / itemsPerPage.value))
    
    const paginatedUserClocks = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage.value
      const end = start + itemsPerPage.value
      return userClocks.value.slice(start, end)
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

    const totalHoursThisWeek = computed(() => {
      const now = new Date()
      const startOfWeek = new Date(now)
      startOfWeek.setDate(now.getDate() - now.getDay() + 1) // Monday
      const endOfWeek = new Date(startOfWeek)
      endOfWeek.setDate(startOfWeek.getDate() + 6)
      return userClocks.value.filter(c => {
        const date = new Date(c.date)
        return date >= startOfWeek && date <= endOfWeek
      }).reduce((sum, c) => {
        if (c.clockOut) {
          return sum + (new Date(c.clockOut) - new Date(c.clockIn)) / (1000 * 60 * 60)
        }
        return sum
      }, 0)
    })

    const averageHoursPerDay = computed(() => {
      return totalHoursThisWeek.value / 5 // Assuming 5 working days
    })

    const daysWorked = computed(() => {
      const dates = new Set(userClocks.value.map(c => c.date))
      return dates.size
    })

    const barChartData = computed(() => {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      const now = new Date()
      const startOfWeek = new Date(now)
      startOfWeek.setDate(now.getDate() - now.getDay() + 1)
      const hours = days.map((day, index) => {
        const dayDate = new Date(startOfWeek)
        dayDate.setDate(startOfWeek.getDate() + index)
        const dayStr = dayDate.toISOString().split('T')[0]
        const dayEntries = userClocks.value.filter(c => c.date === dayStr)
        return dayEntries.reduce((sum, c) => {
          if (c.clockOut) {
            return sum + (new Date(c.clockOut) - new Date(c.clockIn)) / (1000 * 60 * 60)
          }
          return sum
        }, 0)
      })
      return {
        labels: days,
        datasets: [{
          label: 'Hours',
          data: hours,
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 1
        }]
      }
    })

    const barChartOptions = {
      responsive: true,
      plugins: {
        legend: {
          position: 'top',
        }
      },
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }

    const scatterChartData = computed(() => {
      const data = userClocks.value.filter(c => c.clockOut).map(c => {
        const clockIn = new Date(c.clockIn)
        const duration = (new Date(c.clockOut) - clockIn) / (1000 * 60 * 60)
        return {
          x: clockIn.getHours() + clockIn.getMinutes() / 60,
          y: duration
        }
      })
      return {
        datasets: [{
          label: 'Clock In vs Duration',
          data,
          backgroundColor: 'rgba(255, 99, 132, 0.5)',
          borderColor: 'rgba(255, 99, 132, 1)',
          borderWidth: 1
        }]
      }
    })

    const scatterChartOptions = {
      responsive: true,
      plugins: {
        legend: {
          position: 'top',
        }
      },
      scales: {
        x: {
          title: {
            display: true,
            text: 'Clock In Time (hours)'
          }
        },
        y: {
          title: {
            display: true,
            text: 'Duration (hours)'
          },
          beginAtZero: true
        }
      }
    }

    const formatTime = (date) => {
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    const formatDate = (dateString) => {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      })
    }

    // Modal functions
    const openTimeEditModal = () => {
      timeEditModal.value = {
        isOpen: true,
        entry: null,
        isEditable: true
      }
    }

    const editTimeEntry = (entry) => {
      timeEditModal.value = {
        isOpen: true,
        entry: {
          ...entry,
          userId: auth.user.value.id
        },
        isEditable: true
      }
    }

    const closeTimeEditModal = () => {
      timeEditModal.value = {
        isOpen: false,
        entry: null,
        isEditable: true
      }
    }

    const handleTimeEditSaved = () => {
      fetchData()
    }

    const openLeaveRequestModal = () => {
      leaveRequestModal.value = {
        isOpen: true,
        request: null
      }
    }

    const closeLeaveRequestModal = () => {
      leaveRequestModal.value = {
        isOpen: false,
        request: null
      }
    }

    const handleLeaveRequestSaved = () => {
      // Refresh data if needed
    }

    return {
      auth,
      userClocks,
      totalHoursThisWeek,
      averageHoursPerDay,
      daysWorked,
      barChartData,
      barChartOptions,
      scatterChartData,
      scatterChartOptions,
      formatTime,
      formatDate,
      currentPage,
      itemsPerPage,
      totalItems,
      totalPages,
      paginatedUserClocks,
      visiblePages,
      goToPage,
      onPageSizeChange,
      timeEditModal,
      leaveRequestModal,
      openTimeEditModal,
      editTimeEntry,
      closeTimeEditModal,
      handleTimeEditSaved,
      openLeaveRequestModal,
      closeLeaveRequestModal,
      handleLeaveRequestSaved
    }
  }
}
</script>