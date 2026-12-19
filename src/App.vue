<!-- src/App.vue -->
<script setup>
import { watchEffect } from 'vue'
import { RouterView } from 'vue-router'
import NavBar from './components/NavBar.vue'
import { store } from './store'

// Whenever store.theme changes, put it on <html data-theme="...">.
// style.css then swaps colours automatically.
watchEffect(() => {
  document.documentElement.dataset.theme = store.theme
})
</script>

<template>
  <NavBar />
  <main class="page">
    <RouterView v-slot="{ Component }">
      <Transition name="fade" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>
  </main>
</template>