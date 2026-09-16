# React Project Factory

A reusable project factory for creating consistent React applications with TypeScript, Vite, Vitest, React Testing Library, ESLint, Prettier, coverage, and GitHub Actions.

The factory is designed for both coding agents and direct terminal use. `AGENTS.md` tells an agent how to gather inputs, run the factory, validate the result, create the GitHub repository, and push the initial `main` branch.

## What each generated project includes

- React + TypeScript + Vite
- strict TypeScript settings
- Vitest + React Testing Library + `jest-dom`
- V8 coverage with 80% starter thresholds
- ESLint + Prettier
- CSS Modules and a scalable `src` layout
- `.env.example` and safe environment-file ignores
- GitHub Actions validation on pushes and pull requests
- a pull-request template
- contributor and agent instructions
- an example component test
- scripts for development, build, testing, coverage, linting, formatting, type checking, and full validation

## Requirements

- Node.js 22.12 or later (Node.js 24 recommended)
- npm
- Git
- GitHub CLI, authenticated with permission to create repositories

On a Mac, install and authenticate it with:

```bash
brew install gh
gh auth login
```

On Windows
```bash
winget install --id GitHub.cli --source winget
gh auth login
```


For maximum compatibility, change the multiline project command to one line:

```bash
npm run create -- --repo-name "mortgage-case-viewer" --project-name "Mortgage Case Viewer" --description "Review the key facts for a mortgage case."
```

## Create a project

```bash
npm run create -- \
  --repo-name "mortgage-case-viewer" \
  --project-name "Mortgage Case Viewer" \
  --description "Review the key facts for a mortgage case."
```

By default, the project is created beside this factory repository, validated, initialized with a `main` branch, committed, created on GitHub as a private repository, and pushed. The command only reports success after retrieving the GitHub URL.

Choose another parent directory with:

```bash
--destination "/path/to/projects"
```

Choose a different visibility when required:

```bash
npm run create -- \
  --repo-name "mortgage-case-viewer" \
  --project-name "Mortgage Case Viewer" \
  --visibility public
```

For an organization, add `--github-owner "organisation-name"`.

## All options

Run `npm run create -- --help` for the current option list.

Useful diagnostic options:

- `--local-only`: deliberately create the repository locally without publishing it to GitHub.
- `--no-git`: generate and validate without initializing Git; requires a local-only run.
- `--skip-validation`: skip the final quality checks. This is for troubleshooting only.
- `--skip-install`: create files without installing packages. Validation is automatically skipped.

## Updating the factory

Edit files in `templates/project`. Tokens supported in text templates are:

- `__PROJECT_NAME__`
- `__REPO_NAME__`
- `__DESCRIPTION__`

The generator starts from Vite's current `react-ts` template, replaces its example source, installs the standard tools, and applies these templates. Test changes to the factory by generating a disposable project and running `npm run validate` inside it.

The generator also uses context-safe variants internally—`__PROJECT_NAME_JSON__`, `__DESCRIPTION_JSON__`, `__PROJECT_NAME_HTML__`, and `__DESCRIPTION_HTML__`—so names containing punctuation remain valid TypeScript and HTML.

## License

No license is applied automatically. Choose one before making a generated repository public.
