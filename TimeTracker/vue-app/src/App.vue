<template>
  <div class="min-h-screen bg-background">
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  </div>
</template>

<script>
import AuthProvider from './components/AuthProvider.vue'
import AppContent from './components/AppContent.vue'

export default {
  name: 'App',
  components: {
    AuthProvider,
    AppContent
  }
}
</script>