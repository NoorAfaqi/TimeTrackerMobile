<template>
  <p class="text-sm text-muted-foreground" v-bind="$attrs">
    <slot />
  </p>
</template>

<script>
export default {
  name: 'CardDescription',
  inheritAttrs: false
}
</script>