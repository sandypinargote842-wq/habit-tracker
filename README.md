# Habit Tracker

A habit tracker in plain HTML, CSS and JavaScript. No build step, no backend — just open `index.html` in a browser.

## Features

- Add habits with a name and a color
- **7-day check-in grid** — click a day square to check it off
- **Streak counter** — consecutive days ending today, with a flame badge
- **Weekly completion rate** per habit, with a progress bar
- Summary stats at the top: total habits, done today, this week's rate, best streak
- Delete habits you no longer track
- All data is saved in the browser with **localStorage** — your check-ins survive reloads

## Usage

Open `index.html` directly, or serve it locally:

```bash
python3 -m http.server
```

Then visit http://localhost:8000

## How it works

Habits are stored as JSON under the `habit-tracker-habits-v1` key in localStorage. Each habit keeps a map of `YYYY-MM-DD` dates to check-ins, so streaks and weekly rates are computed from real calendar days.

## License

MIT — see [LICENSE](LICENSE).
