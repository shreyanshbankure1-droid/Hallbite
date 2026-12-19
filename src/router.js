// src/router.js
import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import MenuView from './views/MenuView.vue'
import FoodOMeterView from './views/FoodOMeterView.vue'
import CommunityView from './views/CommunityView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/menu', name: 'menu', component: MenuView },
  { path: '/food-o-meter', name: 'food-o-meter', component: FoodOMeterView },
  { path: '/community', name: 'community', component: CommunityView },
]

export default createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})