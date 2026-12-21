// HallBite router — REPLACES src/router.js entirely.
// Same four student routes as before, plus /login and a guarded /admin.
import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import MenuView from './views/MenuView.vue'
import FoodOMeterView from './views/FoodOMeterView.vue'
import CommunityView from './views/CommunityView.vue'
import LoginView from './views/LoginView.vue'
import AdminView from './views/AdminView.vue'
import ComingSoonView from './views/ComingSoon.vue'
import { authState } from './auth.js'

const routes = [
  { path: '/', name: 'home', component: HomeView, meta: { title: 'Home · HallBite — Girls Hostel Mess' } },
  { path: '/menu', name: 'menu', component: MenuView, meta: { title: 'Mess Menu · HallBite — Girls Hostel Mess' } },
  { path: '/food-o-meter', name: 'food-o-meter', component: FoodOMeterView, meta: { title: 'Food-O-Meter · HallBite — Girls Hostel Mess' } },
  { path: '/community', name: 'community', component: CommunityView, meta: { title: 'Community · HallBite — Girls Hostel Mess' } },
  { path: '/login', name: 'login', component: LoginView, meta: { title: 'Login · HallBite — Girls Hostel Mess' } },
  {
    path: '/admin',
    name: 'admin',
    component: AdminView,
    meta: { title: 'Admin · HallBite — Girls Hostel Mess', requiresAdmin: true },
  },
  { path: '/:pathMatch(.*)*', name: 'coming-soon', component: ComingSoonView, meta: { title: 'Coming Soon · HallBite — Girls Hostel Mess' } },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

// The app opens on the login page: nobody can use any page until they
// sign in. Students then go to Home, admins to the dashboard.
router.beforeEach((to) => {
  if (to.meta.title) document.title = to.meta.title
  if (!authState.user && to.path !== '/login') {
    return { path: '/login' }
  }
  if (to.meta.requiresAdmin && authState.user?.role !== 'admin') {
    return { path: '/login' }
  }
  return true
})

export default router
