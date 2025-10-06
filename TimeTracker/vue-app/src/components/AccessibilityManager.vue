<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h2 class="text-2xl font-bold">Accessibility & Compliance</h2>
      <p class="text-muted-foreground">
        Manage accessibility features and compliance monitoring for all users
      </p>
    </div>

    <!-- Accessibility Settings -->
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Accessibility class="h-5 w-5" />
          Accessibility Settings
        </CardTitle>
        <CardDescription>
          Configure accessibility features for users with different needs
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Visual Accessibility -->
          <div class="space-y-4">
            <h4 class="font-medium">Visual Accessibility</h4>
            <div class="space-y-3">
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="accessibilitySettings.highContrast"
                  @change="applyAccessibilitySettings"
                  class="mr-2"
                />
                High Contrast Mode
              </label>
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="accessibilitySettings.largeText"
                  @change="applyAccessibilitySettings"
                  class="mr-2"
                />
                Large Text Mode
              </label>
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="accessibilitySettings.screenReader"
                  @change="applyAccessibilitySettings"
                  class="mr-2"
                />
                Screen Reader Support
              </label>
              <div class="flex items-center gap-2">
                <label for="fontSize">Font Size:</label>
                <input
                  id="fontSize"
                  type="range"
                  min="12"
                  max="24"
                  v-model="accessibilitySettings.fontSize"
                  @input="applyAccessibilitySettings"
                  class="flex-1"
                />
                <span class="text-sm">{{ accessibilitySettings.fontSize }}px</span>
              </div>
            </div>
          </div>

          <!-- Motor Accessibility -->
          <div class="space-y-4">
            <h4 class="font-medium">Motor Accessibility</h4>
            <div class="space-y-3">
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="accessibilitySettings.keyboardNavigation"
                  @change="applyAccessibilitySettings"
                  class="mr-2"
                />
                Enhanced Keyboard Navigation
              </label>
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="accessibilitySettings.voiceControl"
                  @change="applyAccessibilitySettings"
                  class="mr-2"
                />
                Voice Control Support
              </label>
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="accessibilitySettings.assistiveTouch"
                  @change="applyAccessibilitySettings"
                  class="mr-2"
                />
                Assistive Touch Support
              </label>
              <div class="flex items-center gap-2">
                <label for="clickDelay">Click Delay (ms):</label>
                <input
                  id="clickDelay"
                  type="range"
                  min="0"
                  max="1000"
                  step="100"
                  v-model="accessibilitySettings.clickDelay"
                  @input="applyAccessibilitySettings"
                  class="flex-1"
                />
                <span class="text-sm">{{ accessibilitySettings.clickDelay }}ms</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Language Support -->
        <div class="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 class="font-medium mb-3">Language Support</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label for="language">Interface Language</Label>
              <select
                id="language"
                v-model="accessibilitySettings.language"
                @change="applyAccessibilitySettings"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="it">Italian</option>
                <option value="pt">Portuguese</option>
                <option value="zh">Chinese</option>
                <option value="ja">Japanese</option>
                <option value="ko">Korean</option>
              </select>
            </div>
            <div>
              <Label for="timezone">Timezone</Label>
              <select
                id="timezone"
                v-model="accessibilitySettings.timezone"
                @change="applyAccessibilitySettings"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time</option>
                <option value="America/Chicago">Central Time</option>
                <option value="America/Denver">Mountain Time</option>
                <option value="America/Los_Angeles">Pacific Time</option>
                <option value="Europe/London">London</option>
                <option value="Europe/Paris">Paris</option>
                <option value="Asia/Tokyo">Tokyo</option>
              </select>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Compliance Monitoring -->
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Shield class="h-5 w-5" />
          Compliance Monitoring
        </CardTitle>
        <CardDescription>
          Monitor compliance with labor laws and regulations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="space-y-6">
          <!-- FLSA Compliance -->
          <div class="p-4 bg-green-50 rounded-lg">
            <h4 class="font-medium text-green-800 mb-3">FLSA Compliance</h4>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="text-center">
                <div class="text-2xl font-bold text-green-600">{{ flsaCompliance.overtimeViolations }}</div>
                <div class="text-sm text-green-700">Overtime Violations</div>
              </div>
              <div class="text-center">
                <div class="text-2xl font-bold text-green-600">{{ flsaCompliance.minimumWageViolations }}</div>
                <div class="text-sm text-green-700">Minimum Wage Violations</div>
              </div>
              <div class="text-center">
                <div class="text-2xl font-bold text-green-600">{{ flsaCompliance.recordKeepingViolations }}</div>
                <div class="text-sm text-green-700">Record Keeping Violations</div>
              </div>
            </div>
          </div>

          <!-- OSHA Compliance -->
          <div class="p-4 bg-blue-50 rounded-lg">
            <h4 class="font-medium text-blue-800 mb-3">OSHA Compliance</h4>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="text-center">
                <div class="text-2xl font-bold text-blue-600">{{ oshaCompliance.workplaceViolations }}</div>
                <div class="text-sm text-blue-700">Workplace Violations</div>
              </div>
              <div class="text-center">
                <div class="text-2xl font-bold text-blue-600">{{ oshaCompliance.safetyIncidents }}</div>
                <div class="text-sm text-blue-700">Safety Incidents</div>
              </div>
              <div class="text-center">
                <div class="text-2xl font-bold text-blue-600">{{ oshaCompliance.trainingCompliance }}</div>
                <div class="text-sm text-blue-700">Training Compliance %</div>
              </div>
            </div>
          </div>

          <!-- Audit Trail -->
          <div class="p-4 bg-gray-50 rounded-lg">
            <h4 class="font-medium mb-3">Audit Trail</h4>
            <div class="space-y-2 max-h-60 overflow-y-auto">
              <div v-for="audit in auditTrail" :key="audit.id" class="flex justify-between items-center p-2 border rounded">
                <div>
                  <div class="font-medium text-sm">{{ audit.action }}</div>
                  <div class="text-xs text-gray-600">{{ audit.user }} - {{ formatDate(audit.timestamp) }}</div>
                </div>
                <span :class="getAuditStatusClass(audit.status)">
                  {{ audit.status }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Mobile & Kiosk Support -->
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Smartphone class="h-5 w-5" />
          Mobile & Kiosk Support
        </CardTitle>
        <CardDescription>
          Configure mobile app and kiosk mode for different access methods
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Mobile App -->
          <div class="space-y-4">
            <h4 class="font-medium">Mobile App Features</h4>
            <div class="space-y-3">
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="mobileSettings.pushNotifications"
                  class="mr-2"
                />
                Push Notifications
              </label>
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="mobileSettings.offlineMode"
                  class="mr-2"
                />
                Offline Mode
              </label>
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="mobileSettings.biometricAuth"
                  class="mr-2"
                />
                Biometric Authentication
              </label>
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="mobileSettings.locationTracking"
                  class="mr-2"
                />
                Location-based Clock In/Out
              </label>
            </div>
          </div>

          <!-- Kiosk Mode -->
          <div class="space-y-4">
            <h4 class="font-medium">Kiosk Mode</h4>
            <div class="space-y-3">
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="kioskSettings.autoLogout"
                  class="mr-2"
                />
                Auto-logout after inactivity
              </label>
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="kioskSettings.simpleInterface"
                  class="mr-2"
                />
                Simplified Interface
              </label>
              <label class="flex items-center">
                <input
                  type="checkbox"
                  v-model="kioskSettings.voiceAnnouncements"
                  class="mr-2"
                />
                Voice Announcements
              </label>
              <div class="flex items-center gap-2">
                <label for="inactivityTimeout">Inactivity Timeout (minutes):</label>
                <input
                  id="inactivityTimeout"
                  type="number"
                  v-model="kioskSettings.inactivityTimeout"
                  min="1"
                  max="60"
                  class="w-20 px-2 py-1 border rounded"
                />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Training Modules -->
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <BookOpen class="h-5 w-5" />
          Training Modules
        </CardTitle>
        <CardDescription>
          Provide training materials for users unfamiliar with digital tools
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div v-for="module in trainingModules" :key="module.id" class="border rounded-lg p-4">
            <h4 class="font-medium mb-2">{{ module.title }}</h4>
            <p class="text-sm text-gray-600 mb-3">{{ module.description }}</p>
            <div class="flex items-center justify-between">
              <span :class="getModuleStatusClass(module.status)">
                {{ module.status }}
              </span>
              <Button size="sm" @click="startTraining(module.id)">
                {{ module.status === 'completed' ? 'Review' : 'Start' }}
              </Button>
            </div>
          </div>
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
import { Accessibility, Shield, Smartphone, BookOpen } from 'lucide-vue-next'

export default {
  name: 'AccessibilityManager',
  components: {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    Button,
    Input,
    Label,
    Accessibility,
    Shield,
    Smartphone,
    BookOpen
  },
  setup() {
    const accessibilitySettings = reactive({
      highContrast: false,
      largeText: false,
      screenReader: false,
      fontSize: 16,
      keyboardNavigation: true,
      voiceControl: false,
      assistiveTouch: false,
      clickDelay: 0,
      language: 'en',
      timezone: 'UTC'
    })

    const mobileSettings = reactive({
      pushNotifications: true,
      offlineMode: true,
      biometricAuth: true,
      locationTracking: false
    })

    const kioskSettings = reactive({
      autoLogout: true,
      simpleInterface: true,
      voiceAnnouncements: true,
      inactivityTimeout: 15
    })

    const flsaCompliance = reactive({
      overtimeViolations: 0,
      minimumWageViolations: 0,
      recordKeepingViolations: 0
    })

    const oshaCompliance = reactive({
      workplaceViolations: 0,
      safetyIncidents: 0,
      trainingCompliance: 95
    })

    const auditTrail = ref([
      {
        id: 1,
        action: 'User clocked in',
        user: 'John Doe',
        timestamp: new Date(),
        status: 'success'
      },
      {
        id: 2,
        action: 'Schedule approved',
        user: 'Manager Smith',
        timestamp: new Date(Date.now() - 3600000),
        status: 'success'
      },
      {
        id: 3,
        action: 'Overtime violation detected',
        user: 'System',
        timestamp: new Date(Date.now() - 7200000),
        status: 'warning'
      }
    ])

    const trainingModules = ref([
      {
        id: 1,
        title: 'Basic Time Tracking',
        description: 'Learn how to clock in and out, view your schedule',
        status: 'completed'
      },
      {
        id: 2,
        title: 'Mobile App Usage',
        description: 'Using the mobile app for time tracking',
        status: 'in_progress'
      },
      {
        id: 3,
        title: 'Accessibility Features',
        description: 'Using accessibility features and assistive technology',
        status: 'pending'
      },
      {
        id: 4,
        title: 'Manager Tools',
        description: 'Managing team schedules and approvals',
        status: 'pending'
      },
      {
        id: 5,
        title: 'Compliance Guidelines',
        description: 'Understanding labor laws and compliance requirements',
        status: 'pending'
      }
    ])

    const applyAccessibilitySettings = () => {
      // Apply accessibility settings to the DOM
      const root = document.documentElement
      
      if (accessibilitySettings.highContrast) {
        root.classList.add('high-contrast')
      } else {
        root.classList.remove('high-contrast')
      }
      
      if (accessibilitySettings.largeText) {
        root.classList.add('large-text')
      } else {
        root.classList.remove('large-text')
      }
      
      root.style.fontSize = `${accessibilitySettings.fontSize}px`
      
      // Apply language
      document.documentElement.lang = accessibilitySettings.language
    }

    const getAuditStatusClass = (status) => {
      switch (status) {
        case 'success': return 'text-green-600 bg-green-100 px-2 py-1 rounded text-xs'
        case 'warning': return 'text-yellow-600 bg-yellow-100 px-2 py-1 rounded text-xs'
        case 'error': return 'text-red-600 bg-red-100 px-2 py-1 rounded text-xs'
        default: return 'text-gray-600 bg-gray-100 px-2 py-1 rounded text-xs'
      }
    }

    const getModuleStatusClass = (status) => {
      switch (status) {
        case 'completed': return 'text-green-600 bg-green-100 px-2 py-1 rounded text-xs'
        case 'in_progress': return 'text-blue-600 bg-blue-100 px-2 py-1 rounded text-xs'
        case 'pending': return 'text-gray-600 bg-gray-100 px-2 py-1 rounded text-xs'
        default: return 'text-gray-600 bg-gray-100 px-2 py-1 rounded text-xs'
      }
    }

    const formatDate = (date) => {
      return new Date(date).toLocaleString()
    }

    const startTraining = (moduleId) => {
      const module = trainingModules.value.find(m => m.id === moduleId)
      if (module) {
        alert(`Starting training: ${module.title}`)
        // This would open the training module
      }
    }

    onMounted(() => {
      // Load saved accessibility settings from localStorage
      const savedSettings = localStorage.getItem('accessibilitySettings')
      if (savedSettings) {
        Object.assign(accessibilitySettings, JSON.parse(savedSettings))
        applyAccessibilitySettings()
      }
    })

    return {
      accessibilitySettings,
      mobileSettings,
      kioskSettings,
      flsaCompliance,
      oshaCompliance,
      auditTrail,
      trainingModules,
      applyAccessibilitySettings,
      getAuditStatusClass,
      getModuleStatusClass,
      formatDate,
      startTraining
    }
  }
}
</script>

<style scoped>
.high-contrast {
  --background: #000000;
  --foreground: #ffffff;
  --primary: #ffff00;
  --secondary: #00ffff;
}

.large-text {
  font-size: 1.2em;
}
</style>
