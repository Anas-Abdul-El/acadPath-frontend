# AcadPath frontend

The web app for AcadPath, an academic planning platform for university students. It turns a
transcript into a semester-by-semester plan and shows how course choices affect GPA and graduation.

This is my Computer Science senior project. The API is in
[acadPath-backend](https://github.com/Anas-Abdul-El/acadPath-backend).

![AcadPath landing page](docs/landing.png)

**Stack:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query, Redux Toolkit, React Hook Form, Zod, Vitest

## Features

- **Onboarding:** choose a university and major, then import a transcript
- **Overview and courses:** academic progress and course details
- **Semester plan:** generate a plan and adjust it
- **What-if:** compare scenarios before making a decision
- **AI advisor:** chat with streamed answers
- **Admin:** manage universities, courses and students

## Design note

Refresh tokens change on every use, and the backend ends the session if an old one is replayed.
When several requests get a 401 together, the API client shares one refresh call between them, so
the app doesn't sign the user out by racing itself.

## Local setup

```sh
pnpm install
cp .env.example .env   # points at the backend on http://localhost:3000/api
pnpm dev               # http://localhost:5173
```

## Scripts

- `pnpm build`: type-check and build for production
- `pnpm lint`: ESLint
- `pnpm test:run`: unit tests (Vitest)

## Deployment

Deployed on Vercel. `vercel.json` proxies `/api` to the Render backend, so the refresh-token
cookie stays first-party. Production URLs are in `.env.production`.
