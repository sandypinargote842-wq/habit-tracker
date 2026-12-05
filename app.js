const STORAGE_KEY = "habit-tracker-habits-v1";
const COLORS = ["#4f46e5", "#16a34a", "#dc2626", "#d97706", "#0891b2", "#db2777"];

const DEFAULT_HABITS = [
  { id: "h1", name: "Drink 2L of water", color: "#0891b2", days: {} },
  { id: "h2", name: "Read 20 pages", color: "#4f46e5", days: {} },
  { id: "h3", name: "Walk 8000 steps", color: "#16a34a", days: {} },
];

let habits = loadHabits();
let selectedColor = COLORS[0];

const habitName = document.getElementById("habitName");
const colorPicker = document.getElementById("colorPicker");
const addHabitBtn = document.getElementById("addHabitBtn");
const habitList = document.getElementById("habitList");
const statHabits = document.getElementById("statHabits");
const statToday = document.getElementById("statToday");
const statWeek = document.getElementById("statWeek");
const statBest = document.getElementById("statBest");

function loadHabits() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // corrupted data, fall back to defaults
  }
  const seeded = DEFAULT_HABITS.map(function (h) { return Object.assign({}, h, { days: seedPastDays() }); });
  return seeded;
}

function seedPastDays() {
  const days = {};
  const today = new Date();
  [1, 2, 4].forEach(function (offset) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    days[dateKey(d)] = true;
  });
  return days;
}

function saveHabits() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}

function dateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + day;
}

function last7Days() {
  const days = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push(d);
  }
  return days;
}

function calcStreak(habit) {
  let streak = 0;
  const d = new Date();
  if (!habit.days[dateKey(d)]) {
    d.setDate(d.getDate() - 1);
  }
  while (habit.days[dateKey(d)]) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

function weeklyRate(habit) {
  const days = last7Days();
  const done = days.filter(function (d) { return habit.days[dateKey(d)]; }).length;
  return done / days.length;
}

function renderColorPicker() {
  colorPicker.innerHTML = "";
  COLORS.forEach(function (color) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "color-dot" + (color === selectedColor ? " selected" : "");
    dot.style.background = color;
    dot.title = color;
    dot.addEventListener("click", function () {
      selectedColor = color;
      renderColorPicker();
    });
    colorPicker.appendChild(dot);
  });
}

function renderStats() {
  statHabits.textContent = String(habits.length);
  if (habits.length === 0) {
    statToday.textContent = "0%";
    statWeek.textContent = "0%";
    statBest.textContent = "0";
    return;
  }
  const todayKey = dateKey(new Date());
  const doneToday = habits.filter(function (h) { return h.days[todayKey]; }).length;
  statToday.textContent = Math.round((doneToday / habits.length) * 100) + "%";
  const avgWeek = habits.reduce(function (sum, h) { return sum + weeklyRate(h); }, 0) / habits.length;
  statWeek.textContent = Math.round(avgWeek * 100) + "%";
  const best = habits.reduce(function (max, h) { return Math.max(max, calcStreak(h)); }, 0);
  statBest.textContent = String(best);
}

function render() {
  renderStats();
  habitList.innerHTML = "";
  if (habits.length === 0) {
    habitList.innerHTML = '<p class="empty-note">No habits yet. Add your first habit above to start tracking.</p>';
    return;
  }
  const days = last7Days();
  habits.forEach(function (habit) {
    const streak = calcStreak(habit);
    const rate = weeklyRate(habit);
    const card = document.createElement("div");
    card.className = "habit-card";

    const head = document.createElement("div");
    head.className = "habit-head";
    head.innerHTML =
      '<span class="habit-color" style="background:' + habit.color + '"></span>' +
      "<h2>" + escapeHtml(habit.name) + "</h2>" +
      '<span class="streak-badge">🔥 ' + streak + (streak === 1 ? " day" : " days") + "</span>" +
      '<button type="button" class="delete-btn">Delete</button>';
    head.querySelector(".delete-btn").addEventListener("click", function () {
      if (window.confirm('Delete habit "' + habit.name + '"?')) {
        habits = habits.filter(function (h) { return h.id !== habit.id; });
        saveHabits();
        render();
      }
    });
    card.appendChild(head);

    const grid = document.createElement("div");
    grid.className = "day-grid";
    days.forEach(function (d) {
      const key = dateKey(d);
      const done = !!habit.days[key];
      const isToday = key === dateKey(new Date());
      const cell = document.createElement("div");
      cell.className = "day-cell";
      const label = d.toLocaleDateString(undefined, { weekday: "short" });
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "day-square" + (done ? " done" : "") + (isToday ? " today" : "");
      btn.style.background = done ? habit.color : "";
      btn.textContent = done ? "✓" : "";
      btn.title = d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) + (isToday ? " (today)" : "");
      btn.addEventListener("click", function () {
        if (habit.days[key]) {
          delete habit.days[key];
        } else {
          habit.days[key] = true;
        }
        saveHabits();
        render();
      });
      const span = document.createElement("span");
      span.textContent = label;
      cell.appendChild(btn);
      cell.appendChild(span);
      grid.appendChild(cell);
    });
    card.appendChild(grid);

    const rateEl = document.createElement("div");
    rateEl.className = "habit-rate";
    rateEl.textContent = "This week: " + Math.round(rate * 100) + "% complete";
    const bar = document.createElement("div");
    bar.className = "progress-bar";
    const fill = document.createElement("div");
    fill.className = "progress-fill";
    fill.style.width = Math.round(rate * 100) + "%";
    fill.style.background = habit.color;
    bar.appendChild(fill);
    card.appendChild(rateEl);
    card.appendChild(bar);

    habitList.appendChild(card);
  });
}

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function addHabit() {
  const name = habitName.value.trim();
  if (!name) {
    window.alert("Please enter a habit name.");
    habitName.focus();
    return;
  }
  habits.push({ id: "h" + Date.now(), name: name, color: selectedColor, days: {} });
  saveHabits();
  habitName.value = "";
  render();
}

addHabitBtn.addEventListener("click", addHabit);
habitName.addEventListener("keydown", function (e) {
  if (e.key === "Enter") addHabit();
});

renderColorPicker();
render();
