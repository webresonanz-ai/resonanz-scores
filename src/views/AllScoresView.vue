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
        class="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 w-full sm:w-auto"
        style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) .08s both;"
      >
        <!-- Inline search (mobile only, header search is collapsed there) -->
        <div class="relative md:hidden w-full">
          <input
            v-model="store.searchQuery"
            type="search"
            placeholder="Search by title or composer..."
            aria-label="Search scores"
            class="w-full bg-luxury-slate/60 border border-white/8 rounded-xl pl-10 pr-4 py-2.5 text-sm text-luxury-cream placeholder-luxury-warm-gray/70 focus:outline-none focus:border-luxury-gold/40 focus:bg-luxury-slate/80 transition-all duration-200"
          />
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-luxury-warm-gray" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
        </div>

        <div class="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto">
          <div class="relative">
            <label for="filter-type" class="sr-only">Filter by type</label>
            <select
              id="filter-type"
              v-model="store.filterType"
              class="w-full bg-luxury-slate border border-white/5 rounded-xl pl-3 pr-9 py-2.5 text-sm text-luxury-cream focus:outline-none focus:border-luxury-gold/50 focus:shadow-sm transition-all duration-200 cursor-pointer hover:border-white/15 appearance-none"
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
            <label for="filter-status" class="sr-only">Filter by status</label>
            <select
              id="filter-status"
              v-model="store.filterStatus"
              class="w-full bg-luxury-slate border border-white/5 rounded-xl pl-3 pr-9 py-2.5 text-sm text-luxury-cream focus:outline-none focus:border-luxury-gold/50 focus:shadow-sm transition-all duration-200 cursor-pointer hover:border-white/15 appearance-none"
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
    </div>

    <!-- Table -->
    <div style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) .15s both;">
      <ScoreTable
        :scores="store.filteredScores"
        :loading="store.loading"
        @delete="handleDelete"
      />
    </div>
  </div>
</template>

<script setup>
import { useScoresStore } from '@/stores/scores'
import ScoreTable from '@/components/ScoreTable.vue'

const store = useScoresStore()

async function handleDelete(id) {
  try {
    await store.deleteScore(id)
  } catch {
    /* error is exposed on the store */
  }
}
</script>

<style scoped>
@keyframes pageIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
