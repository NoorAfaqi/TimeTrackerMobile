<template>
  <div 
    :class="[
      'flex items-center justify-center',
      size === 'sm' ? 'h-4 w-4' : size === 'md' ? 'h-6 w-6' : 'h-8 w-8',
      className
    ]"
  >
    <div 
      :class="[
        'animate-spin rounded-full border-2 border-t-transparent',
        size === 'sm' ? 'border-2' : size === 'md' ? 'border-2' : 'border-4',
        color === 'primary' ? 'border-primary' : 'border-white'
      ]"
    ></div>
  </div>
</template>

<script>
export default {
  name: 'LoadingSpinner',
  props: {
    size: {
      type: String,
      default: 'md',
      validator: (value) => ['sm', 'md', 'lg'].includes(value)
    },
    color: {
      type: String,
      default: 'primary',
      validator: (value) => ['primary', 'white'].includes(value)
    },
    className: {
      type: String,
      default: ''
    }
  }
}
</script>
