# Agent Instructions

## Before changing code

1. Read `README.md` and `CONTRIBUTING.md`.
2. Inspect existing patterns before introducing a new dependency or structure.
3. Keep changes focused on the user's request and preserve unrelated work.

## Engineering standards

- Use strict TypeScript and avoid `any` unless the reason is documented.
- Prefer named exports.
- Use functional components and hooks. A class is allowed only where React requires one.
- Keep business logic outside presentation components where practical.
- Organize larger work by feature under `src/features`.
- Use CSS Modules for component styles.
- Use Vitest and React Testing Library; test behavior visible to a user.
- Add a regression test for bug fixes when practical.
- Document new environment variables in `.env.example`; never commit secrets.

## Required validation

Run `npm run validate` before committing or reporting completion. Do not claim success if formatting, linting, type checking, tests, coverage, or the production build fails.

## Git

- Branch from `main` using `feature/`, `fix/`, or `chore/` plus a short kebab-case name.
- Use small, focused commits with imperative commit messages.
- Never force-push unless the user explicitly asks and the consequences are understood.

