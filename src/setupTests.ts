import '@testing-library/jest-dom/vitest';

declare const jsdom: { window: Window & typeof globalThis };

// Pakai localStorage milik jsdom, bukan bawaan Node yang undefined
Object.defineProperty(globalThis, 'localStorage', {
  value: jsdom.window.localStorage,
  configurable: true,
  writable: true,
});
