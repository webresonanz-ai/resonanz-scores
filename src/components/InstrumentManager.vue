<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="fixed inset-0 z-[80] overflow-y-auto">
        <div class="fixed inset-0 bg-black/70 backdrop-blur-sm" @click="close"></div>

        <div class="relative flex min-h-full items-start sm:items-center justify-center p-4 sm:p-6">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="instrument-manager-title"
            class="relative w-full max-w-2xl glass-panel rounded-2xl p-5 sm:p-6 my-4 [color-scheme:dark]"
            style="box-shadow: 0 32px 64px rgba(0,0,0,.65), 0 0 0 1px rgba(255,255,255,.05);"
          >
            <!-- Header -->
            <div class="flex items-start justify-between gap-4 mb-5">
              <div>
                <h3 id="instrument-manager-title" class="font-display text-xl font-semibold text-luxury-cream">
                  Manage Instruments
                </h3>
                <p class="text-luxury-warm-gray text-sm mt-0.5">
                  Add, rename, move or remove orchestral instruments.
                </p>
              </div>
              <button
                class="p-2 -mr-1 rounded-lg text-luxury-warm-gray hover:text-luxury-cream hover:bg-white/5 transition-all duration-200 active:scale-90"
                aria-label="Close instrument manager"
                @click="close"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <!-- Error -->
            <div
              v-if="errorMsg"
              class="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2"
            >
              <svg class="w-4 h-4 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
              </svg>
              <span>{{ errorMsg }}</span>
            </div>

            <!-- Add instrument -->
            <div v-if="store.sections.length > 0" class="rounded-xl border border-white/8 bg-luxury-slate/30 p-3 mb-4">
              <label class="block text-xs font-medium text-luxury-warm-gray mb-1.5 tracking-wide uppercase">
                New Instrument
              </label>
              <div class="flex flex-col sm:flex-row gap-2">
                <input
                  v-model="newName"
                  type="text"
                  placeholder="e.g. Flute"
                  class="flex-1 bg-luxury-slate/60 border border-white/8 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-luxury-cream placeholder-luxury-warm-gray/50 focus:outline-none focus:border-luxury-gold/40 focus:bg-luxury-slate/80 transition-all duration-200"
                  @keyup.enter="addNew"
                />
                <select
                  v-model="newSectionId"
                  class="sm:w-44 bg-luxury-slate/60 border border-white/8 rounded-xl px-3 py-2.5 text-base sm:text-sm text-luxury-cream focus:outline-none focus:border-luxury-gold/40 transition-all duration-200"
                >
                  <option v-for="section in store.sections" :key="section.id" :value="section.id">
                    {{ section.label }}
                  </option>
                </select>
                <button
                  type="button"
                  class="shrink-0 px-4 py-2.5 rounded-xl gold-gradient text-luxury-black text-sm font-semibold transition-all duration-200 hover:opacity-90 active:scale-[.98]"
                  @click="addNew"
                >
                  Add
                </button>
              </div>
            </div>

            <!-- Sections -->
            <div class="space-y-3 max-h-[48vh] overflow-y-auto pr-1">
              <div v-if="store.loading && store.sections.length === 0" class="text-center py-10">
                <svg class="w-7 h-7 text-luxury-gold/60 mx-auto mb-3 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                <p class="text-sm text-luxury-warm-gray">Loading instruments…</p>
              </div>

              <div
                v-else-if="store.sections.length === 0"
                class="text-center py-8 rounded-xl border border-dashed border-white/10"
              >
                <p class="text-sm text-luxury-warm-gray mb-3">No instruments configured yet.</p>
                <button
                  type="button"
                  class="px-4 py-2 rounded-xl gold-gradient text-luxury-black text-sm font-semibold transition-all duration-200 hover:opacity-90 active:scale-[.98]"
                  @click="resetDefaults"
                >
                  Load default catalog
                </button>
              </div>

              <template v-else>
                <div
                  v-for="section in store.sections"
                  :key="section.id"
                  class="rounded-xl border border-white/8 bg-luxury-slate/20 p-3"
                >
                <div class="flex items-center justify-between gap-2 mb-2.5">
                  <template v-if="editingSection === section.id">
                    <input
                      v-model="editSectionLabel"
                      type="text"
                      class="flex-1 bg-luxury-slate/60 border border-luxury-gold/30 rounded-lg px-2.5 py-1.5 text-sm text-luxury-cream focus:outline-none"
                      @keyup.enter="commitSectionEdit(section)"
                      @keyup.esc="cancelSectionEdit"
                    />
                    <div class="flex items-center gap-1">
                      <button type="button" class="p-1.5 rounded-lg text-luxury-gold hover:bg-luxury-gold/10" aria-label="Save section name" @click="commitSectionEdit(section)">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                      </button>
                      <button type="button" class="p-1.5 rounded-lg text-luxury-warm-gray hover:bg-white/5" aria-label="Cancel" @click="cancelSectionEdit">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                      </button>
                    </div>
                  </template>
                  <template v-else>
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="text-[11px] font-semibold tracking-widest uppercase text-luxury-gold/80 truncate">
                        {{ section.label }}
                      </span>
                      <span class="text-[11px] text-luxury-warm-gray">({{ section.instruments.length }})</span>
                    </div>
                    <div class="flex items-center gap-1 shrink-0">
                      <button type="button" class="p-1.5 rounded-lg text-luxury-warm-gray hover:text-luxury-cream hover:bg-white/5" aria-label="Rename section" @click="startSectionEdit(section)">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                      </button>
                      <button
                        type="button"
                        class="p-1.5 rounded-lg text-luxury-warm-gray hover:text-red-400 hover:bg-red-500/10 disabled:opacity-30 disabled:cursor-not-allowed"
                        aria-label="Delete section"
                        :disabled="section.instruments.length > 0"
                        :title="section.instruments.length > 0 ? 'Move or remove instruments first' : 'Delete section'"
                        @click="removeSection(section)"
                      >
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                      </button>
                    </div>
                  </template>
                </div>

                <div class="flex flex-wrap gap-1.5">
                  <template v-for="name in section.instruments" :key="name">
                    <div
                      v-if="editingKey === keyFor(section.id, name)"
                      class="inline-flex max-w-full items-center gap-1 rounded-full border border-luxury-gold/40 bg-luxury-gold/10 pl-2.5 pr-1 py-1"
                    >
                      <input
                        v-model="editName"
                        type="text"
                        class="w-24 sm:w-28 min-w-0 bg-transparent text-xs text-luxury-cream outline-none"
                        @keyup.enter="commitEdit(section.id, name)"
                        @keyup.esc="cancelEdit"
                      />
                      <select
                        v-model="editSectionId"
                        class="max-w-[6rem] min-w-0 bg-transparent text-[11px] text-luxury-warm-gray outline-none"
                        aria-label="Move to section"
                      >
                        <option v-for="s in store.sections" :key="s.id" :value="s.id" class="bg-luxury-slate text-luxury-cream">
                          {{ s.label }}
                        </option>
                      </select>
                      <button type="button" class="p-1 rounded-full text-luxury-gold hover:bg-luxury-gold/15" aria-label="Save instrument" @click="commitEdit(section.id, name)">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
                      </button>
                      <button type="button" class="p-1 rounded-full text-luxury-warm-gray hover:bg-white/10" aria-label="Cancel" @click="cancelEdit">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                      </button>
                    </div>

                    <div
                      v-else
                      class="group inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] pl-2.5 pr-1 py-1 text-xs text-luxury-warm-gray hover:border-white/20"
                    >
                      <span>{{ name }}</span>
                      <button type="button" class="p-1 rounded-full text-luxury-warm-gray hover:text-luxury-cream hover:bg-white/10" aria-label="Edit instrument" @click="startEdit(section.id, name)">
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                      </button>
                      <button type="button" class="p-1 rounded-full text-luxury-warm-gray hover:text-red-400 hover:bg-red-500/10" aria-label="Delete instrument" @click="remove(section.id, name)">
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12"/></svg>
                      </button>
                    </div>
                  </template>

                  <span v-if="section.instruments.length === 0" class="text-xs text-luxury-warm-gray italic py-1">
                    No instruments yet
                  </span>
                </div>
              </div>
              </template>
            </div>

            <!-- Add section -->
            <div class="mt-4 flex flex-col sm:flex-row gap-2">
              <input
                v-model="newSectionLabel"
                type="text"
                placeholder="New section (e.g. Keyboard)"
                class="flex-1 bg-luxury-slate/60 border border-white/8 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-luxury-cream placeholder-luxury-warm-gray/50 focus:outline-none focus:border-luxury-gold/40 focus:bg-luxury-slate/80 transition-all duration-200"
                @keyup.enter="addSection"
              />
              <button
                type="button"
                class="shrink-0 px-4 py-2.5 rounded-xl border border-white/10 text-sm font-medium text-luxury-cream hover:bg-white/5 hover:border-luxury-gold/30 transition-all duration-200 active:scale-[.98]"
                @click="addSection"
              >
                Add section
              </button>
            </div>

            <!-- Footer -->
            <div class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 mt-5 pt-4 border-t border-white/8">
              <button
                type="button"
                class="text-xs text-luxury-warm-gray hover:text-luxury-cream transition-colors self-start sm:self-auto"
                @click="resetDefaults"
              >
                Reset to defaults
              </button>
              <button
                type="button"
                class="w-full sm:w-auto px-5 py-2.5 rounded-xl gold-gradient text-luxury-black text-sm font-semibold transition-all duration-200 hover:opacity-90 active:scale-[.98]"
                @click="close"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, watch, onBeforeUnmount } from 'vue'
import { useInstrumentsStore } from '@/stores/instruments'
import { useScoresStore } from '@/stores/scores'

const props = defineProps({
  open: { type: Boolean, default: false },
})

const emit = defineEmits(['close', 'renamed', 'deleted', 'reset'])

const store = useInstrumentsStore()
const scoresStore = useScoresStore()

const newName = ref('')
const newSectionId = ref(store.sections[0]?.id ?? '')
const newSectionLabel = ref('')
const errorMsg = ref('')

const editingKey = ref(null)
const editName = ref('')
const editSectionId = ref('')

const editingSection = ref(null)
const editSectionLabel = ref('')

function keyFor(sectionId, name) {
  return `${sectionId}:${name}`
}

function close() {
  emit('close')
}

function clearError() {
  errorMsg.value = ''
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      clearError()
      editingKey.value = null
      editingSection.value = null
      if (!store.sections.some((section) => section.id === newSectionId.value)) {
        newSectionId.value = store.sections[0]?.id ?? ''
      }
    }
  },
)

// Keep the "add to section" target valid as the catalog loads or changes.
watch(
  () => store.sections.map((section) => section.id).join('|'),
  () => {
    if (!store.sections.some((section) => section.id === newSectionId.value)) {
      newSectionId.value = store.sections[0]?.id ?? ''
    }
  },
)

// ── Instruments ────────────────────────────────────────────────────────────

async function addNew() {
  clearError()
  try {
    await store.addInstrument(newSectionId.value, newName.value)
    newName.value = ''
  } catch (err) {
    errorMsg.value = err.message
  }
}

function startEdit(sectionId, name) {
  clearError()
  editingSection.value = null
  editingKey.value = keyFor(sectionId, name)
  editName.value = name
  editSectionId.value = sectionId
}

function cancelEdit() {
  editingKey.value = null
  editName.value = ''
  clearError()
}

async function commitEdit(sectionId, oldName) {
  clearError()
  try {
    const result = await store.updateInstrument(sectionId, oldName, {
      name: editName.value,
      sectionId: editSectionId.value,
    })
    editingKey.value = null
    if (result.oldName !== result.newName) {
      emit('renamed', result)
      await propagateRename(result.oldName, result.newName)
    }
  } catch (err) {
    errorMsg.value = err.message
  }
}

async function remove(sectionId, name) {
  clearError()
  let removed
  try {
    removed = await store.deleteInstrument(sectionId, name)
  } catch (err) {
    errorMsg.value = err.message
    return
  }
  if (!removed) return
  if (editingKey.value === keyFor(sectionId, name)) editingKey.value = null
  emit('deleted', { name: removed })
  await Promise.allSettled(
    scoresStore.scores
      .filter((score) => Array.isArray(score.instruments) && score.instruments.includes(removed))
      .map((score) =>
        scoresStore.updateScore(score.id, {
          instruments: score.instruments.filter((item) => item !== removed),
        }),
      ),
  )
}

function propagateRename(oldName, newName) {
  return Promise.allSettled(
    scoresStore.scores
      .filter((score) => Array.isArray(score.instruments) && score.instruments.includes(oldName))
      .map((score) =>
        scoresStore.updateScore(score.id, {
          instruments: score.instruments.map((item) => (item === oldName ? newName : item)),
        }),
      ),
  )
}

// ── Sections ───────────────────────────────────────────────────────────────

async function addSection() {
  clearError()
  try {
    const id = await store.addSection(newSectionLabel.value)
    newSectionLabel.value = ''
    newSectionId.value = id
  } catch (err) {
    errorMsg.value = err.message
  }
}

function startSectionEdit(section) {
  clearError()
  editingKey.value = null
  editingSection.value = section.id
  editSectionLabel.value = section.label
}

function cancelSectionEdit() {
  editingSection.value = null
  editSectionLabel.value = ''
  clearError()
}

async function commitSectionEdit(section) {
  clearError()
  try {
    await store.renameSection(section.id, editSectionLabel.value)
    editingSection.value = null
  } catch (err) {
    errorMsg.value = err.message
  }
}

async function removeSection(section) {
  clearError()
  try {
    await store.deleteSection(section.id)
    if (newSectionId.value === section.id) {
      newSectionId.value = store.sections[0]?.id ?? ''
    }
    if (editingSection.value === section.id) editingSection.value = null
  } catch (err) {
    errorMsg.value = err.message
  }
}

async function resetDefaults() {
  clearError()
  try {
    await store.resetDefaults()
  } catch (err) {
    errorMsg.value = err.message
    return
  }
  const available = new Set(store.allInstruments)
  editingKey.value = null
  editingSection.value = null
  newSectionId.value = store.sections[0]?.id ?? ''
  emit('reset')
  await Promise.allSettled(
    scoresStore.scores
      .filter(
        (score) =>
          Array.isArray(score.instruments) &&
          score.instruments.some((name) => !available.has(name)),
      )
      .map((score) =>
        scoresStore.updateScore(score.id, {
          instruments: score.instruments.filter((name) => available.has(name)),
        }),
      ),
  )
}

// ── Escape to close ────────────────────────────────────────────────────────

function onKeydown(event) {
  if (event.key === 'Escape' && props.open) {
    if (editingKey.value || editingSection.value) {
      cancelEdit()
      cancelSectionEdit()
      return
    }
    close()
  }
}

watch(
  () => props.open,
  (open) => {
    if (open) window.addEventListener('keydown', onKeydown)
    else window.removeEventListener('keydown', onKeydown)
  },
  { immediate: true },
)

onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.modal-enter-active { transition: opacity .2s ease; }
.modal-leave-active { transition: opacity .15s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-active > div > div { animation: popIn .25s cubic-bezier(.22,1,.36,1) both; }
.modal-leave-active > div > div { animation: popIn .15s ease reverse both; }

@keyframes popIn {
  from { opacity: 0; transform: translateY(12px) scale(.97); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
</style>
