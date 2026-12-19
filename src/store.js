// src/store.js
import { reactive, watch } from 'vue'
import { DAYS, buildDishes, seedRatings, seedPolls } from './data/menu'

const STORAGE_KEY = 'hallbite_data_v1'

function createInitialData() {
  const dishes = buildDishes()
  return {
    dishes,
    ratings: seedRatings(dishes),
    polls: seedPolls(),
    feedback: [],
    favourites: [],
    theme: 'light',
    currentUser: { id: 'student-1', name: 'Student' }, // replaced by real login later
  }
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch (e) {
    return null
  }
}

// reactive() makes the object "live": when data changes, any page using it updates.
export const store = reactive(loadSaved() ?? createInitialData())

// Whenever anything inside the store changes, save it to localStorage.
watch(
  store,
  () => localStorage.setItem(STORAGE_KEY, JSON.stringify(store)),
  { deep: true }
)

/* ---------- Helper functions used by pages ---------- */

export function todayName(date = new Date()) {
  // JS: Sunday = 0. Our DAYS list starts on Monday, so shift by 6.
  return DAYS[(date.getDay() + 6) % 7]
}

export function dishesFor(day, meal) {
  return store.dishes.filter((d) => d.day === day && d.meal === meal)
}

export function ratingCount(dishId) {
  return store.ratings.filter((r) => r.dishId === dishId).length
}

export function dishAverage(dishId) {
  const list = store.ratings.filter((r) => r.dishId === dishId)
  if (!list.length) return 0
  return list.reduce((sum, r) => sum + r.stars, 0) / list.length
}

export function topRatedDishes(n = 5) {
  return store.dishes
    .map((d) => ({ ...d, avg: dishAverage(d.id), count: ratingCount(d.id) }))
    .filter((d) => d.count > 0)
    .sort((a, b) => b.avg - a.avg || b.count - a.count)
    .slice(0, n)
}

export function totalVotes(poll) {
  return poll.options.reduce((sum, o) => sum + o.votes, 0)
}

export function typeLabel(type) {
  return { veg: 'Vegetarian', nonveg: 'Non-Veg', dessert: 'Dessert' }[type] || type
}
export function isFavourite(dishId) {
  return store.favourites.includes(dishId)
}

export function toggleFavourite(dishId) {
  const i = store.favourites.indexOf(dishId)
  if (i === -1) store.favourites.push(dishId) // not a favourite yet, so add it
  else store.favourites.splice(i, 1)          // already a favourite, so remove it
}
export function getUserRating(dishId) {
  const r = store.ratings.find(
    (x) => x.dishId === dishId && x.userId === store.currentUser.id
  )
  return r ? r.stars : 0
}

// One rating per student per dish: rating again replaces the old one.
export function rateDish(dishId, stars) {
  const existing = store.ratings.find(
    (x) => x.dishId === dishId && x.userId === store.currentUser.id
  )
  if (existing) {
    existing.stars = stars
    existing.date = new Date().toISOString()
  } else {
    store.ratings.push({
      dishId,
      stars,
      userId: store.currentUser.id,
      date: new Date().toISOString(),
    })
  }
}

// Dishes with at least 3 ratings, each with its average and count attached.
export function rankedDishes(minRatings = 3) {
  return store.dishes
    .map((d) => ({ ...d, avg: dishAverage(d.id), count: ratingCount(d.id) }))
    .filter((d) => d.count >= minRatings)
}
/* ---------- Polls ---------- */

export function hasVoted(poll) {
  return poll.votedBy.includes(store.currentUser.id)
}

export function userChoice(poll) {
  return poll.choices?.[store.currentUser.id]
}

// Returns true if the vote counted, false if it was blocked.
export function votePoll(pollId, optionId) {
  const poll = store.polls.find((p) => p.id === pollId)
  if (!poll || !poll.active || hasVoted(poll)) return false // one vote per student
  const option = poll.options.find((o) => o.id === optionId)
  if (!option) return false

  option.votes++
  poll.votedBy.push(store.currentUser.id)
  if (!poll.choices) poll.choices = {}
  poll.choices[store.currentUser.id] = optionId
  return true
}

export function leadingOption(poll) {
  const top = [...poll.options].sort((a, b) => b.votes - a.votes)[0]
  return top && top.votes > 0 ? top : null
}

/* ---------- Feedback ---------- */

export const FEEDBACK_CATEGORIES = [
  'Food Quality',
  'Variety',
  'Hygiene',
  'Service',
  'Timings',
  'Other',
]

export function addFeedback({ category, message, anonymous }) {
  store.feedback.unshift({
    id: 'fb-' + Date.now(),
    category,
    message,
    author: anonymous ? 'Anonymous' : store.currentUser.name,
    status: 'Pending',
    date: new Date().toISOString(),
  })
}

// One-time sample feedback so the board isn't empty on first load.
if (!store.feedbackSeeded) {
  const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString()
  store.feedback.push(
    { id: 'fb-seed-1', category: 'Hygiene', message: 'Please clean the water coolers near the dining hall entrance more often.', author: 'Anonymous', status: 'Reviewed', date: daysAgo(3) },
    { id: 'fb-seed-2', category: 'Variety', message: 'Can we have more South Indian options at dinner? Idli and dosa only at breakfast gets repetitive.', author: 'Anonymous', status: 'Pending', date: daysAgo(2) },
    { id: 'fb-seed-3', category: 'Food Quality', message: 'The dal was too watery on Wednesday. Thicker dal would be great.', author: 'Anonymous', status: 'Resolved', date: daysAgo(5) },
  )
  store.feedbackSeeded = true
}