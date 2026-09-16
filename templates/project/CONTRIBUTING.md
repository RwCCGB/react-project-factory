# Contributing

## Setup

```bash
npm ci
npm run dev
```

Copy `.env.example` to `.env.local` when local environment values are needed. Never commit secrets.

## Quality checks

Before opening a pull request, run:

```bash
npm run validate
```

This checks formatting, linting, TypeScript, tests and coverage, and the production build.

## Branches and commits

- `feature/<short-name>` for features
- `fix/<short-name>` for fixes
- `chore/<short-name>` for maintenance

Keep commits focused and use an imperative subject, such as `Add account balance summary`.

