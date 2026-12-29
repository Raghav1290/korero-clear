import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ResultPanel } from './ResultPanel.jsx'
import { sampleResult } from '../test/server.js'

const FLAGS = { name: 'High-stakes items requiring professional review' }

test('always warns that the result is AI-generated and links to the interpreter line', () => {
  render(<ResultPanel result={sampleResult} onReset={jest.fn()} />)

  const warning = screen.getByRole('alert')
  expect(warning).toHaveTextContent('AI-generated — not a certified translation')
  expect(warning).toHaveTextContent(sampleResult.disclaimer_text)
  expect(within(warning).getByRole('link', { name: /0800 331 551/ })).toHaveAttribute(
    'href',
    'tel:0800331551',
  )
})

test('shows high-stakes items in their own section for professional review', () => {
  render(<ResultPanel result={sampleResult} onReset={jest.fn()} />)

  const flags = screen.getByRole('region', FLAGS)
  expect(flags).toHaveTextContent('metformin 500mg twice daily')
})

test('leaves out the high-stakes and glossary sections when there is nothing to show', () => {
  render(
    <ResultPanel
      result={{ ...sampleResult, flagged_high_stakes_items: [], glossary: [] }}
      onReset={jest.fn()}
    />,
  )

  expect(screen.queryByRole('region', FLAGS)).not.toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Medical terms glossary' })).not.toBeInTheDocument()
  expect(screen.getByRole('alert')).toBeInTheDocument()
})

test('calls onReset when the user wants to translate another document', async () => {
  const user = userEvent.setup()
  const onReset = jest.fn()
  render(<ResultPanel result={sampleResult} onReset={onReset} />)

  await user.click(screen.getByRole('button', { name: 'Translate another document' }))

  expect(onReset).toHaveBeenCalledTimes(1)
})
