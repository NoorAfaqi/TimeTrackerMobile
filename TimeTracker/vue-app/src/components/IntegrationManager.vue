<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h2 class="text-2xl font-bold">Integration Manager</h2>
      <p class="text-muted-foreground">
        Manage integrations with external systems and automated triggers
      </p>
    </div>

    <!-- Bat-signal Integration -->
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Zap class="h-5 w-5" />
          Bat-signal Integration
        </CardTitle>
        <CardDescription>
          Configure automatic shift triggers based on emergency signals
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h4 class="font-medium">Emergency Response System</h4>
              <p class="text-sm text-gray-600">Automatically trigger shifts when Bat-signal is activated</p>
            </div>
            <label class="flex items-center">
              <input
                type="checkbox"
                v-model="batSignalSettings.enabled"
                @change="updateBatSignalSettings"
                class="mr-2"
              />
              Enable Integration
            </label>
          </div>

          <div v-if="batSignalSettings.enabled" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label for="responseTeam">Response Team</Label>
                <select
                  id="responseTeam"
                  v-model="batSignalSettings.responseTeam"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Team</option>
                  <option v-for="team in teams" :key="team.id" :value="team.id">
                    {{ team.name }}
                  </option>
                </select>
              </div>
              <div>
                <Label for="shiftDuration">Shift Duration (hours)</Label>
                <Input
                  id="shiftDuration"
                  type="number"
                  v-model="batSignalSettings.shiftDuration"
                  min="1"
                  max="24"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label for="workType">Work Type</Label>
                <select
                  id="workType"
                  v-model="batSignalSettings.workType"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="emergency">Emergency Response</option>
                  <option value="overtime">Overtime</option>
                  <option value="on_call">On-Call</option>
                </select>
              </div>
              <div>
                <Label for="priority">Priority Level</Label>
                <select
                  id="priority"
                  v-model="batSignalSettings.priority"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                  <option value="emergency">Emergency</option>
                </select>
              </div>
            </div>

            <div>
              <Label for="notificationMessage">Notification Message</Label>
              <textarea
                id="notificationMessage"
                v-model="batSignalSettings.notificationMessage"
                rows="3"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter the message to send to team members..."
              ></textarea>
            </div>

            <!-- Test Integration -->
            <div class="p-4 bg-yellow-50 rounded-lg">
              <h4 class="font-medium text-yellow-800 mb-2">Test Integration</h4>
              <p class="text-sm text-yellow-700 mb-3">
                Test the Bat-signal integration to ensure it's working correctly
              </p>
              <Button @click="testBatSignal" variant="outline" class="text-yellow-800 border-yellow-300">
                <Zap class="h-4 w-4 mr-2" />
                Test Bat-signal
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Payroll System Integration -->
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <DollarSign class="h-5 w-5" />
          Payroll System Integration
        </CardTitle>
        <CardDescription>
          Export time data to external payroll systems
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h4 class="font-medium">Payroll Export</h4>
              <p class="text-sm text-gray-600">Automatically export time data to payroll systems</p>
            </div>
            <label class="flex items-center">
              <input
                type="checkbox"
                v-model="payrollSettings.enabled"
                @change="updatePayrollSettings"
                class="mr-2"
              />
              Enable Export
            </label>
          </div>

          <div v-if="payrollSettings.enabled" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label for="payrollSystem">Payroll System</Label>
                <select
                  id="payrollSystem"
                  v-model="payrollSettings.system"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="adp">ADP</option>
                  <option value="paychex">Paychex</option>
                  <option value="quickbooks">QuickBooks</option>
                  <option value="custom">Custom API</option>
                </select>
              </div>
              <div>
                <Label for="exportFrequency">Export Frequency</Label>
                <select
                  id="exportFrequency"
                  v-model="payrollSettings.frequency"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="biweekly">Bi-weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>

            <div>
              <Label for="apiEndpoint">API Endpoint</Label>
              <Input
                id="apiEndpoint"
                v-model="payrollSettings.apiEndpoint"
                placeholder="https://api.payroll-system.com/export"
              />
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label for="apiKey">API Key</Label>
                <Input
                  id="apiKey"
                  type="password"
                  v-model="payrollSettings.apiKey"
                  placeholder="Enter API key"
                />
              </div>
              <div>
                <Label for="apiSecret">API Secret</Label>
                <Input
                  id="apiSecret"
                  type="password"
                  v-model="payrollSettings.apiSecret"
                  placeholder="Enter API secret"
                />
              </div>
            </div>

            <div class="flex gap-2">
              <Button @click="testPayrollConnection" variant="outline">
                <Wifi class="h-4 w-4 mr-2" />
                Test Connection
              </Button>
              <Button @click="exportPayrollData" variant="outline">
                <Download class="h-4 w-4 mr-2" />
                Export Now
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Notification System -->
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Bell class="h-5 w-5" />
          Notification System
        </CardTitle>
        <CardDescription>
          Configure automated notifications and alerts
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 class="font-medium mb-3">Email Notifications</h4>
              <div class="space-y-2">
                <label class="flex items-center">
                  <input
                    type="checkbox"
                    v-model="notificationSettings.email.missingClockIn"
                    class="mr-2"
                  />
                  Missing Clock In/Out
                </label>
                <label class="flex items-center">
                  <input
                    type="checkbox"
                    v-model="notificationSettings.email.scheduleChanges"
                    class="mr-2"
                  />
                  Schedule Changes
                </label>
                <label class="flex items-center">
                  <input
                    type="checkbox"
                    v-model="notificationSettings.email.approvalRequests"
                    class="mr-2"
                  />
                  Approval Requests
                </label>
                <label class="flex items-center">
                  <input
                    type="checkbox"
                    v-model="notificationSettings.email.complianceAlerts"
                    class="mr-2"
                  />
                  Compliance Alerts
                </label>
              </div>
            </div>

            <div>
              <h4 class="font-medium mb-3">SMS Notifications</h4>
              <div class="space-y-2">
                <label class="flex items-center">
                  <input
                    type="checkbox"
                    v-model="notificationSettings.sms.emergencyAlerts"
                    class="mr-2"
                  />
                  Emergency Alerts
                </label>
                <label class="flex items-center">
                  <input
                    type="checkbox"
                    v-model="notificationSettings.sms.scheduleReminders"
                    class="mr-2"
                  />
                  Schedule Reminders
                </label>
                <label class="flex items-center">
                  <input
                    type="checkbox"
                    v-model="notificationSettings.sms.overtimeAlerts"
                    class="mr-2"
                  />
                  Overtime Alerts
                </label>
                <label class="flex items-center">
                  <input
                    type="checkbox"
                    v-model="notificationSettings.sms.batSignal"
                    class="mr-2"
                  />
                  Bat-signal Activation
                </label>
              </div>
            </div>
          </div>

          <div class="p-4 bg-blue-50 rounded-lg">
            <h4 class="font-medium text-blue-800 mb-2">Notification Channels</h4>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label for="emailProvider">Email Provider</Label>
                <select
                  id="emailProvider"
                  v-model="notificationSettings.providers.email"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="smtp">SMTP</option>
                  <option value="sendgrid">SendGrid</option>
                  <option value="mailgun">Mailgun</option>
                  <option value="ses">AWS SES</option>
                </select>
              </div>
              <div>
                <Label for="smsProvider">SMS Provider</Label>
                <select
                  id="smsProvider"
                  v-model="notificationSettings.providers.sms"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="twilio">Twilio</option>
                  <option value="aws-sns">AWS SNS</option>
                  <option value="nexmo">Nexmo</option>
                </select>
              </div>
              <div>
                <Label for="pushProvider">Push Provider</Label>
                <select
                  id="pushProvider"
                  v-model="notificationSettings.providers.push"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="firebase">Firebase</option>
                  <option value="onesignal">OneSignal</option>
                  <option value="pusher">Pusher</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- System Health Monitoring -->
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Activity class="h-5 w-5" />
          System Health Monitoring
        </CardTitle>
        <CardDescription>
          Monitor system performance and integration health
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="p-4 bg-green-50 rounded-lg">
            <h4 class="font-medium text-green-800">API Status</h4>
            <div class="mt-2">
              <div class="flex justify-between text-sm">
                <span>Response Time:</span>
                <span class="font-mono">{{ systemHealth.apiResponseTime }}ms</span>
              </div>
              <div class="flex justify-between text-sm">
                <span>Uptime:</span>
                <span class="font-mono">{{ systemHealth.uptime }}%</span>
              </div>
              <div class="flex justify-between text-sm">
                <span>Status:</span>
                <span class="text-green-600 font-medium">Healthy</span>
              </div>
            </div>
          </div>

          <div class="p-4 bg-blue-50 rounded-lg">
            <h4 class="font-medium text-blue-800">Database</h4>
            <div class="mt-2">
              <div class="flex justify-between text-sm">
                <span>Connections:</span>
                <span class="font-mono">{{ systemHealth.dbConnections }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span>Query Time:</span>
                <span class="font-mono">{{ systemHealth.dbQueryTime }}ms</span>
              </div>
              <div class="flex justify-between text-sm">
                <span>Status:</span>
                <span class="text-blue-600 font-medium">Active</span>
              </div>
            </div>
          </div>

          <div class="p-4 bg-yellow-50 rounded-lg">
            <h4 class="font-medium text-yellow-800">Integrations</h4>
            <div class="mt-2">
              <div class="flex justify-between text-sm">
                <span>Active:</span>
                <span class="font-mono">{{ systemHealth.activeIntegrations }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span>Failed:</span>
                <span class="font-mono">{{ systemHealth.failedIntegrations }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span>Status:</span>
                <span class="text-yellow-600 font-medium">Warning</span>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-4">
          <Button @click="refreshSystemHealth" variant="outline">
            <RefreshCw class="h-4 w-4 mr-2" />
            Refresh Status
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'
import Card from './ui/card.vue'
import CardHeader from './ui/card-header.vue'
import CardTitle from './ui/card-title.vue'
import CardDescription from './ui/card-description.vue'
import CardContent from './ui/card-content.vue'
import Button from './ui/button.vue'
import Input from './ui/input.vue'
import Label from './ui/label.vue'
import { Zap, DollarSign, Bell, Activity, Wifi, Download, RefreshCw } from 'lucide-vue-next'

export default {
  name: 'IntegrationManager',
  components: {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    Button,
    Input,
    Label,
    Zap,
    DollarSign,
    Bell,
    Activity,
    Wifi,
    Download,
    RefreshCw
  },
  setup() {
    const teams = ref([
      { id: '1', name: 'Development Team' },
      { id: '2', name: 'Design Team' },
      { id: '3', name: 'Security Team' }
    ])

    const batSignalSettings = reactive({
      enabled: false,
      responseTeam: '',
      shiftDuration: 8,
      workType: 'emergency',
      priority: 'high',
      notificationMessage: 'Emergency response required. Please report to duty immediately.'
    })

    const payrollSettings = reactive({
      enabled: false,
      system: 'adp',
      frequency: 'weekly',
      apiEndpoint: '',
      apiKey: '',
      apiSecret: ''
    })

    const notificationSettings = reactive({
      email: {
        missingClockIn: true,
        scheduleChanges: true,
        approvalRequests: true,
        complianceAlerts: true
      },
      sms: {
        emergencyAlerts: true,
        scheduleReminders: false,
        overtimeAlerts: true,
        batSignal: true
      },
      providers: {
        email: 'smtp',
        sms: 'twilio',
        push: 'firebase'
      }
    })

    const systemHealth = reactive({
      apiResponseTime: 120,
      uptime: 99.9,
      dbConnections: 15,
      dbQueryTime: 45,
      activeIntegrations: 3,
      failedIntegrations: 1
    })

    const updateBatSignalSettings = () => {
      if (batSignalSettings.enabled) {
        console.log('Bat-signal integration enabled:', batSignalSettings)
        // This would save settings to backend
      }
    }

    const updatePayrollSettings = () => {
      if (payrollSettings.enabled) {
        console.log('Payroll integration enabled:', payrollSettings)
        // This would save settings to backend
      }
    }

    const testBatSignal = () => {
      alert('Testing Bat-signal integration... This would trigger a test shift assignment.')
      // This would send a test signal to the configured team
    }

    const testPayrollConnection = () => {
      alert('Testing payroll connection... This would verify API credentials.')
      // This would test the connection to the payroll system
    }

    const exportPayrollData = () => {
      alert('Exporting payroll data... This would send time data to the payroll system.')
      // This would export current time data to the configured payroll system
    }

    const refreshSystemHealth = () => {
      // Simulate refreshing system health data
      systemHealth.apiResponseTime = Math.floor(Math.random() * 100) + 50
      systemHealth.dbQueryTime = Math.floor(Math.random() * 50) + 20
      systemHealth.activeIntegrations = Math.floor(Math.random() * 5) + 1
      systemHealth.failedIntegrations = Math.floor(Math.random() * 3)
    }

    onMounted(() => {
      // Load saved integration settings
      const savedBatSignal = localStorage.getItem('batSignalSettings')
      if (savedBatSignal) {
        Object.assign(batSignalSettings, JSON.parse(savedBatSignal))
      }

      const savedPayroll = localStorage.getItem('payrollSettings')
      if (savedPayroll) {
        Object.assign(payrollSettings, JSON.parse(savedPayroll))
      }
    })

    return {
      teams,
      batSignalSettings,
      payrollSettings,
      notificationSettings,
      systemHealth,
      updateBatSignalSettings,
      updatePayrollSettings,
      testBatSignal,
      testPayrollConnection,
      exportPayrollData,
      refreshSystemHealth
    }
  }
}
</script>
