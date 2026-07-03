/**
 * Vitest global setup file.
 *
 * Loaded once before any test runs. Keep this small — anything heavy belongs
 * in a per-test helper.
 */

import '@testing-library/jest-dom/vitest'

// Polyfill IndexedDB in jsdom. `fake-indexeddb/auto` installs
// `globalThis.indexedDB`, `IDBKeyRange`, etc. — that's all `idb` needs to
// open a real database in the test environment.
import 'fake-indexeddb/auto'

// jsdom does not implement matchMedia — react-router and some libs may
// touch it during render. Provide a noop shim.
if (typeof window !== 'undefined' && !window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false
    })
  })
}
