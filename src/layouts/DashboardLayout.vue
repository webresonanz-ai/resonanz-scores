<template>
  <div class="min-h-screen bg-luxury-black flex">
    <!-- Ambient background gradient (static, no perf cost) -->
    <div
      class="fixed inset-0 pointer-events-none z-0"
      style="background: radial-gradient(ellipse 60% 40% at 10% 10%, rgba(201,169,110,.04) 0%, transparent 60%), radial-gradient(ellipse 50% 50% at 90% 90%, rgba(201,169,110,.025) 0%, transparent 60%);"
    ></div>

    <!-- Sidebar -->
    <AppSidebar />

    <!-- Main content area -->
    <div class="flex-1 flex flex-col min-w-0 relative z-10">
      <AppHeader />

      <main class="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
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
import AppSidebar from '@/components/AppSidebar.vue'
import AppHeader from '@/components/AppHeader.vue'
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
