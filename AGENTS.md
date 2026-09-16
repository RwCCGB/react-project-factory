# React Project Factory Instructions

This repository is a project factory. Its purpose is to create new, independent React repositories consistently. Do not turn this repository itself into the requested application.

## When asked to create a project

Obtain or infer these values:

- `repo-name`: required, lower-case kebab-case directory and repository name.
- `project-name`: required, human-readable application name.
- `description`: optional, one-sentence description.
- `destination`: optional parent directory; default to the factory's parent directory.
- `visibility`: `private`, `public`, or `internal`; default to `private`.
- GitHub owner or organisation, when it differs from the authenticated account.

Ask only for a value that is genuinely missing and cannot be safely inferred. Show the values you intend to use before an irreversible or externally visible action.

## Required environment

- Node.js 22.12 or later; Node.js 24 is preferred.
- npm.
- Git.
- GitHub CLI (`gh`), authenticated with permission to create repositories.

The factory supports macOS and Windows. Use shell-neutral, single-line commands where possible. On Windows, commands are expected to run from PowerShell or the VS Code terminal.

## Create and publish

From this repository, run:

```bash
npm run create -- --repo-name "<repo-name>" --project-name "<Project Name>" --description "<description>" --destination "<parent-directory>"
```

The command scaffolds the application, installs dependencies, applies this factory's templates, validates the result, initializes `main`, creates the initial commit, creates a private GitHub repository, and pushes `main`.

GitHub publishing is the default and is part of the definition of “complete.” Before scaffolding begins, the script checks that `gh` is installed and authenticated and that the target remote does not already exist.

Use `--local-only` only when the user explicitly asks not to create a GitHub repository. Use `--no-git` only together with a deliberately local-only diagnostic run. Use `--skip-validation` only to diagnose an environment problem; never present an unvalidated project as complete.

## GitHub options

Private is the default. To select another visibility, add:

```bash
--visibility public
```

Optionally use `--github-owner "<user-or-organisation>"`. The script creates the remote, adds `origin`, pushes `main`, and verifies the resulting GitHub URL.

Before remote creation:

1. Confirm the final repository name, owner, and visibility.
2. Never overwrite or reuse an existing non-empty target directory.
3. Never push when validation has failed.
4. Never force-push.
5. Do not report completion until the GitHub URL has been returned successfully.

## Generated-project standards

- React with TypeScript and Vite.
- Strict TypeScript; do not introduce `any` without a documented reason.
- Functional components and hooks. A class is allowed only where React requires one, such as an error boundary.
- Named exports except where a framework entry point requires a default export.
- Keep business logic outside presentation components where practical.
- Prefer feature-based organization as the application grows.
- Vitest and React Testing Library for tests.
- Test observable behavior rather than implementation details.
- New logic requires tests; bug fixes require a regression test when practical.
- CSS Modules for component-scoped styles and `src/styles/global.css` for application-wide styles.
- Environment variables must be documented in `.env.example`; secrets must never be committed.
- Run `npm run validate` before every commit and before reporting completion.

## Git conventions

- Default branch: `main`.
- Branches: `feature/<short-name>`, `fix/<short-name>`, `chore/<short-name>`.
- Use small, focused commits with imperative messages.
- Do not commit generated `dist/`, coverage output, local environment files, or secrets.
- Use the pull-request template when opening a PR.

## Completion report

Report:

- local project path;
- verified GitHub URL;
- chosen project name and repository visibility;
- results for formatting, linting, type checking, tests/coverage, and build;
- any skipped step or remaining warning.
