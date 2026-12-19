<!-- src/views/HomeView.vue -->
<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'
import { MEALS } from '../data/menu'
import { store, todayName, dishesFor, topRatedDishes, totalVotes, typeLabel } from '../store'

/* ---- Current time (refreshes every 30 seconds) ---- */
const now = ref(new Date())
let timer
onMounted(() => { timer = setInterval(() => (now.value = new Date()), 30000) })
onUnmounted(() => clearInterval(timer))

const today = computed(() => todayName(now.value))
const dateText = computed(() =>
  now.value.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })
)
const greeting = computed(() => {
  const h = now.value.getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
})

/* ---- Meal countdown ---- */
function toMin(t) {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
function formatDiff(m) {
  const h = Math.floor(m / 60)
  return h ? `${h}h ${m % 60}m` : `${m}m`
}
const status = computed(() => {
  const mins = now.value.getHours() * 60 + now.value.getMinutes()
  for (const meal of MEALS) {
    if (mins >= toMin(meal.start) && mins < toMin(meal.end))
      return { meal, state: 'serving', diff: toMin(meal.end) - mins }
    if (mins < toMin(meal.start))
      return { meal, state: 'upcoming', diff: toMin(meal.start) - mins }
  }
  return { meal: MEALS[0], state: 'tomorrow', diff: 1440 - mins + toMin(MEALS[0].start) }
})

/* ---- Data for each card ---- */
const special = computed(() => store.dishes.find((d) => d.day === today.value && d.special))
const todaysMeals = computed(() =>
  MEALS.map((m) => ({ ...m, dishes: dishesFor(today.value, m.key) }))
)
const topDishes = computed(() => topRatedDishes(5))
const activePolls = computed(() => store.polls.filter((p) => p.active))

function mealLabel(key) {
  return MEALS.find((m) => m.key === key)?.label
}
function percent(poll, option) {
  const total = totalVotes(poll)
  return total ? Math.round((option.votes / total) * 100) : 0
}
</script>

<template>
  <div>
    <!-- Welcome banner -->
    <section class="hero">
      <div>
        <p class="eyebrow">{{ today }} · {{ dateText }}</p>
        <h1>{{ greeting }}, {{ store.currentUser.name }} 👋</h1>
        <p class="hero-sub">Your Mess, Your Voice, Your Choice.</p>
        <div class="meal-status">
          <span class="dot" :class="status.state"></span>
          <span v-if="status.state === 'serving'">
            {{ status.meal.icon }} {{ status.meal.label }} is being served · ends in {{ formatDiff(status.diff) }}
          </span>
          <span v-else-if="status.state === 'upcoming'">
            {{ status.meal.icon }} Next: {{ status.meal.label }} in {{ formatDiff(status.diff) }}
          </span>
          <span v-else>🌅 Tomorrow's breakfast in {{ formatDiff(status.diff) }}</span>
        </div>
      </div>
      <RouterLink to="/menu" class="btn btn-light">Explore menu →</RouterLink>
    </section>

    <div class="grid">
      <!-- Today's special -->
      <section v-if="special" class="card">
        <div class="card-title">⭐ Today's Special</div>
        <div class="special-body">
          <div class="special-emoji">{{ special.emoji }}</div>
          <div>
            <h3>{{ special.name }}</h3>
            <p class="muted">{{ mealLabel(special.meal) }} · {{ special.description }}</p>
            <span class="tag" :class="'tag-' + special.type">{{ typeLabel(special.type) }}</span>
          </div>
        </div>
      </section>

      <!-- Today's menu: quick access -->
      <section class="card">
        <div class="card-title">
          <span>🍽️ Today's Menu</span>
          <RouterLink to="/menu" class="link">Full menu</RouterLink>
        </div>
        <RouterLink
          v-for="m in todaysMeals"
          :key="m.key"
          to="/menu"
          class="meal-row"
          :class="{ current: status.state === 'serving' && status.meal.key === m.key }"
        >
          <span class="meal-icon">{{ m.icon }}</span>
          <div>
            <strong>{{ m.label }}</strong>
            <span class="muted"> · {{ m.start }} – {{ m.end }}</span>
            <p class="muted">{{ m.dishes.map((d) => d.name).join(', ') }}</p>
          </div>
        </RouterLink>
      </section>

      <!-- Top rated dishes -->
      <section class="card">
        <div class="card-title">
          <span>🏆 Top-Rated Dishes</span>
          <RouterLink to="/food-o-meter" class="link">Food-O-Meter</RouterLink>
        </div>
        <div v-for="(d, i) in topDishes" :key="d.id" class="top-row">
          <span class="rank">{{ i + 1 }}</span>
          <span class="top-emoji">{{ d.emoji }}</span>
          <div class="top-info">
            <strong>{{ d.name }}</strong>
            <p class="muted">{{ d.day }} · {{ mealLabel(d.meal) }}</p>
          </div>
          <span class="stars">★ {{ d.avg.toFixed(1) }}</span>
        </div>
      </section>

      <!-- Ongoing polls -->
      <section class="card">
        <div class="card-title">
          <span>🗳️ Ongoing Polls</span>
          <RouterLink to="/community" class="link">Vote now</RouterLink>
        </div>
        <p v-if="!activePolls.length" class="muted">No active polls right now. Check back soon!</p>
        <div v-for="poll in activePolls" :key="poll.id" class="poll">
          <h4>{{ poll.question }}</h4>
          <div v-for="o in poll.options" :key="o.id" class="poll-opt">
            <div class="poll-label">
              <span>{{ o.text }}</span>
              <span class="muted">{{ percent(poll, o) }}%</span>
            </div>
            <div class="progress"><span :style="{ width: percent(poll, o) + '%' }"></span></div>
          </div>
          <p class="muted">{{ totalVotes(poll) }} votes so far</p>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.hero {
  display: flex; justify-content: space-between; align-items: center;
  flex-wrap: wrap; gap: 16px; color: #fff; padding: 28px; margin-bottom: 20px;
  border-radius: var(--radius);
  background: linear-gradient(135deg, #ff6b35, #f7931e);
  box-shadow: var(--shadow);
}
.eyebrow { opacity: 0.9; font-size: 0.9rem; font-weight: 600; }
.hero h1 { font-size: 1.8rem; margin: 4px 0; }
.hero-sub { opacity: 0.95; }
.meal-status {
  display: inline-flex; align-items: center; gap: 8px; margin-top: 14px;
  background: rgba(255, 255, 255, 0.2); padding: 6px 14px;
  border-radius: 999px; font-size: 0.9rem; font-weight: 600;
}
.dot { width: 9px; height: 9px; border-radius: 50%; background: #fff; }
.dot.serving { background: #4ade80; }

.grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }

.special-body { display: flex; align-items: center; gap: 16px; }
.special-emoji {
  font-size: 3.2rem; width: 84px; height: 84px; display: grid; place-items: center;
  background: var(--primary-soft); border-radius: 20px; flex-shrink: 0;
}

.meal-row {
  display: flex; gap: 12px; align-items: flex-start; padding: 10px;
  border-radius: 12px; transition: background 0.2s;
}
.meal-row:hover { background: var(--surface-2); }
.meal-row.current { background: var(--primary-soft); }
.meal-icon { font-size: 1.5rem; }

.top-row { display: flex; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--border); }
.top-row:last-child { border-bottom: none; }
.rank {
  width: 26px; height: 26px; border-radius: 50%; background: var(--primary-soft);
  color: var(--primary); display: grid; place-items: center; font-weight: 700; font-size: 0.85rem;
}
.top-emoji { font-size: 1.6rem; }
.top-info { flex: 1; }
.stars { color: var(--gold); font-weight: 700; }

.poll { margin-bottom: 18px; }
.poll:last-child { margin-bottom: 0; }
.poll h4 { margin-bottom: 10px; }
.poll-opt { margin-bottom: 8px; }
.poll-label { display: flex; justify-content: space-between; font-size: 0.9rem; margin-bottom: 4px; }

@media (max-width: 720px) {
  .grid { grid-template-columns: 1fr; }
  .hero { padding: 20px; }
  .hero h1 { font-size: 1.45rem; }
}
</style>