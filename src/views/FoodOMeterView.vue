<!-- src/views/FoodOMeterView.vue -->
<script setup>
import { ref, computed } from 'vue'
import { DAYS, MEALS } from '../data/menu'
import {
  store, todayName, dishesFor, rankedDishes,
  dishAverage, ratingCount, getUserRating, rateDish,
} from '../store'
import StarRating from '../components/StarRating.vue'

const selectedDay = ref(todayName())

/* ---- Rankings (all update automatically when someone rates) ---- */
const ranked = computed(() => rankedDishes())
const byAvg = computed(() =>
  [...ranked.value].sort((a, b) => b.avg - a.avg || b.count - a.count)
)
const best = computed(() => byAvg.value[0])
const worst = computed(() => byAvg.value[byAvg.value.length - 1])
const popular = computed(
  () => [...ranked.value].sort((a, b) => b.count - a.count || b.avg - a.avg)[0]
)
const top5 = computed(() => byAvg.value.slice(0, 5))
const bottom5 = computed(() => [...byAvg.value].reverse().slice(0, 5))
const totalRatings = computed(() => store.ratings.length)

/* ---- Rate-a-dish section ---- */
const meals = computed(() =>
  MEALS.map((m) => ({ ...m, dishes: dishesFor(selectedDay.value, m.key) }))
)

function mealName(key) {
  return MEALS.find((m) => m.key === key)?.label
}

// Simple visual indicator for each dish
function badge(dishId) {
  const count = ratingCount(dishId)
  const avg = dishAverage(dishId)
  if (count < 3) return null
  if (avg >= 4.2) return { text: '🔥 Popular', cls: 'hot' }
  if (avg <= 2.8) return { text: '👎 Needs work', cls: 'cold' }
  return null
}
</script>

<template>
  <div>
    <h1 class="page-title">⭐ KGP Food-O-Meter</h1>
    <p class="muted intro">
      Rate dishes, see what the hall loves, and what it doesn't. {{ totalRatings }} ratings so far.
    </p>

    <!-- Highlight cards -->
    <div class="highlights">
      <div v-if="best" class="card hl best">
        <p class="hl-label">🏆 Highest-rated dish</p>
        <div class="hl-body">
          <span class="hl-emoji">{{ best.emoji }}</span>
          <div>
            <h3>{{ best.name }}</h3>
            <p class="muted">{{ best.day }} · {{ mealName(best.meal) }}</p>
            <p class="hl-score">★ {{ best.avg.toFixed(1) }} <small>({{ best.count }})</small></p>
          </div>
        </div>
      </div>

      <div v-if="popular" class="card hl">
        <p class="hl-label">🔥 Most rated (popular)</p>
        <div class="hl-body">
          <span class="hl-emoji">{{ popular.emoji }}</span>
          <div>
            <h3>{{ popular.name }}</h3>
            <p class="muted">{{ popular.day }} · {{ mealName(popular.meal) }}</p>
            <p class="hl-score">{{ popular.count }} ratings</p>
          </div>
        </div>
      </div>

      <div v-if="worst" class="card hl">
        <p class="hl-label">👎 Lowest-rated dish</p>
        <div class="hl-body">
          <span class="hl-emoji">{{ worst.emoji }}</span>
          <div>
            <h3>{{ worst.name }}</h3>
            <p class="muted">{{ worst.day }} · {{ mealName(worst.meal) }}</p>
            <p class="hl-score low-score">★ {{ worst.avg.toFixed(1) }} <small>({{ worst.count }})</small></p>
          </div>
        </div>
      </div>
    </div>

    <!-- Top 5 / Bottom 5 -->
    <div class="two-col">
      <section class="card">
        <div class="card-title">📈 Top 5 this week</div>
        <div v-for="d in top5" :key="d.id" class="bar-row">
          <span class="emoji">{{ d.emoji }}</span>
          <div class="bar-info">
            <div class="bar-label"><strong>{{ d.name }}</strong><span class="score">★ {{ d.avg.toFixed(1) }}</span></div>
            <div class="progress"><span :style="{ width: (d.avg / 5) * 100 + '%' }"></span></div>
            <small class="muted">{{ d.day }} · {{ mealName(d.meal) }} · {{ d.count }} ratings</small>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-title">📉 Needs improvement</div>
        <div v-for="d in bottom5" :key="d.id" class="bar-row low">
          <span class="emoji">{{ d.emoji }}</span>
          <div class="bar-info">
            <div class="bar-label"><strong>{{ d.name }}</strong><span class="score">★ {{ d.avg.toFixed(1) }}</span></div>
            <div class="progress"><span :style="{ width: (d.avg / 5) * 100 + '%' }"></span></div>
            <small class="muted">{{ d.day }} · {{ mealName(d.meal) }} · {{ d.count }} ratings</small>
          </div>
        </div>
      </section>
    </div>

    <!-- Rate a dish -->
    <section class="card rate-section">
      <div class="card-title">✍️ Rate a dish</div>

      <div class="day-tabs">
        <button
          v-for="d in DAYS"
          :key="d"
          :class="{ active: selectedDay === d }"
          @click="selectedDay = d"
        >
          {{ d.slice(0, 3) }}
        </button>
      </div>

      <div v-for="m in meals" :key="m.key" class="meal-block">
        <h4>{{ m.icon }} {{ m.label }}</h4>

        <div v-for="d in m.dishes" :key="d.id" class="rate-row">
          <span class="emoji">{{ d.emoji }}</span>

          <div class="rate-info">
            <strong>{{ d.name }}</strong>
            <span v-if="badge(d.id)" class="badge" :class="badge(d.id).cls">{{ badge(d.id).text }}</span>
            <p class="muted">
              Avg ★ {{ ratingCount(d.id) ? dishAverage(d.id).toFixed(1) : '–' }}
              · {{ ratingCount(d.id) }} ratings
            </p>
          </div>

          <div class="rate-input">
            <StarRating
              :model-value="getUserRating(d.id)"
              @update:model-value="rateDish(d.id, $event)"
            />
            <small v-if="getUserRating(d.id)" class="saved">✓ You rated {{ getUserRating(d.id) }}★</small>
            <small v-else class="muted">Tap a star</small>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-title { font-size: 1.6rem; }
.intro { margin: 4px 0 18px; }

.highlights { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 20px; }
.hl.best { border-color: var(--gold); background: linear-gradient(135deg, var(--surface), var(--primary-soft)); }
.hl-label { font-size: 0.85rem; font-weight: 700; color: var(--muted); margin-bottom: 10px; }
.hl-body { display: flex; gap: 14px; align-items: center; }
.hl-emoji { font-size: 2.6rem; }
.hl-score { color: var(--gold); font-weight: 800; margin-top: 2px; }
.hl-score small { color: var(--muted); font-weight: 500; }
.low-score { color: #ef4444; }

.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
.bar-row { display: flex; gap: 12px; align-items: center; padding: 8px 0; }
.emoji { font-size: 1.7rem; }
.bar-info { flex: 1; min-width: 0; }
.bar-label { display: flex; justify-content: space-between; margin-bottom: 4px; }
.score { color: var(--gold); font-weight: 700; }
.bar-row .progress > span { background: #22c55e; }
.bar-row.low .progress > span { background: #ef4444; }

.day-tabs { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 14px; }
.day-tabs button {
  flex: 1; min-width: 52px; padding: 8px; border-radius: 12px; font-weight: 700;
  background: var(--surface-2); border: 1px solid var(--border); color: var(--muted);
}
.day-tabs button.active { background: var(--primary); border-color: var(--primary); color: #fff; }

.meal-block { margin-bottom: 18px; }
.meal-block h4 { margin-bottom: 6px; }
.rate-row {
  display: flex; align-items: center; gap: 12px; padding: 10px 0;
  border-bottom: 1px solid var(--border);
}
.rate-row:last-child { border-bottom: none; }
.rate-info { flex: 1; min-width: 0; }
.rate-input { display: flex; flex-direction: column; align-items: flex-end; }
.saved { color: #22c55e; font-weight: 600; }

.badge { margin-left: 8px; font-size: 0.7rem; font-weight: 700; padding: 2px 8px; border-radius: 99px; }
.badge.hot { background: rgba(255, 107, 53, 0.15); color: var(--primary); }
.badge.cold { background: rgba(239, 68, 68, 0.15); color: #ef4444; }

@media (max-width: 820px) {
  .highlights, .two-col { grid-template-columns: 1fr; }
}
@media (max-width: 520px) {
  .rate-row { flex-wrap: wrap; }
  .rate-input { width: 100%; align-items: flex-start; padding-left: 44px; }
}
</style>