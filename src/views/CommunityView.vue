<!-- src/views/CommunityView.vue -->
<script setup>
import { ref, computed } from 'vue'
import {
  store, FEEDBACK_CATEGORIES, totalVotes, hasVoted, userChoice,
  votePoll, leadingOption, addFeedback,
} from '../store'

const tab = ref('polls') // 'polls' or 'feedback'

/* ---------- Polls ---------- */
const activePolls = computed(() => store.polls.filter((p) => p.active))
const closedPolls = computed(() => store.polls.filter((p) => !p.active))

function percent(poll, option) {
  const total = totalVotes(poll)
  return total ? Math.round((option.votes / total) * 100) : 0
}

/* ---------- Feedback form ---------- */
const category = ref('')
const message = ref('')
const anonymous = ref(true)
const error = ref('')
const success = ref(false)

function submit() {
  error.value = ''
  if (!category.value) {
    error.value = 'Please choose a category.'
    return
  }
  if (message.value.trim().length < 10) {
    error.value = 'Please write at least 10 characters so we can understand the issue.'
    return
  }
  addFeedback({
    category: category.value,
    message: message.value.trim(),
    anonymous: anonymous.value,
  })
  category.value = ''
  message.value = ''
  success.value = true
  setTimeout(() => (success.value = false), 3500)
}

/* ---------- Feedback board ---------- */
const statuses = ['All', 'Pending', 'Reviewed', 'Resolved']
const statusFilter = ref('All')
const board = computed(() =>
  store.feedback.filter((f) => statusFilter.value === 'All' || f.status === statusFilter.value)
)

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}
</script>

<template>
  <div>
    <h1 class="page-title">💬 Community &amp; Feedback</h1>
    <p class="muted intro">Vote on what gets served and tell the mess what you really think.</p>

    <div class="tabs">
      <button :class="{ active: tab === 'polls' }" @click="tab = 'polls'">🗳️ Polls</button>
      <button :class="{ active: tab === 'feedback' }" @click="tab = 'feedback'">📝 Feedback</button>
    </div>

    <!-- ===== POLLS ===== -->
    <section v-if="tab === 'polls'">
      <div v-if="!activePolls.length" class="card empty">
        <div class="big">🗳️</div>
        <h3>No active polls right now</h3>
        <p class="muted">The mess admin will put one up soon. Check back later!</p>
      </div>

      <div class="poll-grid">
        <article v-for="poll in activePolls" :key="poll.id" class="card poll">
          <h3>{{ poll.question }}</h3>
          <p class="muted meta">
            {{ totalVotes(poll) }} votes ·
            <span v-if="hasVoted(poll)" class="voted">✓ You've voted</span>
            <span v-else>Pick one option</span>
          </p>

          <div v-for="o in poll.options" :key="o.id" class="option">
            <div class="option-top">
              <span class="option-name">
                {{ o.text }}
                <span v-if="userChoice(poll) === o.id" class="mine">Your vote</span>
                <span v-if="leadingOption(poll)?.id === o.id" class="lead">🏆 Most popular</span>
              </span>
              <span class="pct">{{ percent(poll, o) }}%</span>
            </div>
            <div class="progress"><span :style="{ width: percent(poll, o) + '%' }"></span></div>
            <div class="option-bottom">
              <small class="muted">{{ o.votes }} votes</small>
              <button v-if="!hasVoted(poll)" class="vote-btn" @click="votePoll(poll.id, o.id)">Vote</button>
            </div>
          </div>
        </article>
      </div>

      <template v-if="closedPolls.length">
        <h3 class="sub-heading">Closed polls</h3>
        <div class="poll-grid">
          <article v-for="poll in closedPolls" :key="poll.id" class="card poll closed">
            <h3>{{ poll.question }} <span class="closed-tag">Closed</span></h3>
            <p class="muted meta">{{ totalVotes(poll) }} votes</p>
            <div v-for="o in poll.options" :key="o.id" class="option">
              <div class="option-top">
                <span class="option-name">
                  {{ o.text }}
                  <span v-if="leadingOption(poll)?.id === o.id" class="lead">🏆 Winner</span>
                </span>
                <span class="pct">{{ percent(poll, o) }}%</span>
              </div>
              <div class="progress"><span :style="{ width: percent(poll, o) + '%' }"></span></div>
            </div>
          </article>
        </div>
      </template>
    </section>

    <!-- ===== FEEDBACK ===== -->
    <section v-else class="feedback-layout">
      <form class="card form" @submit.prevent="submit">
        <div class="card-title">✍️ Share feedback</div>

        <label for="cat">Category</label>
        <select id="cat" v-model="category">
          <option value="" disabled>Choose a category…</option>
          <option v-for="c in FEEDBACK_CATEGORIES" :key="c" :value="c">{{ c }}</option>
        </select>

        <label for="msg">Your feedback</label>
        <textarea
          id="msg"
          v-model="message"
          rows="5"
          maxlength="500"
          placeholder="What should the mess know about?"
        ></textarea>
        <small class="muted counter">{{ message.length }}/500</small>

        <label class="check">
          <input v-model="anonymous" type="checkbox" />
          Post anonymously (your name will be hidden)
        </label>

        <p v-if="error" class="error">⚠️ {{ error }}</p>
        <p v-if="success" class="ok">✅ Thank you! Your feedback was submitted.</p>

        <button type="submit" class="btn btn-primary">Submit feedback</button>
      </form>

      <div>
        <div class="board-head">
          <h3>📋 Feedback board</h3>
          <div class="chips">
            <button
              v-for="s in statuses"
              :key="s"
              class="chip"
              :class="{ active: statusFilter === s }"
              @click="statusFilter = s"
            >
              {{ s }}
            </button>
          </div>
        </div>

        <div v-if="!board.length" class="card empty">
          <div class="big">📭</div>
          <p class="muted">No feedback in this category yet.</p>
        </div>

        <article v-for="f in board" :key="f.id" class="card fb">
          <div class="fb-top">
            <span class="cat">{{ f.category }}</span>
            <span class="status" :class="f.status.toLowerCase()">{{ f.status }}</span>
          </div>
          <p class="fb-msg">{{ f.message }}</p>
          <small class="muted">👤 {{ f.author }} · {{ formatDate(f.date) }}</small>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-title { font-size: 1.6rem; }
.intro { margin: 4px 0 18px; }

.tabs { display: inline-flex; background: var(--surface-2); padding: 4px; border-radius: 99px; margin-bottom: 20px; }
.tabs button { padding: 8px 22px; border-radius: 99px; font-weight: 600; color: var(--muted); }
.tabs button.active { background: var(--primary); color: #fff; }

.empty { text-align: center; padding: 40px 20px; }
.empty .big { font-size: 3rem; }

.poll-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 16px; }
.poll h3 { margin-bottom: 2px; }
.meta { margin-bottom: 14px; }
.voted { color: #22c55e; font-weight: 700; }
.option { margin-bottom: 14px; }
.option-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; }
.option-name { font-weight: 600; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.pct { font-weight: 800; color: var(--primary); }
.option-bottom { display: flex; justify-content: space-between; align-items: center; margin-top: 4px; min-height: 28px; }
.mine, .lead, .closed-tag {
  font-size: 0.68rem; font-weight: 700; padding: 2px 8px; border-radius: 99px;
}
.mine { background: rgba(34, 197, 94, 0.15); color: #22c55e; }
.lead { background: rgba(245, 166, 35, 0.18); color: var(--gold); }
.closed-tag { background: var(--surface-2); color: var(--muted); margin-left: 6px; }
.vote-btn {
  padding: 4px 16px; border-radius: 99px; font-weight: 700; font-size: 0.85rem;
  background: var(--primary-soft); color: var(--primary); transition: all 0.15s;
}
.vote-btn:hover { background: var(--primary); color: #fff; }
.poll.closed { opacity: 0.8; }
.sub-heading { margin: 26px 0 12px; }

.feedback-layout { display: grid; grid-template-columns: 360px 1fr; gap: 20px; align-items: start; }
.form { display: flex; flex-direction: column; gap: 8px; position: sticky; top: 80px; }
label { font-weight: 600; font-size: 0.9rem; margin-top: 4px; }
select, textarea {
  width: 100%; padding: 10px 12px; border-radius: 12px; border: 1px solid var(--border);
  background: var(--surface-2); color: var(--text); font: inherit; resize: vertical;
}
select:focus, textarea:focus { outline: 2px solid var(--primary); }
.counter { text-align: right; margin-top: -4px; }
.check { display: flex; align-items: center; gap: 8px; font-weight: 500; }
.error { color: #ef4444; font-weight: 600; font-size: 0.9rem; }
.ok { color: #22c55e; font-weight: 600; font-size: 0.9rem; }
.form .btn { margin-top: 6px; align-self: flex-start; }

.board-head { margin-bottom: 14px; }
.board-head h3 { margin-bottom: 10px; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chip {
  padding: 6px 14px; border-radius: 99px; background: var(--surface-2);
  border: 1px solid var(--border); font-size: 0.85rem; font-weight: 600;
}
.chip.active { background: var(--primary); border-color: var(--primary); color: #fff; }

.fb { margin-bottom: 12px; padding: 16px; }
.fb-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.cat { font-size: 0.8rem; font-weight: 700; color: var(--primary); background: var(--primary-soft); padding: 2px 10px; border-radius: 99px; }
.status { font-size: 0.75rem; font-weight: 700; padding: 3px 10px; border-radius: 99px; }
.status.pending { background: rgba(245, 166, 35, 0.18); color: #d98a0b; }
.status.reviewed { background: rgba(59, 130, 246, 0.15); color: #3b82f6; }
.status.resolved { background: rgba(34, 197, 94, 0.15); color: #16a34a; }
.fb-msg { margin-bottom: 8px; }

@media (max-width: 820px) {
  .feedback-layout { grid-template-columns: 1fr; }
  .form { position: static; }
  .poll-grid { grid-template-columns: 1fr; }
}
</style>