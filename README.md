# QuirkLab

**QuirkLab** is a daily inductive logic game built for Reddit with **Devvit Web**.

Every day, a playful sorting contraption enforces a new hidden rule across one of five specimen families — **Numbers & Sequences**, **Shapes & Patterns**, **Words & Letters**, **Everyday Objects**, and **Symbols & Sequences**.

## How to Play

1. **Observe the starting clues:** Every daily puzzle begins with initial **Accepted** and **Rejected** specimens shared by the entire Reddit community.
2. **Test pieces:** Feed puzzle pieces into the contraption to see immediate **ACCEPTED** or **REJECTED** verdicts, and track your discoveries in the **Clue Notebook** (with an optional hint after 3 tests).
3. **Prove you cracked the rule:** Open **Prove It!** and predict the contraption's verdict on 4 unseen mystery pieces. Getting all 4 right reveals the secret rule, updates your daily streak, shows live community stats, and lets you copy a spoiler-free summary for the comments.
4. **Practice all 5 families:** After finishing today's daily puzzle, use **Try Another Family** to explore additional specimen families without affecting your daily streak.

## Tech Stack

- **Platform:** Reddit Devvit Web (`@devvit/web`, `@devvit/start`)
- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Vite, Web Audio API
- **Backend:** Hono on Node.js (`@hono/node-server`) + Devvit Redis for daily progress, streaks, and community stats

## Project Structure

```text
src/
├── client/                  # Inline Reddit feed splash & expanded game webview
│   ├── api/                 # Typed client API helpers
│   ├── audio/               # Synthesized Web Audio toy sound effects
│   ├── components/
│   │   ├── common/          # Interactive tutorial & How to Play sheet
│   │   ├── hypothesis/      # 4-piece Final Exam & spoiler-free Result Card
│   │   ├── machine/         # Contraption chamber, reacting SVG face & Clue Notebook
│   │   ├── specimen/        # Tactile puzzle pieces & 2.5D Candy shape glyphs
│   │   └── splash/          # Lightweight Reddit feed preview card
│   └── data/                # Specimen family metadata
├── server/                  # Serverless Hono backend
│   ├── core/                # Custom Reddit post creation
│   ├── game/                # Deterministic rule engine, 20-puzzle catalog & Redis storage
│   └── routes/              # /api/* and /internal/* handlers
└── shared/                  # Shared public TypeScript types
```

## Development Commands

- `npm run dev` — Start Devvit playtest in watch mode
- `npm run build` — Build client and server bundles
- `npm run test:types` — Run TypeScript project checks
- `npm run test:unit` — Run server-side rule engine & catalog unit tests
- `npm run lint` — Run ESLint across `src/`
- `npm run deploy` — Typecheck, lint, and upload to Reddit
