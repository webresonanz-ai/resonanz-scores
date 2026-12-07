<template>
  <div class="space-y-6">
    <!-- Header -->
    <div
      class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) both;"
    >
      <div>
        <div class="flex items-center gap-2">
          <h2 class="font-display text-2xl md:text-3xl font-semibold text-luxury-cream">Score Management</h2>
          <span class="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-luxury-gold/15 text-luxury-gold border border-luxury-gold/25">
            Admin
          </span>
        </div>
        <p class="text-luxury-warm-gray mt-1 text-sm">Create, edit and remove sheet music records.</p>
      </div>

      <button
        class="inline-flex items-center justify-center gap-2 gold-gradient text-luxury-black font-semibold px-4 py-2.5 rounded-xl transition-all duration-200 hover:opacity-90 hover:shadow-lg active:scale-[.98] w-full sm:w-auto"
        style="box-shadow: 0 4px 20px rgba(201,169,110,.2);"
        @click="openAdd"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Add Score
      </button>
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

    <!-- Filters -->
    <div
      class="glass-panel rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3"
      style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) .12s both;"
    >
      <div class="relative flex-1 min-w-0">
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

      <div class="grid grid-cols-2 sm:flex gap-3">
        <select
          v-model="typeFilter"
          aria-label="Filter by type"
          class="bg-luxury-slate border border-white/5 rounded-xl px-3 py-2.5 text-sm text-luxury-cream focus:outline-none focus:border-luxury-gold/50 transition-all duration-200 cursor-pointer hover:border-white/15 [color-scheme:dark]"
        >
          <option value="all">All Types</option>
          <option value="hardcopy">Hardcopy</option>
          <option value="softcopy">Softcopy</option>
        </select>
        <select
          v-model="statusFilter"
          aria-label="Filter by status"
          class="bg-luxury-slate border border-white/5 rounded-xl px-3 py-2.5 text-sm text-luxury-cream focus:outline-none focus:border-luxury-gold/50 transition-all duration-200 cursor-pointer hover:border-white/15 [color-scheme:dark]"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
          <option value="on_loan">On Loan</option>
        </select>
      </div>

      <p class="text-xs text-luxury-warm-gray text-center sm:text-right whitespace-nowrap">
        <span class="text-luxury-gold font-medium">{{ filtered.length }}</span> shown
      </p>
    </div>

    <!-- Table (manage mode) -->
    <div style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) .18s both;">
      <ScoreTable
        :scores="filtered"
        manage
        @edit="openEdit"
        @delete="handleDelete"
      />
    </div>

    <!-- Form modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showForm" class="fixed inset-0 z-[60] overflow-y-auto">
          <div class="fixed inset-0 bg-black/70 backdrop-blur-sm" @click="closeForm"></div>

          <div class="relative flex min-h-full items-start sm:items-center justify-center p-4 sm:p-6">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="score-form-title"
              class="relative w-full max-w-lg glass-panel rounded-2xl p-5 sm:p-6 my-4 [color-scheme:dark]"
              style="box-shadow: 0 32px 64px rgba(0,0,0,.65), 0 0 0 1px rgba(255,255,255,.05);"
            >
              <!-- Modal header -->
              <div class="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h3 id="score-form-title" class="font-display text-xl font-semibold text-luxury-cream">
                    {{ editingId ? 'Edit Score' : 'Add New Score' }}
                  </h3>
                  <p class="text-luxury-warm-gray text-sm mt-0.5">
                    {{ editingId ? 'Update the details of this record.' : 'Fill in the details to add a score.' }}
                  </p>
                </div>
                <button
                  class="p-2 -mr-1 rounded-lg text-luxury-warm-gray hover:text-luxury-cream hover:bg-white/5 transition-all duration-200 active:scale-90"
                  aria-label="Close dialog"
                  @click="closeForm"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                </button>
              </div>

              <!-- Error -->
              <Transition name="err">
                <div
                  v-if="errorMsg"
                  class="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2"
                >
                  <svg class="w-4 h-4 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                  </svg>
                  <span>{{ errorMsg }}</span>
                </div>
              </Transition>

              <form class="space-y-4" @submit.prevent="save">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <!-- Title -->
                  <div class="sm:col-span-2">
                    <label :class="labelClass">Title <span class="text-luxury-gold">*</span></label>
                    <input ref="titleInput" v-model="form.title" type="text" :class="fieldClass" placeholder="e.g. Symphony No. 5" />
                  </div>

                  <!-- Composer -->
                  <div class="sm:col-span-2">
                    <label :class="labelClass">Composer <span class="text-luxury-gold">*</span></label>
                    <input v-model="form.composer" type="text" :class="fieldClass" placeholder="e.g. Ludwig van Beethoven" />
                  </div>

                  <!-- Type -->
                  <div>
                    <label :class="labelClass">Type</label>
                    <select v-model="form.type" :class="fieldClass">
                      <option value="hardcopy">Hardcopy</option>
                      <option value="softcopy">Softcopy</option>
                    </select>
                  </div>

                  <!-- Status -->
                  <div>
                    <label :class="labelClass">Status</label>
                    <select v-model="form.status" :class="fieldClass">
                      <option value="active">Active</option>
                      <option value="archived">Archived</option>
                      <option value="on_loan">On Loan</option>
                    </select>
                  </div>

                  <!-- Hardcopy fields -->
                  <template v-if="form.type === 'hardcopy'">
                    <div>
                      <label :class="labelClass">Location</label>
                      <input v-model="form.location" type="text" :class="fieldClass" placeholder="e.g. Shelf A-12" />
                    </div>
                    <div>
                      <label :class="labelClass">Condition</label>
                      <select v-model="form.condition" :class="fieldClass">
                        <option value="excellent">Excellent</option>
                        <option value="good">Good</option>
                        <option value="fair">Fair</option>
                        <option value="poor">Poor</option>
                      </select>
                    </div>
                  </template>

                  <!-- Softcopy fields -->
                  <template v-else>
                    <div>
                      <label :class="labelClass">File Format</label>
                      <select v-model="form.fileFormat" :class="fieldClass">
                        <option value="PDF">PDF</option>
                        <option value="MIDI">MIDI</option>
                        <option value="MusicXML">MusicXML</option>
                        <option value="JPG">JPG</option>
                      </select>
                    </div>
                    <div>
                      <label :class="labelClass">File Size</label>
                      <input v-model="form.fileSize" type="text" :class="fieldClass" placeholder="e.g. 2.4 MB" />
                    </div>
                  </template>

                  <!-- Acquired date -->
                  <div>
                    <label :class="labelClass">Acquired Date</label>
                    <input v-model="form.acquiredDate" type="date" :class="fieldClass" />
                  </div>

                  <!-- Pages -->
                  <div>
                    <label :class="labelClass">Pages</label>
                    <input v-model.number="form.pages" type="number" min="1" :class="fieldClass" placeholder="1" />
                  </div>

                  <!-- Notes -->
                  <div class="sm:col-span-2">
                    <label :class="labelClass">Notes</label>
                    <textarea v-model="form.notes" rows="3" :class="[fieldClass, 'resize-y']" placeholder="Edition, condition notes, loan info..."></textarea>
                  </div>
                </div>

                <!-- Actions -->
                <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
                  <button
                    type="button"
                    class="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-white/10 text-sm font-medium text-luxury-warm-gray hover:text-luxury-cream hover:bg-white/5 transition-all duration-200 active:scale-[.98]"
                    @click="closeForm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    class="w-full sm:w-auto px-5 py-2.5 rounded-xl gold-gradient text-luxury-black text-sm font-semibold transition-all duration-200 hover:opacity-90 hover:shadow-lg active:scale-[.98]"
                    style="box-shadow: 0 4px 20px rgba(201,169,110,.2);"
                  >
                    {{ editingId ? 'Save Changes' : 'Add Score' }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Toast -->
    <Transition name="toast">
      <div
        v-if="toast"
        class="fixed bottom-5 right-5 z-[70] max-w-xs px-4 py-3 rounded-xl glass-panel border border-luxury-gold/25 text-sm text-luxury-cream flex items-center gap-2.5"
        style="box-shadow: 0 16px 40px rgba(0,0,0,.6);"
        role="status"
      >
        <svg class="w-4 h-4 text-luxury-gold shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
        {{ toast }}
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useScoresStore } from '@/stores/scores'
import ScoreTable from '@/components/ScoreTable.vue'

const store = useScoresStore()

const query        = computed(() => store.searchQuery)
const typeFilter   = ref('all')
const statusFilter = ref('all')

const showForm  = ref(false)
const editingId = ref(null)
const errorMsg  = ref('')
const titleInput = ref(null)
const toast      = ref('')
let toastTimer = null

const labelClass = 'block text-xs font-medium text-luxury-warm-gray mb-1.5 tracking-wide uppercase'
const fieldClass = 'w-full bg-luxury-slate/60 border border-white/8 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-luxury-cream placeholder-luxury-warm-gray/50 focus:outline-none focus:border-luxury-gold/40 focus:bg-luxury-slate/80 transition-all duration-200'

function emptyForm() {
  return {
    title: '', composer: '', type: 'hardcopy', status: 'active',
    location: '', condition: 'good', fileFormat: 'PDF', fileSize: '',
    acquiredDate: '', pages: 1, notes: '',
  }
}
const form = reactive(emptyForm())

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return store.scores.filter((s) => {
    const matchesQuery  = !q || s.title.toLowerCase().includes(q) || s.composer.toLowerCase().includes(q)
    const matchesType   = typeFilter.value === 'all' || s.type === typeFilter.value
    const matchesStatus = statusFilter.value === 'all' || s.status === statusFilter.value
    return matchesQuery && matchesType && matchesStatus
  })
})

const tiles = computed(() => [
  { label: 'Total',    value: store.stats.total,    accent: true,  bar: 'bg-luxury-gold' },
  { label: 'Hardcopy', value: store.stats.hardcopy, accent: false, bar: 'bg-amber-400' },
  { label: 'Softcopy', value: store.stats.softcopy, accent: false, bar: 'bg-blue-400' },
  { label: 'On Loan',  value: store.stats.onLoan,   accent: false, bar: 'bg-orange-400' },
])

function openAdd() {
  Object.assign(form, emptyForm())
  editingId.value = null
  errorMsg.value = ''
  showForm.value = true
  focusTitle()
}

function openEdit(score) {
  Object.assign(form, {
    title: score.title ?? '',
    composer: score.composer ?? '',
    type: score.type ?? 'hardcopy',
    status: score.status ?? 'active',
    location: score.location ?? '',
    condition: score.condition ?? 'good',
    fileFormat: score.fileFormat ?? 'PDF',
    fileSize: score.fileSize ?? '',
    acquiredDate: score.acquiredDate ?? '',
    pages: score.pages ?? 1,
    notes: score.notes ?? '',
  })
  editingId.value = score.id
  errorMsg.value = ''
  showForm.value = true
  focusTitle()
}

async function focusTitle() {
  await nextTick()
  titleInput.value?.focus()
}

function closeForm() {
  showForm.value = false
  editingId.value = null
  errorMsg.value = ''
}

function save() {
  errorMsg.value = ''
  if (!form.title.trim() || !form.composer.trim()) {
    errorMsg.value = 'Title and composer are required.'
    return
  }

  const payload = {
    title: form.title.trim(),
    composer: form.composer.trim(),
    type: form.type,
    status: form.status,
    acquiredDate: form.acquiredDate,
    pages: Number(form.pages) || 0,
    notes: form.notes.trim(),
  }

  if (form.type === 'hardcopy') {
    payload.location = form.location.trim()
    payload.condition = form.condition
  } else {
    payload.fileFormat = form.fileFormat
    payload.fileSize = form.fileSize.trim()
  }

  if (editingId.value) {
    store.updateScore(editingId.value, payload)
    showToast('Score updated')
  } else {
    store.addScore(payload)
    showToast('Score added')
  }
  closeForm()
}

function handleDelete(id) {
  store.deleteScore(id)
  showToast('Score deleted')
}

function showToast(message) {
  toast.value = message
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, 2500)
}

function onKeydown(e) {
  if (e.key === 'Escape' && showForm.value) closeForm()
}

watch(showForm, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
  clearTimeout(toastTimer)
})
</script>

<style scoped>
@keyframes pageIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}

.modal-enter-active { transition: opacity .2s ease; }
.modal-leave-active { transition: opacity .15s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-active > div > div { animation: popIn .25s cubic-bezier(.22,1,.36,1) both; }
.modal-leave-active > div > div { animation: popIn .15s ease reverse both; }

.toast-enter-active { transition: opacity .25s ease, transform .25s ease; }
.toast-leave-active { transition: opacity .18s ease, transform .18s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(10px); }

@keyframes popIn {
  from { opacity: 0; transform: translateY(12px) scale(.97); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
</style>
