<!-- HallBite admin dashboard — goes in src/views/AdminView.vue -->
<script setup>
import { computed, reactive, ref } from 'vue'
import { store, topRatedDishes, totalVotes, typeLabel } from '../store.js'
import { DAYS, MEALS } from '../data/menu.js'
import { authState } from '../auth.js'

const tab = ref('overview') // overview | menu | feedback | polls
const STATUSES = ['Pending', 'Reviewed', 'Resolved']

// ---- Overview stats ----
const stats = computed(() => {
  const ratings = store.ratings
  const avg = ratings.length
    ? (ratings.reduce((sum, r) => sum + r.stars, 0) / ratings.length).toFixed(1)
    : '—'
  return [
    { label: 'Dishes on menu', value: store.dishes.length, icon: '🍽️' },
    { label: 'Ratings given', value: ratings.length, icon: '⭐' },
    { label: 'Average rating', value: avg, icon: '💗' },
    { label: 'Active polls', value: store.polls.filter((p) => p.active).length, icon: '🗳️' },
    { label: 'Feedback pending', value: store.feedback.filter((f) => f.status === 'Pending').length, icon: '💬' },
    { label: 'Favourites saved', value: store.favourites.length, icon: '📌' },
  ]
})
// topRatedDishes may return dishes or { dish, average } wrappers — handle both.
const topDishes = computed(() =>
  topRatedDishes(5).map((entry) => {
    const dish = entry.dish || entry
    const avg = entry.average ?? entry.avg ?? dish.average ?? dish.avg
    return { ...dish, avgLabel: avg ? `★ ${Number(avg).toFixed(1)}` : '' }
  }),
)

// ---- Menu management ----
const filterDay = ref('Monday')
const filterMeal = ref('lunch')
const editingId = ref(null)
const dishForm = reactive({
  name: '', type: 'veg', emoji: '🍛', special: false,
  day: 'Monday', meal: 'lunch', description: '',
})

const visibleDishes = computed(() =>
  store.dishes.filter((d) => d.day === filterDay.value && d.meal === filterMeal.value),
)

function resetDishForm() {
  editingId.value = null
  Object.assign(dishForm, {
    name: '', type: 'veg', emoji: '🍛', special: false,
    day: filterDay.value, meal: filterMeal.value, description: '',
  })
}

function editDish(dish) {
  editingId.value = dish.id
  Object.assign(dishForm, {
    name: dish.name, type: dish.type, emoji: dish.emoji || '🍛',
    special: !!dish.special, day: dish.day, meal: dish.meal,
    description: dish.description || '',
  })
}

function saveDish() {
  if (!dishForm.name.trim()) return
  if (editingId.value) {
    const dish = store.dishes.find((d) => d.id === editingId.value)
    if (dish) Object.assign(dish, { ...dishForm, name: dishForm.name.trim() })
  } else {
    store.dishes.push({
      id: 'dish-' + Date.now(),
      ...dishForm,
      name: dishForm.name.trim(),
      image: '',
    })
  }
  filterDay.value = dishForm.day
  filterMeal.value = dishForm.meal
  resetDishForm()
}

function deleteDish(dish) {
  if (!confirm(`Remove "${dish.name}" from the menu?`)) return
  store.dishes = store.dishes.filter((d) => d.id !== dish.id)
  store.ratings = store.ratings.filter((r) => r.dishId !== dish.id)
  if (editingId.value === dish.id) resetDishForm()
}

// ---- Feedback management ----
function setStatus(item, status) {
  item.status = status
}
function deleteFeedback(item) {
  if (!confirm('Delete this feedback?')) return
  store.feedback = store.feedback.filter((f) => f.id !== item.id)
}

// ---- Poll management ----
const pollForm = reactive({ question: '', optionsText: '' })

function createPoll() {
  const options = pollForm.optionsText.split('\n').map((s) => s.trim()).filter(Boolean)
  if (!pollForm.question.trim() || options.length < 2) {
    alert('Add a question and at least two options (one per line).')
    return
  }
  store.polls.unshift({
    id: 'poll-' + Date.now(),
    question: pollForm.question.trim(),
    active: true,
    options: options.map((text, i) => ({ id: 'o' + (i + 1), text, votes: 0 })),
    votedBy: [],
    choices: {},
  })
  pollForm.question = ''
  pollForm.optionsText = ''
}

function togglePoll(poll) {
  poll.active = !poll.active
}
function deletePoll(poll) {
  if (!confirm(`Delete the poll "${poll.question}"?`)) return
  store.polls = store.polls.filter((p) => p.id !== poll.id)
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}
</script>

<template>
  <section class="admin">
    <p class="eyebrow">🛠️ Mess Admin</p>
    <h1>Admin dashboard</h1>
    <p class="muted">Logged in as {{ authState.user?.name }}. Changes save automatically and show up across HallBite right away.</p>

    <nav class="tabs">
      <button v-for="t in ['overview', 'menu', 'feedback', 'polls']" :key="t"
        :class="{ active: tab === t }" @click="tab = t">
        {{ { overview: '📊 Overview', menu: '🍽️ Menu', feedback: '💬 Feedback', polls: '🗳️ Polls' }[t] }}
      </button>
    </nav>

    <!-- Overview -->
    <div v-if="tab === 'overview'">
      <div class="stat-grid">
        <div v-for="s in stats" :key="s.label" class="stat card">
          <span class="stat-icon">{{ s.icon }}</span>
          <strong>{{ s.value }}</strong>
          <span class="muted">{{ s.label }}</span>
        </div>
      </div>
      <div class="card">
        <h2>🏆 Top-rated dishes</h2>
        <ol class="top-list">
          <li v-for="d in topDishes" :key="d.id">
            <span>{{ d.emoji }} {{ d.name }} <strong v-if="d.avgLabel">{{ d.avgLabel }}</strong></span>
            <span class="muted">{{ d.day }} · {{ d.meal }}</span>
          </li>
        </ol>
      </div>
    </div>

    <!-- Menu -->
    <div v-else-if="tab === 'menu'" class="stack">
      <form class="card form" @submit.prevent="saveDish">
        <h2>{{ editingId ? '✏️ Edit dish' : '➕ Add a dish' }}</h2>
        <div class="grid2">
          <label>Dish name
            <input v-model="dishForm.name" required placeholder="e.g. Paneer Butter Masala" />
          </label>
          <label>Emoji
            <input v-model="dishForm.emoji" maxlength="4" />
          </label>
          <label>Day
            <select v-model="dishForm.day">
              <option v-for="d in DAYS" :key="d" :value="d">{{ d }}</option>
            </select>
          </label>
          <label>Meal
            <select v-model="dishForm.meal">
              <option v-for="m in MEALS" :key="m.key" :value="m.key">{{ m.icon }} {{ m.label }}</option>
            </select>
          </label>
          <label>Type
            <select v-model="dishForm.type">
              <option value="veg">Veg</option>
              <option value="nonveg">Non-Veg</option>
              <option value="dessert">Dessert</option>
            </select>
          </label>
          <label class="check">
            <input v-model="dishForm.special" type="checkbox" /> Mark as special ⭐
          </label>
        </div>
        <label>Description
          <input v-model="dishForm.description" placeholder="Short, tasty description…" />
        </label>
        <div class="row">
          <button class="btn primary" type="submit">{{ editingId ? 'Save changes' : 'Add dish' }}</button>
          <button v-if="editingId" class="btn" type="button" @click="resetDishForm">Cancel edit</button>
        </div>
      </form>

      <div class="card">
        <div class="row spread">
          <h2>Menu items</h2>
          <div class="row">
            <select v-model="filterDay">
              <option v-for="d in DAYS" :key="d" :value="d">{{ d }}</option>
            </select>
            <select v-model="filterMeal">
              <option v-for="m in MEALS" :key="m.key" :value="m.key">{{ m.label }}</option>
            </select>
          </div>
        </div>
        <p v-if="!visibleDishes.length" class="muted">No dishes here yet — add one above.</p>
        <ul class="item-list">
          <li v-for="d in visibleDishes" :key="d.id">
            <span>{{ d.emoji }} <strong>{{ d.name }}</strong>
              <span class="tag">{{ typeLabel(d.type) }}</span>
              <span v-if="d.special" class="tag gold">⭐ Special</span>
            </span>
            <span class="row">
              <button class="btn small" @click="editDish(d)">Edit</button>
              <button class="btn small danger" @click="deleteDish(d)">Delete</button>
            </span>
          </li>
        </ul>
      </div>
    </div>

    <!-- Feedback -->
    <div v-else-if="tab === 'feedback'" class="stack">
      <p v-if="!store.feedback.length" class="muted">No feedback yet.</p>
      <article v-for="f in store.feedback" :key="f.id" class="card">
        <div class="row spread">
          <strong>{{ f.category }}</strong>
          <span class="muted">{{ f.author }} · {{ formatDate(f.date) }}</span>
        </div>
        <p>{{ f.message }}</p>
        <div class="row">
          <button v-for="s in STATUSES" :key="s" class="btn small"
            :class="{ primary: f.status === s }" @click="setStatus(f, s)">
            {{ s }}
          </button>
          <button class="btn small danger" @click="deleteFeedback(f)">Delete</button>
        </div>
      </article>
    </div>

    <!-- Polls -->
    <div v-else class="stack">
      <form class="card form" @submit.prevent="createPoll">
        <h2>➕ New poll</h2>
        <label>Question
          <input v-model="pollForm.question" required placeholder="e.g. What should Friday dinner be?" />
        </label>
        <label>Options (one per line)
          <textarea v-model="pollForm.optionsText" rows="4" required
            placeholder="Biryani&#10;Chole Bhature&#10;Masala Dosa"></textarea>
        </label>
        <button class="btn primary" type="submit">Publish poll</button>
      </form>

      <article v-for="p in store.polls" :key="p.id" class="card">
        <div class="row spread">
          <strong>{{ p.question }}</strong>
          <span class="tag" :class="{ gold: p.active }">{{ p.active ? 'Active' : 'Closed' }}</span>
        </div>
        <ul class="item-list">
          <li v-for="o in p.options" :key="o.id">
            <span>{{ o.text }}</span>
            <span class="muted">{{ o.votes }} votes</span>
          </li>
        </ul>
        <p class="muted">{{ totalVotes(p) }} votes total</p>
        <div class="row">
          <button class="btn small" @click="togglePoll(p)">{{ p.active ? 'Close poll' : 'Reopen poll' }}</button>
          <button class="btn small danger" @click="deletePoll(p)">Delete</button>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.admin { padding: 1.5rem 0 3rem; display: grid; gap: 1rem; }
.eyebrow { margin: 0; color: var(--primary); font-weight: 700; }
h1, h2 { margin: 0; }
.muted { color: var(--muted); }
.tabs { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.tabs button {
  padding: 0.55rem 1rem; border: 2px solid var(--border); border-radius: 999px;
  background: var(--surface); color: var(--text); font: inherit; font-weight: 700; cursor: pointer;
}
.tabs button.active { background: var(--gold, #ffe08a); }
.card {
  background: var(--surface); border: 2.5px solid var(--border);
  border-radius: var(--radius); box-shadow: var(--shadow); padding: 1.25rem;
}
.stack { display: grid; gap: 1rem; }
.stat-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem; margin-bottom: 1rem;
}
.stat { display: grid; gap: 0.2rem; text-align: center; }
.stat-icon { font-size: 1.6rem; }
.stat strong { font-size: 1.8rem; }
.top-list { margin: 0.75rem 0 0; padding-left: 1.4rem; display: grid; gap: 0.45rem; }
.top-list li { display: flex; justify-content: space-between; gap: 1rem; }
.form { display: grid; gap: 0.9rem; }
.grid2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.9rem; }
label { display: grid; gap: 0.35rem; font-weight: 600; }
label.check { display: flex; align-items: center; gap: 0.5rem; }
input, select, textarea {
  padding: 0.65rem 0.85rem; border: 2px solid var(--border); border-radius: 14px;
  background: var(--bg); color: var(--text); font: inherit;
}
.row { display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; }
.row.spread { justify-content: space-between; }
.btn {
  padding: 0.6rem 1.05rem; border: 2px solid var(--border); border-radius: 999px;
  background: var(--surface-2); color: var(--text); font: inherit; font-weight: 700; cursor: pointer;
}
.btn.primary { background: var(--primary); color: #fff; }
.btn.danger { background: var(--primary-soft); }
.btn.small { padding: 0.35rem 0.8rem; font-size: 0.9rem; }
.item-list { list-style: none; margin: 0.75rem 0 0; padding: 0; display: grid; gap: 0.6rem; }
.item-list li { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
.tag {
  padding: 0.1rem 0.55rem; border: 1.5px solid var(--border); border-radius: 999px;
  background: var(--surface-2); font-size: 0.8rem; font-weight: 700;
}
.tag.gold { background: var(--gold, #ffe08a); }
</style>
