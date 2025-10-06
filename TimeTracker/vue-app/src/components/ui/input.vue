<template>
  <input
    :class="inputClasses"
    :value="modelValue"
    @input="$emit('update:modelValue', $event.target.value)"
    v-bind="$attrs"
  />
</template>

<script>
import { computed } from 'vue'

export default {
  name: 'Input',
  inheritAttrs: false,
  props: {
    modelValue: {
      type: [String, Number],
      default: ''
    },
    variant: {
      type: String,
      default: 'default'
    }
  },
  emits: ['update:modelValue'],
  setup(props) {
    const inputClasses = computed(() => {
      return [
        'flex h-10 w-full rounded-md border border-input bg-input-background px-3 py-2',
        'text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium',
        'placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2',
        'focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
      ].join(' ')
    })

    return {
      inputClasses
    }
  }
}
</script>