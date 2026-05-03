import { render, screen } from '@testing-library/react'
import Home from './page'

// Mocking the Firebase and Gemini modules
jest.mock('@/lib/firebase', () => ({
  auth: {}
}))
jest.mock('firebase/auth', () => ({
  signInAnonymously: jest.fn(() => Promise.resolve())
}))
jest.mock('@/lib/gemini', () => ({
  askGemini: jest.fn()
}))

describe('Home Page', () => {
  it('renders the hero heading', () => {
    render(<Home />)
    const heading = screen.getByText(/Know Your Vote/i)
    expect(heading).toBeInTheDocument()
  })

  it('renders the EVM Simulator button', () => {
    render(<Home />)
    const button = screen.getByText(/Try EVM Simulator/i)
    expect(button).toBeInTheDocument()
  })

  it('renders the impact section', () => {
    render(<Home />)
    const impactHeading = screen.getByText(/Mera Vote Kyun Zaroori Hai/i)
    expect(impactHeading).toBeInTheDocument()
  })
})
