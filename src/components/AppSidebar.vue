<template>
  <aside
    id="app-sidebar"
    class="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] glass-panel border-r border-white/5 transform transition-transform duration-300 lg:relative lg:w-64 lg:translate-x-0 flex flex-col"
    :class="open ? 'translate-x-0 shadow-2xl shadow-black/60' : '-translate-x-full'"
    aria-label="Main navigation"
  >
    <!-- Logo -->
    <div
      class="p-5 sm:p-6 border-b border-white/5 relative overflow-hidden shrink-0"
      style="padding-top: max(1.5rem, env(safe-area-inset-top));"
    >
      <!-- Subtle animated background -->
      <div
        class="absolute inset-0 opacity-30"
        style="background: radial-gradient(ellipse at 20% 50%, rgba(201,169,110,.08) 0%, transparent 70%);"
      ></div>

      <div class="relative z-10">
        <h1
          class="font-display text-2xl font-semibold tracking-wide"
          style="animation: slideInLeft .5s cubic-bezier(.22,1,.36,1) both;"
        >
          <span class="gradient-text">Resonanz</span>
        </h1>
        <p
          class="text-xs text-luxury-warm-gray mt-1 tracking-widest uppercase"
          style="animation: slideInLeft .5s cubic-bezier(.22,1,.36,1) .08s both;"
        >
          Scores
        </p>
      </div>

      <!-- Decorative gold line -->
      <div class="absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r from-luxury-gold/30 via-luxury-gold/10 to-transparent"></div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 p-3 sm:p-4 space-y-1 overflow-y-auto">
      <RouterLink
        v-for="(item, index) in navItems"
        :key="item.name"
        :to="item.path"
        class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative overflow-hidden"
        :class="[
          $route.name === item.name
            ? 'bg-luxury-gold/10 text-luxury-gold border border-luxury-gold/20 shadow-sm shadow-luxury-gold/5'
            : 'text-luxury-warm-gray hover:text-luxury-cream hover:bg-white/5 border border-transparent'
        ]"
        :aria-current="$route.name === item.name ? 'page' : undefined"
        style="animation: slideInLeft .4s cubic-bezier(.22,1,.36,1) both;"
        :style="{ animationDelay: (index * 60 + 200) + 'ms' }"
        @click="close"
      >
        <!-- Active pulse ring -->
        <div
          v-if="$route.name === item.name"
          class="absolute inset-0 rounded-xl"
          style="animation: borderGlow 3s ease-in-out infinite;"
        ></div>

        <!-- Icon -->
        <div
          class="relative z-10 transition-transform duration-200"
          :class="$route.name === item.name ? 'scale-110' : 'group-hover:scale-105'"
        >
          <component :is="item.icon" class="w-5 h-5" />
        </div>

        <span class="relative z-10">{{ item.label }}</span>

        <!-- Admin badge -->
        <span
          v-if="item.admin"
          class="relative z-10 ml-auto text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-luxury-gold/15 text-luxury-gold border border-luxury-gold/25"
        >
          Admin
        </span>

        <!-- Active indicator dot -->
        <div
          v-if="$route.name === item.name"
          class="ml-auto w-1.5 h-1.5 rounded-full bg-luxury-gold"
          style="animation: dotPulse 2s ease-in-out infinite;"
        ></div>

        <!-- Hover shimmer -->
        <div class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-xl"
          style="background: linear-gradient(90deg, transparent, rgba(255,255,255,.02), transparent);">
        </div>
      </RouterLink>
    </nav>

    <!-- Footer storage widget -->
    <div
      class="p-3 sm:p-4 border-t border-white/5 shrink-0"
      style="padding-bottom: max(0.75rem, env(safe-area-inset-bottom));"
    >
      <div
        class="glass-panel rounded-xl p-4 relative overflow-hidden shimmer"
        style="animation: slideInLeft .4s cubic-bezier(.22,1,.36,1) .6s both;"
      >
        <p class="text-xs text-luxury-warm-gray tracking-wide">Storage Used</p>
        <div class="mt-2 h-1.5 bg-luxury-slate rounded-full overflow-hidden">
          <div
            class="h-full gold-gradient rounded-full relative overflow-hidden"
            style="width: 64%; transition: width 1s cubic-bezier(.22,1,.36,1);"
          >
            <div class="absolute inset-0 shimmer"></div>
          </div>
        </div>
        <p class="text-xs text-luxury-warm-gray mt-2">3.2 GB of 5 GB</p>
      </div>
    </div>
  </aside>

  <!-- Mobile overlay -->
  <Transition name="overlay">
    <div
      v-if="open"
      class="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
      @click="close"
    ></div>
  </Transition>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

defineProps({
  open: { type: Boolean, default: false },
})
const emit = defineEmits(['update:open'])

function close() {
  emit('update:open', false)
}

// Icon components (defined first)
const IconDashboard = {
  template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
  </svg>`
}
const IconMusic = {
  template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
      d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
  </svg>`
}
const IconBook = {
  template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
  </svg>`
}
const IconFile = {
  template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
  </svg>`
}
const IconSettings = {
  template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
  </svg>`
}
const IconUsers = {
  template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
      d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-1.13a4 4 0 10-4-4 4 4 0 004 4zm6 0a3 3 0 10-3-3"/>
  </svg>`
}

// Nav items (admin item only shown to admins)
const authStore = useAuthStore()
const navItems = computed(() => {
  const items = [
    { name: 'dashboard',  label: 'Dashboard',  path: '/',         icon: IconDashboard },
    { name: 'all-scores', label: 'All Scores', path: '/scores',   icon: IconMusic },
    { name: 'hardcopy',   label: 'Hardcopy',   path: '/hardcopy', icon: IconBook },
    { name: 'softcopy',   label: 'Softcopy',   path: '/softcopy', icon: IconFile },
  ]
  if (authStore.canContribute) {
    items.push({ name: 'score-management', label: 'Manage Scores', path: '/manage', icon: IconSettings, admin: authStore.isAdmin })
  }
  if (authStore.isAdmin) {
    items.push({ name: 'user-management', label: 'User Management', path: '/users', icon: IconUsers, admin: true })
  }
  return items
})
</script>

<style scoped>
.overlay-enter-active { transition: opacity .2s ease; }
.overlay-leave-active { transition: opacity .2s ease; }
.overlay-enter-from, .overlay-leave-to { opacity: 0; }
</style>
