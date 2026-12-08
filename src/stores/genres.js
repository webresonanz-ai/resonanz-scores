import { defineStore } from 'pinia'
import { ref } from 'vue'
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '@/firebase/config'
import { useAuthStore } from '@/stores/auth'

const COLLECTION = 'config'
const DOC_ID = 'genres'

export const useGenresStore = defineStore('genres', () => {
  const genres = ref([])
  const loading = ref(false)
  const error = ref(null)
  let stopSnapshot = null

  function subscribe() {
    if (stopSnapshot) return
    loading.value = true
    error.value = null
    stopSnapshot = onSnapshot(
      doc(db, COLLECTION, DOC_ID),
      (snap) => {
        genres.value = snap.exists() && Array.isArray(snap.data().genres) ? snap.data().genres : []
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
    genres.value = []
    loading.value = false
  }

  async function saveGenres(next) {
    const authStore = useAuthStore()
    try {
      await setDoc(doc(db, COLLECTION, DOC_ID), {
        genres: next,
        updatedAt: serverTimestamp(),
        updatedBy: authStore.user?.uid ?? null,
      })
      genres.value = next
    } catch (err) {
      error.value = err
      throw err
    }
  }

  function validateName(name, ignoredName = null) {
    const trimmed = (name ?? '').trim()
    if (!trimmed) throw new Error('Genre name is required.')
    if (trimmed.length > 50) throw new Error('Genre name is too long.')
    if (genres.value.some((genre) => genre !== ignoredName && genre.toLowerCase() === trimmed.toLowerCase())) {
      throw new Error(`"${trimmed}" already exists.`)
    }
    return trimmed
  }

  async function addGenre(name) {
    const trimmed = validateName(name)
    await saveGenres([...genres.value, trimmed])
    return trimmed
  }

  async function renameGenre(oldName, name) {
    const trimmed = validateName(name, oldName)
    if (!genres.value.includes(oldName)) throw new Error('Genre not found.')
    await saveGenres(genres.value.map((genre) => (genre === oldName ? trimmed : genre)))
    return { oldName, newName: trimmed }
  }

  async function deleteGenre(name) {
    if (!genres.value.includes(name)) return null
    await saveGenres(genres.value.filter((genre) => genre !== name))
    return name
  }

  return { genres, loading, error, subscribe, unsubscribe, addGenre, renameGenre, deleteGenre }
})
