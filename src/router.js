// src/router.js
import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import MenuView from './views/MenuView.vue'
import FoodOMeterView from './views/FoodOMeterView.vue'
import ComingSoon from './views/ComingSoon.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/menu', name: 'menu', component: MenuView },
  { path: '/food-o-meter', name: 'food-o-meter', component: FoodOMeterView },
  { path: '/community', name: 'community', component: ComingSoon, meta: { title: 'Community & Feedback' } },
]

export default createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})