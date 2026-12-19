<!-- src/views/ComingSoon.vue -->
<script setup>
import { useRoute } from 'vue-router'
const route = useRoute()
</script>

<template>
  <div class="card" style="text-align: center; padding: 60px 20px">
    <div style="font-size: 3rem">🚧</div>
    <h2>{{ route.meta.title }}</h2>
    <p class="muted">This page is coming soon.</p>
  </div>
</template>