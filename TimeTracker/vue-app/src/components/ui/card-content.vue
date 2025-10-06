<template>
  <div class="p-6 pt-0" v-bind="$attrs">
    <slot />
  </div>
</template>

<script>
export default {
  name: 'CardContent',
  inheritAttrs: false
}
</script>