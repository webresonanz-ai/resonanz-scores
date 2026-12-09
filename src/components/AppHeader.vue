<template>
  <header
    class="glass-panel border-b border-white/5 relative z-30 shrink-0 pt-safe"
    style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) both;"
  >
    <div class="h-14 sm:h-16 flex items-center justify-between gap-2 px-3 sm:px-4 md:px-6">
      <!-- Left: hamburger + search -->
      <div class="flex items-center gap-2 sm:gap-4 min-w-0">
        <button
          class="lg:hidden shrink-0 p-2.5 sm:p-2 rounded-lg text-luxury-warm-gray hover:text-luxury-cream hover:bg-white/5 transition-all duration-200 active:scale-90"
          aria-label="Open navigation menu"
          aria-controls="app-sidebar"
          :aria-expanded="sidebarOpen"
          @click="$emit('toggleSidebar')"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 6h16M4 12h16M4 18h16"/>
          </svg>
        </button>

        <!-- Search bar (desktop) -->
        <div class="relative hidden md:block group">
          <input
            v-model="scoresStore.searchQuery"
            type="search"
            placeholder="Search scores..."
            aria-label="Search scores"
            class="w-56 lg:w-64 bg-luxury-slate/50 border border-white/5 rounded-xl pl-10 pr-4 py-2 text-sm text-luxury-cream placeholder-luxury-warm-gray/70 transition-all duration-300 focus:outline-none focus:w-64 lg:focus:w-80 focus:border-luxury-gold/40 focus:bg-luxury-slate/70"
            @focus="searchFocused = true"
            @blur="searchFocused = false"
          />
          <svg
            class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors duration-200"
            :class="searchFocused ? 'text-luxury-gold' : 'text-luxury-warm-gray'"
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <div
            class="absolute inset-0 rounded-xl pointer-events-none transition-opacity duration-300"
            :class="searchFocused ? 'opacity-100' : 'opacity-0'"
            style="box-shadow: 0 0 0 2px rgba(201,169,110,.25), 0 0 20px rgba(201,169,110,.08);"
          ></div>
        </div>
      </div>

      <!-- Right: mobile search toggle + bell + user menu -->
      <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <!-- Mobile search toggle -->
        <button
          class="md:hidden p-2.5 rounded-lg text-luxury-warm-gray hover:text-luxury-cream hover:bg-white/5 transition-all duration-200 active:scale-90"
          :class="mobileSearchOpen ? 'text-luxury-gold bg-white/5' : ''"
          aria-label="Toggle search"
          :aria-expanded="mobileSearchOpen"
          @click="toggleMobileSearch"
        >
          <svg v-if="!mobileSearchOpen" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>

        <!-- Notification bell -->
        <button
          class="relative p-2.5 sm:p-2 rounded-lg text-luxury-warm-gray hover:text-luxury-cream hover:bg-white/5 transition-all duration-200 active:scale-90"
          aria-label="Notifications"
          @mouseenter="bellHovered = true"
          @mouseleave="bellHovered = false"
        >
          <svg
            class="w-5 h-5"
            :style="bellHovered ? 'animation: bellShake .5s ease both;' : ''"
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
          </svg>
          <span
            class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-luxury-gold"
            style="animation: dotPulse 2s ease-in-out infinite;"
          ></span>
        </button>

      <!-- Sign in (signed-out visitors) -->
      <RouterLink
        v-if="!authStore.isLoggedIn"
        to="/login"
        class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl gold-gradient text-luxury-black text-sm font-semibold transition-all duration-200 hover:opacity-90 active:scale-[.98]"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
        </svg>
        Sign in
      </RouterLink>

      <!-- User menu -->
      <div v-else class="relative" ref="menuRef">
        <button
          class="flex items-center gap-2 group cursor-pointer p-1 -my-1 -mr-1 rounded-lg hover:bg-white/5 transition-colors duration-200"
          aria-label="Open user menu"
          :aria-expanded="menuOpen"
          @click="menuOpen = !menuOpen"
        >
          <div class="relative">
            <div class="absolute inset-0 rounded-full border border-luxury-gold/0 group-hover:border-luxury-gold/50 transition-all duration-300 scale-100 group-hover:scale-110"></div>
            <img
              v-if="authStore.user?.photoURL"
              :src="authStore.user.photoURL"
              class="w-8 h-8 rounded-full object-cover"
              referrerpolicy="no-referrer"
            />
            <div
              v-else
              class="w-8 h-8 rounded-full gold-gradient flex items-center justify-center"
            >
              <span class="text-luxury-black text-xs font-semibold">{{ authStore.initials }}</span>
            </div>
          </div>
          <span class="hidden md:block text-sm text-luxury-cream max-w-28 truncate">{{ authStore.displayName }}</span>
          <svg
            class="hidden md:block w-3.5 h-3.5 text-luxury-warm-gray transition-transform duration-200"
            :class="menuOpen ? 'rotate-180' : ''"
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
          </svg>
        </button>

        <!-- Dropdown -->
        <Transition name="dropdown">
          <div
            v-if="menuOpen"
            class="absolute right-0 top-full mt-2 w-56 max-w-[calc(100vw-1.5rem)] glass-panel rounded-xl border border-white/8 overflow-hidden z-50"
            style="box-shadow: 0 16px 40px rgba(0,0,0,.6);"
          >
            <div class="px-4 py-3 border-b border-white/5">
              <p class="text-sm font-medium text-luxury-cream truncate">{{ authStore.displayName }}</p>
              <p class="text-xs text-luxury-warm-gray truncate mt-0.5">{{ authStore.user?.email }}</p>
              <span class="inline-block mt-1.5 text-xs px-2 py-0.5 rounded-full bg-luxury-gold/10 text-luxury-gold border border-luxury-gold/20 capitalize">
                {{ authStore.role }}
              </span>
            </div>
            <button
              class="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-luxury-warm-gray hover:text-red-400 hover:bg-red-400/5 transition-all duration-150"
              @click="handleSignOut"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
              </svg>
              Sign Out
            </button>
          </div>
        </Transition>
      </div>
      </div>
    </div>

    <!-- Mobile search row -->
    <Transition name="msearch">
      <div v-if="mobileSearchOpen" class="md:hidden px-3 pb-3 pt-0.5">
        <div class="relative">
          <input
            ref="mobileSearchInput"
            v-model="scoresStore.searchQuery"
            type="search"
            placeholder="Search scores..."
            aria-label="Search scores"
            class="w-full bg-luxury-slate/60 border border-white/8 rounded-xl pl-10 pr-4 py-2.5 text-sm text-luxury-cream placeholder-luxury-warm-gray/70 focus:outline-none focus:border-luxury-gold/40 focus:bg-luxury-slate/80 transition-all duration-200"
            @keyup.escape="mobileSearchOpen = false"
          />
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-luxury-warm-gray" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
        </div>
      </div>
    </Transition>
  </header>
</template>

<script setup>
import { ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useScoresStore } from '@/stores/scores'
import { useAuthStore } from '@/stores/auth'

defineProps({
  sidebarOpen: { type: Boolean, default: false },
})
defineEmits(['toggleSidebar'])

const scoresStore  = useScoresStore()
const authStore    = useAuthStore()
const router       = useRouter()

const searchFocused = ref(false)
const bellHovered   = ref(false)
const menuOpen      = ref(false)
const menuRef       = ref(null)
const mobileSearchOpen  = ref(false)
const mobileSearchInput = ref(null)

async function toggleMobileSearch() {
  mobileSearchOpen.value = !mobileSearchOpen.value
  if (mobileSearchOpen.value) {
    await nextTick()
    mobileSearchInput.value?.focus()
  }
}

async function handleSignOut() {
  menuOpen.value = false
  await authStore.logout()
  router.push({ name: 'login' })
}

// Close dropdown when clicking outside
function onClickOutside(e) {
  if (menuRef.value && !menuRef.value.contains(e.target)) {
    menuOpen.value = false
  }
}
onMounted(() => document.addEventListener('mousedown', onClickOutside))
onBeforeUnmount(() => document.removeEventListener('mousedown', onClickOutside))
</script>

<style scoped>
.dropdown-enter-active { animation: dropIn .18s cubic-bezier(.22,1,.36,1) both; }
.dropdown-leave-active { animation: dropIn .14s ease reverse both; }
@keyframes dropIn {
  from { opacity: 0; transform: translateY(-6px) scale(.97); }
  to   { opacity: 1; transform: translateY(0)    scale(1);   }
}

.msearch-enter-active { transition: opacity .2s ease, transform .2s ease; }
.msearch-leave-active { transition: opacity .15s ease, transform .15s ease; }
.msearch-enter-from, .msearch-leave-to { opacity: 0; transform: translateY(-8px); }

</style>
