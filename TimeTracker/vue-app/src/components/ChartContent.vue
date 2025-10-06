<template>
  <div>
    <!-- Loading State -->
    <div v-if="isLoading" class="text-center py-8">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
      <p class="text-muted-foreground">Loading data...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="text-center py-8 text-red-500">
      <p class="mb-2">{{ error }}</p>
      <button @click="$emit('refresh')" class="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90">
        Try Again
      </button>
    </div>

    <div v-else-if="data.length > 0">
      <!-- Chart Container with Internal Controls -->
      <div class="bg-gray-50 rounded-lg p-4 mb-6">
        <div class="flex justify-between items-center mb-4">
          <h4 class="text-lg font-semibold">Chart Visualization</h4>
          <!-- Chart Type Selector -->
          <div class="flex gap-2">
            <button
              v-for="chartType in chartTypes"
              :key="chartType.id"
              @click="$emit('chart-type-change', chartType.id)"
              :class="[
                'px-3 py-1 rounded text-sm flex items-center gap-1',
                activeChartType === chartType.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-background text-foreground hover:bg-accent hover:text-accent-foreground'
              ]"
            >
              <component :is="chartType.icon" class="h-4 w-4" />
              {{ chartType.name }}
            </button>
          </div>
        </div>
        
        <!-- Chart -->
        <div class="h-96">
          <Bar v-if="activeChartType === 'bar'" :data="chartData" :options="chartOptions" />
          <Doughnut v-else-if="activeChartType === 'pie'" :data="pieData" :options="pieOptions" />
          <Scatter v-else-if="activeChartType === 'scatter'" :data="scatterData" :options="scatterOptions" />
        </div>
      </div>
      
      <!-- Data Table -->
      <div>
        <!-- Pagination Controls -->
        <div v-if="sortedData.length > 0" class="mb-4 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <label class="text-sm font-medium">Show per page:</label>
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

        <div class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="bg-gray-50">
                <th class="border p-2 text-left">Date</th>
                <th class="border p-2 text-left" v-if="dataType === 'working-times'">Start Time</th>
                <th class="border p-2 text-left" v-if="dataType === 'working-times'">End Time</th>
                <th class="border p-2 text-left" v-if="dataType === 'working-times'">Duration (hours)</th>
                <th class="border p-2 text-left" v-if="dataType === 'clock-ins'">Time</th>
                <th class="border p-2 text-left" v-if="dataType === 'clock-ins'">Action</th>
                <th class="border p-2 text-left" v-if="dataType === 'clock-ins'">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="entry in paginatedData" :key="entry.id" class="hover:bg-gray-50">
                <td class="border p-2">{{ formatDate(entry.date || entry.time) }}</td>
                
                <!-- Working Times Data -->
                <template v-if="dataType === 'working-times'">
                  <td class="border p-2 font-mono">{{ formatTime(entry.start) }}</td>
                  <td class="border p-2 font-mono">{{ formatTime(entry.end) }}</td>
                  <td class="border p-2 font-mono font-semibold">{{ entry.duration }}h</td>
                </template>
                
                <!-- Clock In/Out Data -->
                <template v-if="dataType === 'clock-ins'">
                  <td class="border p-2 font-mono">{{ formatTime(entry.time) }}</td>
                  <td class="border p-2">
                    <span :class="[
                      'px-2 py-1 rounded text-xs',
                      entry.status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    ]">
                      {{ entry.status ? 'Clock In' : 'Clock Out' }}
                    </span>
                  </td>
                  <td class="border p-2">
                    <span :class="[
                      'px-2 py-1 rounded text-xs',
                      entry.status ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    ]">
                      {{ entry.status ? 'Active' : 'Inactive' }}
                    </span>
                  </td>
                </template>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination Navigation -->
        <div v-if="totalPages > 1" class="mt-6 flex items-center justify-center gap-2">
          <button 
            @click="goToPage(currentPage - 1)"
            :disabled="currentPage === 1"
            class="px-3 py-1 border rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Previous
          </button>
          <div class="flex gap-1">
            <button 
              v-for="page in visiblePages" 
              :key="page"
              @click="goToPage(page)"
              :class="[
                'w-8 h-8 p-0 text-sm border rounded',
                page === currentPage 
                  ? 'bg-primary text-primary-foreground border-primary' 
                  : 'hover:bg-gray-50'
              ]"
            >
              {{ page }}
            </button>
          </div>
          <button 
            @click="goToPage(currentPage + 1)"
            :disabled="currentPage === totalPages"
            class="px-3 py-1 border rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
    
    <div v-else class="text-center py-8 text-gray-500">
      <Clock class="h-12 w-12 mx-auto mb-4" />
      <p>No {{ dataType === 'working-times' ? 'working times' : 'clock' }} data available</p>
      <p class="text-sm text-gray-400 mt-2" v-if="dataType === 'working-times'">
        Working times are managed in Profile Settings
      </p>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch } from 'vue'
import { Bar, Doughnut, Scatter } from 'vue-chartjs'
import { Clock } from 'lucide-vue-next'

export default {
  name: 'ChartContent',
  components: {
    Bar,
    Doughnut,
    Scatter,
    Clock
  },
  setup(props) {
    const currentPage = ref(1)
    const itemsPerPage = ref(10)
    const totalItems = ref(0)

    // Update totalItems when sortedData changes
    const updateTotalItems = () => {
      totalItems.value = props.sortedData.length
    }

    // Pagination logic
    const totalPages = computed(() => Math.ceil(totalItems.value / itemsPerPage.value))
    
    const paginatedData = computed(() => {
      if (!props.sortedData || props.sortedData.length === 0) {
        return []
      }
      const start = (currentPage.value - 1) * itemsPerPage.value
      const end = start + itemsPerPage.value
      return props.sortedData.slice(start, end)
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
      updateTotalItems()
    }

    // Watch for changes in sortedData to update totalItems
    watch(() => props.sortedData, updateTotalItems, { immediate: true })

    return {
      currentPage,
      itemsPerPage,
      totalItems,
      totalPages,
      paginatedData,
      visiblePages,
      goToPage,
      onPageSizeChange
    }
  },
  props: {
    data: {
      type: Array,
      required: true
    },
    isLoading: {
      type: Boolean,
      default: false
    },
    error: {
      type: String,
      default: null
    },
    activeChartType: {
      type: String,
      required: true
    },
    chartTypes: {
      type: Array,
      required: true
    },
    chartData: {
      type: Object,
      required: true
    },
    pieData: {
      type: Object,
      required: true
    },
    scatterData: {
      type: Object,
      required: true
    },
    chartOptions: {
      type: Object,
      required: true
    },
    pieOptions: {
      type: Object,
      required: true
    },
    scatterOptions: {
      type: Object,
      required: true
    },
    sortedData: {
      type: Array,
      required: true
    },
    formatDate: {
      type: Function,
      required: true
    },
    formatTime: {
      type: Function,
      required: true
    },
    dataType: {
      type: String,
      required: true,
      validator: (value) => ['working-times', 'clock-ins'].includes(value)
    }
  },
  emits: ['refresh', 'chart-type-change']
}
</script>
