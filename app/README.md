# Cancer Companion

A responsive web app for people living with stage IV cancer and their caregivers, focused on Colorado. It is built with React 18, TypeScript, and MUI v5, themed with the Modernist design system (square corners, Archivo, 2px rules, mostly ink with red used sparingly).

This is the production implementation of the Claude Design prototype in `../project/Cancer Companion.dc.html`.

## Run it

```bash
cd app
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check and build to dist/
npm run preview    # serve the production build
```

Node 18 or later.

## Features

| Section | What it does |
| --- | --- |
| Today | Dashboard for the patient or the caregiver: check-in status, today's reminders, the next 30 days, a 7-day pain/energy chart, stage IV guides and a story |
| Journal | A 7-step check-in (mood, pain and energy, sleep, symptoms, appetite and meals, medications, review), with alerts for high pain and fever, a 14-day chart, history, and a copyable 7-day summary for the care team |
| Reminders | Medications, appointments and other reminders with add, edit, delete (with undo) and repeat rules. Medications checked off here are pre-checked in the day's check-in |
| Guides | 18 articles in three tabs (Stage IV, Living with cancer, Nutrition), questions to ask your care team, and a directory of 16 national and Colorado resources |
| Recipes | 12 Companion picks plus recipes loaded live from TheMealDB, with source, favorites, search and side-effect filters |
| Stories | 60 stories, 26 of them summaries about public figures that link to their Wikipedia pages |
| Support groups | Colorado search by ZIP code or city, with distance, format and focus filters |
| Settings | Profile and photo, caregiver, password, delete account (with confirmation), light/dark/device mode and 10 color themes |

## Configuration

- `VITE_MEALDB_KEY`: your TheMealDB API key. Without it, the app uses the free test key `1`, which TheMealDB doesn't allow for public releases.
- Add `?simulateErrors=1` to the URL (or set `VITE_SIMULATE_ERRORS=true`) to make the first check-in save, recipe load and group search fail, so you can see the error states.
- Deep links use the hash: `#/journal`, `#/guides/s-palliative`.

## Before launch

- Everything is stored in the browser. Accounts, passwords and account deletion need a real backend. The password hash here is not secure.
- Support group listings and the patient/caregiver stories are sample content.
- Check the public-figure stories, and the phone numbers and websites in the resource directory.
- Recipe photos come from Wikimedia Commons, and recipes come from TheMealDB, so both need a network connection.
