# Resume Intelligence Engine — Frontend

A resume-to-role matching workspace, designed as an editor's proof: matched
skills are underlined in lime, missing ones get a coral strike-through, and
every score links back to the exact line of evidence that produced it.

This frontend is connected to the FastAPI Resume Intelligence Engine. Mock mode
is available only when explicitly enabled with `VITE_MOCK_MODE=true`.

## Setup

```bash
npm install
npm run dev
```

Open the printed local URL (typically `http://127.0.0.1:5173`).

To point the UI at a real backend instead of mock data, copy `.env.example`
to `.env` and set `VITE_API_BASE_URL`:

```bash
cp .env.example .env
# then edit .env
VITE_API_BASE_URL=http://127.0.0.1:8001
VITE_MOCK_MODE=false
```

The live flow is: upload resume, create job, analyze match, then load
recommendations. The frontend does not silently replace live API failures with
mock results. Set `VITE_MOCK_MODE=true` only for visual development without a
backend.

## Manual API test

Start PostgreSQL and the backend from the repository root:

```powershell
docker compose -f backend/docker-compose.yml up -d postgres
Push-Location backend
..\.venv\Scripts\python.exe create_tables.py
Pop-Location
..\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --port 8001
```

In another terminal, run `npm run dev`. Upload a PDF or DOCX, paste a job
description, and run the analysis. For network or CORS errors, confirm the
backend is on port `8001` and the frontend uses `127.0.0.1:5173` or
`localhost:5173`.

## Design direction

- **Palette** — charcoal ink (`#17161B`) on warm white paper (`#F6F2E9`),
  with electric lime (`#C6F135`) for matched evidence, coral (`#FF5A3C`) for
  gaps, and a muted skyline blue (`#6E8CF2`) for links and neutral data.
- **Type** — Fraunces (display/editorial serif) for headings, Inter for body
  copy, IBM Plex Mono for scores, evidence, and anything data-shaped.
- **Signature element** — the whole match-analysis surface reads like a
  marked-up manuscript: underlines for matches, strike-throughs for misses,
  pinned margin notes for recommendations, and an annotated radial gauge
  (`ScoreRing`) with tick marks like a proof sheet, not a generic dashboard
  gauge.

## File structure

```
src/
  api/            Isolated API client layer (fetch wrapper + per-resource modules)
    client.ts       Base request() + ApiRequestError, reads VITE_API_BASE_URL
    healthApi.ts    GET /api/health
    resumeApi.ts    POST /api/resume/upload, GET /api/resume/{id}
    jobApi.ts       POST /api/jobs, GET /api/jobs/{id}
    matchApi.ts     POST /api/matching/analyze, GET /api/matching/{id},
                    POST /api/recommendations/{id}

  types/          TypeScript types mirroring backend response shapes
    resume.ts, job.ts, match.ts, common.ts

  lib/
    mockData.ts     Static, structured mock Resume / Job / MatchResult / Recommendation[]
    env.ts          IS_MOCK_MODE flag
    delay.ts        Small promise-delay helper for simulated async states

  hooks/
    useResumeWorkspace.ts   The state machine: empty → uploading → parsing →
                            resume-ready → job-ready → analyzing → results
                            (or api-error / service-unavailable at any step)

  components/     Reusable UI building blocks
    FileDropzone.tsx, UploadStatus.tsx, states.tsx (Empty/Loading/Error)
    ResumeOverview.tsx, SkillsGrid.tsx, ExperienceTimeline.tsx,
    ProjectList.tsx, MiscLists.tsx (education/certs/achievements/leadership)
    CollapsibleSection.tsx
    JobDescriptionEditor.tsx
    ScoreRing.tsx, ScoreBreakdown.tsx, SkillComparison.tsx,
    StrengthsWeaknesses.tsx, RecommendationList.tsx, EvidenceDrawer.tsx
    NavRail.tsx (rail on desktop, bottom bar on mobile), StatusBar.tsx (sticky),
    Tabs.tsx, Toast.tsx

  pages/
    Workspace.tsx   Composes everything into the five-section workspace

  App.tsx, main.tsx, styles/index.css
```

## Notes

- All interactive controls are keyboard-reachable; focus states are visible;
  status/error text never relies on color alone (icons + text pair with every
  colored state).
- `prefers-reduced-motion` is respected globally.
- The score gauge, progress bars, and skill highlighting are driven entirely
  by the typed `MatchResult` shape in `src/types/match.ts` — swap in a real
  backend response with the same shape and nothing else needs to change.
