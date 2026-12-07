import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '@/firebase/config'
import { useAuthStore } from '@/stores/auth'

const COLLECTION = 'scores'

/** Convert a Firestore Timestamp / Date / number into milliseconds. */
function toMillis(value) {
  if (!value) return 0
  if (typeof value.toMillis === 'function') return value.toMillis()
  if (typeof value.seconds === 'number') return value.seconds * 1000
  if (value instanceof Date) return value.getTime()
  return 0
}

export const useScoresStore = defineStore('scores', () => {
  const scores = ref([])
  const loading = ref(false)
  const error = ref(null)

  const searchQuery = ref('')
  const filterType = ref('all')
  const filterStatus = ref('all')

  let stopSnapshot = null

  // ── Realtime subscription ────────────────────────────────────────────────

  function subscribe() {
    if (stopSnapshot) return
    loading.value = true
    error.value = null
    stopSnapshot = onSnapshot(
      collection(db, COLLECTION),
      (snapshot) => {
        const items = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }))
        // Newest first; fall back gracefully when createdAt is absent.
        items.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
        scores.value = items
        loading.value = false
      },
      (err) => {
        error.value = err
        loading.value = false
      },
    )
  }

  function unsubscribe() {
    if (stopSnapshot) {
      stopSnapshot()
      stopSnapshot = null
    }
    scores.value = []
    loading.value = false
  }

  // ── Derived views ────────────────────────────────────────────────────────

  const filteredScores = computed(() => {
    const q = searchQuery.value.trim().toLowerCase()
    return scores.value.filter((score) => {
      const title = (score.title ?? '').toLowerCase()
      const composer = (score.composer ?? '').toLowerCase()
      const matchesSearch = !q || title.includes(q) || composer.includes(q)
      const matchesType = filterType.value === 'all' || score.type === filterType.value
      const matchesStatus = filterStatus.value === 'all' || score.status === filterStatus.value
      return matchesSearch && matchesType && matchesStatus
    })
  })

  const hardcopyScores = computed(() => scores.value.filter((s) => s.type === 'hardcopy'))
  const softcopyScores = computed(() => scores.value.filter((s) => s.type === 'softcopy'))

  const stats = computed(() => ({
    total: scores.value.length,
    hardcopy: hardcopyScores.value.length,
    softcopy: softcopyScores.value.length,
    onLoan: scores.value.filter((s) => s.status === 'on_loan').length,
  }))

  // ── CRUD ─────────────────────────────────────────────────────────────────

  async function addScore(score) {
    const authStore = useAuthStore()
    if (!authStore.user) throw new Error('You must be signed in to add a score.')

    const payload = { ...score }
    delete payload.id
    delete payload.createdBy
    delete payload.createdAt
    delete payload.updatedAt
    payload.createdBy = authStore.user.uid
    payload.createdAt = serverTimestamp()
    payload.updatedAt = serverTimestamp()

    try {
      const ref_ = await addDoc(collection(db, COLLECTION), payload)
      return ref_.id
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function updateScore(id, patch) {
    const payload = { ...patch }
    delete payload.id
    delete payload.createdBy
    delete payload.createdAt
    payload.updatedAt = serverTimestamp()
    try {
      await updateDoc(doc(db, COLLECTION, id), payload)
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function deleteScore(id) {
    try {
      await deleteDoc(doc(db, COLLECTION, id))
    } catch (err) {
      error.value = err
      throw err
    }
  }

  return {
    scores,
    loading,
    error,
    searchQuery,
    filterType,
    filterStatus,
    filteredScores,
    hardcopyScores,
    softcopyScores,
    stats,
    subscribe,
    unsubscribe,
    addScore,
    updateScore,
    deleteScore,
  }
})
