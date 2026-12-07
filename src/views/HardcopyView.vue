<template>
  <div class="space-y-6">
    <div style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) both;">
      <h2 class="font-display text-2xl md:text-3xl font-semibold text-luxury-cream">Hardcopy Collection</h2>
      <p class="text-luxury-warm-gray mt-1 text-sm">
        <span class="text-amber-400 font-medium">{{ store.hardcopyScores.length }}</span> physical scores
      </p>
    </div>

    <div style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) .1s both;">
      <ScoreTable :scores="store.hardcopyScores" @delete="store.deleteScore" />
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
