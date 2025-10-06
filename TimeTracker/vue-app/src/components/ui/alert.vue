<template>
  <div
    :class="alertClasses"
    role="alert"
    v-bind="$attrs"
  >
    <slot />
  </div>
</template>

<script>
import { computed } from 'vue'

export default {
  name: 'Alert',
  inheritAttrs: false,
  props: {
    variant: {
      type: String,
      default: 'default'
    }
  },
  setup(props) {
    const alertClasses = computed(() => {
      const baseClasses = 'relative w-full rounded-lg border p-4 [&>svg~*]:pl-7 [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-foreground'
      
      const variantClasses = {
        default: 'bg-background text-foreground',
        destructive: 'border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive'
      }
      
      return [
        baseClasses,
        variantClasses[props.variant] || variantClasses.default
      ].join(' ')
    })

    return {
      alertClasses
    }
  }
}
</script>