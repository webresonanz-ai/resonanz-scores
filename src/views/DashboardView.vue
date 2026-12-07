<template>
  <div class="space-y-8">
    <!-- Page header -->
    <div style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) both;">
      <h2 class="font-display text-2xl md:text-3xl font-semibold text-luxury-cream">
        Dashboard
      </h2>
      <p class="text-luxury-warm-gray mt-1 text-sm">Overview of your sheet music collection</p>
    </div>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div
        v-for="(card, i) in statCards"
        :key="card.label"
        style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) both;"
        :style="{ animationDelay: (i * 80 + 60) + 'ms' }"
      >
        <StatCard :label="card.label" :value="card.value" :accent="card.accent" :delay="i * 80">
          <template #icon>
            <component :is="card.icon" />
          </template>
        </StatCard>
      </div>
    </div>

    <!-- Recent Scores -->
    <div style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) .38s both;">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-display text-xl font-semibold text-luxury-cream">Recent Additions</h3>
        <RouterLink
          to="/scores"
          class="text-sm text-luxury-gold hover:text-luxury-gold-light transition-all duration-200 hover:gap-2 flex items-center gap-1 group"
        >
          View All
          <svg class="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </RouterLink>
      </div>
      <ScoreTable
        :scores="store.scores.slice(0, 5)"
        :loading="store.loading"
        @delete="handleDelete"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useScoresStore } from '@/stores/scores'
import StatCard from '@/components/StatCard.vue'
import ScoreTable from '@/components/ScoreTable.vue'

const store = useScoresStore()

async function handleDelete(id) {
  try {
    await store.deleteScore(id)
  } catch {
    /* error is exposed on the store */
  }
}

const IconTotal = {
  template: `<svg class="w-5 h-5 text-luxury-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
  </svg>`
}
const IconHardcopy = {
  template: `<svg class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
  </svg>`
}
const IconSoftcopy = {
  template: `<svg class="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
  </svg>`
}
const IconLoan = {
  template: `<svg class="w-5 h-5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/>
  </svg>`
}

const statCards = computed(() => [
  { label: 'Total Scores', value: store.stats.total,    accent: true,  icon: IconTotal    },
  { label: 'Hardcopy',     value: store.stats.hardcopy, accent: false, icon: IconHardcopy },
  { label: 'Softcopy',     value: store.stats.softcopy, accent: false, icon: IconSoftcopy },
  { label: 'On Loan',      value: store.stats.onLoan,   accent: false, icon: IconLoan     },
])
</script>

<style scoped>
@keyframes pageIn {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
