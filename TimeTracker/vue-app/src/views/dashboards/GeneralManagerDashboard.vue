<template>
  <div class="p-6 space-y-6">
    <!-- Header -->
    <div>
      <h2 class="text-2xl font-bold">Organization Analytics</h2>
      <p class="text-muted-foreground">
        Organization-wide overview of working hours and team performance
      </p>
    </div>

    <!-- Organization Stats -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <Card>
        <div class="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
          <h3 class="text-sm font-medium">Total Employees</h3>
          <Users class="h-4 w-4 text-muted-foreground" />
        </div>
        <CardContent>
          <div class="text-2xl font-bold">{{ allUsers.length }}</div>
          <p class="text-xs text-muted-foreground">
            Active employees
          </p>
        </CardContent>
      </Card>

      <Card>
        <div class="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
          <h3 class="text-sm font-medium">Teams</h3>
          <Building class="h-4 w-4 text-muted-foreground" />
        </div>
        <CardContent>
          <div class="text-2xl font-bold">{{ mockTeams.length }}</div>
          <p class="text-xs text-muted-foreground">
            Active teams
          </p>
        </CardContent>
      </Card>

      <Card>
        <div class="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
          <h3 class="text-sm font-medium">Total Hours</h3>
          <Clock class="h-4 w-4 text-muted-foreground" />
        </div>
        <CardContent>
          <div class="text-2xl font-bold">{{ totalOrgHours }}h</div>
          <p class="text-xs text-muted-foreground">
            Organization total
          </p>
        </CardContent>
      </Card>

      <Card>
        <div class="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
          <h3 class="text-sm font-medium">Average Hours</h3>
          <TrendingUp class="h-4 w-4 text-muted-foreground" />
        </div>
        <CardContent>
          <div class="text-2xl font-bold">{{ averageOrgHours.toFixed(1) }}h</div>
          <p class="text-xs text-muted-foreground">
            Per employee
          </p>
        </CardContent>
      </Card>
    </div>

    <!-- Filters and Controls -->
    <Card>
      <CardHeader>
        <CardTitle>Analytics Filters</CardTitle>
        <CardDescription>Filter data by role and select specific employees</CardDescription>
      </CardHeader>
      <CardContent>
        <div class="space-y-4">
          <!-- View Mode Selection -->
          <div class="flex gap-2">
            <button 
              @click="viewMode = 'all'"
              :class="[
                'px-3 py-1 rounded text-sm',
                viewMode === 'all' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              ]"
            >
              All Employees
            </button>
            <button 
              @click="viewMode = 'managers'"
              :class="[
                'px-3 py-1 rounded text-sm',
                viewMode === 'managers' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              ]"
            >
              Managers Only
            </button>
          </div>
          
          <!-- User Selection -->
          <div class="flex flex-wrap gap-2">
            <div 
              v-for="wh in filteredByRole" 
              :key="wh.userId"
              @click="toggleUserSelection(wh.userId)"
              :class="[
                'inline-flex items-center px-3 py-1 rounded-full text-sm cursor-pointer transition-colors',
                selectedUsers.includes(wh.userId)
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              ]"
            >
              {{ wh.userName }}
              <span 
                :class="[
                  'ml-2 px-1.5 py-0.5 rounded text-xs',
                  wh.role === 'manager' || wh.role === 'general_manager'
                    ? 'bg-blue-100 text-blue-800' 
                    : 'bg-gray-100 text-gray-800'
                ]"
              >
                {{ getRoleDisplayName(wh.role) }}
              </span>
            </div>
          </div>
          
          <div v-if="selectedUsers.length > 0" class="mt-3">
            <button 
              @click="clearSelection"
              class="text-sm text-muted-foreground hover:text-foreground"
            >
              Clear selection ({{ selectedUsers.length }} selected)
            </button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Charts -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Hours Distribution</CardTitle>
          <CardDescription>
            Total hours worked by each employee
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div class="h-80 w-full">
            <div class="space-y-3">
              <div v-for="item in barChartData" :key="item.name" class="flex items-center">
                <div class="w-24 text-sm">{{ item.name }}</div>
                <div class="flex-1 mx-3">
                  <div class="w-full bg-gray-200 rounded-full h-6">
                    <div 
                      :class="[
                        'h-6 rounded-full flex items-center justify-center text-white text-xs',
                        item.role === 'manager' || item.role === 'general_manager' 
                          ? 'bg-blue-600' 
                          : 'bg-green-600'
                      ]"
                      :style="{ width: `${Math.min(100, (item.hours / 50) * 100)}%` }"
                    >
                      {{ item.hours }}h
                    </div>
                  </div>
                </div>
                <span 
                  :class="[
                    'text-xs px-2 py-1 rounded',
                    item.role === 'manager' || item.role === 'general_manager'
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-gray-100 text-gray-800'
                  ]"
                >
                  {{ getRoleDisplayName(item.role) }}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Organization Overview</CardTitle>
          <CardDescription>
            Key metrics and performance indicators
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div class="h-80 w-full flex items-center justify-center">
            <div class="text-center space-y-6">
              <div>
                <div class="text-4xl font-bold text-primary mb-2">{{ totalOrgHours }}h</div>
                <div class="text-sm text-muted-foreground">Total Organization Hours</div>
              </div>
              
              <div class="grid grid-cols-2 gap-4 text-sm">
                <div class="text-center">
                  <div class="text-2xl font-bold text-blue-600">{{ managerCount }}</div>
                  <div class="text-muted-foreground">Managers</div>
                </div>
                <div class="text-center">
                  <div class="text-2xl font-bold text-green-600">{{ employeeCount }}</div>
                  <div class="text-muted-foreground">Employees</div>
                </div>
              </div>
              
              <div class="space-y-2">
                <div class="flex justify-between text-sm">
                  <span>Average per employee:</span>
                  <span class="font-medium">{{ averageOrgHours.toFixed(1) }}h</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span>Filtered employees:</span>
                  <span class="font-medium">{{ filteredData.length }}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Team Breakdown -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card v-for="team in mockTeams" :key="team.id">
        <CardHeader>
          <CardTitle>{{ team.name }}</CardTitle>
          <CardDescription>
            Team performance and member details
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div class="space-y-4">
            <div class="flex justify-between text-sm">
              <span>Team members:</span>
              <span class="font-medium">{{ team.members.length }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span>Total hours:</span>
              <span class="font-medium">{{ getTeamTotalHours(team.id) }}h</span>
            </div>
            <div class="flex justify-between text-sm">
              <span>Average per member:</span>
              <span class="font-medium">{{ getTeamAverageHours(team.id) }}h</span>
            </div>
            
            <div class="pt-2 border-t">
              <div class="text-sm font-medium mb-2">Team Members:</div>
              <div class="space-y-2">
                <div v-for="member in team.members" :key="member.id" class="flex justify-between text-sm">
                  <span>{{ member.firstName }} {{ member.lastName }}</span>
                  <span 
                    :class="[
                      'px-2 py-1 rounded text-xs',
                      member.role === 'manager' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-gray-100 text-gray-800'
                    ]"
                  >
                    {{ getRoleDisplayName(member.role) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Payroll Calculator -->
    <PayrollCalculator />

    <!-- Accessibility & Compliance -->
    <AccessibilityManager />

    <!-- Integration Manager -->
    <IntegrationManager />
  </div>
</template>

<script>
import { inject, ref, computed } from 'vue'
import Card from '../../components/ui/card.vue'
import CardHeader from '../../components/ui/card-header.vue'
import CardTitle from '../../components/ui/card-title.vue'
import CardDescription from '../../components/ui/card-description.vue'
import CardContent from '../../components/ui/card-content.vue'
import { Users, Clock, TrendingUp, Building } from 'lucide-vue-next'
import PayrollCalculator from '../../components/PayrollCalculator.vue'
import AccessibilityManager from '../../components/AccessibilityManager.vue'
import IntegrationManager from '../../components/IntegrationManager.vue'

// Mock data
const allUsers = [
  {
    id: '1',
    firstName: 'Alex',
    lastName: 'Johnson',
    email: 'alex@company.com',
    role: 'employee',
    teamId: 'team1'
  },
  {
    id: '2',
    firstName: 'Sarah',
    lastName: 'Wilson',
    email: 'sarah@company.com',
    role: 'manager',
    teamId: 'team1'
  },
  {
    id: '3',
    firstName: 'Michael',
    lastName: 'Brown',
    email: 'michael@company.com',
    role: 'general_manager'
  },
  {
    id: '4',
    firstName: 'Emma',
    lastName: 'Davis',
    email: 'emma@company.com',
    role: 'employee',
    teamId: 'team1'
  },
  {
    id: '5',
    firstName: 'James',
    lastName: 'Miller',
    email: 'james@company.com',
    role: 'employee',
    teamId: 'team2'
  },
  {
    id: '6',
    firstName: 'Lisa',
    lastName: 'Garcia',
    email: 'lisa@company.com',
    role: 'manager',
    teamId: 'team2'
  }
]

const mockTeams = [
  {
    id: 'team1',
    name: 'Development Team',
    managerId: '2',
    members: allUsers.filter(u => u.teamId === 'team1')
  },
  {
    id: 'team2',
    name: 'Design Team',
    managerId: '6',
    members: allUsers.filter(u => u.teamId === 'team2')
  }
]

const mockWorkingHours = [
  {
    userId: '1',
    userName: 'Alex Johnson',
    role: 'employee',
    totalHours: 42.5,
    weeklyHours: [8.5, 8.5, 8, 8.5, 9],
    teamId: 'team1'
  },
  {
    userId: '2',
    userName: 'Sarah Wilson',
    role: 'manager',
    totalHours: 45,
    weeklyHours: [9, 9, 8.5, 9, 9.5],
    teamId: 'team1'
  },
  {
    userId: '4',
    userName: 'Emma Davis',
    role: 'employee',
    totalHours: 40,
    weeklyHours: [8, 8, 8, 8, 8],
    teamId: 'team1'
  },
  {
    userId: '5',
    userName: 'James Miller',
    role: 'employee',
    totalHours: 38.5,
    weeklyHours: [7.5, 8, 8, 7.5, 7.5],
    teamId: 'team2'
  },
  {
    userId: '6',
    userName: 'Lisa Garcia',
    role: 'manager',
    totalHours: 43,
    weeklyHours: [8.5, 8.5, 9, 8.5, 8.5],
    teamId: 'team2'
  }
]

export default {
  name: 'GeneralManagerDashboard',
  props: {
    userId: {
      type: String,
      required: true
    }
  },
  components: {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    Users,
    Clock,
    TrendingUp,
    Building,
    PayrollCalculator,
    AccessibilityManager,
    IntegrationManager
  },
  setup() {
    const auth = inject('auth')
    const selectedUsers = ref([])
    const viewMode = ref('all')

    const filteredByRole = computed(() => {
      return viewMode.value === 'managers' 
        ? mockWorkingHours.filter(wh => wh.role === 'manager' || wh.role === 'general_manager')
        : mockWorkingHours
    })

    const filteredData = computed(() => {
      return selectedUsers.value.length > 0 
        ? filteredByRole.value.filter(wh => selectedUsers.value.includes(wh.userId))
        : filteredByRole.value
    })

    const barChartData = computed(() => {
      return filteredData.value.map(wh => ({
        name: wh.userName.split(' ')[0],
        hours: wh.totalHours,
        role: wh.role,
        fullName: wh.userName
      }))
    })

    const totalOrgHours = computed(() => {
      return filteredData.value.reduce((sum, wh) => sum + wh.totalHours, 0)
    })

    const averageOrgHours = computed(() => {
      return filteredData.value.length > 0 ? totalOrgHours.value / filteredData.value.length : 0
    })

    const managerCount = computed(() => {
      return allUsers.filter(u => u.role === 'manager' || u.role === 'general_manager').length
    })

    const employeeCount = computed(() => {
      return allUsers.filter(u => u.role === 'employee').length
    })

    const toggleUserSelection = (userId) => {
      if (selectedUsers.value.includes(userId)) {
        selectedUsers.value = selectedUsers.value.filter(id => id !== userId)
      } else {
        selectedUsers.value = [...selectedUsers.value, userId]
      }
    }

    const clearSelection = () => {
      selectedUsers.value = []
    }

    const getRoleDisplayName = (role) => {
      switch (role) {
        case 'employee':
          return 'Employee'
        case 'manager':
          return 'Manager'
        case 'general_manager':
          return 'General Manager'
        default:
          return role
      }
    }

    const getTeamTotalHours = (teamId) => {
      const teamHours = mockWorkingHours.filter(wh => wh.teamId === teamId)
      return teamHours.reduce((sum, wh) => sum + wh.totalHours, 0)
    }

    const getTeamAverageHours = (teamId) => {
      const teamHours = mockWorkingHours.filter(wh => wh.teamId === teamId)
      return teamHours.length > 0 ? (getTeamTotalHours(teamId) / teamHours.length).toFixed(1) : '0.0'
    }

    return {
      allUsers,
      mockTeams,
      selectedUsers,
      viewMode,
      filteredByRole,
      filteredData,
      barChartData,
      totalOrgHours,
      averageOrgHours,
      managerCount,
      employeeCount,
      toggleUserSelection,
      clearSelection,
      getRoleDisplayName,
      getTeamTotalHours,
      getTeamAverageHours
    }
  }
}
</script>