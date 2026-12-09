import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore'
import { db } from '@/firebase/config'

const COLLECTION = 'users'

export const ASSIGNABLE_ROLES = ['guest', 'staff', 'admin']

export const useUsersStore = defineStore('users', () => {
  const users = ref([])
  const loading = ref(false)
  const error = ref(null)

  let stopSnapshot = null

  function sortUsers(list) {
    return [...list].sort((a, b) => {
      const aName = (a.displayName || a.email || '').toLowerCase()
      const bName = (b.displayName || b.email || '').toLowerCase()
      return aName.localeCompare(bName)
    })
  }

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
        users.value = sortUsers(items)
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
    users.value = []
    loading.value = false
    error.value = null
  }

  // ── Role management ──────────────────────────────────────────────────────

  async function updateRole(uid, role) {
    if (!uid) throw new Error('Choose a valid user.')
    if (!ASSIGNABLE_ROLES.includes(role)) throw new Error('Choose a valid role.')
    error.value = null
    try {
      await updateDoc(doc(db, COLLECTION, uid), { role })
    } catch (err) {
      error.value = err
      throw err
    }
  }

  const counts = computed(() => ({
    total: users.value.length,
    admins: users.value.filter((item) => item.role === 'admin').length,
    staff: users.value.filter((item) => item.role === 'staff').length,
    guests: users.value.filter((item) => !item.role || item.role === 'guest').length,
  }))

  return {
    users,
    loading,
    error,
    counts,
    subscribe,
    unsubscribe,
    updateRole,
  }
})
