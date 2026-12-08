<template>
  <div class="h-dvh overflow-hidden bg-luxury-black flex">
    <!-- Ambient background gradient (static, no perf cost) -->
    <div
      class="fixed inset-0 pointer-events-none z-0"
      style="background: radial-gradient(ellipse 60% 40% at 10% 10%, rgba(201,169,110,.04) 0%, transparent 60%), radial-gradient(ellipse 50% 50% at 90% 90%, rgba(201,169,110,.025) 0%, transparent 60%);"
    ></div>

    <!-- Sidebar -->
    <AppSidebar v-model:open="sidebarOpen" />

    <!-- Main content area -->
    <div class="flex-1 flex flex-col min-w-0 min-h-0 relative z-10">
      <AppHeader :sidebar-open="sidebarOpen" @toggle-sidebar="sidebarOpen = !sidebarOpen" />

      <main class="flex-1 min-h-0 w-full p-4 sm:p-5 md:p-6 lg:p-8 overflow-y-auto overflow-x-hidden">
        <!-- Route transition -->
        <RouterView v-slot="{ Component }">
          <Transition name="route" mode="out-in">
            <component :is="Component" :key="$route.path" />
          </Transition>
        </RouterView>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import AppSidebar from '@/components/AppSidebar.vue'
import AppHeader from '@/components/AppHeader.vue'
import { useScoresStore } from '@/stores/scores'
import { useInstrumentsStore } from '@/stores/instruments'
import { useGenresStore } from '@/stores/genres'

const sidebarOpen = ref(false)
const route = useRoute()
const scoresStore = useScoresStore()
const instrumentsStore = useInstrumentsStore()
const genresStore = useGenresStore()

// Always close the mobile drawer after navigating
watch(() => route.path, () => { sidebarOpen.value = false })

// Keep Firestore-backed data in sync while the app shell is mounted.
onMounted(() => {
  scoresStore.subscribe()
  instrumentsStore.subscribe()
  genresStore.subscribe()
})
onBeforeUnmount(() => {
  scoresStore.unsubscribe()
  instrumentsStore.unsubscribe()
  genresStore.unsubscribe()
})
</script>

<style scoped>
.route-enter-active {
  animation: pageIn .35s cubic-bezier(.22,1,.36,1) both;
}
.route-leave-active {
  animation: pageOut .2s ease-in both;
  pointer-events: none;
}

@keyframes pageIn {
  from { opacity: 0; transform: translateY(12px) scale(.99); }
  to   { opacity: 1; transform: translateY(0)    scale(1);   }
}
@keyframes pageOut {
  from { opacity: 1; transform: translateY(0)   scale(1);    }
  to   { opacity: 0; transform: translateY(-6px) scale(.99); }
}
</style>
