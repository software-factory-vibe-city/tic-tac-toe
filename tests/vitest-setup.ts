import { beforeEach, vi } from "vitest";

beforeEach(() => {
  // Clear localStorage before each test to ensure clean state
  window.localStorage.clear();

  // Also clear any jest/vitest mocks
  vi.clearAllMocks();
});
