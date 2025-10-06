<template>
  <nav class="flex" aria-label="Breadcrumb">
    <ol class="inline-flex items-center space-x-1 md:space-x-3">
      <li v-for="(item, index) in breadcrumbs" :key="index">
        <div class="flex items-center">
          <span 
            :class="[
              'text-sm font-medium',
              index === breadcrumbs.length - 1 
                ? 'text-gray-500' 
                : 'text-gray-700 hover:text-blue-600 cursor-pointer'
            ]"
            @click="index < breadcrumbs.length - 1 && navigateToBreadcrumb(item)"
          >
            {{ item.name }}
          </span>
          <ChevronRight v-if="index < breadcrumbs.length - 1" class="w-4 h-4 text-gray-400 mx-1" />
        </div>
      </li>
    </ol>
  </nav>
</template>

<script>
import { computed } from 'vue'
import { ChevronRight } from 'lucide-vue-next'

export default {
  name: 'Breadcrumb',
  components: {
    ChevronRight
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
  setup(props) {
    const breadcrumbMap = {
      'dashboard': [{ name: 'Dashboard' }],
      'teams': [{ name: 'Teams' }],
      'profile': [{ name: 'Profile Settings' }],
      'create-user': [{ name: 'Create User' }],
      'charts': [{ name: 'Charts' }]
    }

    const breadcrumbs = computed(() => {
      let breadcrumb = breadcrumbMap[props.currentView] || [{ name: 'Unknown' }]
      
      // If we're in profile settings and have a current tab, add it
      if (props.currentView === 'profile' && props.currentTab) {
        const tabNames = {
          'personal': 'Personal',
          'working-times': 'Working Times',
          'security': 'Security',
          'account': 'Account'
        }
        breadcrumb = [
          { name: 'Profile Settings' },
          { name: tabNames[props.currentTab] || props.currentTab }
        ]
      }
      
      return breadcrumb
    })

    const navigateToBreadcrumb = (item) => {
      // Do nothing - not implemented
    }

    return {
      breadcrumbs,
      navigateToBreadcrumb
    }
  }
}
</script>
