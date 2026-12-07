<template>
  <div class="min-h-screen bg-luxury-black flex items-start sm:items-center justify-center p-4 sm:p-6 py-8 relative overflow-hidden">

    <!-- Ambient background -->
    <div class="absolute inset-0 pointer-events-none">
      <div class="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-20"
        style="background: radial-gradient(circle, rgba(201,169,110,.15) 0%, transparent 70%); filter: blur(60px);"></div>
      <div class="absolute bottom-0 right-1/4 w-96 h-96 rounded-full opacity-20"
        style="background: radial-gradient(circle, rgba(201,169,110,.08) 0%, transparent 70%); filter: blur(80px);"></div>
    </div>

    <!-- Card -->
    <div
      class="glass-panel rounded-2xl w-full max-w-md p-6 sm:p-8 relative z-10"
      style="animation: pageIn .5s cubic-bezier(.22,1,.36,1) both; box-shadow: 0 32px 64px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.04);"
    >
      <!-- Logo -->
      <div class="text-center mb-8">
        <h1 class="font-display text-3xl font-semibold">
          <span class="gradient-text">Resonanz</span>
        </h1>
        <p class="text-luxury-warm-gray text-sm mt-1 tracking-widest uppercase">Scores</p>
      </div>

      <h2 class="font-display text-xl font-semibold text-luxury-cream mb-1">Welcome back</h2>
      <p class="text-luxury-warm-gray text-sm mb-7">Sign in to your account to continue</p>

      <!-- Error banner -->
      <Transition name="err">
        <div
          v-if="errorMsg"
          class="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2"
        >
          <svg class="w-4 h-4 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
          </svg>
          <span>{{ errorMsg }}</span>
        </div>
      </Transition>

      <!-- Form -->
      <form class="space-y-4" @submit.prevent="handleLogin">
        <!-- Email -->
        <div>
          <label class="block text-xs font-medium text-luxury-warm-gray mb-1.5 tracking-wide uppercase">Email</label>
          <div class="relative">
            <input
              v-model="email"
              type="email"
              required
              autocomplete="email"
              placeholder="you@example.com"
              class="w-full bg-luxury-slate/60 border border-white/8 rounded-xl px-4 py-3 sm:py-2.5 pl-10 text-base sm:text-sm text-luxury-cream placeholder-luxury-warm-gray/50 transition-all duration-200 focus:outline-none focus:border-luxury-gold/40 focus:bg-luxury-slate/80"
              :class="{ 'border-red-500/40': errorMsg }"
            />
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-luxury-warm-gray/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
            </svg>
          </div>
        </div>

        <!-- Password -->
        <div>
          <label class="block text-xs font-medium text-luxury-warm-gray mb-1.5 tracking-wide uppercase">Password</label>
          <div class="relative">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              required
              autocomplete="current-password"
              placeholder="••••••••"
              class="w-full bg-luxury-slate/60 border border-white/8 rounded-xl px-4 py-3 sm:py-2.5 pl-10 pr-10 text-base sm:text-sm text-luxury-cream placeholder-luxury-warm-gray/50 transition-all duration-200 focus:outline-none focus:border-luxury-gold/40 focus:bg-luxury-slate/80"
              :class="{ 'border-red-500/40': errorMsg }"
            />
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-luxury-warm-gray/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
            </svg>
            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-luxury-warm-gray/60 hover:text-luxury-warm-gray transition-colors"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              @click="showPassword = !showPassword"
            >
              <svg v-if="!showPassword" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
              </svg>
              <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- Submit -->
        <button
          type="submit"
          :disabled="loading"
          class="w-full gold-gradient text-luxury-black font-semibold py-3 sm:py-2.5 rounded-xl transition-all duration-200 hover:opacity-90 hover:shadow-lg active:scale-[.98] disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          style="box-shadow: 0 4px 20px rgba(201,169,110,.2);"
        >
          <span v-if="!loading">Sign In</span>
          <span v-else class="flex items-center justify-center gap-2">
            <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            Signing in…
          </span>
        </button>
      </form>

      <!-- Divider -->
      <div class="flex items-center gap-3 my-5">
        <div class="flex-1 h-px bg-white/8"></div>
        <span class="text-xs text-luxury-warm-gray/60 tracking-widest uppercase">or</span>
        <div class="flex-1 h-px bg-white/8"></div>
      </div>

      <!-- Google -->
      <button
        type="button"
        :disabled="loading"
        class="w-full flex items-center justify-center gap-3 bg-luxury-slate/60 hover:bg-luxury-slate border border-white/8 hover:border-white/15 text-luxury-cream py-3 sm:py-2.5 rounded-xl transition-all duration-200 active:scale-[.98] disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
        @click="handleGoogle"
      >
        <!-- Google logo SVG -->
        <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        Continue with Google
      </button>

      <!-- Register link -->
      <p class="text-center text-sm text-luxury-warm-gray mt-7">
        Don't have an account?
        <RouterLink to="/register" class="text-luxury-gold hover:text-luxury-gold-light transition-colors font-medium ml-1">
          Create one
        </RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router   = useRouter()
const authStore = useAuthStore()

const email        = ref('')
const password     = ref('')
const showPassword = ref(false)
const loading      = ref(false)
const errorMsg     = ref('')

const firebaseErrors = {
  'auth/user-not-found':      'No account found with this email.',
  'auth/wrong-password':      'Incorrect password.',
  'auth/invalid-credential':  'Invalid email or password.',
  'auth/too-many-requests':   'Too many attempts. Please try again later.',
  'auth/user-disabled':       'This account has been disabled.',
  'auth/network-request-failed': 'Network error. Check your connection.',
}

async function handleLogin() {
  errorMsg.value = ''
  loading.value  = true
  try {
    await authStore.login(email.value, password.value)
    router.push({ name: 'dashboard' })
  } catch (e) {
    errorMsg.value = firebaseErrors[e.code] || 'Sign in failed. Please try again.'
  } finally {
    loading.value = false
  }
}

async function handleGoogle() {
  errorMsg.value = ''
  loading.value  = true
  try {
    await authStore.loginWithGoogle()
    router.push({ name: 'dashboard' })
  } catch (e) {
    if (e.code !== 'auth/popup-closed-by-user') {
      errorMsg.value = firebaseErrors[e.code] || 'Google sign-in failed. Please try again.'
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
@keyframes pageIn {
  from { opacity: 0; transform: translateY(20px) scale(.97); }
  to   { opacity: 1; transform: translateY(0)    scale(1);   }
}
.err-enter-active { animation: errIn .25s ease both; }
.err-leave-active { animation: errIn .2s ease reverse both; }
@keyframes errIn {
  from { opacity: 0; transform: translateY(-6px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
