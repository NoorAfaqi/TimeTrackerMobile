<template>
  <div class="mb-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4">
        <Label class="text-sm font-medium text-muted-foreground">Time Period:</Label>
        <select 
          :value="activePeriod" 
          @change="$emit('period-change', $event.target.value)"
          class="flex h-10 w-48 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <option v-for="period in timePeriods" :key="period.id" :value="period.id">
            {{ period.name }}
          </option>
        </select>
      </div>
      <button 
        @click="$emit('refresh')" 
        :disabled="isLoading"
        class="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
      >
        <Clock class="h-4 w-4" />
        {{ isLoading ? 'Loading...' : 'Refresh Data' }}
      </button>
    </div>
  </div>
</template>

<script>
import { Clock } from 'lucide-vue-next'
import Label from './ui/label.vue'

export default {
  name: 'ChartControls',
  components: {
    Clock,
    Label
  },
  props: {
    activePeriod: {
      type: String,
      required: true
    },
    timePeriods: {
      type: Array,
      required: true
    },
    isLoading: {
      type: Boolean,
      default: false
    }
  },
  emits: ['period-change', 'refresh']
}
</script>
