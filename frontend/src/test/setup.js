import '@testing-library/jest-dom'
import { server } from './server.js'

// Fail loudly if a test makes a request that nothing is set up to answer
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

// jsdom does not implement scrolling
window.scrollTo = jest.fn()
Element.prototype.scrollIntoView = jest.fn()
