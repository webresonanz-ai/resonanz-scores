<template>
  <div class="space-y-6">
    <div style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) both;">
      <h2 class="font-display text-2xl md:text-3xl font-semibold text-luxury-cream">Softcopy Library</h2>
      <p class="text-luxury-warm-gray mt-1 text-sm">
        <span class="text-blue-400 font-medium">{{ store.softcopyScores.length }}</span> digital scores
      </p>
    </div>

    <div style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) .1s both;">
      <ScoreTable
        :scores="store.softcopyScores"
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
