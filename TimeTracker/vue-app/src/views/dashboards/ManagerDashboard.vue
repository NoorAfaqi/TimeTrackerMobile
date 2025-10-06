<template>
  <div class="p-6 space-y-6">
    <!-- Header -->
    <div>
      <h2 class="text-2xl font-bold">Team Analytics</h2>
      <p class="text-muted-foreground">
        Overview of your team's working hours and productivity
      </p>
    </div>

    <!-- Team Stats -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card>
        <div class="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
          <h3 class="text-sm font-medium">Team Members</h3>
          <Users class="h-4 w-4 text-muted-foreground" />
        </div>
        <CardContent>
          <div class="text-2xl font-bold">{{ teamMembers.length }}</div>
          <p class="text-xs text-muted-foreground">
            Active team members
          </p>
        </CardContent>
      </Card>

      <Card>
        <div class="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
          <h3 class="text-sm font-medium">Total Hours</h3>
          <Clock class="h-4 w-4 text-muted-foreground" />
        </div>
        <CardContent>
          <div class="text-2xl font-bold">{{ totalTeamHours }}h</div>
          <p class="text-xs text-muted-foreground">
            This week
          </p>
        </CardContent>
      </Card>

      <Card>
        <div class="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
          <h3 class="text-sm font-medium">Average Hours</h3>
          <TrendingUp class="h-4 w-4 text-muted-foreground" />
        </div>
        <CardContent>
          <div class="text-2xl font-bold">{{ averageTeamHours.toFixed(1) }}h</div>
          <p class="text-xs text-muted-foreground">
            Per team member
          </p>
        </CardContent>
      </Card>
    </div>

    <!-- Filters -->
    <Card>
      <CardHeader>
        <CardTitle>Team Filters</CardTitle>
        <CardDescription>Select team members to view specific analytics</CardDescription>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-2">
          <div 
            v-for="member in teamMembers" 
            :key="member.id"
            @click="toggleUserSelection(member.id)"
            :class="[
              'inline-flex items-center px-3 py-1 rounded-full text-sm cursor-pointer transition-colors',
              selectedUsers.includes(member.id)
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            ]"
          >
            {{ member.firstName }} {{ member.lastName }}
            <span 
              :class="[
                'ml-2 px-1.5 py-0.5 rounded text-xs',
                member.role === 'manager' 
                  ? 'bg-blue-100 text-blue-800' 
                  : 'bg-gray-100 text-gray-800'
              ]"
            >
              {{ getRoleDisplayName(member.role) }}
            </span>
          </div>
        </div>
        <div v-if="selectedUsers.length > 0" class="mt-3">
          <button 
            @click="clearSelection"
            class="text-sm text-muted-foreground hover:text-foreground"
          >
            Clear selection
          </button>
        </div>
      </CardContent>
    </Card>

    <!-- Charts -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Weekly Hours by Team Member</CardTitle>
          <CardDescription>
            Total hours worked this week
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div class="h-80 w-full">
            <div class="space-y-3">
              <div v-for="item in barChartData" :key="item.name" class="flex items-center">
                <div class="w-20 text-sm">{{ item.name }}</div>
                <div class="flex-1 mx-3">
                  <div class="w-full bg-gray-200 rounded-full h-6">
                    <div 
                      class="bg-blue-600 h-6 rounded-full flex items-center justify-center text-white text-xs"
                      :style="{ width: `${Math.min(100, (item.hours / 50) * 100)}%` }"
                    >
                      {{ item.hours }}h
                    </div>
                  </div>
                </div>
                <span 
                  :class="[
                    'text-xs px-2 py-1 rounded',
                    item.role === 'manager' 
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
          <CardTitle>Team Performance Overview</CardTitle>
          <CardDescription>
            Hours distribution across team members
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div class="h-80 w-full flex items-center justify-center">
            <div class="text-center">
              <div class="text-4xl font-bold text-primary mb-2">{{ totalTeamHours }}h</div>
              <div class="text-sm text-muted-foreground mb-4">Total Team Hours</div>
              <div class="space-y-2">
                <div class="flex justify-between text-sm">
                  <span>Average per member:</span>
                  <span class="font-medium">{{ averageTeamHours.toFixed(1) }}h</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span>Team members:</span>
                  <span class="font-medium">{{ filteredData.length }}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Timesheet Approvals -->
    <TimesheetApproval />

    <!-- Schedule Management -->
    <ScheduleManager />

    <!-- Team Members Details -->
    <Card>
      <CardHeader>
        <CardTitle>Team Members Details</CardTitle>
        <CardDescription>
          Detailed view of each team member's working hours
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="space-y-4">
          <div v-for="wh in filteredData" :key="wh.userId" class="border rounded-lg p-4">
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-3">
                <div class="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                  <span class="text-sm font-medium">
                    {{ wh.userName.split(' ').map(n => n[0]).join('') }}
                  </span>
                </div>
                <div>
                  <div class="font-medium">{{ wh.userName }}</div>
                  <div class="text-sm text-muted-foreground">{{ getRoleDisplayName(wh.role) }}</div>
                </div>
              </div>
              <div class="text-right">
                <div class="text-lg font-semibold">{{ wh.totalHours }}h</div>
                <div class="text-sm text-muted-foreground">Total hours</div>
              </div>
            </div>
            <div class="grid grid-cols-5 gap-2">
              <div v-for="(hours, index) in wh.weeklyHours" :key="index" class="text-center">
                <div class="text-xs text-muted-foreground mb-1">
                  {{ ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][index] }}
                </div>
                <div class="text-sm font-medium">{{ hours }}h</div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<script>
import { inject, ref, computed, onMounted } from 'vue'
import Card from '../../components/ui/card.vue'
import CardHeader from '../../components/ui/card-header.vue'
import CardTitle from '../../components/ui/card-title.vue'
import CardDescription from '../../components/ui/card-description.vue'
import CardContent from '../../components/ui/card-content.vue'
import { Users, Clock, TrendingUp } from 'lucide-vue-next'
import TimesheetApproval from '../../components/TimesheetApproval.vue'
import ScheduleManager from '../../components/ScheduleManager.vue'
import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, ArcElement } from 'chart.js'
import { Bar, Pie } from 'vue-chartjs'
import { usersApi } from '../../api/users.js'
import { clocksApi } from '../../api/clocks.js'

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, ArcElement)

const mockUsers = [
  {
    id: '1',
    firstName: 'Alex',
    lastName: 'Johnson',
    email: 'alex@company.com',
    role: 'employee',
    avatar: 'https://images.unsplash.com/photo-1701463387028-3947648f1337?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBidXNpbmVzcyUyMGF2YXRhcnxlbnwxfHx8fDE3NTg4NjM2OTl8MA&ixlib=rb-4.1.0&q=80&w=150',
    address: '123 Main St, City, State',
    teamId: 'team1'
  },
  {
    id: '2',
    firstName: 'Sarah',
    lastName: 'Wilson',
    email: 'sarah@company.com',
    role: 'manager',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=150&h=150&fit=crop&face=true',
    address: '456 Oak Ave, City, State',
    teamId: 'team1'
  },
  {
    id: '4',
    firstName: 'Emma',
    lastName: 'Davis',
    email: 'emma@company.com',
    role: 'employee',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b647?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=150&h=150&fit=crop&face=true',
    address: '321 Elm St, City, State',
    teamId: 'team1'
  }
]

const mockTeams = [
  {
    id: 'team1',
    name: 'Development Team',
    managerId: '2',
    members: mockUsers.filter(u => u.teamId === 'team1')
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
  }
]

export default {
  name: 'ManagerDashboard',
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
    Bar,
    Pie,
    TimesheetApproval,
    ScheduleManager
  },
  setup() {
    const auth = inject('auth')
    const selectedUsers = ref([])

    const userTeam = computed(() => {
      return mockTeams.find(team => team.managerId === auth.user.value.id)
    })

    const teamMembers = computed(() => {
      return userTeam.value ? userTeam.value.members : []
    })

    const teamWorkingHours = computed(() => {
      return mockWorkingHours.filter(wh => 
        teamMembers.value.some(member => member.id === wh.userId)
      )
    })

    const filteredData = computed(() => {
      return selectedUsers.value.length > 0 
        ? teamWorkingHours.value.filter(wh => selectedUsers.value.includes(wh.userId))
        : teamWorkingHours.value
    })

    const barChartData = computed(() => {
      return filteredData.value.map(wh => ({
        name: wh.userName.split(' ')[0],
        hours: wh.totalHours,
        role: wh.role
      }))
    })

    const totalTeamHours = computed(() => {
      return filteredData.value.reduce((sum, wh) => sum + wh.totalHours, 0)
    })

    const averageTeamHours = computed(() => {
      return filteredData.value.length > 0 ? totalTeamHours.value / filteredData.value.length : 0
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

    return {
      selectedUsers,
      teamMembers,
      filteredData,
      barChartData,
      totalTeamHours,
      averageTeamHours,
      toggleUserSelection,
      clearSelection,
      getRoleDisplayName
    }
  }
}
</script>