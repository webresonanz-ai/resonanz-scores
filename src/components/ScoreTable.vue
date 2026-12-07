<template>
  <div class="glass-panel rounded-xl overflow-hidden" style="animation: scaleIn .4s cubic-bezier(.22,1,.36,1) both;">
    <div class="overflow-x-auto">
      <table class="w-full">
        <thead>
          <tr class="border-b border-white/5">
            <th class="text-left px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider">Title</th>
            <th class="text-left px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider">Composer</th>
            <th class="text-left px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider">Type</th>
            <th class="text-left px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider hidden md:table-cell">Location / Format</th>
            <th class="text-left px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider hidden lg:table-cell">Pages</th>
            <th class="text-right px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-white/5">
          <tr
            v-for="(score, index) in scores"
            :key="score.id"
            class="group relative transition-all duration-200 hover:bg-white/[0.03]"
            style="animation: rowIn .35s cubic-bezier(.22,1,.36,1) both;"
            :style="{ animationDelay: index * 50 + 'ms' }"
          >
            <!-- Hover left accent -->
            <td class="px-5 py-4 relative">
              <div class="absolute left-0 top-0 bottom-0 w-0 group-hover:w-0.5 bg-luxury-gold/60 transition-all duration-200 rounded-r"></div>
              <p class="text-sm font-medium text-luxury-cream group-hover:text-luxury-gold-light transition-colors duration-200">
                {{ score.title }}
              </p>
            </td>
            <td class="px-5 py-4">
              <p class="text-sm text-luxury-warm-gray">{{ score.composer }}</p>
            </td>
            <td class="px-5 py-4">
              <ScoreTypeBadge :type="score.type" />
            </td>
            <td class="px-5 py-4 hidden md:table-cell">
              <p class="text-sm text-luxury-warm-gray">
                {{ score.type === 'hardcopy' ? score.location : score.fileFormat }}
              </p>
            </td>
            <td class="px-5 py-4 hidden lg:table-cell">
              <p class="text-sm text-luxury-warm-gray">{{ score.pages }}</p>
            </td>
            <td class="px-5 py-4 text-right">
              <button
                class="p-2 rounded-lg text-luxury-warm-gray hover:text-red-400 hover:bg-red-400/10 transition-all duration-200 active:scale-90"
                :class="{ 'scale-110': confirmingId === score.id }"
                :title="confirmingId === score.id ? 'Click again to confirm' : 'Delete'"
                @click="handleDelete(score.id)"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                </svg>
              </button>
            </td>
          </tr>

          <tr v-if="scores.length === 0">
            <td colspan="6" class="px-5 py-16 text-center">
              <div style="animation: scaleIn .4s ease both;">
                <svg class="w-10 h-10 text-luxury-warm-gray/30 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
                </svg>
                <p class="text-sm text-luxury-warm-gray">No scores found matching your criteria.</p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import ScoreTypeBadge from './ScoreTypeBadge.vue'

defineProps({
  scores: { type: Array, required: true }
})

const emit = defineEmits(['delete'])

const confirmingId = ref(null)
let confirmTimer = null

function handleDelete(id) {
  if (confirmingId.value === id) {
    emit('delete', id)
    confirmingId.value = null
    clearTimeout(confirmTimer)
  } else {
    confirmingId.value = id
    clearTimeout(confirmTimer)
    confirmTimer = setTimeout(() => { confirmingId.value = null }, 2000)
  }
}
</script>
