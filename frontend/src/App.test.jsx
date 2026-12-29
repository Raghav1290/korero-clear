import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.jsx'
import { sampleResult } from './test/server.js'

// The 3D background needs WebGL, which jsdom does not have. It is decorative only.
jest.mock('./components/HeroScene.jsx', () => ({ HeroScene: () => null }))

test('a patient can paste a document, read the result and start again', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.type(screen.getByLabelText('Medical text to translate'), 'Take metformin 500mg')
  await user.click(screen.getByRole('button', { name: 'Make it clear' }))

  expect(await screen.findByText(sampleResult.plain_english_summary)).toBeInTheDocument()
  expect(screen.getByRole('alert')).toHaveTextContent('not a certified translation')

  await user.click(screen.getByRole('button', { name: 'Translate another document' }))

  expect(await screen.findByLabelText('Medical text to translate')).toHaveValue('')
})
