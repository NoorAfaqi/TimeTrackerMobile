<template>
  <label
    :class="labelClasses"
    v-bind="$attrs"
  >
    <slot />
  </label>
</template>

<script>
import { computed } from 'vue'

export default {
  name: 'Label',
  inheritAttrs: false,
  setup() {
    const labelClasses = computed(() => {
      return 'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
    })

    return {
      labelClasses
    }
  }
}
</script>