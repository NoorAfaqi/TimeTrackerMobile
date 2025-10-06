<template>
  <div class="flex h-screen w-full">
    <!-- Mobile Overlay -->
    <div 
      v-if="isMobileMenuOpen"
      @click="closeMobileMenu"
      class="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
    ></div>

    <!-- Sidebar -->
    <div 
      :class="[
        'fixed lg:static inset-y-0 left-0 z-50 lg:z-auto',
        'w-64 bg-sidebar border-r border-sidebar-border',
        'transform transition-transform duration-300 ease-in-out',
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      ]"
    >
      <div class="p-4 border-b border-sidebar-border">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <Clock class="h-6 w-6 text-primary" />
            <span class="font-semibold text-sidebar-foreground">Time-Manager</span>
          </div>
          <button 
            @click="closeMobileMenu"
            class="lg:hidden p-1 rounded-md hover:bg-sidebar-accent"
          >
            <X class="h-5 w-5 text-sidebar-foreground" />
          </button>
        </div>
      </div>
      
      <div class="p-4">
        <div class="space-y-1">
          <p class="text-xs font-medium text-sidebar-foreground/70 mb-2">Navigation</p>
          <div 
            v-for="item in navigationItems" 
            :key="item.id"
            @click="handleNavigationClick(item.id)"
            :class="[
              'flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer transition-all duration-200',
              'hover:scale-[1.02] active:scale-[0.98]',
              currentView === item.id 
                ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm' 
                : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
            ]"
          >
            <component :is="item.icon" class="h-4 w-4 flex-shrink-0" />
            <span class="font-medium">{{ item.label }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="flex-1 flex flex-col lg:ml-0">
      <!-- Top Navigation Bar -->
      <header class="border-b bg-background px-4 lg:px-6 py-3 sticky top-0 z-30">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-4">
            <button 
              @click="openMobileMenu"
              class="lg:hidden p-2 rounded-md hover:bg-muted"
            >
              <Menu class="h-5 w-5" />
            </button>
            <div class="flex flex-col gap-1">
              <h1 class="text-lg font-semibold capitalize">
                {{ getPageTitle(currentView) }}
              </h1>
              <Breadcrumb :current-view="currentView" :current-tab="currentTab" />
            </div>
          </div>
          
          <div class="flex items-center gap-3">
            <NotificationCenter />
            <UserProfileDropdown @view-change="handleDropdownNavigation" />
          </div>
        </div>
      </header>

      <!-- Page Content -->
      <main class="flex-1 overflow-auto bg-gradient-to-br from-blue-50 to-indigo-100">
        <div class="min-h-full">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>

<script>
import { inject, computed, ref, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import UserProfileDropdown from './UserProfileDropdown.vue'
import Breadcrumb from './Breadcrumb.vue'
import NotificationCenter from './NotificationCenter.vue'
import { Clock, Home, Users, BarChart, DollarSign, Calendar, Accessibility, Settings, Menu, X } from 'lucide-vue-next'

export default {
  name: 'Layout',
  components: {
    UserProfileDropdown,
    Breadcrumb,
    NotificationCenter,
    Clock,
    Home,
    Users,
    BarChart,
    DollarSign,
    Calendar,
    Accessibility,
    Settings,
    Menu,
    X
  },
  props: {
    currentView: {
      type: String,
      required: true
    },
    currentTab: {
      type: String,
      default: null
    }
  },
  emits: ['view-change'],
  setup(props, { emit }) {
    const auth = inject('auth')
    const router = useRouter()
    const route = useRoute()
    const isMobileMenuOpen = ref(false)

    const navigationItems = computed(() => {
      const baseItems = [
        { id: 'dashboard', label: 'Dashboard', icon: Home },
        { id: 'charts', label: 'Charts', icon: BarChart }
      ]

      // Manager-specific navigation
      if (auth.user.value && auth.user.value.role === 'manager') {
        baseItems.push({ id: 'teams', label: 'Teams', icon: Users })
        baseItems.push({ id: 'schedule', label: 'Schedule', icon: Calendar })
        baseItems.push({ id: 'create-user', label: 'Create User', icon: Users })
      }

      // General Manager-specific navigation
      if (auth.user.value && auth.user.value.role === 'general_manager') {
        baseItems.push({ id: 'teams', label: 'Teams', icon: Users })
        baseItems.push({ id: 'schedule', label: 'Schedule', icon: Calendar })
        baseItems.push({ id: 'payroll', label: 'Payroll', icon: DollarSign })
        baseItems.push({ id: 'accessibility', label: 'Accessibility', icon: Accessibility })
        baseItems.push({ id: 'integrations', label: 'Integrations', icon: Settings })
        baseItems.push({ id: 'create-user', label: 'Create User', icon: Users })
      }

      return baseItems
    })

    const handleNavigationClick = (viewId) => {
      if (auth.user.value) {
        const userId = auth.user.value.id || auth.user.value.userId || '1'
        
        switch (viewId) {
          case 'dashboard':
            // Route based on user role
            if (auth.user.value.role === 'manager') {
              router.push(`/manager-dashboard/${userId}`)
            } else if (auth.user.value.role === 'general_manager') {
              router.push(`/general-manager-dashboard/${userId}`)
            } else {
              router.push(`/dashboard/${userId}`)
            }
            break
          case 'charts':
            router.push(`/chart/${userId}`)
            break
          case 'teams':
            router.push(`/team-board/${userId}`)
            break
          case 'schedule':
            router.push(`/schedule/${userId}`)
            break
          case 'payroll':
            router.push(`/payroll/${userId}`)
            break
          case 'accessibility':
            router.push(`/accessibility/${userId}`)
            break
          case 'integrations':
            router.push(`/integrations/${userId}`)
            break
          case 'create-user':
            router.push('/create-user')
            break
          case 'profile':
            router.push(`/profile-settings/${userId}`)
            break
        }
      }
      emit('view-change', viewId)
    }

    const handleDropdownNavigation = (viewId) => {
      handleNavigationClick(viewId)
    }

    // Mobile menu functions
    const openMobileMenu = () => {
      isMobileMenuOpen.value = true
    }

    const closeMobileMenu = () => {
      isMobileMenuOpen.value = false
    }

    // Improved page title logic
    const getPageTitle = (view) => {
      const titles = {
        dashboard: 'Dashboard',
        charts: 'Analytics',
        teams: 'Team Management',
        schedule: 'Schedule',
        payroll: 'Payroll',
        accessibility: 'Accessibility',
        integrations: 'Integrations',
        'create-user': 'Create User',
        profile: 'Profile Settings'
      }
      return titles[view] || view.charAt(0).toUpperCase() + view.slice(1)
    }

    // Close mobile menu on route change
    const closeMobileMenuOnRouteChange = () => {
      closeMobileMenu()
    }

    onMounted(() => {
      router.afterEach(closeMobileMenuOnRouteChange)
    })

    // Close mobile menu on escape key
    const handleEscapeKey = (event) => {
      if (event.key === 'Escape' && isMobileMenuOpen.value) {
        closeMobileMenu()
      }
    }

    onMounted(() => {
      document.addEventListener('keydown', handleEscapeKey)
    })

    onUnmounted(() => {
      document.removeEventListener('keydown', handleEscapeKey)
    })

    return {
      navigationItems,
      isMobileMenuOpen,
      handleNavigationClick,
      handleDropdownNavigation,
      openMobileMenu,
      closeMobileMenu,
      getPageTitle
    }
  }
}
</script>