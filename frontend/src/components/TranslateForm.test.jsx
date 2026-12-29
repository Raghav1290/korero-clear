import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { TranslateForm } from './TranslateForm.jsx'
import { API_URL, sampleResult, server } from '../test/server.js'

function setup() {
  const onResult = jest.fn()
  const onLoading = jest.fn()
  render(<TranslateForm onResult={onResult} onLoading={onLoading} />)
  return { user: userEvent.setup(), onResult, onLoading }
}

const submitButton = () => screen.getByRole('button', { name: 'Make it clear' })
const textBox = () => screen.getByLabelText('Medical text to translate')

async function dropFile(user, file) {
  await user.click(screen.getByRole('button', { name: 'Upload file' }))
  fireEvent.drop(screen.getByRole('button', { name: 'Upload medical document' }), {
    dataTransfer: { files: [file] },
  })
}

describe('pasting text', () => {
  test('cannot be submitted while the text is empty or only spaces', async () => {
    const { user } = setup()
    expect(submitButton()).toBeDisabled()

    await user.type(textBox(), '   ')
    expect(submitButton()).toBeDisabled()
  })

  test('sends the text to the API and passes the result on', async () => {
    let sent
    server.use(
      http.post(API_URL, async ({ request }) => {
        sent = await request.json()
        return HttpResponse.json(sampleResult)
      }),
    )
    const { user, onResult, onLoading } = setup()

    await user.type(textBox(), 'Take metformin 500mg')
    await user.click(submitButton())

    await waitFor(() => expect(onResult).toHaveBeenCalledWith(sampleResult))
    expect(sent).toEqual({ text: 'Take metformin 500mg' })
    expect(onLoading.mock.calls).toEqual([[true], [false]])
  })
})

describe('when the API fails', () => {
  test.each([
    [429, { error: 'quota' }, 'Rate limit reached — please wait a moment and try again.'],
    [503, { error: 'down' }, 'The AI service is temporarily unavailable. Please try again shortly.'],
    [400, { error: 'Text is too long.' }, 'Text is too long.'],
  ])('status %i shows a clear message and lets the user retry', async (status, body, message) => {
    server.use(http.post(API_URL, () => HttpResponse.json(body, { status })))
    const { user, onResult } = setup()

    await user.type(textBox(), 'Some text')
    await user.click(submitButton())

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
    expect(onResult).not.toHaveBeenCalled()
    expect(submitButton()).toBeEnabled()
    expect(textBox()).toHaveValue('Some text')
  })

  test('copes with a reply that is not JSON', async () => {
    server.use(http.post(API_URL, () => new HttpResponse('<h1>Bad gateway</h1>', { status: 502 })))
    const { user } = setup()

    await user.type(textBox(), 'Some text')
    await user.click(submitButton())

    expect(await screen.findByRole('alert')).toHaveTextContent('Unexpected server response.')
  })
})

describe('uploading a file', () => {
  test('rejects a file type the API cannot read', async () => {
    const { user } = setup()
    await dropFile(user, new File(['hello'], 'notes.txt', { type: 'text/plain' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Unsupported file type')
    expect(submitButton()).toBeDisabled()
  })

  test('rejects a file over 10 MB', async () => {
    const { user } = setup()
    const big = new File(['x'], 'scan.pdf', { type: 'application/pdf' })
    Object.defineProperty(big, 'size', { value: 10 * 1024 * 1024 + 1 })
    await dropFile(user, big)

    expect(screen.getByRole('alert')).toHaveTextContent('File too large. Maximum size is 10 MB.')
    expect(submitButton()).toBeDisabled()
  })

  test('sends an accepted file to the API as form data', async () => {
    let contentType
    server.use(
      http.post(API_URL, ({ request }) => {
        contentType = request.headers.get('content-type')
        return HttpResponse.json(sampleResult)
      }),
    )
    const { user, onResult } = setup()
    await dropFile(user, new File(['pdf'], 'letter.pdf', { type: 'application/pdf' }))

    expect(screen.getByText('letter.pdf')).toBeInTheDocument()
    await user.click(submitButton())

    await waitFor(() => expect(onResult).toHaveBeenCalledWith(sampleResult))
    expect(contentType).toMatch(/^multipart\/form-data/)
  })
})
