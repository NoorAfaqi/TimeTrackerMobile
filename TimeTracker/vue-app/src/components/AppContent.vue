<template>
  <div>
    <LoginPage v-if="!auth.user.value" />
    <Layout 
      v-else 
      :current-view="currentView" 
      :current-tab="currentTab"
      @view-change="setCurrentView"
    >
      <router-view @tab-change="setCurrentTab" />
      <Toaster />
    </Layout>
  </div>
</template>

<script>
import { inject, ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import LoginPage from '../views/LoginPage.vue'
import Layout from './Layout.vue'
import Toaster from './ui/sonner.vue'

export default {
  name: 'AppContent',
  components: {
    LoginPage,
    Layout,
    Toaster
  },
  setup() {
    const auth = inject('auth')
    const route = useRoute()
    const currentTab = ref(null)

    // Get current view from route name
    const currentView = computed(() => {
      if (!route.name) return 'dashboard'
      
      switch (route.name) {
        case 'Dashboard':
        case 'ManagerDashboard':
        case 'GeneralManagerDashboard':
          return 'dashboard'
        case 'Chart':
          return 'charts'
        case 'TeamBoard':
          return 'teams'
        case 'ScheduleManager':
          return 'schedule'
        case 'PayrollCalculator':
          return 'payroll'
        case 'AccessibilityManager':
          return 'accessibility'
        case 'IntegrationManager':
          return 'integrations'
        case 'ProfileSettings':
          return 'profile'
        case 'CreateUser':
          return 'create-user'
        default:
          return 'dashboard'
      }
    })

    const setCurrentView = (view) => {
      // This is now handled by router navigation in Layout component
      console.log('View change requested:', view)
    }

    const setCurrentTab = (tab) => {
      currentTab.value = tab
    }

    return {
      auth,
      currentView,
      currentTab,
      setCurrentView,
      setCurrentTab
    }
  }
}
</script>