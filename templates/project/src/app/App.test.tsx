import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { project } from '../config/project'
import { App } from './App'

describe('App', () => {
  it('shows the project name and description', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: project.name })).toBeInTheDocument()
    expect(screen.getByText(project.description)).toBeInTheDocument()
  })
})
