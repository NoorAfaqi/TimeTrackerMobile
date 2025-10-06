import { createRouter, createWebHashHistory } from 'vue-router'

// Import views
import Charts from '../views/Charts.vue'
import ProfileSettings from '../views/ProfileSettings.vue'
import EmployeeDashboard from '../views/dashboards/EmployeeDashboard.vue'
import ManagerDashboard from '../views/dashboards/ManagerDashboard.vue'
import GeneralManagerDashboard from '../views/dashboards/GeneralManagerDashboard.vue'
import LoginPage from '../views/LoginPage.vue'
import RegisterPage from '../views/RegisterPage.vue'
import CreateUser from '../views/CreateUser.vue'
import TeamBoard from '../views/TeamBoard.vue'

// Import enhanced feature views
import PayrollCalculator from '../components/PayrollCalculator.vue'
import ScheduleManager from '../components/ScheduleManager.vue'
import AccessibilityManager from '../components/AccessibilityManager.vue'
import IntegrationManager from '../components/IntegrationManager.vue'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginPage
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterPage
  },
  {
    path: '/create-user',
    name: 'CreateUser',
    component: CreateUser
  },
  {
    path: '/dashboard/:userId',
    name: 'Dashboard',
    component: EmployeeDashboard,
    props: true
  },
  {
    path: '/profile-settings/:userId',
    name: 'ProfileSettings',
    component: ProfileSettings,
    props: true
  },
  {
    path: '/chart/:userId',
    name: 'Chart',
    component: Charts,
    props: true
  },
  {
    path: '/team-board/:userId',
    name: 'TeamBoard',
    component: TeamBoard,
    props: true
  },
  {
    path: '/manager-dashboard/:userId',
    name: 'ManagerDashboard',
    component: ManagerDashboard,
    props: true
  },
  {
    path: '/general-manager-dashboard/:userId',
    name: 'GeneralManagerDashboard',
    component: GeneralManagerDashboard,
    props: true
  },
  // Enhanced feature routes
  {
    path: '/payroll/:userId',
    name: 'PayrollCalculator',
    component: PayrollCalculator,
    props: true
  },
  {
    path: '/schedule/:userId',
    name: 'ScheduleManager',
    component: ScheduleManager,
    props: true
  },
  {
    path: '/accessibility/:userId',
    name: 'AccessibilityManager',
    component: AccessibilityManager,
    props: true
  },
  {
    path: '/integrations/:userId',
    name: 'IntegrationManager',
    component: IntegrationManager,
    props: true
  }
]

const router = createRouter({
  history: createWebHashHistory(), // Use hash mode for Cordova compatibility
  base: './', // Use relative base path for Cordova
  routes
})

// Navigation guard to redirect unauthenticated users to login
router.beforeEach((to, from, next) => {
  // Get auth state from localStorage or check if user is logged in
  // For now, we'll rely on the AppContent component to handle auth state
  // This guard can be enhanced later with proper auth state management
  
  // Allow access to login page without authentication
  if (to.name === 'Login') {
    next()
    return
  }
  
  // For all other routes, let the AppContent component handle auth
  next()
})

export default router
