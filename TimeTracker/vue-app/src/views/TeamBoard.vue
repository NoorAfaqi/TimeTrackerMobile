<template>
  <div class="p-6 space-y-6">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <div>
        <h2 class="text-2xl font-bold">Team Management</h2>
        <p class="text-muted-foreground">
          Manage teams and team members
        </p>
      </div>
      
      <Button 
        v-if="isGeneralManager" 
        @click="isAddTeamModalOpen = true"
        class="flex items-center gap-2"
      >
        <Plus class="h-4 w-4" />
        Add Team
      </Button>
    </div>

    <!-- Teams Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card v-for="team in teamsToShow" :key="team.id">
        <CardHeader>
          <div class="flex justify-between items-start">
            <div>
              <CardTitle class="flex items-center gap-2">
                <Users class="h-5 w-5" />
                {{ team.name }}
              </CardTitle>
              <CardDescription>
                {{ team.members.length }} team members
              </CardDescription>
            </div>
            
            <div class="relative">
              <Button 
                variant="ghost" 
                size="icon" 
                @click="toggleTeamMenu(team.id)"
              >
                <MoreVertical class="h-4 w-4" />
              </Button>
              
              <div 
                v-if="activeTeamMenu === team.id"
                class="absolute right-0 mt-2 w-48 bg-popover border border-border rounded-md shadow-lg z-50"
              >
                <div 
                  class="flex items-center px-3 py-2 text-sm cursor-pointer hover:bg-accent"
                  @click="openAddMemberModal(team.id)"
                >
                  <UserPlus class="mr-2 h-4 w-4" />
                  Add Member
                </div>
                
                <div 
                  v-if="isGeneralManager"
                  class="flex items-center px-3 py-2 text-sm cursor-pointer hover:bg-accent text-destructive"
                  @click="deleteTeam(team.id)"
                >
                  <Trash2 class="mr-2 h-4 w-4" />
                  Delete Team
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div class="space-y-3">
            <div v-for="member in team.members" :key="member.id" class="flex items-center justify-between p-3 border rounded-lg">
              <div class="flex items-center gap-3">
                <div class="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center overflow-hidden">
                  <img 
                    v-if="member.avatar" 
                    :src="member.avatar" 
                    :alt="member.firstName"
                    class="h-full w-full object-cover"
                  />
                  <span v-else class="text-sm font-medium">
                    {{ member.firstName[0] }}{{ member.lastName[0] }}
                  </span>
                </div>
                
                <div>
                  <div class="font-medium">{{ member.firstName }} {{ member.lastName }}</div>
                  <div class="text-sm text-muted-foreground flex items-center gap-1">
                    <Mail class="h-3 w-3" />
                    {{ member.email }}
                  </div>
                </div>
              </div>
              
              <div class="flex items-center gap-2">
                <span 
                  :class="[
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                    member.role === 'manager' 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-gray-100 text-gray-800'
                  ]"
                >
                  {{ getRoleDisplayName(member.role) }}
                </span>
                
                <div class="relative">
                  <Button 
                    variant="ghost" 
                    size="icon"
                    @click="toggleMemberMenu(member.id)"
                  >
                    <MoreVertical class="h-3 w-3" />
                  </Button>
                  
                  <div 
                    v-if="activeMemberMenu === member.id"
                    class="absolute right-0 mt-2 w-48 bg-popover border border-border rounded-md shadow-lg z-50"
                  >
                    <div 
                      class="flex items-center px-3 py-2 text-sm cursor-pointer hover:bg-accent"
                      @click="removeFromTeam(member.id, team.id)"
                    >
                      <UserMinus class="mr-2 h-4 w-4" />
                      Remove from Team
                    </div>
                    
                    <div 
                      v-if="isGeneralManager"
                      class="flex items-center px-3 py-2 text-sm cursor-pointer hover:bg-accent text-destructive"
                      @click="showDeleteConfirm(member.id)"
                    >
                      <Trash2 class="mr-2 h-4 w-4" />
                      Delete Account
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <Button 
              variant="outline" 
              @click="openAddMemberModal(team.id)"
              class="w-full flex items-center gap-2"
            >
              <UserPlus class="h-4 w-4" />
              Add Team Member
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Add Team Modal -->
    <div 
      v-if="isAddTeamModalOpen"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="closeAddTeamModal"
    >
      <div class="bg-background rounded-lg p-6 w-full max-w-md" @click.stop>
        <h3 class="font-semibold mb-4">Create New Team</h3>
        
        <form @submit.prevent="handleAddTeam" class="space-y-4">
          <div class="space-y-2">
            <Label for="teamName">Team Name</Label>
            <Input
              id="teamName"
              v-model="newTeamName"
              placeholder="Enter team name"
              required
            />
          </div>
          
          <div class="flex gap-2 justify-end">
            <Button type="button" variant="outline" @click="closeAddTeamModal">
              Cancel
            </Button>
            <Button type="submit">
              Create Team
            </Button>
          </div>
        </form>
      </div>
    </div>

    <!-- Add Member Modal -->
    <div 
      v-if="isAddMemberModalOpen"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="closeAddMemberModal"
    >
      <div class="bg-background rounded-lg p-6 w-full max-w-md" @click.stop>
        <h3 class="font-semibold mb-4">Add Team Member</h3>
        <p class="text-sm text-muted-foreground mb-4">
          Select from available users to add to the team
        </p>
        
        <div class="space-y-3 max-h-60 overflow-y-auto">
          <div 
            v-for="availableUser in availableUsers" 
            :key="availableUser.id"
            @click="addMemberToTeam(availableUser.id)"
            class="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-accent"
          >
            <div class="flex items-center gap-3">
              <div class="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                <span class="text-sm font-medium">
                  {{ availableUser.firstName[0] }}{{ availableUser.lastName[0] }}
                </span>
              </div>
              <div>
                <div class="font-medium">{{ availableUser.firstName }} {{ availableUser.lastName }}</div>
                <div class="text-sm text-muted-foreground">{{ availableUser.email }}</div>
              </div>
            </div>
            <span 
              :class="[
                'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                availableUser.role === 'manager' 
                  ? 'bg-blue-100 text-blue-800' 
                  : 'bg-gray-100 text-gray-800'
              ]"
            >
              {{ getRoleDisplayName(availableUser.role) }}
            </span>
          </div>
        </div>
        
        <div class="flex gap-2 justify-end mt-4">
          <Button variant="outline" @click="closeAddMemberModal">
            Cancel
          </Button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div 
      v-if="deleteUserId"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="hideDeleteConfirm"
    >
      <div class="bg-background rounded-lg p-6 w-full max-w-sm" @click.stop>
        <h3 class="font-semibold mb-2">Delete User Account</h3>
        <p class="text-sm text-muted-foreground mb-4">
          Are you sure you want to delete this user account? This action cannot be undone.
        </p>
        <div class="space-y-4">
          <div class="space-y-2">
            <Label for="confirmEmail">Type the user's email to confirm</Label>
            <Input
              id="confirmEmail"
              v-model="confirmEmail"
              placeholder="user@example.com"
              required
            />
          </div>
          <div class="flex gap-2 justify-end">
            <Button variant="outline" @click="hideDeleteConfirm">
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              @click="handleDeleteUser"
              :disabled="!canDelete"
            >
              Delete Account
            </Button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { inject, ref, computed, onMounted, onUnmounted } from 'vue'
import Card from '../components/ui/card.vue'
import CardHeader from '../components/ui/card-header.vue'
import CardTitle from '../components/ui/card-title.vue'
import CardDescription from '../components/ui/card-description.vue'
import CardContent from '../components/ui/card-content.vue'
import Button from '../components/ui/button.vue'
import Input from '../components/ui/input.vue'
import Label from '../components/ui/label.vue'
import { MoreVertical, Plus, UserMinus, UserPlus, Trash2, Users, Mail } from 'lucide-vue-next'
import { usersApi } from '../api/users.js'

// Mock data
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
    id: '3',
    firstName: 'Michael',
    lastName: 'Brown',
    email: 'michael@company.com',
    role: 'general_manager',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=150&h=150&fit=crop&face=true',
    address: '789 Pine St, City, State'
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
  },
  {
    id: '5',
    firstName: 'James',
    lastName: 'Miller',
    email: 'james@company.com',
    role: 'employee',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=150&h=150&fit=crop&face=true',
    address: '654 Maple Ave, City, State',
    teamId: 'team2'
  },
  {
    id: '6',
    firstName: 'Lisa',
    lastName: 'Garcia',
    email: 'lisa@company.com',
    role: 'manager',
    avatar: 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=150&h=150&fit=crop&face=true',
    address: '987 Cedar Rd, City, State',
    teamId: 'team2'
  }
]

const mockTeams = [
  {
    id: 'team1',
    name: 'Development Team',
    managerId: '2',
    members: mockUsers.filter(u => u.teamId === 'team1')
  },
  {
    id: 'team2',
    name: 'Design Team',
    managerId: '6',
    members: mockUsers.filter(u => u.teamId === 'team2')
  }
]

export default {
  name: 'TeamBoard',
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
    Button,
    Input,
    Label,
    MoreVertical,
    Plus,
    UserMinus,
    UserPlus,
    Trash2,
    Users,
    Mail
  },
  setup() {
    const auth = inject('auth')
    const deleteUserId = ref(null)
    const isAddTeamModalOpen = ref(false)
    const isAddMemberModalOpen = ref(false)
    const selectedTeamId = ref(null)
    const newTeamName = ref('')
    const activeTeamMenu = ref(null)
    const activeMemberMenu = ref(null)
    const confirmEmail = ref('')

    const isGeneralManager = computed(() => auth.user.value.role === 'general_manager')
    const isManager = computed(() => auth.user.value.role === 'manager')

    const teamsToShow = computed(() => {
      return isGeneralManager.value 
        ? mockTeams 
        : mockTeams.filter(team => team.managerId === auth.user.value.id)
    })

    const availableUsers = computed(() => {
      if (!selectedTeamId.value) return []
      const currentTeam = mockTeams.find(t => t.id === selectedTeamId.value)
      if (!currentTeam) return []
      
      const currentMemberIds = currentTeam.members.map(m => m.id)
      return auth.users.value.filter(user => !currentMemberIds.includes(user.id))
    })

    const toggleTeamMenu = (teamId) => {
      activeTeamMenu.value = activeTeamMenu.value === teamId ? null : teamId
      activeMemberMenu.value = null
    }

    const toggleMemberMenu = (memberId) => {
      activeMemberMenu.value = activeMemberMenu.value === memberId ? null : memberId
      activeTeamMenu.value = null
    }

    const openAddMemberModal = (teamId) => {
      selectedTeamId.value = teamId
      isAddMemberModalOpen.value = true
      activeTeamMenu.value = null
    }

    const closeAddMemberModal = () => {
      isAddMemberModalOpen.value = false
      selectedTeamId.value = null
    }

    const closeAddTeamModal = () => {
      isAddTeamModalOpen.value = false
      newTeamName.value = ''
    }

    const handleAddTeam = () => {
      console.log('Creating team:', newTeamName.value)
      closeAddTeamModal()
    }

    const addMemberToTeam = (userId) => {
      console.log('Adding user', userId, 'to team', selectedTeamId.value)
      closeAddMemberModal()
    }

    const removeFromTeam = (userId, teamId) => {
      if (isGeneralManager.value) {
        console.log('User removed from team')
      } else {
        console.log('Removal request sent to General Manager')
      }
      activeMemberMenu.value = null
    }

    const deleteTeam = (teamId) => {
      console.log('Team deleted:', teamId)
      activeTeamMenu.value = null
    }

    const showDeleteConfirm = (userId) => {
      deleteUserId.value = userId
      activeMemberMenu.value = null
    }

    const hideDeleteConfirm = () => {
      deleteUserId.value = null
      confirmEmail.value = ''
    }

    const canDelete = computed(() => {
      if (!deleteUserId.value) return false
      const user = auth.users.value.find(u => u.id === deleteUserId.value)
      return user && confirmEmail.value === user.email
    })

    const handleDeleteUser = async () => {
      if (isGeneralManager.value && deleteUserId.value) {
        try {
          await usersApi.deleteUser(deleteUserId.value)
          await auth.fetchUsers() // Refresh users list
          alert('User account deleted successfully')
        } catch (error) {
          console.error('Error deleting user:', error)
          alert('Failed to delete user account')
        }
      }
      deleteUserId.value = null
      confirmEmail.value = ''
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

    // Close menus when clicking outside
    const handleClickOutside = (event) => {
      if (!event.target.closest('.relative')) {
        activeTeamMenu.value = null
        activeMemberMenu.value = null
      }
    }

    onMounted(() => {
      document.addEventListener('click', handleClickOutside)
    })

    onUnmounted(() => {
      document.removeEventListener('click', handleClickOutside)
    })

    return {
      deleteUserId,
      isAddTeamModalOpen,
      isAddMemberModalOpen,
      selectedTeamId,
      newTeamName,
      activeTeamMenu,
      activeMemberMenu,
      isGeneralManager,
      isManager,
      teamsToShow,
      availableUsers,
      confirmEmail,
      canDelete,
      toggleTeamMenu,
      toggleMemberMenu,
      openAddMemberModal,
      closeAddMemberModal,
      closeAddTeamModal,
      handleAddTeam,
      addMemberToTeam,
      removeFromTeam,
      deleteTeam,
      showDeleteConfirm,
      hideDeleteConfirm,
      handleDeleteUser,
      getRoleDisplayName
    }
  }
}
</script>