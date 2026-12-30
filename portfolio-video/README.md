# OkurmenKIDS LMS — 26-second showcase

Remotion project, 1920×1080, 60 fps, no audio. Segment for the developer portfolio video.

```bash
npm install
npm run dev      # Remotion Studio
npm run render   # out/okurmenkids-lms-showcase.mp4
```

| Time | Scene | File |
|---|---|---|
| 0–4 s | Introduction | `src/scenes/Intro.tsx` |
| 4–9 s | Courses → Modules → Lessons → Exercises | `src/scenes/Learning.tsx` |
| 9–15 s | Test attempt, automatic check, trainer review | `src/scenes/Assessment.tsx` |
| 15–20 s | XP, badges, leaderboard | `src/scenes/Progress.tsx` |
| 20–24 s | Analytics, KPI, architecture | `src/scenes/Management.tsx` |
| 24–26 s | Closing | `src/scenes/Closing.tsx` |

## Where the pictures and numbers come from

`public/screens` are screenshots of the unmodified LMS, student cabinet, leaderboard,
training portal and Django admin, running locally on an invented dataset
(`demo/content.py`, `demo/seed.py`). No production data and no real students.
XP, KPI, scores and ranks are computed by the LMS itself; `src/data.ts` holds the
values the redrawn charts use.

"Modules" are the LMS's study months, "Exercises" its homework.

Grading is described as the code works today (`backend/apps/testing/services/grading.py`,
`review.py`): choice questions are checked by the server, written answers in LMS tests
are reviewed by a person. The `ai_*` fields on `Answer` are legacy; nothing calls an AI model.

## Retaking the screenshots

```bash
export SHOWCASE_DB=/tmp/showcase.sqlite3 DJANGO_SETTINGS_MODULE=showcase_settings
export PYTHONPATH=$PWD/../backend:$PWD/demo
(cd ../backend && python manage.py migrate --settings=showcase_settings && python ../portfolio-video/demo/seed.py)
(cd ../backend && python manage.py runserver 8000 --settings=showcase_settings) &
(cd ../frontend && npx vite --port 5173) &
(cd ../training-portal && VITE_API_URL=http://localhost:8000 npx vite --port 5174) &
(cd demo && node capture.js)   # needs Playwright; optional name filter as argument
```

Dates follow the day the seed runs, so numbers change on a reseed: update `src/data.ts`
from `demo/api-dump.json` afterwards.
