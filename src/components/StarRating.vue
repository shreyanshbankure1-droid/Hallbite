<!-- src/components/StarRating.vue -->
<script setup>
import { ref } from 'vue'

defineProps({ modelValue: { type: Number, default: 0 } })
const emit = defineEmits(['update:modelValue'])
const hover = ref(0) // which star the mouse is over (0 = none)
</script>

<template>
  <div class="stars" @mouseleave="hover = 0">
    <button
      v-for="n in 5"
      :key="n"
      type="button"
      class="star"
      :class="{ on: n <= (hover || modelValue) }"
      :aria-label="`Rate ${n} star${n > 1 ? 's' : ''}`"
      @mouseenter="hover = n"
      @click="emit('update:modelValue', n)"
    >
      ★
    </button>
  </div>
</template>

<style scoped>
.stars { display: inline-flex; gap: 2px; }
.star {
  font-size: 1.6rem; line-height: 1; padding: 2px;
  color: var(--border); transition: transform 0.12s, color 0.12s;
}
.star.on { color: var(--gold); }
.star:hover { transform: scale(1.2); }
</style>