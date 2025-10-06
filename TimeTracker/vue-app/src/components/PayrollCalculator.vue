<template>
  <Card>
    <CardHeader>
      <CardTitle class="flex items-center gap-2">
        <DollarSign class="h-5 w-5" />
        Payroll Calculator
      </CardTitle>
      <CardDescription>
        Calculate pay based on hours worked, including overtime and night shift differentials
      </CardDescription>
    </CardHeader>
    <CardContent>
      <!-- Pay Rate Configuration -->
      <div class="mb-6 p-4 bg-gray-50 rounded-lg">
        <h4 class="font-medium mb-3">Pay Rate Configuration</h4>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label for="baseRate">Base Hourly Rate ($)</Label>
            <Input
              id="baseRate"
              type="number"
              step="0.01"
              v-model="payRates.baseRate"
              @input="calculatePay"
            />
          </div>
          <div>
            <Label for="nightShiftMultiplier">Night Shift Multiplier</Label>
            <Input
              id="nightShiftMultiplier"
              type="number"
              step="0.1"
              v-model="payRates.nightShiftMultiplier"
              @input="calculatePay"
            />
          </div>
          <div>
            <Label for="overtimeMultiplier">Overtime Multiplier</Label>
            <Input
              id="overtimeMultiplier"
              type="number"
              step="0.1"
              v-model="payRates.overtimeMultiplier"
              @input="calculatePay"
            />
          </div>
        </div>
      </div>

      <!-- Time Entries -->
      <div class="space-y-4">
        <div class="flex justify-between items-center">
          <h4 class="font-medium">Time Entries</h4>
          <Button @click="addTimeEntry" size="sm">
            <Plus class="h-4 w-4 mr-2" />
            Add Entry
          </Button>
        </div>

        <div v-for="(entry, index) in timeEntries" :key="index" class="border rounded-lg p-4">
          <div class="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
            <div>
              <Label :for="`date-${index}`">Date</Label>
              <Input
                :id="`date-${index}`"
                type="date"
                v-model="entry.date"
                @input="calculatePay"
              />
            </div>
            <div>
              <Label :for="`start-${index}`">Start Time</Label>
              <Input
                :id="`start-${index}`"
                type="time"
                v-model="entry.startTime"
                @input="calculatePay"
              />
            </div>
            <div>
              <Label :for="`end-${index}`">End Time</Label>
              <Input
                :id="`end-${index}`"
                type="time"
                v-model="entry.endTime"
                @input="calculatePay"
              />
            </div>
            <div>
              <Label :for="`workType-${index}`">Work Type</Label>
              <select
                :id="`workType-${index}`"
                v-model="entry.workType"
                @change="calculatePay"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="regular">Regular</option>
                <option value="night_shift">Night Shift</option>
                <option value="overtime">Overtime</option>
                <option value="on_call">On-Call</option>
                <option value="travel">Travel</option>
                <option value="training">Training</option>
              </select>
            </div>
            <div>
              <Label :for="`billable-${index}`">Billable</Label>
              <select
                :id="`billable-${index}`"
                v-model="entry.billable"
                @change="calculatePay"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
            <div class="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                @click="removeTimeEntry(index)"
                class="text-red-600 hover:text-red-700"
              >
                <Trash2 class="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div class="mt-2 text-sm text-gray-600">
            Duration: {{ calculateDuration(entry) }} | 
            Pay: ${{ calculateEntryPay(entry).toFixed(2) }}
          </div>
        </div>
      </div>

      <!-- Payroll Summary -->
      <div class="mt-6 p-4 bg-blue-50 rounded-lg">
        <h4 class="font-medium mb-3">Payroll Summary</h4>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-2">
            <div class="flex justify-between">
              <span>Regular Hours:</span>
              <span>{{ payrollSummary.regularHours.toFixed(2) }}h</span>
            </div>
            <div class="flex justify-between">
              <span>Night Shift Hours:</span>
              <span>{{ payrollSummary.nightShiftHours.toFixed(2) }}h</span>
            </div>
            <div class="flex justify-between">
              <span>Overtime Hours:</span>
              <span>{{ payrollSummary.overtimeHours.toFixed(2) }}h</span>
            </div>
            <div class="flex justify-between">
              <span>Total Hours:</span>
              <span>{{ payrollSummary.totalHours.toFixed(2) }}h</span>
            </div>
          </div>
          <div class="space-y-2">
            <div class="flex justify-between">
              <span>Regular Pay:</span>
              <span>${{ payrollSummary.regularPay.toFixed(2) }}</span>
            </div>
            <div class="flex justify-between">
              <span>Night Shift Pay:</span>
              <span>${{ payrollSummary.nightShiftPay.toFixed(2) }}</span>
            </div>
            <div class="flex justify-between">
              <span>Overtime Pay:</span>
              <span>${{ payrollSummary.overtimePay.toFixed(2) }}</span>
            </div>
            <div class="flex justify-between font-bold text-lg border-t pt-2">
              <span>Total Pay:</span>
              <span>${{ payrollSummary.totalPay.toFixed(2) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Compensation Time Option -->
      <div class="mt-4 p-4 bg-green-50 rounded-lg">
        <div class="flex items-center gap-2 mb-2">
          <input
            type="checkbox"
            id="compTimeOption"
            v-model="compTimeOption"
            @change="calculatePay"
            class="rounded"
          />
          <Label for="compTimeOption" class="font-medium">Compensation Time Instead of Pay</Label>
        </div>
        <p class="text-sm text-gray-600">
          If selected, overtime hours will be converted to compensation time instead of additional pay.
        </p>
        <div v-if="compTimeOption" class="mt-2 text-sm">
          <div class="flex justify-between">
            <span>Compensation Time Earned:</span>
            <span>{{ payrollSummary.compTimeHours.toFixed(2) }}h</span>
          </div>
        </div>
      </div>

      <!-- Export Options -->
      <div class="mt-4 flex gap-2">
        <Button @click="exportToCSV" variant="outline">
          <Download class="h-4 w-4 mr-2" />
          Export CSV
        </Button>
        <Button @click="generatePayslip" variant="outline">
          <FileText class="h-4 w-4 mr-2" />
          Generate Payslip
        </Button>
      </div>
    </CardContent>
  </Card>
</template>

<script>
import { ref, computed, reactive } from 'vue'
import Card from './ui/card.vue'
import CardHeader from './ui/card-header.vue'
import CardTitle from './ui/card-title.vue'
import CardDescription from './ui/card-description.vue'
import CardContent from './ui/card-content.vue'
import Button from './ui/button.vue'
import Input from './ui/input.vue'
import Label from './ui/label.vue'
import { DollarSign, Plus, Trash2, Download, FileText } from 'lucide-vue-next'

export default {
  name: 'PayrollCalculator',
  components: {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    Button,
    Input,
    Label,
    DollarSign,
    Plus,
    Trash2,
    Download,
    FileText
  },
  setup() {
    const payRates = reactive({
      baseRate: 25.00,
      nightShiftMultiplier: 1.5,
      overtimeMultiplier: 2.0
    })

    const timeEntries = ref([
      {
        date: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '17:00',
        workType: 'regular',
        billable: 'true'
      }
    ])

    const compTimeOption = ref(false)

    const addTimeEntry = () => {
      timeEntries.value.push({
        date: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '17:00',
        workType: 'regular',
        billable: 'true'
      })
    }

    const removeTimeEntry = (index) => {
      timeEntries.value.splice(index, 1)
    }

    const calculateDuration = (entry) => {
      if (!entry.startTime || !entry.endTime) return '0h 0m'
      
      const start = new Date(`2000-01-01T${entry.startTime}`)
      const end = new Date(`2000-01-01T${entry.endTime}`)
      
      if (end <= start) {
        end.setDate(end.getDate() + 1) // Handle overnight shifts
      }
      
      const diffMs = end - start
      const hours = Math.floor(diffMs / (1000 * 60 * 60))
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
      
      return `${hours}h ${minutes}m`
    }

    const calculateEntryPay = (entry) => {
      if (!entry.startTime || !entry.endTime) return 0
      
      const start = new Date(`2000-01-01T${entry.startTime}`)
      const end = new Date(`2000-01-01T${entry.endTime}`)
      
      if (end <= start) {
        end.setDate(end.getDate() + 1)
      }
      
      const diffMs = end - start
      const hours = diffMs / (1000 * 60 * 60)
      
      let multiplier = 1.0
      if (entry.workType === 'night_shift') {
        multiplier = payRates.nightShiftMultiplier
      } else if (entry.workType === 'overtime') {
        multiplier = payRates.overtimeMultiplier
      }
      
      return hours * payRates.baseRate * multiplier
    }

    const payrollSummary = computed(() => {
      let regularHours = 0
      let nightShiftHours = 0
      let overtimeHours = 0
      let regularPay = 0
      let nightShiftPay = 0
      let overtimePay = 0
      let compTimeHours = 0

      timeEntries.value.forEach(entry => {
        if (!entry.startTime || !entry.endTime) return
        
        const start = new Date(`2000-01-01T${entry.startTime}`)
        const end = new Date(`2000-01-01T${entry.endTime}`)
        
        if (end <= start) {
          end.setDate(end.getDate() + 1)
        }
        
        const diffMs = end - start
        const hours = diffMs / (1000 * 60 * 60)
        
        if (entry.workType === 'night_shift') {
          nightShiftHours += hours
          if (compTimeOption.value && hours > 8) {
            compTimeHours += hours - 8
            nightShiftPay += 8 * payRates.baseRate * payRates.nightShiftMultiplier
          } else {
            nightShiftPay += hours * payRates.baseRate * payRates.nightShiftMultiplier
          }
        } else if (entry.workType === 'overtime') {
          overtimeHours += hours
          if (compTimeOption.value) {
            compTimeHours += hours
          } else {
            overtimePay += hours * payRates.baseRate * payRates.overtimeMultiplier
          }
        } else {
          regularHours += hours
          regularPay += hours * payRates.baseRate
        }
      })

      const totalHours = regularHours + nightShiftHours + overtimeHours
      const totalPay = regularPay + nightShiftPay + overtimePay

      return {
        regularHours,
        nightShiftHours,
        overtimeHours,
        totalHours,
        regularPay,
        nightShiftPay,
        overtimePay,
        totalPay,
        compTimeHours
      }
    })

    const calculatePay = () => {
      // This is handled by the computed property
    }

    const exportToCSV = () => {
      const csvContent = [
        ['Date', 'Start Time', 'End Time', 'Work Type', 'Billable', 'Hours', 'Pay'],
        ...timeEntries.value.map(entry => [
          entry.date,
          entry.startTime,
          entry.endTime,
          entry.workType,
          entry.billable,
          calculateDuration(entry),
          `$${calculateEntryPay(entry).toFixed(2)}`
        ])
      ].map(row => row.join(',')).join('\n')

      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `payroll-${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      window.URL.revokeObjectURL(url)
    }

    const generatePayslip = () => {
      const payslipData = {
        employee: 'Current User',
        period: new Date().toISOString().split('T')[0],
        ...payrollSummary.value,
        payRates: { ...payRates }
      }
      
      // This would generate a PDF payslip
      console.log('Generating payslip:', payslipData)
      alert('Payslip generation feature coming soon!')
    }

    return {
      payRates,
      timeEntries,
      compTimeOption,
      payrollSummary,
      addTimeEntry,
      removeTimeEntry,
      calculateDuration,
      calculateEntryPay,
      calculatePay,
      exportToCSV,
      generatePayslip
    }
  }
}
</script>
