import assert from 'node:assert/strict'
import test from 'node:test'

import { parseArguments, REPO_NAME_PATTERN, validateOptions } from '../scripts/create-project.mjs'

test('parses required and optional arguments', () => {
  const options = parseArguments([
    '--repo-name',
    'credit-report-viewer',
    '--project-name',
    'Credit Report Viewer',
    '--description',
    'Review a credit report.',
    '--github',
    '--visibility',
    'private',
  ])

  assert.equal(options.repoName, 'credit-report-viewer')
  assert.equal(options.projectName, 'Credit Report Viewer')
  assert.equal(options.description, 'Review a credit report.')
  assert.equal(options.github, true)
  assert.equal(options.visibility, 'private')
})

test('publishes to GitHub by default and allows an explicit local-only run', () => {
  const defaults = parseArguments([])
  const localOnly = parseArguments(['--local-only'])

  assert.equal(defaults.github, true)
  assert.equal(localOnly.github, false)
})

test('accepts kebab-case repository names', () => {
  assert.equal(REPO_NAME_PATTERN.test('mortgage-case-viewer'), true)
  assert.equal(REPO_NAME_PATTERN.test('Mortgage Case Viewer'), false)
  assert.equal(REPO_NAME_PATTERN.test('../outside'), false)
})

test('requires explicit valid names', () => {
  assert.throws(
    () => validateOptions({ destination: '/tmp', visibility: 'private' }),
    /--repo-name is required/,
  )
})

test('does not allow GitHub creation without Git', () => {
  assert.throws(
    () =>
      validateOptions({
        destination: '/tmp',
        repoName: 'example-project',
        projectName: 'Example Project',
        visibility: 'private',
        github: true,
        git: false,
      }),
    /cannot be combined/,
  )
})
