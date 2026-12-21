// HallBite demo auth — goes in src/auth.js
// Accounts live in localStorage (demo only, no backend). Seeded accounts:
//   Admin:   admin@hallbite.in / admin123
//   Student: priya@hallbite.in / student123
import { reactive } from 'vue'
import { store } from './store.js'

const USERS_KEY = 'hallbite_users_v1'
const SESSION_KEY = 'hallbite_session_v1'

const seedUsers = [
  { id: 'admin-1', name: 'Mess Admin', email: 'admin@hallbite.in', password: 'admin123', role: 'admin' },
  { id: 'student-priya', name: 'Priya', email: 'priya@hallbite.in', password: 'student123', role: 'student' },
]

function loadUsers() {
  try {
    const saved = JSON.parse(localStorage.getItem(USERS_KEY))
    if (Array.isArray(saved) && saved.length) return saved
  } catch { /* fall through to seed */ }
  localStorage.setItem(USERS_KEY, JSON.stringify(seedUsers))
  return [...seedUsers]
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export const authState = reactive({
  user: null, // { id, name, email, role } when logged in
})

function startSession(user) {
  authState.user = { id: user.id, name: user.name, email: user.email, role: user.role }
  localStorage.setItem(SESSION_KEY, JSON.stringify(authState.user))
  // Ratings, votes and feedback now belong to the real logged-in student.
  store.currentUser = { id: user.id, name: user.name }
}

// Restore a previous session on page load.
try {
  const saved = JSON.parse(localStorage.getItem(SESSION_KEY))
  if (saved && saved.id) {
    authState.user = saved
    store.currentUser = { id: saved.id, name: saved.name }
  }
} catch { /* no session */ }

export function login(email, password) {
  const user = loadUsers().find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
  )
  if (!user) return { ok: false, error: 'Wrong email or password. Try a demo account below.' }
  startSession(user)
  return { ok: true, user: authState.user }
}

export function signup(name, email, password) {
  const users = loadUsers()
  if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
    return { ok: false, error: 'An account with this email already exists. Log in instead.' }
  }
  const user = {
    id: 'student-' + Date.now(),
    name: name.trim(),
    email: email.trim(),
    password,
    role: 'student',
  }
  users.push(user)
  saveUsers(users)
  startSession(user)
  return { ok: true, user: authState.user }
}

export function logout() {
  authState.user = null
  localStorage.removeItem(SESSION_KEY)
  store.currentUser = { id: 'student-1', name: 'Student' }
}

export function isAdmin() {
  return authState.user?.role === 'admin'
}
