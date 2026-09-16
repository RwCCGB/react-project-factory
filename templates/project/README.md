# __PROJECT_NAME__

__DESCRIPTION__

## Requirements

- Node.js 22.12 or later; Node.js 24 is recommended
- npm

## Get started

```bash
npm ci
npm run dev
```

The development server prints its local URL in the terminal.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and create a production build |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run tests once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests and create a coverage report |
| `npm run lint` | Check the code with ESLint |
| `npm run lint:fix` | Fix safe ESLint issues |
| `npm run format` | Format supported files with Prettier |
| `npm run format:check` | Check formatting without changing files |
| `npm run typecheck` | Run TypeScript checking |
| `npm run validate` | Run every required quality check |

## Structure

```text
src/
├── app/          Application shell
├── components/   Reusable presentation components
├── features/     Feature-owned UI, logic, and tests
├── hooks/        Shared React hooks
├── services/     API and external-service clients
├── styles/       Global styles and design tokens
├── test/         Shared test setup and helpers
├── types/        Shared TypeScript types
└── utils/        Framework-independent utilities
```

Prefer keeping feature-specific files together under `src/features/<feature-name>` as the application grows.

## Environment variables

Copy `.env.example` to `.env.local` and fill in the required values. Only variables beginning with `VITE_` are available to browser code. Never put secrets in browser-exposed variables.

## Contributing

See `CONTRIBUTING.md` and run `npm run validate` before opening a pull request.

