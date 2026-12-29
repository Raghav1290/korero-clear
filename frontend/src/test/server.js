import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

export const API_URL = '*/api/translate'

/** A reply with the same shape the Flask API returns. */
export const sampleResult = {
  plain_english_summary: 'You have been given a tablet to help control your blood sugar.',
  glossary: [
    {
      term: 'metformin',
      english_explanation: 'A medicine that lowers blood sugar.',
      te_reo_explanation: 'Sample te reo Māori text',
    },
  ],
  flagged_high_stakes_items: ['metformin 500mg twice daily: confirm with your pharmacist'],
  disclaimer_text: 'This is a health literacy aid only.',
}

// By default the API works. Tests that need a failure override this with server.use().
export const server = setupServer(http.post(API_URL, () => HttpResponse.json(sampleResult)))
