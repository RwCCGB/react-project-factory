#!/usr/bin/env node

import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const REPO_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const VISIBILITIES = new Set(['private', 'public', 'internal'])

const factoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const isWindows = process.platform === 'win32'

export function parseArguments(argv) {
  const options = {
    destination: resolve(factoryRoot, '..'),
    visibility: 'private',
    github: true,
    git: true,
    skipInstall: false,
    skipValidation: false,
  }

  const valueOptions = new Map([
    ['--repo-name', 'repoName'],
    ['--project-name', 'projectName'],
    ['--description', 'description'],
    ['--destination', 'destination'],
    ['--visibility', 'visibility'],
    ['--github-owner', 'githubOwner'],
    ['--github-team', 'githubTeam'],
  ])

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index]

    if (valueOptions.has(argument)) {
      const value = argv[index + 1]
      if (!value || value.startsWith('--')) {
        throw new Error(`${argument} requires a value.`)
      }
      options[valueOptions.get(argument)] = value
      index += 1
      continue
    }

    if (argument === '--github') options.github = true
    else if (argument === '--local-only') options.github = false
    else if (argument === '--no-git') options.git = false
    else if (argument === '--skip-install') options.skipInstall = true
    else if (argument === '--skip-validation') options.skipValidation = true
    else if (argument === '--help' || argument === '-h') options.help = true
    else throw new Error(`Unknown option: ${argument}`)
  }

  options.destination = resolve(options.destination)
  if (options.skipInstall) options.skipValidation = true
  return options
}

export function validateOptions(options) {
  if (!options.repoName) throw new Error('--repo-name is required.')
  if (!REPO_NAME_PATTERN.test(options.repoName)) {
    throw new Error('--repo-name must be lower-case kebab-case, for example mortgage-case-viewer.')
  }
  if (!options.projectName?.trim()) throw new Error('--project-name is required.')
  if (/[\r\n]/.test(options.projectName)) throw new Error('--project-name must be a single line.')
  if (options.description && /[\r\n]/.test(options.description)) {
    throw new Error('--description must be a single line.')
  }
  if (!VISIBILITIES.has(options.visibility)) {
    throw new Error('--visibility must be private, public, or internal.')
  }
  if (options.github && !options.git) throw new Error('--github cannot be combined with --no-git.')

  const target = resolve(options.destination, options.repoName)
  if (dirname(target) !== options.destination) throw new Error('The repository name resolves outside the destination.')
  if (existsSync(target)) throw new Error(`Target already exists: ${target}`)
  return target
}

function printHelp() {
  console.log(`React Project Factory

Usage:
  npm run create -- --repo-name <kebab-name> --project-name <display name> [options]

Required:
  --repo-name <name>       Directory and repository name in kebab-case
  --project-name <name>    Human-readable application name

Options:
  --description <text>     One-sentence project description
  --destination <path>     Parent directory (default: factory parent)
  --github                 Create and push to GitHub (default; retained for clarity)
  --local-only             Create locally without creating a GitHub repository
  --github-owner <owner>   GitHub user or organization
  --github-team <team>     Organisation team granted access to the repository (requires --github-owner)
  --visibility <value>     private (default), public, or internal
  --no-git                 Do not initialize or commit a local repository
  --skip-install           Do not install dependencies; also skips validation
  --skip-validation        Do not run the final validation suite
  --help, -h               Show this help
`)
}

function run(command, args, cwd, options = {}) {
  const display = [command, ...args].join(' ')
  console.log(`\n> ${display}`)

  if (isWindows && command === 'npm') {
    execFileSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'npm', ...args], {
      cwd,
      stdio: 'inherit',
      ...options,
    })
    return
  }

  execFileSync(command, args, {
    cwd,
    stdio: 'inherit',
    ...options,
  })
}

function runAndCapture(command, args, cwd) {
  return execFileSync(command, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim()
}

function githubRepositoryName(options) {
  return options.githubOwner ? `${options.githubOwner}/${options.repoName}` : options.repoName
}

function verifyGitHubAccess(options) {
  try {
    execFileSync('gh', ['--version'], { cwd: factoryRoot, stdio: 'ignore' })
  } catch {
    throw new Error(
      `GitHub CLI is required because GitHub publishing is enabled. Install it with ${
        isWindows
          ? '`winget install --id GitHub.cli --source winget`'
          : '`brew install gh`'
      }, then run \`gh auth login\`. Use --local-only only when you deliberately do not want a GitHub repository.`,
          )
  }

  try {
    execFileSync('gh', ['auth', 'status'], { cwd: factoryRoot, stdio: 'ignore' })
  } catch {
    throw new Error('GitHub CLI is not authenticated. Run `gh auth login`, then retry.')
  }

  const repository = githubRepositoryName(options)
  try {
    execFileSync('gh', ['repo', 'view', repository, '--json', 'name'], {
      cwd: factoryRoot,
      stdio: 'ignore',
    })
  } catch {
    return
  }

  throw new Error(`GitHub repository already exists: ${repository}`)
}

function assertNodeVersion() {
  const [major, minor] = process.versions.node.split('.').map(Number)
  if (major < 22 || (major === 22 && minor < 12)) {
    throw new Error(`Node.js 22.12 or later is required. Current version: ${process.versions.node}`)
  }
}

function replaceTokensRecursively(directory, tokens) {
  const tokenPattern = new RegExp(Object.keys(tokens).join('|'), 'g')

  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry)
    if (statSync(path).isDirectory()) {
      replaceTokensRecursively(path, tokens)
      continue
    }

    const content = readFileSync(path, 'utf8').replace(tokenPattern, (token) => tokens[token])
    writeFileSync(path, content)
  }
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function updatePackageJson(target, options) {
  const packagePath = join(target, 'package.json')
  const packageJson = JSON.parse(readFileSync(packagePath, 'utf8'))
  packageJson.name = options.repoName
  packageJson.version = '0.1.0'
  packageJson.description = options.description || options.projectName
  packageJson.private = true
  packageJson.engines = { node: '>=22.12.0' }
  delete packageJson.devDependencies?.oxlint
  delete packageJson.devDependencies?.['@vitejs/plugin-react-oxc']
  packageJson.scripts = {
    dev: 'vite',
    build: 'tsc -b && vite build',
    preview: 'vite preview',
    test: 'vitest run',
    'test:watch': 'vitest',
    'test:coverage': 'vitest run --coverage',
    lint: 'eslint . --max-warnings 0',
    'lint:fix': 'eslint . --fix',
    format: 'prettier --write .',
    'format:check': 'prettier --check .',
    typecheck: 'tsc -b --pretty false',
    validate: 'npm run format:check && npm run lint && npm run typecheck && npm run test:coverage && npm run build',
  }
  writeFileSync(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`)
}

function applyTemplates(target, options) {
  const templateRoot = join(factoryRoot, 'templates', 'project')
  rmSync(join(target, 'src'), { recursive: true, force: true })
  rmSync(join(target, 'public'), { recursive: true, force: true })
  rmSync(join(target, '.oxlintrc.json'), { force: true })
  cpSync(templateRoot, target, { recursive: true })

  const description = options.description || `${options.projectName} application.`
  const tokens = {
    __PROJECT_NAME__: options.projectName,
    __REPO_NAME__: options.repoName,
    __DESCRIPTION__: description,
    __PROJECT_NAME_JSON__: JSON.stringify(options.projectName),
    __DESCRIPTION_JSON__: JSON.stringify(description),
    __PROJECT_NAME_HTML__: escapeHtml(options.projectName),
    __DESCRIPTION_HTML__: escapeHtml(description),
  }
  replaceTokensRecursively(target, tokens)
  updatePackageJson(target, options)
}

function installDependencies(target) {
  run('npm', ['install'], target)
  run(
    'npm',
    [
      'install',
      '--save-dev',
      '@eslint/js',
      '@testing-library/jest-dom',
      '@testing-library/react',
      '@testing-library/user-event',
      '@types/node',
      '@types/react',
      '@types/react-dom',
      '@vitejs/plugin-react',
      '@vitest/coverage-v8',
      'eslint',
      'eslint-config-prettier',
      'eslint-plugin-react-hooks',
      'eslint-plugin-react-refresh',
      'globals',
      'jsdom',
      'prettier',
      'typescript',
      'typescript-eslint',
      'vite',
      'vitest',
    ],
    target,
  )
}

function initializeGit(target) {
  run('git', ['init', '-b', 'main'], target)
  run('git', ['add', '.'], target)
  run('git', ['commit', '-m', 'Initial project scaffold'], target)
}

function createGitHubRepository(target, options) {
  const repository = githubRepositoryName(options)
  const args = [
    'repo',
    'create',
    repository,
    `--${options.visibility}`,
    '--source',
    '.',
    '--remote',
    'origin',
    '--push', 
  ]

  if (options.githubTeam) {
    args.push('--team', options.githubTeam)
  }

  run('gh', args, target)

  return runAndCapture('gh', ['repo', 'view', repository, '--json', 'url', '--jq', '.url'], target)
}

export function main(argv = process.argv.slice(2)) {
  const options = parseArguments(argv)
  if (options.help) {
    printHelp()
    return
  }

  assertNodeVersion()
  const target = validateOptions(options)
  if (options.github) verifyGitHubAccess(options)
  mkdirSync(options.destination, { recursive: true })

  console.log(`Creating ${options.projectName} in ${target}`)
  run(
    'npm',
    ['create', 'vite@latest', options.repoName, '--', '--template', 'react-ts', '--no-interactive'],
    options.destination,
  )

  applyTemplates(target, options)

  if (!options.skipInstall) installDependencies(target)
  if (!options.skipValidation) {
    run('npm', ['run', 'format'], target)
    run('npm', ['run', 'validate'], target)
  }
  if (options.git) initializeGit(target)
  const githubUrl = options.github ? createGitHubRepository(target, options) : undefined

  console.log(`\nCreated successfully: ${target}`)
  if (githubUrl) console.log(`GitHub repository: ${githubUrl}`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main()
  } catch (error) {
    console.error(`\nProject creation failed: ${error instanceof Error ? error.message : error}`)
    process.exitCode = 1
  }
}
