<!-- src/components/DishCard.vue -->
<script setup>
import { computed } from 'vue'
import { MEALS } from '../data/menu'
import { dishAverage, ratingCount, isFavourite, toggleFavourite, typeLabel } from '../store'

// "props" are values the parent page hands to this component.
const props = defineProps({
  dish: { type: Object, required: true },
  showWhen: { type: Boolean, default: false }, // show "Tuesday · Snacks" (used in search results)
})

const avg = computed(() => dishAverage(props.dish.id))
const count = computed(() => ratingCount(props.dish.id))
const mealName = computed(() => MEALS.find((m) => m.key === props.dish.meal)?.label)
</script>

<template>
  <article class="dish" :class="{ special: dish.special }">
    <div class="thumb">
      <img v-if="dish.image" :src="dish.image" :alt="dish.name" />
      <span v-else>{{ dish.emoji }}</span>
    </div>

    <div class="info">
      <div class="name-row">
        <h4>{{ dish.name }}</h4>
        <span v-if="dish.special" class="badge">✨ Special</span>
      </div>
      <p v-if="showWhen" class="when">📅 {{ dish.day }} · {{ mealName }}</p>
      <p class="muted">{{ dish.description }}</p>
      <div class="meta">
        <span class="tag" :class="'tag-' + dish.type">{{ typeLabel(dish.type) }}</span>
        <span class="rating">
          ★ {{ count ? avg.toFixed(1) : '–' }}
          <small v-if="count" class="muted">({{ count }})</small>
        </span>
      </div>
    </div>

    <button
      class="fav"
      @click="toggleFavourite(dish.id)"
      :aria-label="isFavourite(dish.id) ? 'Remove from favourites' : 'Add to favourites'"
    >
      {{ isFavourite(dish.id) ? '❤️' : '🤍' }}
    </button>
  </article>
</template>

<style scoped>
.dish {
  position: relative; display: flex; gap: 14px; padding: 14px;
  background: var(--surface); border: 1px solid var(--border);
  border-radius: var(--radius); box-shadow: var(--shadow);
  transition: transform 0.2s;
}
.dish:hover { transform: translateY(-3px); }
.dish.special { border-color: var(--primary); }
.thumb {
  width: 72px; height: 72px; flex-shrink: 0; border-radius: 16px; overflow: hidden;
  display: grid; place-items: center; font-size: 2.2rem; background: var(--primary-soft);
}
.thumb img { width: 100%; height: 100%; object-fit: cover; }
.info { flex: 1; min-width: 0; padding-right: 28px; }
.name-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.badge {
  font-size: 0.7rem; font-weight: 700; padding: 2px 8px; border-radius: 99px;
  background: var(--primary); color: #fff;
}
.when { font-size: 0.85rem; font-weight: 600; color: var(--primary); margin-top: 2px; }
.meta { display: flex; align-items: center; justify-content: space-between; margin-top: 4px; }
.rating { color: var(--gold); font-weight: 700; margin-top: 6px; }
.fav { position: absolute; top: 10px; right: 10px; font-size: 1.2rem; transition: transform 0.15s; }
.fav:hover { transform: scale(1.25); }
</style>