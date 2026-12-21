<!-- HallBite login — goes in src/views/LoginView.vue -->
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { authState, login, signup, logout } from '../auth.js'

const router = useRouter()
const mode = ref('login') // 'login' | 'signup'
const name = ref('')
const email = ref('')
const password = ref('')
const error = ref('')

function goHome(user) {
  router.push(user.role === 'admin' ? '/admin' : '/')
}

function submit() {
  error.value = ''
  const result =
    mode.value === 'login'
      ? login(email.value, password.value)
      : signup(name.value, email.value, password.value)
  if (!result.ok) {
    error.value = result.error
    return
  }
  goHome(result.user)
}

function useDemo(which) {
  mode.value = 'login'
  if (which === 'admin') {
    email.value = 'admin@hallbite.in'
    password.value = 'admin123'
  } else {
    email.value = 'priya@hallbite.in'
    password.value = 'student123'
  }
  submit()
}
</script>

<template>
  <section class="login-wrap">
    <div v-if="authState.user" class="card">
      <p class="eyebrow">You're logged in ✨</p>
      <h1>Hi, {{ authState.user.name }}!</h1>
      <p class="muted">
        {{ authState.user.email }} ·
        {{ authState.user.role === 'admin' ? 'Mess Admin' : 'Student' }}
      </p>
      <div class="row">
        <RouterLink v-if="authState.user.role === 'admin'" class="btn primary" to="/admin">
          Open admin dashboard
        </RouterLink>
        <RouterLink class="btn" to="/">Go to home</RouterLink>
        <button class="btn danger" @click="logout">Log out</button>
      </div>
    </div>

    <form v-else class="card" @submit.prevent="submit">
      <p class="eyebrow">Welcome back to the mess 🍽️</p>
      <h1>{{ mode === 'login' ? 'Log in' : 'Create your account' }}</h1>

      <label v-if="mode === 'signup'">
        Your name
        <input v-model="name" required placeholder="e.g. Priya Sharma" autocomplete="name" />
      </label>
      <label>
        Email
        <input v-model="email" required type="email" placeholder="you@hallbite.in" autocomplete="email" />
      </label>
      <label>
        Password
        <input
          v-model="password"
          required
          minlength="6"
          type="password"
          placeholder="••••••••"
          :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
        />
      </label>

      <p v-if="error" class="error">{{ error }}</p>

      <button class="btn primary big" type="submit">
        {{ mode === 'login' ? 'Log in' : 'Sign up & log in' }}
      </button>

      <p class="switch muted">
        <template v-if="mode === 'login'">
          New here?
          <button type="button" class="link" @click="mode = 'signup'">Create an account</button>
        </template>
        <template v-else>
          Already have an account?
          <button type="button" class="link" @click="mode = 'login'">Log in</button>
        </template>
      </p>

      <div class="demo">
        <p class="muted">Just reviewing? One tap:</p>
        <div class="row">
          <button type="button" class="btn" @click="useDemo('student')">👩‍🎓 Demo student</button>
          <button type="button" class="btn" @click="useDemo('admin')">🛠️ Demo admin</button>
        </div>
      </div>
    </form>
  </section>
</template>

<style scoped>
.login-wrap {
  display: grid;
  place-items: start center;
  padding: 2rem 0 3rem;
}
.card {
  width: min(440px, 100%);
  background: var(--surface);
  border: 2.5px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 1.75rem;
  display: grid;
  gap: 0.9rem;
}
.eyebrow {
  margin: 0;
  color: var(--primary);
  font-weight: 700;
}
h1 {
  margin: 0;
}
label {
  display: grid;
  gap: 0.35rem;
  font-weight: 600;
}
input {
  padding: 0.7rem 0.9rem;
  border: 2px solid var(--border);
  border-radius: 14px;
  background: var(--bg);
  color: var(--text);
  font: inherit;
}
.muted {
  color: var(--muted);
}
.error {
  margin: 0;
  color: #c2185b;
  font-weight: 600;
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}
.btn {
  padding: 0.65rem 1.1rem;
  border: 2px solid var(--border);
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--text);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  text-decoration: none;
  text-align: center;
}
.btn.primary {
  background: var(--primary);
  color: #fff;
}
.btn.danger {
  background: var(--primary-soft);
}
.btn.big {
  padding: 0.85rem 1.1rem;
}
.switch {
  margin: 0;
  text-align: center;
}
.link {
  background: none;
  border: none;
  color: var(--primary);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
}
.demo {
  border-top: 2px dashed var(--border);
  padding-top: 0.9rem;
  display: grid;
  gap: 0.5rem;
}
.demo p {
  margin: 0;
}
</style>
