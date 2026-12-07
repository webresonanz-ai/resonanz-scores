<template>
  <div class="space-y-6">
    <!-- Header row -->
    <div
      class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) both;"
    >
      <div>
        <h2 class="font-display text-2xl md:text-3xl font-semibold text-luxury-cream">All Scores</h2>
        <p class="text-luxury-warm-gray mt-1 text-sm">
          <span class="text-luxury-gold font-medium">{{ store.filteredScores.length }}</span> scores in collection
        </p>
      </div>

      <!-- Filters -->
      <div
        class="flex flex-wrap items-center gap-3"
        style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) .08s both;"
      >
        <div class="relative">
          <select
            v-model="store.filterType"
            class="bg-luxury-slate border border-white/5 rounded-xl pl-3 pr-9 py-2 text-sm text-luxury-cream focus:outline-none focus:border-luxury-gold/50 focus:shadow-sm transition-all duration-200 cursor-pointer hover:border-white/15 appearance-none"
          >
            <option value="all">All Types</option>
            <option value="hardcopy">Hardcopy</option>
            <option value="softcopy">Softcopy</option>
          </select>
          <svg class="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-luxury-warm-gray pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
          </svg>
        </div>

        <div class="relative">
          <select
            v-model="store.filterStatus"
            class="bg-luxury-slate border border-white/5 rounded-xl pl-3 pr-9 py-2 text-sm text-luxury-cream focus:outline-none focus:border-luxury-gold/50 focus:shadow-sm transition-all duration-200 cursor-pointer hover:border-white/15 appearance-none"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
            <option value="on_loan">On Loan</option>
          </select>
          <svg class="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-luxury-warm-gray pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
          </svg>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) .15s both;">
      <ScoreTable :scores="store.filteredScores" @delete="store.deleteScore" />
    </div>
  </div>
</template>

<script setup>
import { useScoresStore } from '@/stores/scores'
import ScoreTable from '@/components/ScoreTable.vue'

const store = useScoresStore()
</script>

<style scoped>
@keyframes pageIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
