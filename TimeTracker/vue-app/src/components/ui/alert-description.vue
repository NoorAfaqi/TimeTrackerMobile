<template>
  <div class="text-sm [&_p]:leading-relaxed" v-bind="$attrs">
    <slot />
  </div>
</template>

<script>
export default {
  name: 'AlertDescription',
  inheritAttrs: false
}
</script>