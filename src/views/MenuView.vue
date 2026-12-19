<!-- src/views/MenuView.vue -->
<script setup>
import { ref, computed } from 'vue'
import { DAYS, MEALS } from '../data/menu'
import { store, todayName, dishesFor } from '../store'
import DishCard from '../components/DishCard.vue'

/* ---- State: things the user can change ---- */
const view = ref('day')              // 'day' or 'week'
const selectedDay = ref(todayName()) // starts on today
const query = ref('')                // search text
const dayFilter = ref('')            // '' means "all"
const mealFilter = ref('')
const typeFilter = ref('')

const typeOptions = [
  { value: '', label: 'All' },
  { value: 'veg', label: '🟢 Veg' },
  { value: 'nonveg', label: '🔴 Non-Veg' },
  { value: 'dessert', label: '🍮 Dessert' },
  { value: 'special', label: '✨ Special' },
]

const today = todayName()

/* ---- Is the user searching or filtering right now? ---- */
const isFiltering = computed(
  () => query.value.trim() !== '' || dayFilter.value || mealFilter.value || typeFilter.value
)

/* ---- Search results across the whole week ---- */
const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  const mealOrder = MEALS.map((m) => m.key)

  return store.dishes
    .filter((d) => {
      if (q && !d.name.toLowerCase().includes(q)) return false
      if (dayFilter.value && d.day !== dayFilter.value) return false
      if (mealFilter.value && d.meal !== mealFilter.value) return false
      if (typeFilter.value === 'special' && !d.special) return false
      if (typeFilter.value && typeFilter.value !== 'special' && d.type !== typeFilter.value) return false
      return true
    })
    .sort(
      (a, b) =>
        DAYS.indexOf(a.day) - DAYS.indexOf(b.day) ||
        mealOrder.indexOf(a.meal) - mealOrder.indexOf(b.meal)
    )
})

/* ---- Day view data ---- */
const meals = computed(() =>
  MEALS.map((m) => ({ ...m, dishes: dishesFor(selectedDay.value, m.key) }))
)

/* ---- Week view data ---- */
const week = computed(() =>
  DAYS.map((day) => ({
    day,
    meals: MEALS.map((m) => ({ ...m, dishes: dishesFor(day, m.key) })),
  }))
)

function clearFilters() {
  query.value = ''
  dayFilter.value = ''
  mealFilter.value = ''
  typeFilter.value = ''
}

function openDay(day) {
  selectedDay.value = day
  view.value = 'day'
}
</script>

<template>
  <div>
    <h1 class="page-title">🍽️ Mess Menu</h1>

    <!-- Search + filters -->
    <div class="card toolbar">
      <div class="search">
        <span>🔍</span>
        <input v-model="query" type="search" placeholder="Search any dish… try “Pasta”" />
      </div>

      <div class="filters">
        <select v-model="dayFilter">
          <option value="">All days</option>
          <option v-for="d in DAYS" :key="d" :value="d">{{ d }}</option>
        </select>
        <select v-model="mealFilter">
          <option value="">All meals</option>
          <option v-for="m in MEALS" :key="m.key" :value="m.key">{{ m.label }}</option>
        </select>
        <button v-if="isFiltering" class="link" @click="clearFilters">✕ Clear</button>
      </div>

      <div class="chips">
        <button
          v-for="t in typeOptions"
          :key="t.value"
          class="chip"
          :class="{ active: typeFilter === t.value }"
          @click="typeFilter = t.value"
        >
          {{ t.label }}
        </button>
      </div>
    </div>

    <!-- A) Search / filter results -->
    <section v-if="isFiltering">
      <p class="muted count">{{ results.length }} dish{{ results.length === 1 ? '' : 'es' }} found</p>
      <div v-if="results.length" class="dish-grid">
        <DishCard v-for="d in results" :key="d.id" :dish="d" show-when />
      </div>
      <div v-else class="card empty">
        <div class="big">🔎</div>
        <h3>No matching dish found</h3>
        <p class="muted">Try a different spelling or clear the filters.</p>
        <button class="btn btn-primary" @click="clearFilters">Clear filters</button>
      </div>
    </section>

    <!-- B) Normal browsing -->
    <section v-else>
      <div class="view-toggle">
        <button :class="{ active: view === 'day' }" @click="view = 'day'">Daily</button>
        <button :class="{ active: view === 'week' }" @click="view = 'week'">Weekly</button>
      </div>

      <!-- Daily view -->
      <template v-if="view === 'day'">
        <div class="day-tabs">
          <button
            v-for="d in DAYS"
            :key="d"
            :class="{ active: selectedDay === d }"
            @click="selectedDay = d"
          >
            {{ d.slice(0, 3) }}
            <span v-if="d === today" class="today-dot" title="Today"></span>
          </button>
        </div>

        <h2 class="day-heading">{{ selectedDay }}<span v-if="selectedDay === today"> · Today</span></h2>

        <div v-for="m in meals" :key="m.key" class="meal-section">
          <h3>
            {{ m.icon }} {{ m.label }}
            <span class="muted time">{{ m.start }} – {{ m.end }}</span>
          </h3>
          <div v-if="m.dishes.length" class="dish-grid">
            <DishCard v-for="d in m.dishes" :key="d.id" :dish="d" />
          </div>
          <p v-else class="muted">Nothing listed for this meal yet.</p>
        </div>
      </template>

      <!-- Weekly view -->
      <div v-else class="week-grid">
        <div
          v-for="w in week"
          :key="w.day"
          class="card week-card"
          :class="{ now: w.day === today }"
          @click="openDay(w.day)"
        >
          <h3>{{ w.day }}<span v-if="w.day === today" class="tag-today">Today</span></h3>
          <div v-for="m in w.meals" :key="m.key" class="week-row">
            <span>{{ m.icon }}</span>
            <p>
              <template v-for="(d, i) in m.dishes" :key="d.id">
                <span :class="{ sp: d.special }">{{ d.name }}<template v-if="d.special"> ✨</template></span><template v-if="i < m.dishes.length - 1">, </template>
              </template>
            </p>
          </div>
          <span class="link">View day →</span>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-title { margin-bottom: 16px; font-size: 1.6rem; }

.toolbar { margin-bottom: 20px; display: flex; flex-direction: column; gap: 12px; }
.search {
  display: flex; align-items: center; gap: 10px; padding: 0 14px;
  background: var(--surface-2); border-radius: 999px; border: 1px solid var(--border);
}
.search input {
  flex: 1; padding: 12px 0; border: none; outline: none; background: transparent;
  color: var(--text); font: inherit;
}
.filters { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
select {
  padding: 8px 12px; border-radius: 10px; border: 1px solid var(--border);
  background: var(--surface-2); color: var(--text); font: inherit;
}
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chip {
  padding: 6px 14px; border-radius: 99px; background: var(--surface-2);
  border: 1px solid var(--border); font-size: 0.85rem; font-weight: 600;
}
.chip.active { background: var(--primary); border-color: var(--primary); color: #fff; }

.count { margin-bottom: 12px; }
.dish-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 14px; }
.empty { text-align: center; padding: 40px 20px; }
.empty .big { font-size: 3rem; }
.empty h3 { margin: 6px 0; }
.empty .btn { margin-top: 14px; }

.view-toggle { display: inline-flex; background: var(--surface-2); padding: 4px; border-radius: 99px; margin-bottom: 16px; }
.view-toggle button { padding: 6px 20px; border-radius: 99px; font-weight: 600; color: var(--muted); }
.view-toggle button.active { background: var(--primary); color: #fff; }

.day-tabs { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 8px; }
.day-tabs button {
  position: relative; flex: 1; min-width: 56px; padding: 10px 8px; border-radius: 12px;
  background: var(--surface); border: 1px solid var(--border); font-weight: 700; color: var(--muted);
}
.day-tabs button.active { background: var(--primary); border-color: var(--primary); color: #fff; }
.today-dot {
  position: absolute; top: 6px; right: 8px; width: 7px; height: 7px;
  border-radius: 50%; background: #22c55e;
}
.day-heading { margin: 14px 0; }
.day-heading span { color: var(--primary); }
.meal-section { margin-bottom: 26px; }
.meal-section h3 { margin-bottom: 10px; }
.time { font-size: 0.85rem; font-weight: 500; margin-left: 6px; }

.week-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; }
.week-card { cursor: pointer; transition: transform 0.2s; }
.week-card:hover { transform: translateY(-3px); }
.week-card.now { border-color: var(--primary); }
.week-card h3 { margin-bottom: 10px; display: flex; align-items: center; gap: 8px; }
.tag-today { font-size: 0.7rem; background: var(--primary); color: #fff; padding: 2px 8px; border-radius: 99px; }
.week-row { display: flex; gap: 8px; margin-bottom: 6px; font-size: 0.9rem; }
.week-row p { color: var(--muted); }
.sp { color: var(--primary); font-weight: 700; }
.week-card .link { display: inline-block; margin-top: 6px; }

@media (max-width: 720px) {
  .dish-grid, .week-grid { grid-template-columns: 1fr; }
}
</style>