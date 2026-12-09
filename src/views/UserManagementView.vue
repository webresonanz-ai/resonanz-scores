<template>
  <div class="space-y-6">
    <!-- Header -->
    <div
      class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) both;"
    >
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="font-display text-2xl md:text-3xl font-semibold text-luxury-cream">User Management</h2>
          <span class="shrink-0 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-luxury-gold/15 text-luxury-gold border border-luxury-gold/25">
            Admin
          </span>
        </div>
        <p class="text-luxury-warm-gray mt-1 text-sm">Adjust the role of each member of the collection.</p>
      </div>
    </div>

    <!-- Summary strip -->
    <div
      class="grid grid-cols-2 lg:grid-cols-4 gap-3"
      style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) .06s both;"
    >
      <div
        v-for="tile in tiles"
        :key="tile.label"
        class="glass-panel rounded-xl px-4 py-3 flex items-center justify-between gap-2"
      >
        <div class="min-w-0">
          <p class="text-[11px] text-luxury-warm-gray font-medium tracking-widest uppercase truncate">{{ tile.label }}</p>
          <p class="font-display text-xl font-semibold mt-0.5" :class="tile.accent ? 'gradient-text' : 'text-luxury-cream'">
            {{ tile.value }}
          </p>
        </div>
        <span class="w-1.5 h-8 rounded-full shrink-0" :class="tile.bar"></span>
      </div>
    </div>

    <!-- Error -->
    <div
      v-if="store.error"
      class="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2"
      role="alert"
    >
      <svg class="w-4 h-4 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
      </svg>
      <span>Unable to load users. You may not have permission to view them.</span>
    </div>

    <!-- Filters -->
    <div
      class="glass-panel rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3"
      style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) .12s both;"
    >
      <div class="relative flex-1 min-w-0">
        <input
          v-model="search"
          type="search"
          placeholder="Search by name or email..."
          aria-label="Search users"
          class="w-full bg-luxury-slate/60 border border-white/8 rounded-xl pl-10 pr-4 py-2.5 text-sm text-luxury-cream placeholder-luxury-warm-gray/70 focus:outline-none focus:border-luxury-gold/40 focus:bg-luxury-slate/80 transition-all duration-200"
        />
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-luxury-warm-gray" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
        </svg>
      </div>

      <p class="text-xs text-luxury-warm-gray text-center sm:text-right whitespace-nowrap">
        <span class="text-luxury-gold font-medium">{{ filtered.length }}</span> shown
      </p>
    </div>

    <!-- Users panel -->
    <div class="glass-panel rounded-xl overflow-hidden" style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) .18s both;">
      <!-- Mobile card list -->
      <ul class="md:hidden divide-y divide-white/5">
        <li v-for="user in filtered" :key="user.id" class="p-4">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0 flex items-center gap-3">
              <span class="w-9 h-9 rounded-full gold-gradient flex items-center justify-center text-luxury-black text-xs font-semibold shrink-0">
                {{ initialsFor(user) }}
              </span>
              <div class="min-w-0">
                <p class="text-sm font-semibold text-luxury-cream break-words flex items-center gap-2">
                  {{ displayNameFor(user) }}
                  <span v-if="isSelf(user)" class="text-[10px] font-medium uppercase tracking-wider text-luxury-warm-gray">You</span>
                </p>
                <p class="text-xs text-luxury-warm-gray break-all mt-0.5">{{ user.email || '—' }}</p>
              </div>
            </div>
            <span class="shrink-0 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border capitalize" :class="roleClass(user.role)">
              {{ roleLabel(user.role) }}
            </span>
          </div>

          <div class="mt-3 flex items-center justify-between gap-3">
            <span class="text-[11px] text-luxury-warm-gray uppercase tracking-widest">Role</span>
            <div class="relative">
              <select
                :value="user.role || 'guest'"
                :disabled="isSelf(user) || updatingId === user.id"
                class="bg-luxury-slate border border-white/5 rounded-xl pl-3 pr-9 py-2 text-sm text-luxury-cream focus:outline-none focus:border-luxury-gold/50 transition-all duration-200 cursor-pointer hover:border-white/15 appearance-none disabled:opacity-50 disabled:cursor-not-allowed [color-scheme:dark]"
                :aria-label="`Role for ${displayNameFor(user)}`"
                @change="handleRoleChange(user, $event)"
              >
                <option v-for="option in roleOptionsFor(user)" :key="option.value" :value="option.value" class="bg-luxury-slate text-luxury-cream">
                  {{ option.label }}
                </option>
              </select>
              <svg class="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-luxury-warm-gray pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
              </svg>
            </div>
          </div>
        </li>
      </ul>

      <!-- Desktop table -->
      <div class="hidden md:block overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="border-b border-white/5">
              <th class="text-left px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider">User</th>
              <th class="text-left px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider hidden lg:table-cell">Email</th>
              <th class="text-left px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider">Current Role</th>
              <th class="text-left px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider">Change Role</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            <tr v-for="user in filtered" :key="user.id" class="group transition-all duration-200 hover:bg-white/[0.03]">
              <td class="px-5 py-4">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-9 h-9 rounded-full gold-gradient flex items-center justify-center text-luxury-black text-xs font-semibold shrink-0">
                    {{ initialsFor(user) }}
                  </span>
                  <div class="min-w-0">
                    <p class="text-sm font-medium text-luxury-cream group-hover:text-luxury-gold-light transition-colors duration-200 flex items-center gap-2">
                      {{ displayNameFor(user) }}
                      <span v-if="isSelf(user)" class="text-[10px] font-medium uppercase tracking-wider text-luxury-warm-gray">You</span>
                    </p>
                    <p class="text-xs text-luxury-warm-gray truncate mt-0.5 lg:hidden">{{ user.email || '—' }}</p>
                  </div>
                </div>
              </td>
              <td class="px-5 py-4 hidden lg:table-cell">
                <p class="text-sm text-luxury-warm-gray truncate">{{ user.email || '—' }}</p>
              </td>
              <td class="px-5 py-4">
                <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border" :class="roleClass(user.role)">
                  {{ roleLabel(user.role) }}
                </span>
              </td>
              <td class="px-5 py-4">
                <div class="flex items-center gap-2">
                  <div class="relative">
                    <select
                      :value="user.role || 'guest'"
                      :disabled="isSelf(user) || updatingId === user.id"
                      class="bg-luxury-slate border border-white/5 rounded-xl pl-3 pr-9 py-2 text-sm text-luxury-cream focus:outline-none focus:border-luxury-gold/50 transition-all duration-200 cursor-pointer hover:border-white/15 appearance-none disabled:opacity-50 disabled:cursor-not-allowed [color-scheme:dark]"
                      :aria-label="`Role for ${displayNameFor(user)}`"
                      @change="handleRoleChange(user, $event)"
                    >
                      <option v-for="option in roleOptionsFor(user)" :key="option.value" :value="option.value" class="bg-luxury-slate text-luxury-cream">
                        {{ option.label }}
                      </option>
                    </select>
                    <svg class="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-luxury-warm-gray pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </div>
                  <svg v-if="updatingId === user.id" class="w-4 h-4 text-luxury-gold animate-spin shrink-0" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  <span v-else-if="isSelf(user)" class="text-xs text-luxury-warm-gray">You can’t change your own role</span>
                </div>
              </td>
            </tr>

            <tr v-if="store.loading && store.users.length === 0">
              <td colspan="4" class="px-5 py-16 text-center">
                <svg class="w-7 h-7 text-luxury-gold/60 mx-auto mb-3 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                <p class="text-sm text-luxury-warm-gray">Loading users…</p>
              </td>
            </tr>

            <tr v-else-if="filtered.length === 0">
              <td colspan="4" class="px-5 py-16 text-center">
                <svg class="w-10 h-10 text-luxury-warm-gray/30 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-1.13a4 4 0 10-4-4 4 4 0 004 4z"/>
                </svg>
                <p class="text-sm text-luxury-warm-gray">No users found matching your search.</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Mobile empty/loading states -->
      <ul v-if="filtered.length === 0" class="md:hidden">
        <li class="px-5 py-14 text-center">
          <template v-if="store.loading && store.users.length === 0">
            <svg class="w-7 h-7 text-luxury-gold/60 mx-auto mb-3 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            <p class="text-sm text-luxury-warm-gray">Loading users…</p>
          </template>
          <template v-else>
            <svg class="w-10 h-10 text-luxury-warm-gray/30 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-1.13a4 4 0 10-4-4 4 4 0 004 4z"/>
            </svg>
            <p class="text-sm text-luxury-warm-gray">No users found matching your search.</p>
          </template>
        </li>
      </ul>
    </div>

    <!-- Toast -->
    <Transition name="toast">
      <div
        v-if="toast"
        class="fixed bottom-4 left-4 right-4 z-[70] mx-auto max-w-[calc(100vw-2rem)] sm:bottom-5 sm:left-auto sm:right-5 sm:mx-0 sm:max-w-xs px-4 py-3 rounded-xl glass-panel border text-sm text-luxury-cream flex items-center gap-2.5"
        :class="toastError ? 'border-red-500/30' : 'border-luxury-gold/25'"
        style="box-shadow: 0 16px 40px rgba(0,0,0,.6);"
        role="status"
      >
        <svg v-if="toastError" class="w-4 h-4 text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
        </svg>
        <svg v-else class="w-4 h-4 text-luxury-gold shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
        {{ toast }}
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useUsersStore } from '@/stores/users'
import { useAuthStore } from '@/stores/auth'

const store = useUsersStore()
const auth = useAuthStore()

const search = ref('')
const updatingId = ref(null)
const toast = ref('')
const toastError = ref(false)
let toastTimer = null

const ROLE_LABELS = {
  guest: 'Guest',
  member: 'Member',
  staff: 'Staff',
  admin: 'Admin',
}

const ROLE_CLASSES = {
  guest: 'bg-white/5 text-luxury-warm-gray border-white/10',
  member: 'bg-blue-500/10 text-blue-300 border-blue-500/20',
  staff: 'bg-violet-500/10 text-violet-300 border-violet-500/20',
  admin: 'bg-luxury-gold/10 text-luxury-gold border-luxury-gold/20',
}

const BASE_ROLE_OPTIONS = [
  { value: 'guest', label: 'Guest' },
  { value: 'staff', label: 'Staff' },
  { value: 'admin', label: 'Admin' },
]

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return store.users
  return store.users.filter((user) => {
    const name = (user.displayName || '').toLowerCase()
    const email = (user.email || '').toLowerCase()
    return name.includes(q) || email.includes(q)
  })
})

const tiles = computed(() => [
  { label: 'Total',  value: store.counts.total,  accent: true,  bar: 'bg-luxury-gold' },
  { label: 'Admins', value: store.counts.admins, accent: false, bar: 'bg-luxury-gold/60' },
  { label: 'Staff',  value: store.counts.staff,  accent: false, bar: 'bg-violet-400' },
  { label: 'Guests', value: store.counts.guests, accent: false, bar: 'bg-white/30' },
])

function roleLabel(role) {
  return ROLE_LABELS[role] || 'Guest'
}

function roleClass(role) {
  return ROLE_CLASSES[role] || ROLE_CLASSES.guest
}

function roleOptionsFor(user) {
  if (user.role === 'member') {
    return [
      { value: 'guest', label: 'Guest' },
      { value: 'member', label: 'Member' },
      { value: 'staff', label: 'Staff' },
      { value: 'admin', label: 'Admin' },
    ]
  }
  return BASE_ROLE_OPTIONS
}

function displayNameFor(user) {
  return user.displayName || user.email || 'Unnamed user'
}

function initialsFor(user) {
  const source = user.displayName || user.email || '?'
  return source
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?'
}

function isSelf(user) {
  return Boolean(auth.user?.uid) && (user.id === auth.user.uid || user.uid === auth.user.uid)
}

function showToast(message, isError = false) {
  toast.value = message
  toastError.value = isError
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, 2800)
}

async function handleRoleChange(user, event) {
  const nextRole = event.target.value
  if (isSelf(user) || nextRole === (user.role || 'guest')) {
    event.target.value = user.role || 'guest'
    return
  }
  updatingId.value = user.id
  try {
    await store.updateRole(user.id, nextRole)
    showToast(`${displayNameFor(user)} is now ${roleLabel(nextRole)}`)
  } catch (err) {
    event.target.value = user.role || 'guest'
    showToast(err?.message || 'Failed to update the user role', true)
  } finally {
    updatingId.value = null
  }
}

onMounted(() => store.subscribe())
onBeforeUnmount(() => {
  clearTimeout(toastTimer)
  store.unsubscribe()
})
</script>

<style scoped>
@keyframes pageIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}

.toast-enter-active { transition: opacity .2s ease, transform .2s ease; }
.toast-leave-active { transition: opacity .15s ease, transform .15s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(8px); }
</style>
