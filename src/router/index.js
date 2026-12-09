import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import DashboardView   from '@/views/DashboardView.vue'
import AllScoresView   from '@/views/AllScoresView.vue'
import HardcopyView    from '@/views/HardcopyView.vue'
import SoftcopyView    from '@/views/SoftcopyView.vue'
import ScoreManagementView from '@/views/ScoreManagementView.vue'
import UserManagementView from '@/views/UserManagementView.vue'
import LoginView       from '@/views/LoginView.vue'
import RegisterView    from '@/views/RegisterView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // ── Auth routes (public) ───────────────────────────────────────────────
    { path: '/login',    name: 'login',    component: LoginView,    meta: { guest: true } },
    { path: '/register', name: 'register', component: RegisterView, meta: { guest: true } },

    // ── App routes (public read-only, management gated by role) ───────────
    {
      path: '/',
      component: DashboardLayout,
      children: [
        { path: '',         name: 'dashboard',  component: DashboardView  },
        { path: 'scores',   name: 'all-scores', component: AllScoresView  },
        { path: 'hardcopy', name: 'hardcopy',   component: HardcopyView   },
        { path: 'softcopy', name: 'softcopy',   component: SoftcopyView   },
        {
          path: 'manage',
          name: 'score-management',
          component: ScoreManagementView,
          meta: { requiresContributor: true },
        },
        {
          path: 'users',
          name: 'user-management',
          component: UserManagementView,
          meta: { requiresAdmin: true },
        },
      ],
    },

    // ── Fallback ───────────────────────────────────────────────────────────
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

// Navigation guard
router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: 'login' }
  }
  if (to.meta.requiresAdmin && !auth.isAdmin) {
    return { name: 'dashboard' }
  }
  if (to.meta.requiresContributor && !auth.canContribute) {
    return { name: 'dashboard' }
  }
  if (to.meta.guest && auth.isLoggedIn) {
    return { name: 'dashboard' }
  }
})

export default router
