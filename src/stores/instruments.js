import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '@/firebase/config'
import { useAuthStore } from '@/stores/auth'
import { INSTRUMENT_SECTIONS } from '@/data/instruments'

const COLLECTION = 'config'
const DOC_ID = 'instruments'

function defaultSections() {
  return JSON.parse(JSON.stringify(INSTRUMENT_SECTIONS))
}

function cloneSections(source) {
  return JSON.parse(JSON.stringify(source))
}

function collectNames(list) {
  return list.flatMap((section) => section.instruments)
}

function isDuplicate(list, name, ignoreName = null) {
  const target = name.toLowerCase()
  return collectNames(list).some(
    (existing) => existing !== ignoreName && existing.toLowerCase() === target,
  )
}

export const useInstrumentsStore = defineStore('instruments', () => {
  const sections = ref([])
  const loading = ref(false)
  const error = ref(null)
  const initialized = ref(false)

  let stopSnapshot = null

  const allInstruments = computed(() => collectNames(sections.value))
  const totalCount = computed(() => allInstruments.value.length)

  // ── Realtime subscription ────────────────────────────────────────────────

  function subscribe() {
    if (stopSnapshot) return
    loading.value = true
    error.value = null
    stopSnapshot = onSnapshot(
      doc(db, COLLECTION, DOC_ID),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data()
          sections.value = Array.isArray(data.sections) ? data.sections : []
        } else {
          sections.value = []
        }
        loading.value = false
        initialized.value = true
      },
      (err) => {
        error.value = err
        loading.value = false
        initialized.value = true
      },
    )
  }

  function unsubscribe() {
    if (stopSnapshot) {
      stopSnapshot()
      stopSnapshot = null
    }
    sections.value = []
    loading.value = false
    initialized.value = false
  }

  // ── Persistence ──────────────────────────────────────────────────────────

  async function saveSections(next) {
    const authStore = useAuthStore()
    const payload = {
      sections: next,
      updatedAt: serverTimestamp(),
      updatedBy: authStore.user?.uid ?? null,
    }
    try {
      await setDoc(doc(db, COLLECTION, DOC_ID), payload)
      sections.value = next
    } catch (err) {
      error.value = err
      throw err
    }
  }

  // ── Queries ──────────────────────────────────────────────────────────────

  function findSection(sectionId) {
    return sections.value.find((section) => section.id === sectionId) || null
  }

  function slugify(label, list) {
    const base =
      label
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'section'
    let id = base
    let counter = 2
    while (list.some((section) => section.id === id)) {
      id = `${base}-${counter}`
      counter += 1
    }
    return id
  }

  // ── Instrument CRUD ──────────────────────────────────────────────────────

  async function addInstrument(sectionId, name) {
    const trimmed = (name ?? '').trim()
    if (!trimmed) throw new Error('Instrument name is required.')
    if (trimmed.length > 50) throw new Error('Instrument name is too long.')

    const next = cloneSections(sections.value)
    const section = next.find((item) => item.id === sectionId)
    if (!section) throw new Error('Choose a valid section.')
    if (isDuplicate(next, trimmed)) throw new Error(`"${trimmed}" already exists.`)

    section.instruments.push(trimmed)
    await saveSections(next)
    return trimmed
  }

  /**
   * Rename an instrument and/or move it to another section.
   * @returns {{ oldName: string, newName: string, sectionId: string }}
   */
  async function updateInstrument(sectionId, oldName, { name, sectionId: targetId } = {}) {
    const trimmed = (name ?? '').trim()
    if (!trimmed) throw new Error('Instrument name is required.')
    if (trimmed.length > 50) throw new Error('Instrument name is too long.')

    const next = cloneSections(sections.value)
    const source = next.find((item) => item.id === sectionId)
    if (!source) throw new Error('Instrument not found.')
    const index = source.instruments.indexOf(oldName)
    if (index === -1) throw new Error('Instrument not found.')
    const target = next.find((item) => item.id === (targetId ?? sectionId))
    if (!target) throw new Error('Choose a valid section.')
    if (isDuplicate(next, trimmed, oldName)) throw new Error(`"${trimmed}" already exists.`)

    source.instruments.splice(index, 1)
    target.instruments.push(trimmed)
    await saveSections(next)
    return { oldName, newName: trimmed, sectionId: target.id }
  }

  async function deleteInstrument(sectionId, name) {
    const next = cloneSections(sections.value)
    const section = next.find((item) => item.id === sectionId)
    if (!section) return null
    const index = section.instruments.indexOf(name)
    if (index === -1) return null
    section.instruments.splice(index, 1)
    await saveSections(next)
    return name
  }

  // ── Section CRUD ─────────────────────────────────────────────────────────

  async function addSection(label) {
    const trimmed = (label ?? '').trim()
    if (!trimmed) throw new Error('Section name is required.')
    if (trimmed.length > 40) throw new Error('Section name is too long.')
    if (sections.value.some((section) => section.label.toLowerCase() === trimmed.toLowerCase())) {
      throw new Error(`"${trimmed}" section already exists.`)
    }
    const next = cloneSections(sections.value)
    const section = { id: slugify(trimmed, next), label: trimmed, instruments: [] }
    next.push(section)
    await saveSections(next)
    return section.id
  }

  async function renameSection(sectionId, label) {
    const trimmed = (label ?? '').trim()
    if (!trimmed) throw new Error('Section name is required.')
    if (trimmed.length > 40) throw new Error('Section name is too long.')

    const next = cloneSections(sections.value)
    const section = next.find((item) => item.id === sectionId)
    if (!section) throw new Error('Section not found.')
    if (
      next.some(
        (other) => other.id !== sectionId && other.label.toLowerCase() === trimmed.toLowerCase(),
      )
    ) {
      throw new Error(`"${trimmed}" section already exists.`)
    }
    section.label = trimmed
    await saveSections(next)
  }

  async function deleteSection(sectionId) {
    const next = cloneSections(sections.value)
    const section = next.find((item) => item.id === sectionId)
    if (!section) return
    if (section.instruments.length > 0) {
      throw new Error('Remove or move all instruments before deleting this section.')
    }
    await saveSections(next.filter((item) => item.id !== sectionId))
  }

  async function resetDefaults() {
    await saveSections(defaultSections())
  }

  return {
    sections,
    loading,
    error,
    initialized,
    allInstruments,
    totalCount,
    subscribe,
    unsubscribe,
    findSection,
    addInstrument,
    updateInstrument,
    deleteInstrument,
    addSection,
    renameSection,
    deleteSection,
    resetDefaults,
  }
})
