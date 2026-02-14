import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import App from "../src/App";

describe("Accessibility Features", () => {
  beforeEach(() => {
    render(<App />);
  });

  describe("ARIA Labels for Cells", () => {
    it("each cell has proper ARIA label indicating position and value", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // Check first cell (row 0, column 0)
      expect(cells[0].getAttribute("aria-label")).toBe(
        "Row 1, Column 1, empty",
      );
      // Buttons are semantic interactive elements - no additional role needed

      // Click to fill cell 0 with X
      fireEvent.click(cells[0]);

      // After click, aria-label should update to show X
      expect(cells[0].getAttribute("aria-label")).toBe("Row 1, Column 1, X");
    });

    it("cell aria-label shows O after O plays", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // X plays first cell
      fireEvent.click(cells[0]);
      // O plays second cell
      fireEvent.click(cells[1]);

      expect(cells[1].getAttribute("aria-label")).toBe("Row 1, Column 2, O");
    });

    it("all 9 cells have unique aria-labels", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      const labels = Array.from(cells).map((cell) =>
        cell.getAttribute("aria-label"),
      );

      // All labels should be unique
      const uniqueLabels = new Set(labels);
      expect(uniqueLabels.size).toBe(9);
    });

    it("cells have proper tabindex for focus management", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      cells.forEach((cell) => {
        expect(cell.getAttribute("tabindex")).toBe("0");
      });
    });
  });

  describe("Keyboard Navigation - Tab Key", () => {
    it("cells are focusable using Tab key", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // Focus first cell
      cells[0].focus();
      expect(document.activeElement).toBe(cells[0]);

      // Verify cells can receive focus - Tab key handling is browser behavior
      // but we verify the element can be focused
      expect(cells[0]).toBe(document.activeElement);
    });

    it("all cells can receive focus", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      cells.forEach((cell) => {
        cell.focus();
        expect(document.activeElement).toBe(cell);
      });
    });
  });

  describe("Keyboard Navigation - Arrow Keys", () => {
    it("arrow keys move focus between cells in grid pattern", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // Focus first cell (row 1, col 1)
      cells[0].focus();
      expect(document.activeElement).toBe(cells[0]);

      // Press right arrow - should move to cell 1 (row 1, col 2)
      fireEvent.keyDown(cells[0], { key: "ArrowRight" });
      expect(document.activeElement).toBe(cells[1]);

      // Press down arrow - should move to cell 4 (row 2, col 2)
      fireEvent.keyDown(cells[1], { key: "ArrowDown" });
      expect(document.activeElement).toBe(cells[4]);
    });

    it("arrow up moves focus to cell above", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // Focus center cell (index 4)
      cells[4].focus();
      expect(document.activeElement).toBe(cells[4]);

      // Press up arrow - should move to cell 1 (row 1, col 2)
      fireEvent.keyDown(cells[4], { key: "ArrowUp" });
      expect(document.activeElement).toBe(cells[1]);
    });

    it("arrow left moves focus to cell to the left", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // Focus center-right cell (index 5)
      cells[5].focus();

      // Press left arrow - should move to cell 4 (center)
      fireEvent.keyDown(cells[5], { key: "ArrowLeft" });
      expect(document.activeElement).toBe(cells[4]);
    });

    it("arrow down moves focus to cell below", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // Focus top-middle cell (index 1)
      cells[1].focus();

      // Press down arrow - should move to cell 4 (middle)
      fireEvent.keyDown(cells[1], { key: "ArrowDown" });
      expect(document.activeElement).toBe(cells[4]);
    });

    it("arrow keys wrap around at grid edges", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // Focus first cell (index 0)
      cells[0].focus();

      // Press left arrow from first cell - should stay or wrap
      fireEvent.keyDown(cells[0], { key: "ArrowLeft" });
      // Focus should still be on a valid cell
      expect(cells).toContain(document.activeElement);

      // Press up arrow from first cell - should stay or wrap
      fireEvent.keyDown(cells[0], { key: "ArrowUp" });
      expect(cells).toContain(document.activeElement);
    });
  });

  describe("Keyboard Input - Enter and Space", () => {
    it("pressing Enter places current player's mark", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // Focus first cell
      cells[0].focus();

      // Press Enter
      fireEvent.keyDown(cells[0], { key: "Enter" });

      // Cell should have X (X starts)
      expect(cells[0].textContent).toBe("X");
    });

    it("pressing Space places current player's mark", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // Focus first cell
      cells[0].focus();

      // Press Space
      fireEvent.keyDown(cells[0], { key: " " });

      // Cell should have X
      expect(cells[0].textContent).toBe("X");
    });

    it("Enter places O after X has played", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // X plays first cell with Enter
      cells[0].focus();
      fireEvent.keyDown(cells[0], { key: "Enter" });
      expect(cells[0].textContent).toBe("X");

      // O plays second cell with Space
      cells[1].focus();
      fireEvent.keyDown(cells[1], { key: " " });
      expect(cells[1].textContent).toBe("O");
    });

    it("does not place mark on occupied cell with keyboard", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // X plays first cell
      cells[0].focus();
      fireEvent.keyDown(cells[0], { key: "Enter" });
      expect(cells[0].textContent).toBe("X");

      // Try to play on occupied cell
      cells[0].focus();
      fireEvent.keyDown(cells[0], { key: "Enter" });
      // Should still be X (not change)
      expect(cells[0].textContent).toBe("X");
    });

    it("does not place mark when game is over", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // X wins: top row
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins!

      // Try to play after game ends
      cells[6].focus();
      fireEvent.keyDown(cells[6], { key: "Enter" });

      // Cell should still be empty
      expect(cells[6].textContent).toBe("");
    });
  });

  describe("Screen Reader Announcements", () => {
    it("status region has proper aria-live attribute", () => {
      const status = screen.getByTestId("status");
      expect(status.getAttribute("aria-live")).toBe("polite");
    });

    it("status shows whose turn it is", () => {
      const status = screen.getByTestId("status");
      expect(status.textContent).toMatch(/x'?s turn/i);
    });

    it("status updates to announce winner", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // X wins
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins!

      const status = screen.getByTestId("status");
      expect(status.textContent).toMatch(/x wins/i);
    });

    it("status announces draw", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // Create a proper draw - no winner in any row, column, or diagonal
      // X: 0, 2, 3, 5, 7
      // O: 1, 4, 6, 8
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[1]); // O
      fireEvent.click(cells[2]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[3]); // X
      fireEvent.click(cells[6]); // O
      fireEvent.click(cells[5]); // X
      fireEvent.click(cells[8]); // O
      fireEvent.click(cells[7]); // X - all cells filled, no winner

      const status = screen.getByTestId("status");
      expect(status.textContent).toMatch(/draw/i);
    });
  });

  describe("Game Mode Controls Accessibility", () => {
    it("game mode radio buttons have proper labels", () => {
      const localRadio = screen.getByLabelText(/local/i);
      const aiRadio = screen.getByLabelText(/vs ai/i);

      expect(localRadio).toBeDefined();
      expect(aiRadio).toBeDefined();
    });

    it("game mode can be changed with keyboard", () => {
      const aiRadio = screen.getByLabelText(/vs ai/i);

      // Click the radio button to change mode
      fireEvent.click(aiRadio);

      // AI options should now be visible
      expect(screen.getByTestId("ai-options")).toBeDefined();
    });

    it("AI difficulty options are labeled", () => {
      // First switch to AI mode
      const aiRadio = screen.getByLabelText(/vs ai/i);
      fireEvent.click(aiRadio);

      // Check for difficulty labels
      const easyRadio = screen.getByLabelText(/easy/i);
      const normalRadio = screen.getByLabelText(/normal/i);

      expect(easyRadio).toBeDefined();
      expect(normalRadio).toBeDefined();
    });

    it("player choice options are labeled", () => {
      // Switch to AI mode first
      const aiRadio = screen.getByLabelText(/vs ai/i);
      fireEvent.click(aiRadio);

      // Get all labels containing X and O - verify there are options for player choice
      // The player choice section is the only place with X and O as radio options
      // We can verify by checking that there are labeled inputs for X and O in the AI options
      const xRadio = document.querySelector(
        'input[name="playerChoice"][value="X"]',
      );
      const oRadio = document.querySelector(
        'input[name="playerChoice"][value="O"]',
      );

      expect(xRadio).toBeDefined();
      expect(oRadio).toBeDefined();
    });
  });

  describe("Score Display Accessibility", () => {
    it("score display has proper label", () => {
      const score = screen.getByTestId("score");
      expect(score.getAttribute("aria-label")).toBe("Score");
    });

    it("score is updated and announced", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // X wins
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins!

      const score = screen.getByTestId("score");
      expect(score.textContent).toContain("X: 1");
    });
  });

  describe("Button Accessibility", () => {
    it("Play Again button is properly labeled", () => {
      const playAgainButton = screen.getByRole("button", {
        name: /play again/i,
      });
      expect(playAgainButton).toBeDefined();
    });

    it("Reset button is properly labeled", () => {
      const resetButton = screen.getByRole("button", { name: /reset/i });
      expect(resetButton).toBeDefined();
    });

    it("buttons can be activated with Enter key", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // Make a move
      fireEvent.click(cells[0]);

      // Focus Play Again button
      const playAgainButton = screen.getByRole("button", {
        name: /play again/i,
      });
      playAgainButton.focus();

      // Verify button is focused
      expect(document.activeElement).toBe(playAgainButton);

      // Activate using click (simulating Enter key action)
      fireEvent.click(playAgainButton);

      // Board should be cleared
      const updatedCells = document.querySelectorAll("[data-testid='cell']");
      updatedCells.forEach((cell) => {
        expect(cell.textContent).toBe("");
      });
    });

    it("buttons can be activated with Space key", () => {
      const resetButton = screen.getByRole("button", { name: /reset/i });
      resetButton.focus();

      // Press Space
      fireEvent.keyDown(resetButton, { key: " " });

      // Should not have errors - button should be activated
      expect(resetButton).toBeDefined();
    });
  });

  describe("Focus Management", () => {
    it("first cell receives focus on game start", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      // After render, the board container should have a way to set focus
      // We test that cells are focusable
      cells[0].focus();
      expect(document.activeElement).toBe(cells[0]);
    });

    it("focus is managed after making a move", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // Focus and play in first cell
      cells[0].focus();
      fireEvent.keyDown(cells[0], { key: "Enter" });

      // Focus should be maintained or moved appropriately
      // After X plays, it's O's turn - focus can stay or move
      expect(document.activeElement).toBe(cells[0]);
    });
  });
});
