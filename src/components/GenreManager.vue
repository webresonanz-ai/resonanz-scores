<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="fixed inset-0 z-[90] overflow-y-auto">
        <div class="fixed inset-0 bg-black/70 backdrop-blur-sm" @click="emit('close')"></div>
        <div class="relative flex min-h-full items-start sm:items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="genre-manager-title"
            class="relative w-full max-w-lg glass-panel rounded-2xl p-5 sm:p-6 my-4 [color-scheme:dark]"
          >
            <div class="flex items-start justify-between gap-4 mb-5">
              <div>
                <h3 id="genre-manager-title" class="font-display text-xl font-semibold text-luxury-cream">
                  Manage Genres
                </h3>
                <p class="text-luxury-warm-gray text-sm mt-0.5">Add, rename or remove score genres.</p>
              </div>
              <button
                class="p-2 -mr-1 rounded-lg text-luxury-warm-gray hover:text-luxury-cream hover:bg-white/5"
                aria-label="Close genre manager"
                @click="emit('close')"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <div
              v-if="errorMsg"
              class="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
              role="alert"
            >
              {{ errorMsg }}
            </div>

            <form class="flex gap-2 mb-4" @submit.prevent="addNew">
              <input
                v-model="newName"
                type="text"
                maxlength="50"
                placeholder="New genre (e.g. Classical)"
                class="min-w-0 flex-1 bg-luxury-slate/60 border border-white/8 rounded-xl px-3.5 py-2.5 text-sm text-luxury-cream placeholder-luxury-warm-gray/50 focus:outline-none focus:border-luxury-gold/40"
              />
              <button
                type="submit"
                class="shrink-0 px-4 py-2.5 rounded-xl gold-gradient text-luxury-black text-sm font-semibold"
              >
                Add
              </button>
            </form>

            <div class="space-y-2 max-h-[48vh] overflow-y-auto">
              <p v-if="store.loading && store.genres.length === 0" class="text-sm text-luxury-warm-gray py-4 text-center">
                Loading genres…
              </p>
              <p v-else-if="store.genres.length === 0" class="text-sm text-luxury-warm-gray py-4 text-center">
                No genres configured yet.
              </p>
              <div
                v-for="genre in store.genres"
                :key="genre"
                class="flex items-center gap-2 rounded-xl border border-white/8 bg-luxury-slate/30 p-2"
              >
                <template v-if="editingGenre === genre">
                  <input
                    v-model="editName"
                    type="text"
                    maxlength="50"
                    class="min-w-0 flex-1 bg-luxury-slate/60 border border-luxury-gold/30 rounded-lg px-2.5 py-1.5 text-sm text-luxury-cream focus:outline-none"
                    @keyup.enter="saveEdit(genre)"
                    @keyup.esc="cancelEdit"
                  />
                  <button type="button" class="p-1.5 text-luxury-gold" aria-label="Save genre" @click="saveEdit(genre)">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                    </svg>
                  </button>
                  <button type="button" class="p-1.5 text-luxury-warm-gray" aria-label="Cancel edit" @click="cancelEdit">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                  </button>
                </template>
                <template v-else>
                  <span class="min-w-0 flex-1 text-sm text-luxury-cream">{{ genre }}</span>
                  <button
                    type="button"
                    class="p-1.5 text-luxury-warm-gray hover:text-luxury-cream"
                    :aria-label="`Edit ${genre}`"
                    @click="startEdit(genre)"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                    </svg>
                  </button>
                  <button
                    type="button"
                    class="p-1.5 text-luxury-warm-gray hover:text-red-400"
                    :aria-label="`Remove ${genre}`"
                    @click="removeGenre(genre)"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                  </button>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { useGenresStore } from '@/stores/genres'

const props = defineProps({ open: { type: Boolean, default: false } })
const emit = defineEmits(['close', 'renamed', 'deleted'])
const store = useGenresStore()
const newName = ref('')
const editName = ref('')
const editingGenre = ref(null)
const errorMsg = ref('')

watch(
  () => props.open,
  (open) => {
    if (open) {
      errorMsg.value = ''
      editingGenre.value = null
      newName.value = ''
      window.addEventListener('keydown', onKeydown)
    } else {
      window.removeEventListener('keydown', onKeydown)
    }
  },
)

function onKeydown(event) {
  if (event.key !== 'Escape' || !props.open) return
  if (editingGenre.value) cancelEdit()
  else emit('close')
}

async function addNew() {
  errorMsg.value = ''
  try {
    await store.addGenre(newName.value)
    newName.value = ''
  } catch (err) {
    errorMsg.value = err.message
  }
}

function startEdit(genre) {
  errorMsg.value = ''
  editingGenre.value = genre
  editName.value = genre
}

function cancelEdit() {
  editingGenre.value = null
  editName.value = ''
}

async function saveEdit(genre) {
  errorMsg.value = ''
  try {
    const result = await store.renameGenre(genre, editName.value)
    editingGenre.value = null
    emit('renamed', result)
  } catch (err) {
    errorMsg.value = err.message
  }
}

async function removeGenre(genre) {
  errorMsg.value = ''
  try {
    const removed = await store.deleteGenre(genre)
    if (removed) emit('deleted', { name: removed })
  } catch (err) {
    errorMsg.value = err.message
  }
}

onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.modal-enter-active { transition: opacity .2s ease; }
.modal-leave-active { transition: opacity .15s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
