const { TestEnvironment } = require('jest-environment-jsdom')

// jsdom has no fetch, and MSW needs the real one to intercept requests. Copy in Node's versions of
// the network classes. AbortSignal is left alone on purpose: Framer Motion passes it to
// addEventListener, and jsdom only accepts its own.
const FROM_NODE = [
  'fetch', 'Request', 'Response', 'Headers', 'FormData', 'Blob', 'File',
  'TextEncoder', 'TextDecoder', 'TextEncoderStream', 'TextDecoderStream',
  'ReadableStream', 'WritableStream', 'TransformStream',
  'BroadcastChannel', 'structuredClone',
]

module.exports = class BrowserWithFetch extends TestEnvironment {
  async setup() {
    await super.setup()
    for (const name of FROM_NODE) this.global[name] = globalThis[name]
  }
}
