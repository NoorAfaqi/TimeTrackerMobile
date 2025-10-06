<template>
  <div class="p-6 space-y-6">
    <!-- Header -->
    <div>
      <h2 class="text-2xl font-bold">Charts & Analytics</h2>
      <p class="text-muted-foreground">
        Visualize your time tracking data and working patterns
      </p>
      <p class="text-sm text-blue-600 mt-2">
        User ID: {{ userId }}
      </p>
    </div>

    <!-- Tabs -->
    <div class="border-b">
      <nav class="-mb-px flex space-x-8">
        <button
          v-for="tab in mainTabs"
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
      <!-- Working Times Tab -->
      <div v-if="activeTab === 'working-times'" class="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Working Times Analysis</CardTitle>
            <CardDescription>
              Visualize your working time patterns and productivity trends
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartControls 
              :active-period="activePeriod"
              :time-periods="timePeriods"
              :is-loading="isLoading"
              @period-change="onPeriodChange"
              @refresh="loadData"
            />
            
            <ChartContent
              :data="workingTimesData"
              :is-loading="isLoading"
              :error="error"
              :active-chart-type="activeChartType"
              :chart-types="chartTypes"
              :chart-data="workingTimesChartData"
              :pie-data="workingTimesPieData"
              :scatter-data="workingTimesScatterData"
              :chart-options="chartOptions"
              :pie-options="pieOptions"
              :scatter-options="scatterOptions"
              :sorted-data="sortedWorkingTimesData"
              :format-date="formatDate"
              :format-time="formatTime"
              data-type="working-times"
              @chart-type-change="activeChartType = $event"
            />
          </CardContent>
        </Card>
      </div>

      <!-- Clock In/Out Tab -->
      <div v-if="activeTab === 'clock-ins'" class="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Clock In/Out Activity</CardTitle>
            <CardDescription>
              Track your daily clock in and clock out patterns
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartControls 
              :active-period="activePeriod"
              :time-periods="timePeriods"
              :is-loading="isLoading"
              @period-change="onPeriodChange"
              @refresh="loadData"
            />
            
            <ChartContent
              :data="clockData"
              :is-loading="isLoading"
              :error="error"
              :active-chart-type="activeChartType"
              :chart-types="chartTypes"
              :chart-data="clockChartData"
              :pie-data="clockPieData"
              :scatter-data="clockScatterData"
              :chart-options="chartOptions"
              :pie-options="pieOptions"
              :scatter-options="scatterOptions"
              :sorted-data="sortedClockData"
              :format-date="formatDate"
              :format-time="formatTime"
              data-type="clock-ins"
              @chart-type-change="activeChartType = $event"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted, watch, inject } from 'vue'
import { Bar, Doughnut, Scatter } from 'vue-chartjs'
import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, PointElement, LineElement, ArcElement } from 'chart.js'
import { Clock, Play, BarChart3, PieChart, ScatterChart } from 'lucide-vue-next'
import { workingTimesApi } from '../api/workingTimes.js'
import { clocksApi } from '../api/clocks.js'
import Card from '../components/ui/card.vue'
import CardHeader from '../components/ui/card-header.vue'
import CardTitle from '../components/ui/card-title.vue'
import CardDescription from '../components/ui/card-description.vue'
import CardContent from '../components/ui/card-content.vue'
import ChartControls from '../components/ChartControls.vue'
import ChartContent from '../components/ChartContent.vue'

// Register Chart.js components
ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, PointElement, LineElement, ArcElement)

export default {
  name: 'Charts',
  props: {
    userId: {
      type: String,
      required: true
    }
  },
  components: {
    Bar,
    Doughnut,
    Scatter,
    Clock,
    Play,
    BarChart3,
    PieChart,
    ScatterChart,
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    ChartControls,
    ChartContent
  },
  setup() {
    const auth = inject('auth')
    const activeTab = ref('working-times')
    const activePeriod = ref('daily')
    const activeChartType = ref('bar')
    const workingTimesData = ref([])
    const clockData = ref([])
    const isLoading = ref(false)
    const error = ref(null)

    const mainTabs = [
      { id: 'working-times', name: 'Working Times', icon: Clock },
      { id: 'clock-ins', name: 'Clock In/Out', icon: Play }
    ]

    const timePeriods = [
      { id: 'daily', name: 'Daily' },
      { id: 'weekly', name: 'Weekly' },
      { id: 'monthly', name: 'Monthly' }
    ]

    const chartTypes = [
      { id: 'bar', name: 'Bar', icon: BarChart3 },
      { id: 'pie', name: 'Pie', icon: PieChart },
      { id: 'scatter', name: 'Scatter', icon: ScatterChart }
    ]

    // Utility functions
    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      })
    }

    const formatTime = (dateString) => {
      return new Date(dateString).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    const getPeriodLabel = () => {
      const period = timePeriods.find(p => p.id === activePeriod.value)
      return period ? period.name : 'Daily'
    }

    const getXAxisLabel = () => {
      switch (activePeriod.value) {
        case 'daily': return 'Days'
        case 'weekly': return 'Weeks'
        case 'monthly': return 'Months'
        default: return 'Days'
      }
    }

    // Data processing functions
    const groupDataByPeriod = (data, period) => {
      const grouped = {}
      const today = new Date()
      let dateRange = []
      
      // Generate date range based on period
      switch (period) {
        case 'daily':
          for (let i = 6; i >= 0; i--) {
            const date = new Date(today)
            date.setDate(today.getDate() - i)
            dateRange.push(date)
          }
          break
        case 'weekly':
          for (let i = 3; i >= 0; i--) {
            const weekStart = new Date(today)
            weekStart.setDate(today.getDate() - (today.getDay() + (i * 7)))
            dateRange.push(weekStart)
          }
          break
        case 'monthly':
          for (let i = 5; i >= 0; i--) {
            const month = new Date(today.getFullYear(), today.getMonth() - i, 1)
            dateRange.push(month)
          }
          break
      }
      
      // Initialize all periods with zero values
      dateRange.forEach(date => {
        let key, label
        
        switch (period) {
          case 'daily':
            key = date.toISOString().split('T')[0]
            label = date.toDateString() === today.toDateString() ? 'Today' : 
                   date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
            break
          case 'weekly':
            const weekStart = new Date(date)
            weekStart.setDate(date.getDate() - date.getDay())
            key = weekStart.toISOString().split('T')[0]
            label = `Week of ${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
            break
          case 'monthly':
            key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
            label = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
            break
        }
        
        grouped[key] = { total: 0, label: label }
      })
      
      // Add actual data
      data.forEach(entry => {
        const date = new Date(entry.date)
        let key
        
        switch (period) {
          case 'daily':
            key = date.toISOString().split('T')[0]
            break
          case 'weekly':
            const weekStart = new Date(date)
            weekStart.setDate(date.getDate() - date.getDay())
            key = weekStart.toISOString().split('T')[0]
            break
          case 'monthly':
            key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
            break
        }
        
        if (grouped[key]) {
          grouped[key].total += entry.duration
        }
      })
      
      return grouped
    }

    const groupClockDataByPeriod = (data, period) => {
      const grouped = {}
      const today = new Date()
      let dateRange = []
      
      // Generate date range based on period (same logic as groupDataByPeriod)
      switch (period) {
        case 'daily':
          for (let i = 6; i >= 0; i--) {
            const date = new Date(today)
            date.setDate(today.getDate() - i)
            dateRange.push(date)
          }
          break
        case 'weekly':
          for (let i = 3; i >= 0; i--) {
            const weekStart = new Date(today)
            weekStart.setDate(today.getDate() - (today.getDay() + (i * 7)))
            dateRange.push(weekStart)
          }
          break
        case 'monthly':
          for (let i = 5; i >= 0; i--) {
            const month = new Date(today.getFullYear(), today.getMonth() - i, 1)
            dateRange.push(month)
          }
          break
      }
      
      // Initialize all periods with zero values
      dateRange.forEach(date => {
        let key, label
        
        switch (period) {
          case 'daily':
            key = date.toISOString().split('T')[0]
            label = date.toDateString() === today.toDateString() ? 'Today' : 
                   date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
            break
          case 'weekly':
            const weekStart = new Date(date)
            weekStart.setDate(date.getDate() - date.getDay())
            key = weekStart.toISOString().split('T')[0]
            label = `Week of ${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
            break
          case 'monthly':
            key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
            label = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
            break
        }
        
        grouped[key] = { label: label, clockIns: 0, clockOuts: 0 }
      })
      
      // Add actual data
      data.forEach(entry => {
        const date = new Date(entry.time)
        let key
        
        switch (period) {
          case 'daily':
            key = date.toISOString().split('T')[0]
            break
          case 'weekly':
            const weekStart = new Date(date)
            weekStart.setDate(date.getDate() - date.getDay())
            key = weekStart.toISOString().split('T')[0]
            break
          case 'monthly':
            key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
            break
        }
        
        if (grouped[key]) {
          if (entry.status) {
            grouped[key].clockIns += 1
          } else {
            grouped[key].clockOuts += 1
          }
        }
      })
      
      return grouped
    }

    // Computed properties
    const sortedWorkingTimesData = computed(() => {
      return [...workingTimesData.value].sort((a, b) => new Date(b.date) - new Date(a.date))
    })

    const sortedClockData = computed(() => {
      return [...clockData.value].sort((a, b) => new Date(b.time) - new Date(a.time))
    })

    const workingTimesChartData = computed(() => {
      if (!sortedWorkingTimesData.value || sortedWorkingTimesData.value.length === 0) {
        return {
          labels: [],
          datasets: [{
            label: 'Working Hours',
            data: [],
            backgroundColor: 'rgba(59, 130, 246, 0.5)',
            borderColor: 'rgba(59, 130, 246, 1)',
            borderWidth: 1
          }]
        }
      }
      
      const groupedData = groupDataByPeriod(sortedWorkingTimesData.value, activePeriod.value)
      const sortedKeys = Object.keys(groupedData).sort()
      const labels = sortedKeys.map(key => groupedData[key].label)
      const data = sortedKeys.map(key => groupedData[key].total)
      
      return {
        labels,
        datasets: [{
          label: 'Working Hours',
          data,
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 1
        }]
      }
    })

    const workingTimesPieData = computed(() => {
      const groupedData = groupDataByPeriod(sortedWorkingTimesData.value, activePeriod.value)
      const sortedKeys = Object.keys(groupedData).sort()
      const labels = sortedKeys.map(key => groupedData[key].label)
      const data = sortedKeys.map(key => groupedData[key].total)
      
      return {
        labels,
        datasets: [{
          data,
          backgroundColor: [
            'rgba(59, 130, 246, 0.8)',
            'rgba(16, 185, 129, 0.8)',
            'rgba(245, 101, 101, 0.8)',
            'rgba(251, 191, 36, 0.8)',
            'rgba(139, 92, 246, 0.8)',
            'rgba(236, 72, 153, 0.8)',
            'rgba(14, 165, 233, 0.8)',
            'rgba(34, 197, 94, 0.8)'
          ]
        }]
      }
    })

    const workingTimesScatterData = computed(() => {
      const data = sortedWorkingTimesData.value.map((entry, index) => ({
        x: index + 1,
        y: entry.duration
      }))
      
      return {
        datasets: [{
          label: 'Working Hours',
          data,
          backgroundColor: 'rgba(59, 130, 246, 0.6)',
          borderColor: 'rgba(59, 130, 246, 1)'
        }]
      }
    })

    const clockChartData = computed(() => {
      if (!clockData.value || clockData.value.length === 0) {
        return {
          labels: [],
          datasets: [
            {
              label: 'Clock Ins',
              data: [],
              backgroundColor: 'rgba(34, 197, 94, 0.5)',
              borderColor: 'rgba(34, 197, 94, 1)',
              borderWidth: 1
            },
            {
              label: 'Clock Outs',
              data: [],
              backgroundColor: 'rgba(239, 68, 68, 0.5)',
              borderColor: 'rgba(239, 68, 68, 1)',
              borderWidth: 1
            }
          ]
        }
      }
      
      const groupedData = groupClockDataByPeriod(clockData.value, activePeriod.value)
      const sortedKeys = Object.keys(groupedData).sort()
      const labels = sortedKeys.map(key => groupedData[key].label)
      const clockInsData = sortedKeys.map(key => groupedData[key].clockIns)
      const clockOutsData = sortedKeys.map(key => groupedData[key].clockOuts)
      
      return {
        labels,
        datasets: [
          {
            label: 'Clock Ins',
            data: clockInsData,
            backgroundColor: 'rgba(34, 197, 94, 0.5)',
            borderColor: 'rgba(34, 197, 94, 1)',
            borderWidth: 1
          },
          {
            label: 'Clock Outs',
            data: clockOutsData,
            backgroundColor: 'rgba(239, 68, 68, 0.5)',
            borderColor: 'rgba(239, 68, 68, 1)',
            borderWidth: 1
          }
        ]
      }
    })

    const clockPieData = computed(() => {
      const clockIns = clockData.value.filter(entry => entry.status).length
      const clockOuts = clockData.value.filter(entry => !entry.status).length
      
      return {
        labels: ['Clock Ins', 'Clock Outs'],
        datasets: [{
          data: [clockIns, clockOuts],
          backgroundColor: ['rgba(34, 197, 94, 0.8)', 'rgba(239, 68, 68, 0.8)']
        }]
      }
    })

    const clockScatterData = computed(() => {
      const data = clockData.value.map((entry, index) => ({
        x: index + 1,
        y: entry.status ? 1 : 0
      }))
      
      return {
        datasets: [{
          label: 'Clock Activity',
          data,
          backgroundColor: 'rgba(34, 197, 94, 0.6)',
          borderColor: 'rgba(34, 197, 94, 1)'
        }]
      }
    })

    // Chart options
    const chartOptions = computed(() => ({
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          title: {
            display: true,
            text: getXAxisLabel()
          }
        },
        y: {
          title: {
            display: true,
            text: 'Hours Worked'
          },
          beginAtZero: true
        }
      },
      plugins: {
        legend: {
          display: true
        },
        title: {
          display: true,
          text: `Working Hours - ${getPeriodLabel()} View`
        }
      }
    }))

    const pieOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true
        },
        title: {
          display: true,
          text: `Clock Activity - ${getPeriodLabel()} View`
        }
      }
    }

    const scatterOptions = {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          title: {
            display: true,
            text: 'Entry Number'
          }
        },
        y: {
          title: {
            display: true,
            text: 'Hours Worked'
          },
          beginAtZero: true
        }
      },
      plugins: {
        legend: {
          display: true
        },
        title: {
          display: true,
          text: `Working Hours Distribution - ${getPeriodLabel()} View`
        }
      }
    }

    // Data fetching functions
    const fetchWorkingTimes = async () => {
      if (!auth.user.value) return
      
      isLoading.value = true
      error.value = null
      
      try {
        const response = await workingTimesApi.getWorkingTimes(auth.user.value.id)
        const rawData = response.data || []
        
        workingTimesData.value = rawData.map(entry => {
          const start = new Date(entry.start)
          const end = new Date(entry.end)
          const duration = ((end - start) / (1000 * 60 * 60)).toFixed(1)
          
          return {
            ...entry,
            start,
            end,
            duration: parseFloat(duration),
            date: start.toISOString().split('T')[0]
          }
        })
      } catch (err) {
        error.value = 'Failed to load working times data'
        workingTimesData.value = []
      } finally {
        isLoading.value = false
      }
    }

    const fetchClockData = async () => {
      if (!auth.user.value) return
      
      isLoading.value = true
      error.value = null
      
      try {
        const response = await clocksApi.getClocks(auth.user.value.id)
        const rawData = response.data || []
        
        clockData.value = rawData.map(entry => ({
          ...entry,
          time: new Date(entry.time)
        }))
      } catch (err) {
        error.value = 'Failed to load clock data'
        clockData.value = []
      } finally {
        isLoading.value = false
      }
    }

    const onPeriodChange = (newPeriod) => {
      activePeriod.value = newPeriod
      loadData()
    }
    
    const loadData = () => {
      if (activeTab.value === 'working-times') {
        fetchWorkingTimes()
      } else if (activeTab.value === 'clock-ins') {
        fetchClockData()
      }
    }

    onMounted(() => {
      loadData()
      window.addEventListener('workingTimeUpdated', loadData)
    })
    
    onUnmounted(() => {
      window.removeEventListener('workingTimeUpdated', loadData)
    })

    watch(activeTab, () => {
      loadData()
    })

    return {
      activeTab,
      activePeriod,
      activeChartType,
      workingTimesData,
      clockData,
      isLoading,
      error,
      mainTabs,
      timePeriods,
      chartTypes,
      getPeriodLabel,
      formatDate,
      formatTime,
      sortedWorkingTimesData,
      sortedClockData,
      workingTimesChartData,
      workingTimesPieData,
      workingTimesScatterData,
      clockChartData,
      clockPieData,
      clockScatterData,
      chartOptions,
      pieOptions,
      scatterOptions,
      onPeriodChange,
      loadData
    }
  }
}
</script>