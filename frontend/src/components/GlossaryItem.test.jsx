import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GlossaryItem } from './GlossaryItem.jsx'

test('hides the explanations until the term is opened, then shows both languages', async () => {
  const user = userEvent.setup()
  render(
    <GlossaryItem
      term="metformin"
      englishExplanation="A medicine that lowers blood sugar."
      teReoExplanation="Sample te reo Māori text"
    />,
  )

  const button = screen.getByRole('button', { name: 'metformin' })
  expect(button).toHaveAttribute('aria-expanded', 'false')
  expect(screen.queryByText('A medicine that lowers blood sugar.')).not.toBeInTheDocument()

  await user.click(button)

  expect(button).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByText('A medicine that lowers blood sugar.')).toBeInTheDocument()
  expect(screen.getByText('Sample te reo Māori text')).toBeInTheDocument()
})
