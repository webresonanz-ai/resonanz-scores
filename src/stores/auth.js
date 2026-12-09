import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db, googleProvider } from '@/firebase/config'

export const useAuthStore = defineStore('auth', () => {
  const user        = ref(null)   // Firebase Auth user object
  const profile     = ref(null)   // Firestore profile document
  const loading     = ref(true)   // true while auth state is being resolved
  const error       = ref(null)

  const isLoggedIn  = computed(() => !!user.value)
  const displayName = computed(() => profile.value?.displayName || user.value?.displayName || 'Guest')
  const role        = computed(() => profile.value?.role || 'guest')
  const isAdmin     = computed(() => role.value === 'admin')
  const isStaff     = computed(() => role.value === 'staff')
  const canContribute = computed(() => ['admin', 'staff', 'member'].includes(role.value))
  const initials    = computed(() => {
    const name = displayName.value
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
  })

  // ── Firestore helpers ────────────────────────────────────────────────────

  async function fetchProfile(uid) {
    const snap = await getDoc(doc(db, 'users', uid))
    if (snap.exists()) {
      profile.value = snap.data()
    }
  }

  async function createProfile(firebaseUser, extra = {}) {
    const ref_ = doc(db, 'users', firebaseUser.uid)
    const snap = await getDoc(ref_)

    // Only create if the document does not already exist
    if (!snap.exists()) {
      const data = {
        uid:         firebaseUser.uid,
        email:       firebaseUser.email,
        displayName: extra.displayName || firebaseUser.displayName || '',
        photoURL:    firebaseUser.photoURL || null,
        role:        'guest',
        createdAt:   serverTimestamp(),
      }
      await setDoc(ref_, data)
      profile.value = data
    } else {
      profile.value = snap.data()
    }
  }

  // ── Auth actions ─────────────────────────────────────────────────────────

  async function register(email, password, displayName_) {
    error.value = null
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(cred.user, { displayName: displayName_ })
    await createProfile(cred.user, { displayName: displayName_ })
  }

  async function login(email, password) {
    error.value = null
    const cred = await signInWithEmailAndPassword(auth, email, password)
    await fetchProfile(cred.user.uid)
  }

  async function loginWithGoogle() {
    error.value = null
    const cred = await signInWithPopup(auth, googleProvider)
    await createProfile(cred.user)
  }

  async function logout() {
    await signOut(auth)
    user.value    = null
    profile.value = null
  }

  // ── Auth state listener (call once from main.js) ─────────────────────────

  function init() {
    return new Promise((resolve) => {
      onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          user.value = firebaseUser
          await fetchProfile(firebaseUser.uid)
        } else {
          user.value    = null
          profile.value = null
        }
        loading.value = false
        resolve()
      })
    })
  }

  return {
    user, profile, loading, error,
    isLoggedIn, displayName, role, isAdmin, isStaff, canContribute, initials,
    register, login, loginWithGoogle, logout, init,
  }
})
