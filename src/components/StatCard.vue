<template>
  <div
    class="glass-panel rounded-xl p-4 sm:p-5 cursor-default relative overflow-hidden transition-all duration-300 group"
    :class="accent ? 'border-luxury-gold/15' : ''"
    :style="cardStyle"
    @mouseenter="onEnter"
    @mouseleave="onLeave"
    @mousemove="onMove"
  >
    <!-- Animated border glow on accent cards -->
    <div
      v-if="accent"
      class="absolute inset-0 rounded-xl pointer-events-none"
      style="animation: borderGlow 3s ease-in-out infinite;"
    ></div>

    <!-- Shimmer sweep on hover -->
    <div
      class="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
      style="background: linear-gradient(105deg, transparent 40%, rgba(201,169,110,.07) 50%, transparent 60%); background-size: 200% 100%;"
    ></div>

    <div class="flex items-start justify-between gap-3 relative z-10">
      <div class="min-w-0">
        <p class="text-xs text-luxury-warm-gray font-medium tracking-widest uppercase truncate">{{ label }}</p>
        <p
          class="text-2xl sm:text-3xl font-display font-semibold mt-2 transition-all duration-300"
          :class="accent ? 'gradient-text' : 'text-luxury-cream'"
          style="animation: countUp .5s cubic-bezier(.22,1,.36,1) both;"
          :style="{ animationDelay: (delay || 0) + 'ms' }"
        >
          {{ value }}
        </p>
      </div>

      <!-- Icon container with 3D float -->
      <div
        class="w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
        :class="accent ? 'bg-luxury-gold/10 group-hover:bg-luxury-gold/15' : 'bg-white/5 group-hover:bg-white/8'"
        style="animation: float 4s ease-in-out infinite;"
        :style="{ animationDelay: (delay || 0) + 'ms' }"
      >
        <slot name="icon" />
      </div>
    </div>

    <!-- Bottom accent line -->
    <div
      class="absolute bottom-0 left-0 h-px w-0 group-hover:w-full transition-all duration-500 rounded-b-xl"
      :class="accent ? 'bg-gradient-to-r from-luxury-gold/50 to-transparent' : 'bg-gradient-to-r from-white/10 to-transparent'"
    ></div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  label: String,
  value: [String, Number],
  accent: { type: Boolean, default: false },
  delay: { type: Number, default: 0 },
})

const cardStyle = ref({})

function onMove(e) {
  const rect = e.currentTarget.getBoundingClientRect()
  const x = (e.clientX - rect.left) / rect.width  - 0.5
  const y = (e.clientY - rect.top)  / rect.height - 0.5
  cardStyle.value = {
    transform: `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) scale3d(1.02,1.02,1.02)`,
    boxShadow: `${-x * 12}px ${-y * 12}px 30px rgba(201,169,110,.08), 0 8px 32px rgba(0,0,0,.4)`,
    transition: 'transform .1s ease, box-shadow .1s ease',
  }
}

function onEnter() {
  cardStyle.value = { transition: 'transform .1s ease, box-shadow .1s ease' }
}

function onLeave() {
  cardStyle.value = {
    transform: 'perspective(800px) rotateY(0deg) rotateX(0deg) scale3d(1,1,1)',
    boxShadow: 'none',
    transition: 'transform .4s cubic-bezier(.22,1,.36,1), box-shadow .4s ease',
  }
}
</script>
