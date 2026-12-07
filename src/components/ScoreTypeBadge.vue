<template>
  <span
    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-200 hover:scale-105 cursor-default select-none"
    :class="type === 'hardcopy'
      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/15 hover:border-amber-500/35'
      : 'bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/15 hover:border-blue-500/35'"
  >
    <!-- Animated dot -->
    <span
      class="w-1.5 h-1.5 rounded-full"
      :class="type === 'hardcopy' ? 'bg-amber-400' : 'bg-blue-400'"
      style="animation: dotPulse 2s ease-in-out infinite;"
    ></span>
    {{ type === 'hardcopy' ? 'Hardcopy' : 'Softcopy' }}
  </span>
</template>

<script setup>
defineProps({
  type: { type: String, required: true }
})
</script>
