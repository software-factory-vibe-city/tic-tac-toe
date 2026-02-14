import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import App from "../src/App";

// Mock localStorage for persistence tests
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
    get length() {
      return Object.keys(store).length;
    },
    key: vi.fn((i: number) => Object.keys(store)[i] || null),
  };
})();

Object.defineProperty(window, "localStorage", {
  value: localStorageMock,
});

describe("LocalStorage Persistence", () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorageMock.clear();
    vi.clearAllMocks();
  });

  describe("Game Mode Persistence", () => {
    it("saves game mode to localStorage when changed to AI", async () => {
      render(<App />);

      // Change to AI mode
      const aiRadio = screen.getByRole("radio", { name: /vs ai/i });
      fireEvent.click(aiRadio);

      // Verify localStorage was called with game mode
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        "tic-tac-toe-game-mode",
        "ai",
      );
    });

    it("saves game mode to localStorage when changed to Local", async () => {
      render(<App />);

      // First change to AI mode
      const aiRadio = screen.getByRole("radio", { name: /vs ai/i });
      fireEvent.click(aiRadio);

      // Clear mock to check the second change
      vi.clearAllMocks();

      // Change back to Local mode
      const localRadio = screen.getByRole("radio", { name: /local/i });
      fireEvent.click(localRadio);

      // Verify localStorage was called with game mode
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        "tic-tac-toe-game-mode",
        "local",
      );
    });

    it("restores game mode from localStorage on page load", () => {
      // Pre-populate localStorage with AI mode
      localStorageMock.setItem("tic-tac-toe-game-mode", "ai");

      render(<App />);

      // AI mode options should be visible
      const aiOptions = screen.getByTestId("ai-options");
      expect(aiOptions).toBeDefined();
    });
  });

  describe("AI Difficulty Persistence", () => {
    it("saves AI difficulty to localStorage when changed", async () => {
      render(<App />);

      // First switch to AI mode
      const aiRadio = screen.getByRole("radio", { name: /vs ai/i });
      fireEvent.click(aiRadio);

      vi.clearAllMocks();

      // Change difficulty to Normal
      const normalRadio = screen.getByRole("radio", { name: /normal/i });
      fireEvent.click(normalRadio);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        "tic-tac-toe-ai-difficulty",
        "normal",
      );
    });

    it("restores AI difficulty from localStorage on page load", () => {
      localStorageMock.setItem("tic-tac-toe-game-mode", "ai");
      localStorageMock.setItem("tic-tac-toe-ai-difficulty", "normal");

      render(<App />);

      // Check that Normal difficulty is selected by checking the checked attribute
      const normalRadio = document.querySelector(
        'input[name="aiDifficulty"][value="normal"]',
      ) as HTMLInputElement;
      expect(normalRadio.checked).toBe(true);
    });
  });

  describe("Player Choice Persistence", () => {
    it("saves player choice to localStorage when changed", async () => {
      render(<App />);

      // Switch to AI mode first
      const aiRadio = screen.getByRole("radio", { name: /vs ai/i });
      fireEvent.click(aiRadio);

      vi.clearAllMocks();

      // Change player choice to O (use more specific selector to avoid matching "Draws")
      const oRadio = document.querySelector(
        'input[name="playerChoice"][value="O"]',
      ) as HTMLInputElement;
      fireEvent.click(oRadio);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        "tic-tac-toe-player-choice",
        "O",
      );
    });

    it("restores player choice from localStorage on page load", () => {
      localStorageMock.setItem("tic-tac-toe-game-mode", "ai");
      localStorageMock.setItem("tic-tac-toe-player-choice", "O");

      render(<App />);

      // Check that O player choice is selected by checking the checked attribute
      const oRadio = document.querySelector(
        'input[name="playerChoice"][value="O"]',
      ) as HTMLInputElement;
      expect(oRadio.checked).toBe(true);
    });
  });

  describe("Score Persistence", () => {
    it("saves X score to localStorage when X wins", async () => {
      render(<App />);

      const cells = document.querySelectorAll("[data-testid='cell']");

      // Make X win: top row X X X
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins

      // Check that X score was saved
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        "tic-tac-toe-x-score",
        expect.any(String),
      );
    });

    it("saves O score to localStorage when O wins", async () => {
      render(<App />);

      const cells = document.querySelectorAll("[data-testid='cell']");

      // Make O win: top row O O O
      fireEvent.click(cells[3]); // X
      fireEvent.click(cells[0]); // O
      fireEvent.click(cells[4]); // X
      fireEvent.click(cells[1]); // O
      fireEvent.click(cells[6]); // X
      fireEvent.click(cells[2]); // O wins

      // Check that O score was saved
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        "tic-tac-toe-o-score",
        expect.any(String),
      );
    });

    it("saves draw score to localStorage when game ends in draw", async () => {
      render(<App />);

      const cells = document.querySelectorAll("[data-testid='cell']");

      // Create a draw: XO XO OXX OX XO
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[1]); // O
      fireEvent.click(cells[2]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[3]); // X
      fireEvent.click(cells[5]); // O
      fireEvent.click(cells[6]); // X
      fireEvent.click(cells[8]); // O
      fireEvent.click(cells[7]); // X - draw

      // Check that draw score was saved
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        "tic-tac-toe-draw-score",
        expect.any(String),
      );
    });

    it("restores scores from localStorage on page load", () => {
      localStorageMock.setItem("tic-tac-toe-x-score", "3");
      localStorageMock.setItem("tic-tac-toe-o-score", "2");
      localStorageMock.setItem("tic-tac-toe-draw-score", "1");

      render(<App />);

      // Check that scores are displayed correctly
      const scoreElement = screen.getByTestId("score");
      expect(scoreElement.textContent).toContain("X: 3");
      expect(scoreElement.textContent).toContain("O: 2");
      expect(scoreElement.textContent).toContain("Draws: 1");
    });

    it("clears scores when Reset button is clicked", async () => {
      // Pre-populate scores
      localStorageMock.setItem("tic-tac-toe-x-score", "5");
      localStorageMock.setItem("tic-tac-toe-o-score", "3");
      localStorageMock.setItem("tic-tac-toe-draw-score", "2");

      render(<App />);

      // Click Reset
      const resetButton = screen.getByRole("button", { name: /reset/i });
      fireEvent.click(resetButton);

      // Verify scores are reset to 0 in localStorage
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        "tic-tac-toe-x-score",
        "0",
      );
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        "tic-tac-toe-o-score",
        "0",
      );
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        "tic-tac-toe-draw-score",
        "0",
      );
    });
  });

  describe("Immediate Saving", () => {
    it("saves game mode immediately when changed", () => {
      render(<App />);

      // Change to AI mode
      const aiRadio = screen.getByRole("radio", { name: /vs ai/i });
      fireEvent.click(aiRadio);

      // Verify localStorage was called for game mode
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        "tic-tac-toe-game-mode",
        "ai",
      );
    });

    it("saves AI difficulty immediately when changed", () => {
      render(<App />);

      // Switch to AI mode first
      const aiRadio = screen.getByRole("radio", { name: /vs ai/i });
      fireEvent.click(aiRadio);

      // Change difficulty
      const normalRadio = screen.getByRole("radio", { name: /normal/i });
      fireEvent.click(normalRadio);

      // Check immediate save
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        "tic-tac-toe-ai-difficulty",
        "normal",
      );
    });
  });

  describe("Full Persistence Flow", () => {
    it("restores all settings and scores on page reload", () => {
      // Set up complete saved state
      localStorageMock.setItem("tic-tac-toe-game-mode", "ai");
      localStorageMock.setItem("tic-tac-toe-ai-difficulty", "normal");
      localStorageMock.setItem("tic-tac-toe-player-choice", "O");
      localStorageMock.setItem("tic-tac-toe-x-score", "5");
      localStorageMock.setItem("tic-tac-toe-o-score", "3");
      localStorageMock.setItem("tic-tac-toe-draw-score", "2");

      render(<App />);

      // Verify AI mode is active (ai-options visible)
      expect(screen.getByTestId("ai-options")).toBeDefined();

      // Verify Normal difficulty is selected
      const normalRadio = document.querySelector(
        'input[name="aiDifficulty"][value="normal"]',
      ) as HTMLInputElement;
      expect(normalRadio.checked).toBe(true);

      // Verify O player choice is selected
      const oRadio = document.querySelector(
        'input[name="playerChoice"][value="O"]',
      ) as HTMLInputElement;
      expect(oRadio.checked).toBe(true);

      // Verify scores
      const scoreElement = screen.getByTestId("score");
      expect(scoreElement.textContent).toContain("X: 5");
      expect(scoreElement.textContent).toContain("O: 3");
      expect(scoreElement.textContent).toContain("Draws: 2");
    });
  });
});
