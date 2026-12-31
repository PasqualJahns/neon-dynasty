import { vi } from 'vitest';
import '@testing-library/jest-dom';

// Mock soundEngine für alle Tests
vi.mock('../src/utils/soundEngine', () => ({
  sound: {
    playTrade: vi.fn(),
    playError: vi.fn(),
  },
}));

// Mock localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: vi.fn((key) => store[key] || null),
    setItem: vi.fn((key, value) => {
      store[key] = value.toString();
    }),
    removeItem: vi.fn((key) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });