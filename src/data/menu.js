// src/data/menu.js
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export const MEALS = [
  { key: 'breakfast', label: 'Breakfast', icon: '🌅', start: '07:30', end: '09:30' },
  { key: 'lunch',     label: 'Lunch',     icon: '🍛', start: '12:30', end: '14:30' },
  { key: 'snacks',    label: 'Snacks',    icon: '☕', start: '17:00', end: '18:30' },
  { key: 'dinner',    label: 'Dinner',    icon: '🌙', start: '19:30', end: '21:30' },
]

// Each dish: [name, type, emoji, isSpecial?]   type = 'veg' | 'nonveg' | 'dessert'
const WEEKLY_MENU = {
  Monday: {
    breakfast: [['Aloo Paratha', 'veg', '🫓'], ['Curd', 'veg', '🥛'], ['Masala Tea', 'veg', '☕']],
    lunch:     [['Rajma Chawal', 'veg', '🍛'], ['Mix Veg', 'veg', '🥗'], ['Boondi Raita', 'veg', '🥣']],
    snacks:    [['Samosa', 'veg', '🥟'], ['Masala Tea', 'veg', '☕']],
    dinner:    [['Egg Curry', 'nonveg', '🥚'], ['Jeera Rice', 'veg', '🍚'], ['Gulab Jamun', 'dessert', '🍮', true]],
  },
  Tuesday: {
    breakfast: [['Poha', 'veg', '🍚'], ['Boiled Egg', 'nonveg', '🥚'], ['Banana', 'veg', '🍌']],
    lunch:     [['Dal Makhani', 'veg', '🍲'], ['Aloo Gobi', 'veg', '🥦'], ['Steamed Rice', 'veg', '🍚']],
    snacks:    [['Pasta', 'veg', '🍝', true], ['Cold Coffee', 'veg', '🧋']],
    dinner:    [['Chicken Curry', 'nonveg', '🍗'], ['Paneer Bhurji', 'veg', '🧀'], ['Roti', 'veg', '🫓']],
  },
  Wednesday: {
    breakfast: [['Idli Sambar', 'veg', '🍘'], ['Coconut Chutney', 'veg', '🥥'], ['Filter Coffee', 'veg', '☕']],
    lunch:     [['Chole Bhature', 'veg', '🫓', true], ['Onion Salad', 'veg', '🧅'], ['Sweet Lassi', 'veg', '🥛']],
    snacks:    [['Veg Sandwich', 'veg', '🥪'], ['Masala Tea', 'veg', '☕']],
    dinner:    [['Veg Biryani', 'veg', '🍛'], ['Raita', 'veg', '🥣'], ['Kheer', 'dessert', '🍚']],
  },
  Thursday: {
    breakfast: [['Bread Omelette', 'nonveg', '🍳'], ['Cornflakes', 'veg', '🥣']],
    lunch:     [['Kadhi Pakora', 'veg', '🍲'], ['Jeera Aloo', 'veg', '🥔'], ['Steamed Rice', 'veg', '🍚']],
    snacks:    [['Maggi', 'veg', '🍜'], ['Masala Tea', 'veg', '☕']],
    dinner:    [['Fish Curry', 'nonveg', '🐟', true], ['Dal Fry', 'veg', '🍲'], ['Rasgulla', 'dessert', '🍡']],
  },
  Friday: {
    breakfast: [['Puri Sabzi', 'veg', '🫓'], ['Masala Tea', 'veg', '☕']],
    lunch:     [['Paneer Butter Masala', 'veg', '🧀'], ['Butter Naan', 'veg', '🫓'], ['Jeera Rice', 'veg', '🍚']],
    snacks:    [['Veg Puff', 'veg', '🥐'], ['Coffee', 'veg', '☕']],
    dinner:    [['Chilli Chicken', 'nonveg', '🌶️'], ['Veg Fried Rice', 'veg', '🍚'], ['Ice Cream', 'dessert', '🍨', true]],
  },
  Saturday: {
    breakfast: [['Masala Dosa', 'veg', '🥞'], ['Sambar', 'veg', '🍲']],
    lunch:     [['Chicken Biryani', 'nonveg', '🍗', true], ['Veg Pulao', 'veg', '🍛'], ['Mirchi Raita', 'veg', '🥣']],
    snacks:    [['Pav Bhaji', 'veg', '🍞'], ['Lemon Tea', 'veg', '🍋']],
    dinner:    [['Matar Paneer', 'veg', '🧀'], ['Roti', 'veg', '🫓'], ['Jalebi', 'dessert', '🍥']],
  },
  Sunday: {
    breakfast: [['Chole Kulche', 'veg', '🫓'], ['Masala Tea', 'veg', '☕']],
    lunch:     [['Kadhai Paneer', 'veg', '🧀'], ['Dal Tadka', 'veg', '🍲'], ['Gulab Jamun', 'dessert', '🍮']],
    snacks:    [['Pasta', 'veg', '🍝'], ['Cold Coffee', 'veg', '🧋']],
    dinner:    [['Butter Chicken', 'nonveg', '🍗', true], ['Butter Naan', 'veg', '🫓'], ['Rasmalai', 'dessert', '🍮']],
  },
}

const DESCRIPTIONS = {
  veg: 'Freshly prepared vegetarian dish.',
  nonveg: 'Freshly prepared non-vegetarian dish.',
  dessert: 'A sweet treat to finish your meal.',
}

// Turns the WEEKLY_MENU object above into one flat list of dish objects.
export function buildDishes() {
  const dishes = []
  DAYS.forEach((day) => {
    MEALS.forEach((meal) => {
      WEEKLY_MENU[day][meal.key].forEach(([name, type, emoji, special], i) => {
        dishes.push({
          id: `${day.slice(0, 3).toLowerCase()}-${meal.key}-${i}`,
          name,
          type,
          emoji,
          special: !!special,
          day,
          meal: meal.key,
          description: DESCRIPTIONS[type],
          image: '', // admin can add an image URL later
        })
      })
    })
  })
  return dishes
}

// Creates repeatable fake ratings so the app has data on day one.
export function seedRatings(dishes) {
  let seed = 42
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
  const ratings = []
  dishes.forEach((d) => {
    const base = 2.5 + rand() * 2.3
    const count = 4 + Math.floor(rand() * 9)
    for (let i = 0; i < count; i++) {
      const stars = Math.min(5, Math.max(1, Math.round(base + (rand() - 0.5) * 1.6)))
      ratings.push({ dishId: d.id, stars, userId: `seed-${i}`, date: new Date().toISOString() })
    }
  })
  return ratings
}

export function seedPolls() {
  return [
    {
      id: 'poll-1',
      question: 'What should be served at the Sunday special dinner?',
      active: true,
      options: [
        { id: 'o1', text: 'Chicken Biryani', votes: 34 },
        { id: 'o2', text: 'Paneer Tikka Masala', votes: 21 },
        { id: 'o3', text: 'Veg Pulao', votes: 9 },
      ],
      votedBy: [],
    },
    {
      id: 'poll-2',
      question: 'Which dessert do you want this week?',
      active: true,
      options: [
        { id: 'o1', text: 'Rasmalai', votes: 18 },
        { id: 'o2', text: 'Ice Cream', votes: 27 },
        { id: 'o3', text: 'Moong Dal Halwa', votes: 12 },
      ],
      votedBy: [],
    },
  ]
}