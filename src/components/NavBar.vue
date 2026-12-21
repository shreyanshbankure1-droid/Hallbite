<!-- src/components/NavBar.vue -->
<script setup>
import { RouterLink } from 'vue-router'
import { store } from '../store'
import { authState } from '../auth.js'

const links = [
  { to: '/', label: 'Home', icon: '🏠' },
  { to: '/menu', label: 'Mess Menu', icon: '🍽️' },
  { to: '/food-o-meter', label: 'Food-O-Meter', icon: '⭐' },
  { to: '/community', label: 'Community', icon: '💬' },
  { to: '/login', label: 'Login', icon: '🔐' },
]

function toggleTheme() {
  store.theme = store.theme === 'dark' ? 'light' : 'dark'
}
</script>

<template>
  <header class="topbar">
    <div class="topbar-inner">
      <RouterLink to="/" class="brand"><span class="logo">🍴</span> HallBite</RouterLink>

      <nav v-if="authState.user" class="desktop-nav">
        <RouterLink v-for="l in links" :key="l.to" :to="l.to" exact-active-class="active">
          {{ l.label }}
        </RouterLink>
      </nav>

      <button class="theme-btn" @click="toggleTheme" aria-label="Toggle dark mode">
        {{ store.theme === 'dark' ? '☀️' : '🌙' }}
      </button>
    </div>
  </header>

  <nav v-if="authState.user" class="bottom-nav">
    <RouterLink v-for="l in links" :key="l.to" :to="l.to" exact-active-class="active">
      <span class="ic">{{ l.icon }}</span>
      <span>{{ l.label }}</span>
    </RouterLink>
  </nav>
</template>

<style scoped>
.topbar {
  position: sticky; top: 0; z-index: 20;
  background: var(--surface); border-bottom: 1px solid var(--border);
}
.topbar-inner {
  max-width: 1100px; margin: 0 auto; padding: 12px 16px;
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
}
.brand { font-weight: 800; font-size: 1.25rem; color: var(--primary); }
.desktop-nav { display: flex; gap: 6px; }
.desktop-nav a { padding: 8px 14px; border-radius: 999px; font-weight: 600; color: var(--muted); }
.desktop-nav a:hover { background: var(--surface-2); }
.desktop-nav a.active { background: var(--primary-soft); color: var(--primary); }
.theme-btn {
  width: 40px; height: 40px; border-radius: 50%;
  background: var(--surface-2); font-size: 1.1rem;
}

.bottom-nav { display: none; }

/* Phones and small tablets: hide top links, show bottom tab bar */
@media (max-width: 720px) {
  .desktop-nav { display: none; }
  .bottom-nav {
    display: flex; position: fixed; bottom: 0; left: 0; right: 0; z-index: 20;
    background: var(--surface); border-top: 1px solid var(--border);
    padding: 6px 4px calc(6px + env(safe-area-inset-bottom));
  }
  .bottom-nav a {
    flex: 1; display: flex; flex-direction: column; align-items: center;
    gap: 2px; font-size: 0.68rem; font-weight: 600; color: var(--muted); padding: 4px 0;
  }
  .bottom-nav a.active { color: var(--primary); }
  .ic { font-size: 1.25rem; }
}
</style>