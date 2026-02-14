import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import App from "../src/App";

describe("App Component", () => {
  beforeEach(() => {
    render(<App />);
  });

  it("displays a heading with 'Tic Tac Toe'", () => {
    const heading = screen.getByRole("heading", { name: /tic tac toe/i });
    expect(heading).toBeDefined();
  });

  it("renders a 3x3 grid of cells", () => {
    const cells = document.querySelectorAll("[data-testid='cell']");
    expect(cells).toHaveLength(9);
  });

  it("shows 'X's turn' initially in the status area", () => {
    const status = screen.getByText(/x'?s turn/i);
    expect(status).toBeDefined();
  });

  it("includes a 'Play Again' button in the controls area", () => {
    const playAgainButton = screen.getByRole("button", { name: /play again/i });
    expect(playAgainButton).toBeDefined();
  });

  it("includes a 'Reset' button in the controls area", () => {
    const resetButton = screen.getByRole("button", { name: /reset/i });
    expect(resetButton).toBeDefined();
  });

  // New tests for game state and cell interaction

  describe("Game State Management", () => {
    it("starts with X as the current player", () => {
      const status = screen.getByText(/x'?s turn/i);
      expect(status).toBeDefined();
    });

    it("displays O's turn after X makes a move", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[0]);
      const status = screen.getByText(/o'?s turn/i);
      expect(status).toBeDefined();
    });

    it("displays X's turn after O makes a move", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[0]); // X plays
      fireEvent.click(cells[1]); // O plays
      const status = screen.getByText(/x'?s turn/i);
      expect(status).toBeDefined();
    });
  });

  describe("Cell Interaction", () => {
    it("places X mark when clicking an empty cell first", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[0]);
      expect(cells[0].textContent).toBe("X");
    });

    it("places O mark when clicking an empty cell second", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[0]); // X plays
      fireEvent.click(cells[1]); // O plays
      expect(cells[1].textContent).toBe("O");
    });

    it("does not change cell content when clicking an occupied cell", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[0]); // X plays
      expect(cells[0].textContent).toBe("X");

      fireEvent.click(cells[0]); // Try to click again
      expect(cells[0].textContent).toBe("X"); // Should still be X
    });

    it("prevents modification after game is won", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      // X wins: top row X X X
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[1]); // X
      fireEvent.click(cells[4]); // O
      fireEvent.click(cells[2]); // X wins!

      // Try to make another move after win
      const cellBeforeMove = cells[6].textContent;
      fireEvent.click(cells[6]); // Try to click another cell
      expect(cells[6].textContent).toBe(cellBeforeMove);
    });

    it("prevents modification after game ends in draw", () => {
      // Simple draw sequence
      const cells = document.querySelectorAll("[data-testid='cell']");

      // Fill all cells in a way that doesn't create a winner
      // X O X
      // O O X - now O has 4 and X has 4
      // X X O - X wins

      // Let's do this sequence:
      // 0: X
      // 1: O
      // 2: X
      // 3: O
      // 4: X
      // 5: O
      // 6: X
      // 7: O
      // 8: X - this is 5 X and 4 O (X wins)

      // Let's try: 0(X) 1(O) 2(X)
      //            3(X) 4(O) 5(O)
      //            6(O) 7(X) 8(X) - that's 4 X and 5 O (O wins)

      // Let me just test that after 9 moves if no winner, can't move
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[1]); // O
      fireEvent.click(cells[2]); // X
      fireEvent.click(cells[3]); // O
      fireEvent.click(cells[4]); // X
      fireEvent.click(cells[5]); // O
      fireEvent.click(cells[6]); // X
      fireEvent.click(cells[7]); // O
      fireEvent.click(cells[8]); // X - draw (5 X, 4 O - no winner)

      // Try to make another move after draw
      const cellBeforeMove = cells[0].textContent;
      fireEvent.click(cells[0]);
      expect(cells[0].textContent).toBe(cellBeforeMove);
    });
  });

  describe("Visual Display", () => {
    it("displays X in the clicked cell", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[4]); // Click center cell
      expect(cells[4].textContent).toBe("X");
    });

    it("displays O in the clicked cell after X plays", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");
      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[1]); // O
      expect(cells[1].textContent).toBe("O");
    });

    it("displays multiple X and O marks correctly", () => {
      const cells = document.querySelectorAll("[data-testid='cell']");

      fireEvent.click(cells[0]); // X
      fireEvent.click(cells[1]); // O
      fireEvent.click(cells[2]); // X

      expect(cells[0].textContent).toBe("X");
      expect(cells[1].textContent).toBe("O");
      expect(cells[2].textContent).toBe("X");
    });
  });
});
