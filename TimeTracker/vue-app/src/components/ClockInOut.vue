<template>
  <Card class="mb-6">
    <CardHeader>
      <CardTitle class="flex items-center gap-2">
        <Clock class="h-5 w-5" />
        Time Tracking
      </CardTitle>
      <CardDescription>
        Track your working hours with easy clock in/out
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
            @click="handleClockIn" 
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

      <!-- Recent Activity Hint -->
      <div class="mt-4 pt-4 border-t">
        <p class="text-xs text-muted-foreground text-center">
          Your time entries will appear in the dashboard below once you clock out
        </p>
      </div>
    </CardContent>
  </Card>
</template>

<script>
import { ref, onMounted, onUnmounted, inject } from 'vue'
import Card from './ui/card.vue'
import CardHeader from './ui/card-header.vue'
import CardTitle from './ui/card-title.vue'
import CardDescription from './ui/card-description.vue'
import CardContent from './ui/card-content.vue'
import Button from './ui/button.vue'
import { Clock, Play, Square } from 'lucide-vue-next'
import { clocksApi } from '../api/clocks.js'

export default {
  name: 'ClockInOut',
  components: {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    Button,
    Clock,
    Play,
    Square
  },
  setup() {
    const auth = inject('auth')
    const currentSession = ref(null)
    const currentTime = ref(new Date())
    let timer = null

    const fetchCurrentSession = async () => {
      try {
        const response = await clocksApi.getClocks(auth.user.value.id)
        const clocks = response.data || []
        
        if (clocks.length === 0) {
          currentSession.value = null
          return
        }
        
        // Get the most recent clock entry (clocks are ordered by time desc)
        const mostRecentClock = clocks[0]
        
        // If the most recent entry has status true, user is currently clocked in
        if (mostRecentClock.status === true) {
          currentSession.value = { 
            clockIn: new Date(mostRecentClock.time),
            id: mostRecentClock.id 
          }
        } else {
          currentSession.value = null
        }
      } catch (error) {
        alert('Failed to load clock status. Please refresh the page.')
      }
    }

    const handleClockIn = async () => {
      if (!currentSession.value) {
        try {
          const response = await clocksApi.toggleClock(auth.user.value.id)
          
          // Optimistically update the state
          currentSession.value = { 
            clockIn: new Date(),
            id: response.data?.id || Date.now() // Use response ID or fallback
          }
          
          alert('Successfully clocked in!')
        } catch (error) {
          console.error('Clock in error:', error)
          alert('Failed to clock in. Please try again.')
          // Refresh state on error
          await fetchCurrentSession()
        }
      }
    }

    const handleClockOut = async () => {
      if (currentSession.value) {
        try {
          const response = await clocksApi.toggleClock(auth.user.value.id)
          
          // Optimistically update the state
          currentSession.value = null
          
          alert('Successfully clocked out!')
          
          // Emit event to notify parent components that working times have been updated
          window.dispatchEvent(new CustomEvent('workingTimeUpdated'))
        } catch (error) {
          console.error('Clock out error:', error)
          alert('Failed to clock out. Please try again.')
          // Refresh state on error
          await fetchCurrentSession()
        }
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
      
      // Refresh clock state every 30 seconds to stay in sync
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
      currentSession,
      currentTime,
      handleClockIn,
      handleClockOut,
      formatTime,
      formatDate,
      getWorkingDuration
    }
  }
}
</script>